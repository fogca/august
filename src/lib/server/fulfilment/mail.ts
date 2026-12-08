// The buyer's emails: their download link (after the payment) and the same again
// when they ask for it. Plain text, sent through Resend like the owner's notice.
import { CONTACT_EMAIL } from '$lib/data/site';
import { downloadUrl } from './order';
import type { OrderRecord } from './store';

const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const FROM_ADDRESS = `Paradise Type <${CONTACT_EMAIL}>`;

export type MailEnv = Record<string, string | undefined>;

/** True when sent (or, in dev only, logged instead). */
async function send(
	to: string,
	subject: string,
	text: string,
	env: MailEnv,
	dev: boolean
): Promise<boolean> {
	const apiKey = env.RESEND_API_KEY;
	if (!apiKey) {
		if (dev) {
			console.warn(
				`[mail] RESEND_API_KEY not set — logging instead (dev only).\n${subject}\n${text}`
			);
			return true;
		}
		console.error('[mail] RESEND_API_KEY missing — cannot send.');
		return false;
	}
	try {
		const res = await fetch(RESEND_ENDPOINT, {
			method: 'POST',
			headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
			body: JSON.stringify({ from: FROM_ADDRESS, to: [to], subject, text })
		});
		if (!res.ok) console.error('[mail] Resend API error', res.status);
		return res.ok;
	} catch (err) {
		console.error('[mail] Resend request failed', err);
		return false;
	}
}

function labelOf(record: OrderRecord): string {
	return record.items.map((i) => i.label).join(' + ');
}

export function sendDownloadMail(
	record: OrderRecord,
	origin: string,
	env: MailEnv,
	dev: boolean
): Promise<boolean> {
	if (!record.email) return Promise.resolve(false);
	const text = [
		'Thank you for your purchase.',
		'',
		`Your fonts (${labelOf(record)}), the license and the EULA are here:`,
		downloadUrl(origin, record.token),
		'',
		`License ID: ${record.licenseId}`,
		'',
		'Keep this link to yourself — it is your license. You can come back to it any time,',
		'and every update to the family will be there too.',
		'',
		`Questions? Reply to this email or write to ${CONTACT_EMAIL}.`
	].join('\n');
	return send(record.email, `Your download — ${labelOf(record)}`, text, env, dev);
}

/** The buyer asked for their links again: one email, every order of that address. */
export function sendLinksMail(
	email: string,
	records: OrderRecord[],
	origin: string,
	env: MailEnv,
	dev: boolean
): Promise<boolean> {
	const text = [
		'Your download links:',
		'',
		...records.flatMap((r) => [
			`${labelOf(r)} — ${r.createdAt.slice(0, 10)}`,
			downloadUrl(origin, r.token),
			''
		]),
		'If you did not ask for this, you can ignore this email.'
	].join('\n');
	return send(email, 'Your Paradise Type download links', text, env, dev);
}
