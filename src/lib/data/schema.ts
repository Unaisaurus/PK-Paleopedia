/**
 * The shape of everything in the data folder.
 *
 * To add a new kind of information, add it here first. Nearly everything is optional,
 * because a value that isn't known yet is left out and shown as "Pending".
 */
import { z } from 'zod';

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'IDs use lowercase letters, digits and hyphens');
const text = z.string('write some text here, inside "quotes" if it has a colon in it').trim().min(1);
const number = z.number('write a plain number, such as 20315 or 7.6, without commas or units');

const dictionary = <T extends z.ZodType>(entry: T) => z.record(id, entry);
const named = z.strictObject({ name: text });
const described = named.extend({ description: text.optional() });

/** Dictionaries shared by all species: the groups in terms.yaml, plus one per other file. */
export const sharedSchema = z.strictObject({
	regions: dictionary(named),
	formations: dictionary(named),
	popularity: dictionary(named),
	biomes: dictionary(named),
	'nature-covers': dictionary(named),
	weather: dictionary(named),
	'fence-grades': dictionary(named),
	diets: dictionary(named),
	'vivarium-types': dictionary(named),
	'herd-leaders': dictionary(named),
	'group-cohesion': dictionary(named),
	fecundity: dictionary(named),
	parenting: dictionary(named),
	'family-cohesion': dictionary(named),
	'ecology-tags': dictionary(named),
	'trait-categories': dictionary(named),
	'ailment-categories': dictionary(named),
	months: dictionary(named),
	'gallery-slots': dictionary(named),
	objects: dictionary(named),
	clades: dictionary(named.extend({ parent: id.optional() })),
	eras: dictionary(named.extend({ color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'use a colour like "#7FC64E"') })),
	mutations: dictionary(named.extend({ multiplier: number.positive() })),
	'group-types': dictionary(described.extend({ formsGroups: z.boolean() })),
	'mating-systems': dictionary(described),
	traits: dictionary(described.extend({ category: id })),
	ailments: dictionary(
		described.extend({ category: id, leadsTo: z.array(id).optional(), treatment: text.optional() })
	)
});

export type Shared = z.infer<typeof sharedSchema>;
export type Dictionary = keyof Shared;

const amount = number.nonnegative();
/** Ratings and costs never have decimals. This also catches 20.315 typed for 20315. */
const points = amount.int('write a whole number, such as 20315, without dots or commas');
const percent = number.min(0).max(100);
const range = (value: z.ZodType<number>) =>
	z
		.tuple([value, value], 'write two plain numbers, such as [4640, 7290], without dots or commas for the thousands')
		.refine(([from, to]) => from <= to, 'the smaller number goes first');

/** Values that can differ between males and females. "both" is short for "the same for each". */
const bySex = <T extends z.ZodType>(value: T) =>
	z
		.strictObject({ both: value.optional(), male: value.optional(), female: value.optional() })
		.refine(
			(v) => (v.both !== undefined) !== (v.male !== undefined && v.female !== undefined),
			'give either "both", or "male" and "female"'
		);

/** Lists have to go from young to old. */
const byAge = <T extends z.ZodType<{ maturity: number }>>(age: T) =>
	z
		.array(age)
		.min(1)
		.refine(
			(ages) => ages.every((a, i) => i === 0 || a.maturity > ages[i - 1]!.maturity),
			'list the ages from youngest to oldest'
		);

const measured = z.strictObject({
	length: amount.optional(),
	height: amount.optional(),
	weight: amount.optional(),
	rating: points.optional(),
	cost: points.optional()
});

/** Needs the dictionaries, so that a species can only mention things that exist in them. */
export function speciesSchema(shared: Shared) {
	const ref = (name: Dictionary) =>
		z.string().superRefine((value, ctx) => {
			if (!Object.hasOwn(shared[name], value))
				ctx.addIssue({ code: 'custom', message: unknownId(value, name, Object.keys(shared[name])) });
		});
	const refs = (name: Dictionary) => z.array(ref(name));

	return z.strictObject({
		scientificName: text,
		/** Only when the game shows a different name, such as a common one. */
		name: text.optional(),
		/** The game version these numbers were last checked in. */
		checkedIn: text.optional(),
		/** Only for Vivarium animals. */
		vivarium: ref('vivarium-types').optional(),

		clade: ref('clades').optional(),
		gameClade: ref('clades').optional(),
		eras: refs('eras').optional(),
		regions: refs('regions').optional(),
		formations: refs('formations').optional(),
		biography: text.optional(),
		skins: z.array(z.strictObject({ id, name: text })).min(1),

		size: bySex(
			z.strictObject({
				length: range(amount).optional(),
				height: range(amount).optional(),
				weight: range(amount).optional()
			})
		).optional(),
		/** The smallest and the largest animal at each age, without mutations. */
		growth: bySex(
			byAge(
				z
					.strictObject({ maturity: percent, smallest: measured.optional(), largest: measured.optional() })
					.refine(
						({ maturity, smallest, largest }) =>
							maturity < 100 || ![smallest, largest].some((a) => a?.length ?? a?.height ?? a?.weight),
						'the length, height and weight of adults go under "size"'
					)
			)
		).optional(),

		management: z
			.strictObject({ baseRating: points.optional(), popularity: ref('popularity').optional() })
			.optional(),

		habitat: z
			.strictObject({
				biomes: refs('biomes').optional(),
				space: bySex(z.strictObject({ first: amount, next: amount })).optional(),
				crowding: percent.optional(),
				fenceGrade: ref('fence-grades').optional(),
				fenceHeight: amount.optional(),
				temperature: range(number).optional(),
				frustratingWeather: refs('weather').optional(),
				nature: z.record(ref('nature-covers'), range(percent)).optional(),
				waterArea: amount.optional()
			})
			.optional(),

		feeding: z
			.strictObject({
				diets: refs('diets').optional(),
				intake: amount.optional(),
				feeders: refs('objects').optional(),
				enrichment: refs('objects').optional()
			})
			.optional(),

		social: z
			.strictObject({
				groupType: ref('group-types').optional(),
				herdLeader: ref('herd-leaders').optional(),
				groupCohesion: ref('group-cohesion').optional(),
				males: range(amount).optional(),
				females: range(amount).optional()
			})
			.optional(),

		breeding: z
			.strictObject({
				season: refs('months').optional(),
				matingSystem: ref('mating-systems').optional(),
				gestation: amount.optional(),
				embryoSurvival: percent.optional(),
				fecundity: ref('fecundity').optional(),
				fecundityPercent: amount.optional(),
				parenting: ref('parenting').optional(),
				familyCohesion: ref('family-cohesion').optional(),
				clutch: range(amount).optional(),
				sexualMaturity: amount.optional(),
				lifespan: amount.optional(),
				nests: refs('objects').optional()
			})
			.optional(),

		ecology: z.strictObject({ tags: refs('ecology-tags').optional(), traits: refs('traits').optional() }).optional(),

		diseases: refs('ailments').optional(),

		nigel: z.array(text).optional(),

		/** Extra gallery pictures, on top of the ones every species has. */
		gallery: z.array(z.strictObject({ id, name: text })).optional(),

		checks: z
			.strictObject({
				animals: z
					.array(
						z.strictObject({
							maturity: percent,
							sex: z.enum(['male', 'female']).optional(),
							size: z.enum(['smallest', 'largest']).optional(),
							mutation: ref('mutations').optional(),
							weight: amount.optional(),
							rating: points.optional(),
							cost: points.optional()
						})
					)
					.optional(),
				groups: z
					.array(
						z.strictObject({
							males: amount,
							females: amount,
							exhibit: amount.optional(),
							groups: amount.optional(),
							nomads: amount.optional()
						})
					)
					.optional()
			})
			.optional()
	});
}

export type SpeciesFile = z.infer<ReturnType<typeof speciesSchema>>;

function unknownId(value: string, name: string, known: string[]) {
	const closest = known
		.map((k) => ({ k, d: distance(value, k) }))
		.sort((a, b) => a.d - b.d)
		.find(({ k, d }) => d <= Math.max(2, k.length / 3));
	return `"${value}" isn't in the ${name} list.${closest ? ` Did you mean "${closest.k}"?` : ''}`;
}

/** How many single-letter changes turn a into b. */
function distance(a: string, b: string) {
	let row = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const next = [i];
		for (let j = 1; j <= b.length; j++)
			next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
		row = next;
	}
	return row[b.length]!;
}
