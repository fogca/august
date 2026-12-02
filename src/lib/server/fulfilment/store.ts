// Where the delivery data lives: the buyers' orders and the pre-built font files.
//
// In production a Cloudflare R2 bucket (binding DELIVERY — see docs/DELIVERY.md);
// in local dev the fulfilment/ folder, so the whole flow can be tried without
// any Cloudflare setup. With neither, there is no store and the shop falls back
// to what it did before: the owner's notice, and delivery by hand.
//
// Keys:  fonts/<slug>/<file>          the files (built by scripts/build_deliverables.py)
//        orders/<token>.json          one order
//        sessions/<sessionId>         the token of a Checkout Session (so a repeat
//                                     webhook or the success page finds the same order)
//        emails/<sha256(email)>.json  the tokens of a buyer's orders (for "send me my links again")
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

export interface OrderItem {
	packageId: string;
	label: string;
	styles: string[];
	/** Every style of the family: the Complete Collection (and the variable font). */
	complete: boolean;
}

export interface OrderRecord {
	/** The secret in the download link. */
	token: string;
	/** What the buyer quotes, and what is written on the license file. */
	licenseId: string;
	sessionId: string;
	email: string | null;
	licenseeName: string;
	sizeLabel: string;
	uses: string;
	domains: string[];
	/** The Web topping is part of the license: the WOFF2 files are included. */
	web: boolean;
	items: OrderItem[];
	createdAt: string;
}

export interface FulfilmentStore {
	getOrder(token: string): Promise<OrderRecord | null>;
	getTokenForSession(sessionId: string): Promise<string | null>;
	/** Writes the order and both of its indexes. */
	saveOrder(record: OrderRecord): Promise<void>;
	tokensForEmail(emailHash: string): Promise<string[]>;
	getFile(key: string): Promise<Uint8Array | null>;
}

/** The part of Cloudflare's R2 bucket this uses (so the project needs no
 *  Cloudflare types package). */
export interface R2Like {
	get(key: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer> } | null>;
	put(key: string, value: string | Uint8Array): Promise<unknown>;
}

const decoder = new TextDecoder();

async function emailIndexAfter(
	read: (key: string) => Promise<Uint8Array | null>,
	hash: string
): Promise<string[]> {
	const raw = await read(`emails/${hash}.json`);
	return raw ? (JSON.parse(decoder.decode(raw)) as string[]) : [];
}

function createStore(
	read: (key: string) => Promise<Uint8Array | null>,
	write: (key: string, value: string) => Promise<void>
): FulfilmentStore {
	return {
		async getOrder(token) {
			const raw = await read(`orders/${token}.json`);
			return raw ? (JSON.parse(decoder.decode(raw)) as OrderRecord) : null;
		},
		async getTokenForSession(sessionId) {
			const raw = await read(`sessions/${sessionId}`);
			return raw ? decoder.decode(raw) : null;
		},
		async saveOrder(record) {
			await write(`orders/${record.token}.json`, JSON.stringify(record));
			await write(`sessions/${record.sessionId}`, record.token);
			if (record.email) {
				const hash = await hashEmail(record.email);
				const tokens = await emailIndexAfter(read, hash);
				if (!tokens.includes(record.token)) tokens.push(record.token);
				await write(`emails/${hash}.json`, JSON.stringify(tokens));
			}
		},
		tokensForEmail: (hash) => emailIndexAfter(read, hash),
		getFile: (key) => read(key)
	};
}

/** The email index's key: a hash, so the bucket holds no address in a file name. */
export async function hashEmail(email: string): Promise<string> {
	const bytes = new TextEncoder().encode(email.trim().toLowerCase());
	const digest = await crypto.subtle.digest('SHA-256', bytes);
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function r2Store(bucket: R2Like): FulfilmentStore {
	return createStore(
		async (key) => {
			const object = await bucket.get(key);
			return object ? new Uint8Array(await object.arrayBuffer()) : null;
		},
		async (key, value) => {
			await bucket.put(key, value);
		}
	);
}

/** Local dev: the fulfilment/ folder. fonts/<slug>/… is fulfilment/<slug>/… (where
 *  the build script writes); everything else sits under fulfilment/_data/. */
export function fsStore(root = resolve(process.cwd(), 'fulfilment')): FulfilmentStore {
	const path = (key: string) =>
		key.startsWith('fonts/') ? join(root, key.slice('fonts/'.length)) : join(root, '_data', key);
	return createStore(
		async (key) => {
			try {
				return new Uint8Array(await readFile(path(key)));
			} catch {
				return null;
			}
		},
		async (key, value) => {
			await mkdir(dirname(path(key)), { recursive: true });
			await writeFile(path(key), value);
		}
	);
}

/** In-memory, for the unit tests. */
export function memoryStore(files: Record<string, Uint8Array> = {}): FulfilmentStore {
	const data = new Map(Object.entries(files));
	return createStore(
		async (key) => data.get(key) ?? null,
		async (key, value) => {
			data.set(key, new TextEncoder().encode(value));
		}
	);
}

/** The store this request should use, or null (see the top of the file). */
export async function getStore(
	platform: App.Platform | undefined,
	dev: boolean
): Promise<FulfilmentStore | null> {
	const bucket = platform?.env?.DELIVERY;
	if (bucket) return r2Store(bucket);
	return dev ? fsStore() : null;
}
