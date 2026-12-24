/** Everything in the data folder, ready for the website to use. */
import { fileId, isSample, mergeShared, type Species, type Summary } from './merge.ts';
import type { Shared, SpeciesFile } from './schema.ts';

export const shared = mergeShared(
	import.meta.glob(['/data/shared/*.yaml', '/data/samples/shared/*.yaml'], { eager: true, import: 'default' })
) as Shared;

const summaries = import.meta.glob<Omit<Summary, 'id' | 'sample'>>(
	['/data/species/*.yaml', '/data/samples/species/*.yaml'],
	{ eager: true, query: '?summary', import: 'default' }
);

/** A short record of every species, for browsing. */
export const catalogue: Summary[] = Object.entries(summaries).map(([path, summary]) => ({
	...summary,
	id: fileId(path),
	sample: isSample(path)
}));

const files = import.meta.glob<SpeciesFile>(['/data/species/*.yaml', '/data/samples/species/*.yaml'], {
	import: 'default'
});

/** The full record of one species, downloaded only when it's needed. */
export async function loadSpecies(id: string): Promise<Species | undefined> {
	const path = Object.keys(files).find((p) => fileId(p) === id);
	return path ? { ...(await files[path]!()), id, sample: isSample(path) } : undefined;
}

export { ancestry } from './tree.ts';
export { forSex, type Range, type Sex, type Species, type Summary } from './merge.ts';
export type { Dictionary, Shared } from './schema.ts';
