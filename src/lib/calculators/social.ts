import type { Species } from '../data/merge.ts';
import type { Shared } from '../data/schema.ts';
import { pending, type Population, type Result } from './types.ts';

/**
 * Expected Social Groups and Expected Nomads.
 *
 * Only species that form no groups are covered so far: every animal is a nomad.
 * How the game shares out the animals of herd species isn't known yet, so those stay pending.
 */
export function socialGroups(
	species: Pick<Species, 'social' | 'checks'>,
	{ males, females }: Population,
	groupTypes: Shared['group-types']
): Result<{ groups: number; nomads: number }> {
	const type = species.social?.groupType;
	if (!type) return pending('no-data');
	if (groupTypes[type]!.formsGroups) return pending('grouping-rules');

	const checked = species.checks?.groups?.some((group) => group.nomads !== undefined);
	return { status: checked ? 'confirmed' : 'estimate', value: { groups: 0, nomads: males + females } };
}
