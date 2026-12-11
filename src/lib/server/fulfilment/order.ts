// An order's delivery record, made from a paid Checkout Session — by the webhook
// or, if the buyer's browser gets there first, the success page: the same
// session always gives the same record (looked up by session id).
import type Stripe from 'stripe';
import { getFlatPackages } from '$lib/data/pricing';
import { filesFor, type DeliveryFile } from './files';
import type { FulfilmentStore, OrderItem, OrderRecord } from './store';

/** The machine-readable part of the session's metadata (written by /buy's
 *  checkout action): what to deliver. */
export interface FulfilmentMeta {
	/** package id → the style ids bought. */
	p: Record<string, string[]>;
	/** The Web topping is in the license. */
	web: boolean;
}

export function encodeFulfilmentMeta(meta: FulfilmentMeta): string {
	return JSON.stringify(meta);
}

function parseMeta(raw: string | undefined): FulfilmentMeta | null {
	if (!raw) return null;
	try {
		const parsed = JSON.parse(raw) as FulfilmentMeta;
		return parsed && typeof parsed.p === 'object' ? parsed : null;
	} catch {
		return null;
	}
}

function randomToken(): string {
	const bytes = crypto.getRandomValues(new Uint8Array(24));
	return btoa(String.fromCharCode(...bytes))
		.replace(/\+/g, '-')
		.replace(/\//g, '_')
		.replace(/=+$/, '');
}

const LICENSE_ID_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** The licence ID's prefix (2026-12-11, at the user's request — "PRDS-でOK"; it
 *  was TF-, from Time & Form). IDs already issued keep their prefix. */
const LICENSE_ID_PREFIX = 'PRDS';

function newLicenseId(date: Date): string {
	const day = date.toISOString().slice(2, 10).replace(/-/g, '');
	const tail = [...crypto.getRandomValues(new Uint8Array(5))]
		.map((b) => LICENSE_ID_ALPHABET[b % LICENSE_ID_ALPHABET.length])
		.join('');
	return `${LICENSE_ID_PREFIX}-${day}-${tail}`;
}

export interface EnsuredOrder {
	record: OrderRecord;
	/** False when the order already had its record (a repeat webhook, the success page). */
	created: boolean;
}

/** The delivery record of a paid session, made if it doesn't exist yet; null if
 *  the session carries nothing to deliver. */
export async function ensureOrder(
	session: Stripe.Checkout.Session,
	store: FulfilmentStore
): Promise<EnsuredOrder | null> {
	const known = await store.getTokenForSession(session.id);
	const existing = known ? await store.getOrder(known) : null;
	if (existing) return { record: existing, created: false };

	const meta = parseMeta(session.metadata?.fulfilment);
	if (!meta) return null;

	const catalogue = getFlatPackages();
	const items: OrderItem[] = Object.entries(meta.p).flatMap(([packageId, styles]) => {
		const pkg = catalogue.find((p) => p.id === packageId);
		if (!pkg) return [];
		const valid = styles.filter((s) => pkg.styles?.includes(s));
		if (valid.length === 0) return [];
		return [
			{
				packageId,
				label: pkg.label,
				styles: valid,
				complete: valid.length === (pkg.styles?.length ?? 0)
			}
		];
	});
	if (items.length === 0) return null;

	const now = new Date();
	const record: OrderRecord = {
		token: randomToken(),
		licenseId: newLicenseId(now),
		sessionId: session.id,
		email: session.customer_details?.email ?? null,
		licenseeName: session.metadata?.licensee_name || session.customer_details?.name || '',
		sizeLabel: session.metadata?.organisation_size || '',
		uses: session.metadata?.uses || '',
		domains: (session.metadata?.web_domains || '').split(',').filter(Boolean),
		web: meta.web === true,
		items,
		createdAt: now.toISOString()
	};
	await store.saveOrder(record);
	return { record, created: true };
}

/** Every file of the order, by typeface. */
export function orderFiles(record: OrderRecord): { item: OrderItem; files: DeliveryFile[] }[] {
	return record.items.map((item) => ({
		item,
		files: filesFor(item.packageId, item.styles, { web: record.web, complete: item.complete })
	}));
}

/** The order's one download page. */
export function downloadUrl(origin: string, token: string): string {
	return `${origin}/download/${token}`;
}
