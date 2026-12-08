// The LICENSE.txt that goes in a buyer's ZIP: who the fonts are licensed to, what
// was bought, and the license ID (also what to quote to us). The EULA is the
// agreement; this is the record of the purchase.
import type { OrderRecord } from './store';

export function licenseText(record: OrderRecord, origin: string): string {
	const rows = [
		['License ID', record.licenseId],
		['Licensed to', record.licenseeName || record.email || '—'],
		['Date', record.createdAt.slice(0, 10)],
		['Size', record.sizeLabel || '—'],
		['Uses', record.uses || 'Ordinary design work (desktop, print)'],
		record.domains.length > 0 ? ['Websites', record.domains.join(', ')] : null,
		...record.items.map((item) => [
			item.label,
			item.complete ? 'Complete Collection' : item.styles.join(', ')
		])
	].filter((row): row is string[] => row !== null);

	return [
		'PARADISE TYPE — FONT LICENSE',
		'',
		...rows.map(([label, value]) => `${label.padEnd(12)}${value}`),
		'',
		`These fonts are licensed, not sold, under the End User License Agreement:`,
		`${origin}/legal/eula`,
		'',
		'Please keep this file with the fonts. Do not share the font files or your',
		'download link — the license is for the licensee above.',
		'',
		`Questions: quote the license ID ${record.licenseId}.`
	].join('\n');
}
