import { forSex, type Species } from '../data/merge.ts';
import type { Shared } from '../data/schema.ts';
import { between, pending, type Animal, type Result } from './types.ts';

/**
 * Adult rating: a straight line from the smallest animal's rating to the largest's, to the nearest 5.
 * Then the mutation multiplies it, rounding up.
 *
 * A species counts as confirmed once its "checks" include an adult between the two extremes.
 * Until then its results are estimates, because other species might not follow the same line.
 */
export function rating(
	species: Pick<Species, 'calculator' | 'checks'>,
	animal: Animal,
	mutations: Shared['mutations']
): Result {
	const ends = forSex(species.calculator?.adultRating, animal.sex);
	if (!ends) return pending('no-data');
	if (animal.maturity < 100) return pending('young-rating');

	const adult = Math.round(between(ends.smallest, ends.largest, animal.size) / 5) * 5;
	const multiplier = animal.mutation ? mutations[animal.mutation]!.ratingMultiplier : 1;
	const checked = species.checks?.animals?.some((a) => a.maturity === 100 && a.weight && a.rating);
	return { status: checked ? 'confirmed' : 'estimate', value: Math.ceil(adult * multiplier) };
}
