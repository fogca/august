// /download/<token> — a buyer's download page. The token is the secret: it is
// only in their email and on their order's confirmation page.
import { error } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { getStore } from '$lib/server/fulfilment/store';
import { hasFiles } from '$lib/server/fulfilment/files';
import { orderFiles } from '$lib/server/fulfilment/order';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, platform, setHeaders }) => {
	const store = await getStore(platform, dev);
	const record = store ? await store.getOrder(params.token) : null;
	if (!record) throw error(404, 'This download link is not valid.');

	// A page with a secret in its address is not for caches or search engines.
	setHeaders({ 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' });

	const groups = orderFiles(record).map(({ item, files }) => ({
		label: item.label,
		complete: item.complete,
		ready: hasFiles(item.packageId),
		files: files.map((f) => ({ name: f.name, label: f.label, kind: f.kind }))
	}));
	return {
		token: params.token,
		licenseId: record.licenseId,
		licenseeName: record.licenseeName,
		sizeLabel: record.sizeLabel,
		uses: record.uses,
		domains: record.domains,
		groups
	};
};
