import { error } from '@sveltejs/kit';
import { catalogue, loadSpecies } from '#lib/data/index.ts';
import { languages } from '#lib/i18n/i18n.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	const species = await loadSpecies(params.id);
	if (!species) error(404, 'Unknown species');
	return { species };
};

export const entries = () => Object.keys(languages).flatMap((lang) => catalogue.map(({ id }) => ({ lang, id })));
