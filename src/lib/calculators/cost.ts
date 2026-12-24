import { forSex, type Species } from '../data/merge.ts';
import type { Shared } from '../data/schema.ts';
import { rating } from './rating.ts';
import { between, pending, type Animal, type Result } from './types.ts';

/**
 * Not the game's own formula yet. It returns the measured cost at every measured point, and in between:
 * - adults cost a fixed price per rating point (both measured Acrocanthosaurus adults cost $6.2412 per point)
 * - younger animals follow a straight line from one measured age to the next
 *
 * More measured ages in a species file make it more accurate without any change here.
 */
export function cost(
	species: Pick<Species, 'calculator' | 'checks'>,
	animal: Animal,
	mutations: Shared['mutations']
): Result {
	const points = forSex(species.calculator?.cost, animal.sex);
	if (!points) return pending('no-data');
	if (animal.mutation) return pending('mutation-cost');

	const next = points.findIndex((p) => p.maturity >= animal.maturity);
	const older = points[next];
	const younger = older?.maturity === animal.maturity ? older : points[next - 1];
	if (!older || !younger) return pending('no-data');

	const measured = older === younger && (animal.size === 0 || animal.size === 1);
	const status = measured ? 'confirmed' : 'estimate';

	const ends = forSex(species.calculator?.adultRating, animal.sex);
	const adult = rating(species, animal, mutations);
	if (animal.maturity === 100 && ends && adult.status !== 'pending') {
		const pricePerPoint = (older.smallest + older.largest) / (ends.smallest + ends.largest);
		return { status, value: Math.round(adult.value * pricePerPoint) };
	}

	const age = older === younger ? 0 : (animal.maturity - younger.maturity) / (older.maturity - younger.maturity);
	const smallest = between(younger.smallest, older.smallest, age);
	const largest = between(younger.largest, older.largest, age);
	return { status, value: Math.round(between(smallest, largest, animal.size)) };
}
