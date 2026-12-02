// A buyer's "download everything": the files of their order and LICENSE.txt, in
// one ZIP. Stored, not compressed — TTF/WOFF2 barely shrink, and a Worker's CPU
// time is better spent elsewhere.
import { zipSync } from 'fflate';
import { orderFiles } from './order';
import { licenseText } from './license-file';
import type { FulfilmentStore, OrderRecord } from './store';

export async function buildZip(
	record: OrderRecord,
	store: FulfilmentStore,
	origin: string
): Promise<Uint8Array> {
	const entries: Record<string, [Uint8Array, { level: 0 }]> = {};
	const text = new TextEncoder().encode(licenseText(record, origin));
	entries['LICENSE.txt'] = [text, { level: 0 }];

	for (const { item, files } of orderFiles(record)) {
		for (const file of files) {
			const bytes = await store.getFile(file.key);
			if (!bytes) throw new Error(`Missing delivery file ${file.key}`);
			entries[`${item.label}/${file.name}`] = [bytes, { level: 0 }];
		}
	}
	return zipSync(entries);
}
