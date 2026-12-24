import { forSex, type Range, type Sex, type Species } from '../data/merge.ts';
import { between, decimals } from '../numbers.ts';
import { pending, type Animal, type Result } from './types.ts';

type Measured = Pick<Species, 'size' | 'growth' | 'checkedIn'>;
type End = 'smallest' | 'largest';
export type Age = ReturnType<typeof measuredAges>[number];
export type SizeMeasure = 'length' | 'height' | 'weight';

/** Every age measured in the game, from youngest to oldest. Adult sizes are the ones the Paleopedia shows. */
export function measuredAges(species: Measured, sex: Sex) {
	const ages = forSex(species.growth, sex) ?? [];
	const younger = ages.filter((age) => age.maturity < 100);
	const adult = ages.find((age) => age.maturity === 100);
	const size = forSex(species.size, sex);
	const sizes = (i: 0 | 1) => ({ length: size?.length?.[i], height: size?.height?.[i], weight: size?.weight?.[i] });
	return [
		...younger.map((age) => ({ maturity: age.maturity, smallest: { ...age.smallest }, largest: { ...age.largest } })),
		{ maturity: 100, smallest: { ...adult?.smallest, ...sizes(0) }, largest: { ...adult?.largest, ...sizes(1) } }
	];
}

/** What the game itself showed for exactly this animal, if it was written down. */
export function measured(
	species: Measured,
	{ sex, maturity, size }: Animal,
	value: SizeMeasure | 'rating' | 'cost'
): Exclude<Result, { status: 'pending' }> | undefined {
	const age = measuredAges(species, sex).find((a) => a.maturity === maturity);
	const seen = (size === 0 ? age?.smallest : size === 1 ? age?.largest : undefined)?.[value];
	return seen === undefined ? undefined : { status: species.checkedIn ? 'confirmed' : 'estimate', value: seen };
}

/** A value of the smallest or the largest animal at any age, on a straight line between the closest known ages. */
export function along(ages: Age[], end: End, maturity: number, value: (animal: Age[End]) => number | undefined) {
	const known = ages.flatMap((age) => {
		const found = value(age[end]);
		return found === undefined ? [] : [{ maturity: age.maturity, animal: age[end], value: found }];
	});
	const next = known.findIndex((point) => point.maturity >= maturity);
	const older = known[next];
	const younger = older?.maturity === maturity ? older : known[next - 1];
	if (!older || !younger) return undefined;
	const position = older === younger ? 0 : (maturity - younger.maturity) / (older.maturity - younger.maturity);
	return { value: between(younger.value, older.value, position), closest: [younger, older] };
}

/**
 * The length, height or weight of an animal of any age and size.
 *
 * What wasn't measured is on a straight line between the closest measurements, with as many decimals as they have.
 * For the weight, that line goes between their cube roots, because weight grows in three directions.
 *
 * But at some ages, animals suddenly get much heavier for their length. Acrocanthosaurus does between
 * 10% and 25% maturity, and again around 75%. A weight near one of those would be a wild guess, so none is given.
 */
export function sizeAt(species: Measured, animal: Animal, measure: SizeMeasure): Result {
	const seen = measured(species, animal, measure);
	if (seen) return seen;

	const ages = measuredAges(species, animal.sex);
	const power = measure === 'weight' ? 3 : 1;
	const ends: End[] = animal.size === 0 ? ['smallest'] : animal.size === 1 ? ['largest'] : ['smallest', 'largest'];
	const lines = ends.map((end) =>
		along(ages, end, animal.maturity, (a) => a[measure] && a[measure] ** (1 / power))
	);
	const [first, last] = [lines[0], lines.at(-1)];
	if (!first || !last) return pending('no-data');

	if (measure === 'weight') {
		const builds = ends.flatMap((end, i) =>
			lines[i]!.closest.map(({ maturity, value }) => {
				const length = along(ages, end, maturity, (a) => a.length)?.value;
				return length ? value / length : NaN;
			})
		);
		if (builds.some(Number.isNaN)) return pending('no-data');
		if (Math.max(...builds) > 1.1 * Math.min(...builds)) return pending('weight-jump');
	}

	const digits = [...first.closest, ...last.closest].map((point) => decimals(point.animal[measure]!));
	const exact = between(first.value, last.value, animal.size) ** power;
	return { status: 'estimate', value: Number(exact.toFixed(Math.max(measure === 'weight' ? 0 : 1, ...digits))) };
}

/** From the smallest animal of an age to the largest. */
export function sizeRange(species: Measured, sex: Sex, maturity: number, measure: SizeMeasure): Result<Range> {
	const smallest = sizeAt(species, { sex, maturity, size: 0 }, measure);
	const largest = sizeAt(species, { sex, maturity, size: 1 }, measure);
	if (smallest.status === 'pending') return smallest;
	if (largest.status === 'pending') return largest;
	const confirmed = smallest.status === 'confirmed' && largest.status === 'confirmed';
	return { status: confirmed ? 'confirmed' : 'estimate', value: [smallest.value, largest.value] };
}

/** How large an animal is for its age, from 0 to 1, judging by its weight. */
export function sizeFromWeight(species: Measured, animal: Animal, weight: number) {
	const [smallest, middle, largest] = [0, 0.5, 1].map((size) => sizeAt(species, { ...animal, size }, 'weight'));
	if (smallest!.status === 'pending' || middle!.status === 'pending' || largest!.status === 'pending') return undefined;
	const [from, to] = [Math.cbrt(smallest!.value), Math.cbrt(largest!.value)];
	return (Math.cbrt(weight) - from) / (to - from);
}
