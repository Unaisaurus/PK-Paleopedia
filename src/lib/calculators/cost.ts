import type { Sex, Species } from '../data/merge.ts';
import type { Shared } from '../data/schema.ts';
import { measured, measuredAges } from './growth.ts';
import { rating } from './rating.ts';
import { pending, type Animal, type Result } from './types.ts';

type Costed = Pick<Species, 'size' | 'growth' | 'checks' | 'checkedIn'>;

/**
 * A mutation multiplies the cost at the same rate as the rating, rounding up.
 *
 * That counts as confirmed once the species' "checks" include the cost of a mutated animal,
 * because the exact rounding hasn't been compared with the game yet.
 */
export function cost(species: Costed, animal: Animal, mutations: Shared['mutations']): Result {
	const normal = normalCost(species, { ...animal, mutation: undefined }, mutations);
	if (!animal.mutation || normal.status === 'pending') return normal;
	const checked = species.checks?.animals?.some((a) => a.mutation && a.cost);
	return {
		status: checked ? normal.status : 'estimate',
		value: Math.ceil(normal.value * mutations[animal.mutation]!.multiplier)
	};
}

/** Every rating point costs the same, whatever the animal's age and size. For Acrocanthosaurus that's about $6.24. */
function normalCost(species: Costed, animal: Animal, mutations: Shared['mutations']): Result {
	const seen = measured(species, animal, 'cost');
	if (seen) return seen;
	const price = pricePerPoint(species, animal.sex);
	const points = rating(species, animal, mutations);
	if (!price) return pending('no-data');
	if (points.status === 'pending') return points;
	return { status: price.agreed ? points.status : 'estimate', value: Math.round(points.value * price.value) };
}

/** The price that explains every measured animal. The game shows whole dollars, so each one only narrows it down. */
function pricePerPoint(species: Costed, sex: Sex) {
	const animals = measuredAges(species, sex).flatMap(({ smallest, largest }) =>
		[smallest, largest].flatMap(({ rating, cost }) => (rating && cost ? [{ rating, cost }] : []))
	);
	if (!animals.length) return undefined;
	const from = Math.max(...animals.map((a) => (a.cost - 0.5) / a.rating));
	const to = Math.min(...animals.map((a) => (a.cost + 0.5) / a.rating));
	return { value: (from + to) / 2, agreed: animals.length > 1 && from <= to };
}
