import { describe, expect, it } from 'vitest';
import type { Summary } from '../data/index.ts';
import { emptyQuery, findSpecies, sortSpecies, type Query } from './browse.ts';

const species = (id: string, more: Partial<Summary> = {}): Summary =>
	({ id, scientificName: id, sample: false, eras: [], regions: [], biomes: [], diets: [], ...more }) as Summary;

const acro = species('Acrocanthosaurus atokensis', {
	clade: 'carcharodontosauridae',
	biomes: ['tropical', 'wetland'],
	diets: ['carnivore'],
	length: [10.3, 11.9]
});
const small = species('Ñame minor', { biomes: ['wetland'], diets: ['insectivore'], length: [1, 2], vivarium: 'arboreal' });
const unknown = species('Unknown size', { biomes: ['coastal'] });
const all = [small, unknown, acro];

const find = (query: Partial<Query>, favorites: string[] = []) =>
	findSpecies(
		all,
		{ ...emptyQuery(), ...query },
		{ nameOf: (s) => s.scientificName, isFavorite: (id) => favorites.includes(id) }
	).map((s) => s.id);
const picked = (options: Partial<Query['picked']>) => ({ picked: { ...emptyQuery().picked, ...options } });

describe('finding species', () => {
	it('searches part of a name, ignoring case and accents', () => {
		expect(find({ search: 'CANTHO' })).toEqual([acro.id]);
		expect(find({ search: 'name' })).toEqual([small.id]);
		expect(find({ search: 'atokensis acro' })).toEqual([acro.id]);
	});

	it('finds species through any clade above their own', () => {
		expect(find(picked({ clades: ['theropoda'] }))).toEqual([acro.id]);
		expect(find(picked({ clades: ['dinosauria'] }))).toEqual([acro.id]);
	});

	it('matches any option within a filter, but every filter', () => {
		expect(find(picked({ biomes: ['tropical', 'coastal'] }))).toEqual([unknown.id, acro.id]);
		expect(find(picked({ biomes: ['wetland'], diets: ['carnivore'] }))).toEqual([acro.id]);
	});

	it('separates Vivarium animals and favorites', () => {
		expect(find({ vivarium: 'only' })).toEqual([small.id]);
		expect(find({ vivarium: 'none' })).toEqual([unknown.id, acro.id]);
		expect(find({ favoritesOnly: true }, [acro.id])).toEqual([acro.id]);
	});
});

describe('sorting', () => {
	const sorted = (sort: Parameters<typeof sortSpecies>[1]) =>
		sortSpecies(all, sort, (a, b) => a.id.localeCompare(b.id)).map((s) => s.id);

	it('runs both ways by name', () => {
		expect(sorted('name-up')).toEqual([acro.id, small.id, unknown.id]);
		expect(sorted('name-down')).toEqual([unknown.id, small.id, acro.id]);
	});

	it('keeps species with an unknown size at the end in both directions', () => {
		expect(sorted('longest')).toEqual([acro.id, small.id, unknown.id]);
		expect(sorted('shortest')).toEqual([small.id, acro.id, unknown.id]);
	});
});
