/** Lets the website import the data files directly, and stops the build if something in them is wrong. */
import Papa from 'papaparse';
import type { Plugin } from 'vite';
import { parse } from 'yaml';
import { readData } from '../src/lib/data/files.ts';
import { summarise } from '../src/lib/data/merge.ts';

export function dataFiles(): Plugin {
	return {
		name: 'data-files',
		enforce: 'pre',
		buildStart() {
			readData();
		},
		transform: {
			filter: { id: /\.(yaml|csv)(\?|$)/ },
			handler(source, id) {
				const [file, query] = id.split('?');
				let data: unknown;
				if (file!.endsWith('.csv')) data = readTranslations(source);
				else data = query?.includes('summary') ? summarise(parse(source)) : parse(source);
				return { code: `export default ${JSON.stringify(data)}`, map: null, moduleType: 'js' };
			}
		}
	};
}

/** Turns the translation sheet into { ID: Basque text }, leaving out everything that isn't translated yet. */
export function readTranslations(csv: string): Record<string, string> {
	const { data } = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: 'greedy' });
	return Object.fromEntries(data.filter((row) => row.ID && row.Basque?.trim()).map((row) => [row.ID!, row.Basque!.trim()]));
}
