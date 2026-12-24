/** Searching, filtering and sorting on the browse page. */
import { ancestry, shared, type Summary } from '../data/index.ts';

/** What species can be filtered by. To add a filter, add a line here and a name under "facet" in labels.yaml. */
export const facets = {
	clades: (s: Summary) => ancestry(shared.clades, s.clade),
	eras: (s: Summary) => s.eras,
	regions: (s: Summary) => s.regions,
	biomes: (s: Summary) => s.biomes,
	diets: (s: Summary) => s.diets
};

export type Facet = keyof typeof facets;
export const facetNames = Object.keys(facets) as Facet[];

export interface Query {
	search: string;
	favoritesOnly: boolean;
	vivarium: 'any' | 'only' | 'none';
	/** Chosen options. Within a filter any of them may match, but every filter has to. */
	picked: Record<Facet, string[]>;
}

export const emptyQuery = (): Query => ({
	search: '',
	favoritesOnly: false,
	vivarium: 'any',
	picked: { clades: [], eras: [], regions: [], biomes: [], diets: [] }
});

interface Context {
	nameOf: (species: Summary) => string;
	isFavorite: (id: string) => boolean;
	/** Leaves one filter out, to count what choosing each of its options would give. */
	ignore?: Facet;
}

export function findSpecies(all: Summary[], query: Query, { nameOf, isFavorite, ignore }: Context) {
	const words = simplify(query.search).split(/\s+/).filter(Boolean);
	return all.filter((species) => {
		const names = simplify(`${nameOf(species)} ${species.scientificName}`);
		return (
			words.every((word) => names.includes(word)) &&
			(!query.favoritesOnly || isFavorite(species.id)) &&
			(query.vivarium === 'any' || (query.vivarium === 'only') === Boolean(species.vivarium)) &&
			facetNames.every((facet) => {
				const picked = query.picked[facet];
				return facet === ignore || !picked.length || facets[facet](species).some((value) => picked.includes(value));
			})
		);
	});
}

/** Lowercase and without accents, so that searching is forgiving. */
const simplify = (text: string) =>
	text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase();

type ByName = (a: Summary, b: Summary) => number;
type Compare = (a: Summary, b: Summary, byName: ByName) => number;

/** Species without the value always go last, whichever way the list runs. */
const by =
	(value: (s: Summary) => number | undefined, direction: 1 | -1): Compare =>
	(a, b, byName) => {
		const [x, y] = [value(a), value(b)];
		if (x === undefined || y === undefined) return Number(x === undefined) - Number(y === undefined) || byName(a, b);
		return (x - y) * direction || byName(a, b);
	};

/** To add a way of sorting, add a line here and its name under "sort" in labels.yaml. */
export const sorts = {
	'name-up': (a, b, byName) => byName(a, b),
	'name-down': (a, b, byName) => byName(b, a),
	longest: by((s) => s.length?.[1], -1),
	shortest: by((s) => s.length?.[1], 1),
	tallest: by((s) => s.height?.[1], -1),
	heaviest: by((s) => s.weight?.[1], -1),
	lightest: by((s) => s.weight?.[1], 1),
	'highest-rating': by((s) => s.baseRating, -1)
} satisfies Record<string, Compare>;

export type Sort = keyof typeof sorts;

export const sortSpecies = (list: Summary[], sort: Sort, byName: ByName) =>
	list.toSorted((a, b) => sorts[sort](a, b, byName));
