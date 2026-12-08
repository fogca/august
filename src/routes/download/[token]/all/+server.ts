// A buyer's whole order as one ZIP, with their license file.
import { error } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { getStore } from '$lib/server/fulfilment/store';
import { buildZip } from '$lib/server/fulfilment/zip';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, platform, url }) => {
	const store = await getStore(platform, dev);
	const record = store ? await store.getOrder(params.token) : null;
	if (!store || !record) throw error(404, 'Not found');

	let zip: Uint8Array;
	try {
		zip = await buildZip(record, store, url.origin);
	} catch (err) {
		console.error('[download] zip failed', err);
		throw error(404, 'These files are being prepared — please try again later.');
	}
	return new Response(new Uint8Array(zip), {
		headers: {
			'content-type': 'application/zip',
			'content-disposition': `attachment; filename="ParadiseType-${record.licenseId}.zip"`,
			'cache-control': 'private, no-store',
			'x-robots-tag': 'noindex'
		}
	});
};
