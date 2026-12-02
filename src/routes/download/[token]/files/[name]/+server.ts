// One file of a buyer's order — only a file the order includes, whatever the URL says.
import { error } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { getStore } from '$lib/server/fulfilment/store';
import { orderFiles } from '$lib/server/fulfilment/order';
import type { RequestHandler } from './$types';

const TYPES: Record<string, string> = {
	ttf: 'font/ttf',
	woff2: 'font/woff2'
};

export const GET: RequestHandler = async ({ params, platform }) => {
	const store = await getStore(platform, dev);
	const record = store ? await store.getOrder(params.token) : null;
	if (!store || !record) throw error(404, 'Not found');

	const file = orderFiles(record)
		.flatMap((g) => g.files)
		.find((f) => f.name === params.name);
	if (!file) throw error(404, 'Not found');

	const bytes = await store.getFile(file.key);
	if (!bytes) throw error(404, 'This file is being prepared — please try again later.');

	const ext = file.name.split('.').pop() ?? '';
	return new Response(new Uint8Array(bytes), {
		headers: {
			'content-type': TYPES[ext] ?? 'application/octet-stream',
			'content-disposition': `attachment; filename="${file.name}"`,
			'cache-control': 'private, no-store',
			'x-robots-tag': 'noindex'
		}
	});
};
