import { forSex, type Species } from '../data/merge.ts';
import { pending, type Population, type Result } from './types.ts';

/**
 * Expected Exhibit Size in square metres. The first animal of each sex needs the full amount,
 * and every other animal of that sex adds the lower one.
 */
export function exhibitSize(species: Pick<Species, 'habitat' | 'checks'>, { males, females }: Population): Result {
	const male = forSex(species.habitat?.space, 'male');
	const female = forSex(species.habitat?.space, 'female');
	if (!male || !female) return pending('no-data');

	const space = (count: number, { first, next }: { first: number; next: number }) =>
		count > 0 ? first + (count - 1) * next : 0;
	const checked = species.checks?.groups?.some((group) => group.exhibit !== undefined);
	return { status: checked ? 'confirmed' : 'estimate', value: space(males, male) + space(females, female) };
}
