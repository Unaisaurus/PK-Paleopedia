import type { Species } from '../data/merge.ts';
import type { Shared } from '../data/schema.ts';
import { between } from '../numbers.ts';
import { along, measured, measuredAges, type Age } from './growth.ts';
import { pending, type Animal, type Result } from './types.ts';

/**
 * A straight line from the smallest animal's rating to the largest's, at every age.
 * Then the mutation multiplies it, rounding up.
 *
 * Every adult counts as confirmed once the species' "checks" include one between the two extremes.
 */
export function rating(
	species: Pick<Species, 'size' | 'growth' | 'checks' | 'checkedIn'>,
	animal: Animal,
	mutations: Shared['mutations']
): Result {
	const ages = measuredAges(species, animal.sex);
	const perMetre = ratingPerMetre(ages);
	const [smallest, largest] = (['smallest', 'largest'] as const).map((end) =>
		along(ages, end, animal.maturity, (a) => a.rating ?? (perMetre && a.length && a.length * perMetre))
	);
	if (!smallest || !largest) return pending('no-data');

	const seen = measured(species, animal, 'rating');
	const adult = animal.maturity === 100;
	const exact = between(smallest.value, largest.value, animal.size);
	// All known adult ratings end in 0 or 5. Those of younger animals don't.
	const normal = seen?.value ?? (adult ? Math.round(exact / 5) * 5 : Math.round(exact));
	const multiplier = animal.mutation ? mutations[animal.mutation]!.multiplier : 1;

	const checked = adult && species.checks?.animals?.some((a) => a.maturity === 100 && a.weight && a.rating);
	return {
		status: checked || seen?.status === 'confirmed' ? 'confirmed' : 'estimate',
		value: Math.ceil(normal * multiplier)
	};
}

/**
 * Acrocanthosaurus has the same rating per metre as a newborn and as an adult, so its length gives an idea
 * of the ratings that weren't measured. If any measured animal of a species shows otherwise, this gives nothing.
 */
function ratingPerMetre(ages: Age[]) {
	const { smallest, largest } = ages.at(-1)!;
	const perMetre = (smallest.rating! + largest.rating!) / (smallest.length! + largest.length!);
	const animals = ages.flatMap((age) => [age.smallest, age.largest]).filter((a) => a.rating && a.length);
	// The game rounds lengths to 0.1 m, so a perfect match can still be 0.05 m off.
	const follows = animals.every((a) => Math.abs(a.rating! / perMetre - a.length!) <= 0.05 + a.length! / 200);
	return animals.length && follows ? perMetre : undefined;
}
