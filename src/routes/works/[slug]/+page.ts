import { error } from '@sveltejs/kit';
import { getWork } from '$lib/data/works.js';
import type { PageLoad } from './$types.js';

export const load: PageLoad = ({ params }) => {
	const work = getWork(params.slug);
	if (!work) error(404, `Work "${params.slug}" not found`);
	return { work };
};
