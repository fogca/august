import { error, redirect } from '@sveltejs/kit';
import { LEGACY_WORK_SLUGS, getWork } from '$lib/data/works.js';
import type { PageLoad } from './$types.js';

export const load: PageLoad = ({ params }) => {
	const renamed = LEGACY_WORK_SLUGS[params.slug];
	if (renamed) redirect(301, `/works/${renamed}`);
	const work = getWork(params.slug);
	if (!work) error(404, `Work "${params.slug}" not found`);
	return { work };
};
