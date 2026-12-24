/** Plain functions that both the website and the Node scripts use. */
import type { SpeciesFile } from './schema.ts';

/**
 * Combines the dictionary files into one object. terms.yaml holds many small dictionaries.
 * Every other file is one dictionary, named after the file. "id: Text" is short for "id: { name: Text }".
 */
export function mergeShared(files: Record<string, unknown>) {
	const shared: Record<string, Record<string, unknown>> = {};
	// Made-up entries go after the real ones.
	const paths = Object.keys(files).sort((a, b) => Number(isSample(a)) - Number(isSample(b)));
	for (const path of paths) {
		const content = files[path];
		const file = fileId(path);
		const dictionaries = (file === 'terms' ? content : { [file]: content }) as Record<string, object>;
		for (const [name, entries] of Object.entries(dictionaries)) {
			const target = (shared[name] ??= {});
			for (const [id, entry] of Object.entries(entries ?? {}))
				target[id] = typeof entry === 'string' ? { name: entry } : entry;
		}
	}
	return shared;
}

/** "/data/species/some-animal.yaml" becomes "some-animal". */
export const fileId = (path: string) => path.split('/').at(-1)!.replace(/\.yaml(\?.*)?$/, '');

export const isSample = (path: string) => path.includes('/samples/');

export type Range = [number, number];
export type Sex = 'male' | 'female';

export const forSex = <T>(value: { both?: T; male?: T; female?: T } | undefined, sex: Sex): T | undefined =>
	value?.both ?? value?.[sex];

/** The part of a species that the browse page needs, so it doesn't have to load every full file. */
export function summarise(species: SpeciesFile) {
	const span = (key: 'length' | 'height' | 'weight'): Range | undefined => {
		const ranges = (['male', 'female'] as const).flatMap((sex) => forSex(species.size, sex)?.[key] ?? []);
		return ranges.length ? [Math.min(...ranges), Math.max(...ranges)] : undefined;
	};
	return {
		scientificName: species.scientificName,
		name: species.name,
		vivarium: species.vivarium,
		clade: species.clade,
		gameClade: species.gameClade,
		eras: species.eras ?? [],
		regions: species.regions ?? [],
		biomes: species.habitat?.biomes ?? [],
		diets: species.feeding?.diets ?? [],
		length: span('length'),
		height: span('height'),
		weight: span('weight'),
		baseRating: species.management?.baseRating
	};
}

export type Summary = ReturnType<typeof summarise> & { id: string; sample: boolean };
export type Species = SpeciesFile & { id: string; sample: boolean };
