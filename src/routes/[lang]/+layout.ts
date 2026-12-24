import { error } from '@sveltejs/kit';
import { isLang, loadTexts } from '#lib/i18n/i18n.ts';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ params }) => {
	if (!isLang(params.lang)) error(404, 'Unknown language');
	return { lang: params.lang, basque: await loadTexts(params.lang) };
};
