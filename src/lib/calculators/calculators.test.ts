import { describe, expect, it } from 'vitest';
import { readData } from '../data/files.ts';
import type { Range } from '../data/merge.ts';
import { cost } from './cost.ts';
import { exhibitSize } from './exhibit.ts';
import { measuredAges, sizeAt, sizeFromWeight, sizeRange } from './growth.ts';
import { rating } from './rating.ts';
import { socialGroups } from './social.ts';
import type { Animal, Result } from './types.ts';

const { shared, species } = readData();
const { mutations } = shared;
const acro = species.find((s) => s.id === 'acrocanthosaurus-atokensis')!;
const sexes = ['male', 'female'] as const;

const numberIn = (result: Result) => (result.status === 'pending' ? undefined : result.value);

describe.each(species.filter((s) => s.growth))('$scientificName gives back every measured value', (animal) => {
	const animals = sexes.flatMap((sex) =>
		measuredAges(animal, sex).flatMap(({ maturity, smallest, largest }) => [
			{ sex, maturity, size: 0, ...smallest },
			{ sex, maturity, size: 1, ...largest }
		])
	);
	it.each(animals)('$sex, $maturity% maturity, size $size', ({ sex, maturity, size, ...seen }) => {
		const subject: Animal = { sex, maturity, size };
		if (seen.rating !== undefined)
			expect(rating(animal, subject, mutations)).toEqual({ status: 'confirmed', value: seen.rating });
		if (seen.cost !== undefined) expect(cost(animal, subject, mutations)).toEqual({ status: 'confirmed', value: seen.cost });
		for (const measure of ['length', 'height', 'weight'] as const) {
			if (seen[measure] === undefined) continue;
			const result = sizeAt(animal, subject, measure);
			expect(result.status).toBe('confirmed');
			expect(numberIn(result)).toBeCloseTo(seen[measure]);
		}
	});
});

describe.each(species.filter((s) => s.checks))('$scientificName matches what else the game showed', (animal) => {
	it.each(animal.checks!.animals ?? [])('animal %o', (check) => {
		for (const sex of check.sex ? [check.sex] : sexes) {
			const subject: Animal = { sex, maturity: check.maturity, size: 0, mutation: check.mutation };
			subject.size =
				check.size === 'smallest' ? 0 : check.size === 'largest' ? 1 : sizeFromWeight(animal, subject, check.weight!)!;
			if (check.rating !== undefined) expect(rating(animal, subject, mutations)).toMatchObject({ value: check.rating });
			if (check.cost !== undefined) expect(cost(animal, subject, mutations)).toMatchObject({ value: check.cost });
		}
	});

	it.each(animal.checks!.groups ?? [])('group %o', (check) => {
		if (check.exhibit !== undefined) expect(exhibitSize(animal, check)).toMatchObject({ value: check.exhibit });
		const social = socialGroups(animal, check, shared['group-types']);
		if (check.groups !== undefined) expect(social).toMatchObject({ value: { groups: check.groups } });
		if (check.nomads !== undefined) expect(social).toMatchObject({ value: { nomads: check.nomads } });
	});
});

describe('Acrocanthosaurus', () => {
	const male = (maturity: number, size: number, mutation?: string): Animal => ({ sex: 'male', maturity, size, mutation });
	const adult = (size: number, mutation?: string) => male(100, size, mutation);

	it('has its Base Rating halfway between the smallest and the largest adult', () => {
		expect(rating(acro, adult(0.5), mutations)).toMatchObject({ value: acro.management!.baseRating });
	});

	it('multiplies both the rating and the cost for a mutation, rounding up', () => {
		const both = (mutation: string) => [rating, cost].map((f) => numberIn(f(acro, adult(1, mutation), mutations)));
		expect(both('albinism')).toEqual([7570, 47246]);
		expect(both('melanism')).toEqual([9463, 59058]); // 9,462.5 and 59,057.5
		expect(both('leucism')).toEqual([11355, 70869]);
	});

	it('only estimates the cost of mutated animals until one has been checked', () => {
		expect(cost(acro, adult(1, 'albinism'), mutations).status).toBe('estimate');
		const seen = { maturity: 100, size: 'largest' as const, mutation: 'albinism', cost: 47246 };
		const checked = { ...acro, checks: { animals: [seen] } };
		expect(cost(checked, adult(1, 'albinism'), mutations).status).toBe('confirmed');
		expect(cost(checked, male(60, 1, 'albinism'), mutations).status).toBe('estimate');
	});

	it.each([
		['rating', (a: Animal) => rating(acro, a, mutations)],
		['cost', (a: Animal) => cost(acro, a, mutations)],
		['length', (a: Animal) => sizeAt(acro, a, 'length')],
		['height', (a: Animal) => sizeAt(acro, a, 'height')]
	])('never gives a lower %s to an older or larger animal', (_, calculate) => {
		for (const size of [0, 0.25, 0.5, 1]) {
			let last = 0;
			for (let maturity = 0; maturity <= 100; maturity++) {
				const value = numberIn(calculate(male(maturity, size)))!;
				expect(value).toBeGreaterThanOrEqual(last);
				if (size) expect(value).toBeGreaterThanOrEqual(numberIn(calculate(male(maturity, 0)))!);
				last = value;
			}
		}
	});

	it('calls everything between measured ages an estimate', () => {
		const at40 = male(40, 1);
		for (const result of [rating(acro, at40, mutations), cost(acro, at40, mutations), sizeAt(acro, at40, 'weight')])
			expect(result.status).toBe('estimate');
	});

	it('gives no weight where it jumps between two measured animals', () => {
		const known = (maturity: number, size: number) => sizeAt(acro, male(maturity, size), 'weight').status !== 'pending';
		expect([5, 10, 25, 40, 50, 75, 90, 95].map((m) => known(m, 0) && known(m, 1))).not.toContain(false);
		expect([11, 24].flatMap((m) => [known(m, 0), known(m, 1)])).not.toContain(true);
		// At 75%, the smallest still has the build of a younger animal, and the largest that of an adult.
		expect([known(74, 0), known(76, 0)]).toEqual([true, false]);
		expect([known(74, 1), known(76, 1)]).toEqual([false, true]);
		expect(known(75, 0.5)).toBe(false);
		expect(sizeRange(acro, 'male', 80, 'weight')).toEqual({ status: 'pending', reason: 'weight-jump' });
	});

	it('works out the size of an animal from its weight, at any age', () => {
		expect(sizeFromWeight(acro, male(30, 0), 155)).toBeCloseTo(0);
		expect(sizeFromWeight(acro, male(30, 0), 206)).toBeCloseTo(1);
		expect(sizeFromWeight(acro, male(80, 0), 2500)).toBeUndefined();
	});

	it('gives the range of sizes at an age', () => {
		expect(sizeRange(acro, 'female', 50, 'length')).toEqual({ status: 'confirmed', value: [5.3, 6] satisfies Range });
		expect(sizeRange(acro, 'female', 100, 'length')).toEqual({ status: 'confirmed', value: [10.3, 11.9] satisfies Range });
	});

	it('adds up exhibit space for larger groups', () => {
		expect(exhibitSize(acro, { males: 0, females: 0 })).toMatchObject({ value: 0 });
		expect(exhibitSize(acro, { males: 1, females: 0 })).toMatchObject({ value: 3200 });
		expect(exhibitSize(acro, { males: 0, females: 1 })).toMatchObject({ value: 4000 });
		expect(exhibitSize(acro, { males: 3, females: 2 })).toMatchObject({ value: 3200 + 2 * 3040 + 4000 + 3800 });
	});
});

describe('A species that is nothing like Acrocanthosaurus', () => {
	const animal = (maturity: number, size: number): Animal => ({ sex: 'female', maturity, size });

	it('keeps its measured ratings and costs, even if no pattern fits them', () => {
		const odd = {
			checkedIn: 'Update 18',
			size: { both: { length: [4, 5] as Range } },
			growth: {
				both: [
					{ maturity: 0, smallest: { rating: 1000, cost: 900, length: 0.5 }, largest: { rating: 1100, cost: 2000, length: 0.6 } },
					{ maturity: 50, smallest: { length: 1 }, largest: { length: 1.2 } },
					{ maturity: 100, smallest: { rating: 2001, cost: 7000 }, largest: { rating: 2502, cost: 9000 } }
				]
			}
		};
		expect(rating(odd, animal(100, 0), mutations)).toEqual({ status: 'confirmed', value: 2001 });
		expect(cost(odd, animal(0, 1), mutations)).toEqual({ status: 'confirmed', value: 2000 });
		expect(cost(odd, animal(100, 0), mutations)).toEqual({ status: 'confirmed', value: 7000 });
		// Its newborns have far more points per metre than its adults, so the lengths at 50% say nothing about the rating.
		expect(rating(odd, animal(50, 0), mutations)).toEqual({ status: 'estimate', value: 1501 });
	});

	it('can be tiny', () => {
		const tiny = {
			checkedIn: 'Update 18',
			size: { both: { length: [0.35, 0.5] as Range, weight: [0.4, 1.15] as Range } },
			growth: { both: [{ maturity: 0, smallest: { length: 0.1, weight: 0.01 }, largest: { length: 0.15, weight: 0.03 } }] }
		};
		expect(sizeRange(tiny, 'female', 100, 'weight')).toEqual({ status: 'confirmed', value: [0.4, 1.15] });
		expect(sizeRange(tiny, 'female', 40, 'length')).toEqual({ status: 'estimate', value: [0.2, 0.29] });
		expect(sizeRange(tiny, 'female', 40, 'weight')).toEqual({ status: 'estimate', value: [0.08, 0.22] });
	});

	it('gets no weight between ages without knowing its length, because a jump would go unnoticed', () => {
		const growth = { both: [{ maturity: 0, smallest: { weight: 5 }, largest: { weight: 6 } }] };
		const unknown = { size: { both: { weight: [900, 1200] as Range } }, growth };
		expect(sizeAt(unknown, animal(50, 0), 'weight')).toEqual({ status: 'pending', reason: 'no-data' });
	});
});

describe('A species that was not checked in the game', () => {
	const unchecked = { ...acro, checks: undefined, checkedIn: undefined };
	const pair = { males: 1, females: 1 };
	const animal: Animal = { sex: 'male', maturity: 100, size: 0 };

	it('never gets a confirmed result', () => {
		expect(exhibitSize(acro, pair)).toEqual({ status: 'confirmed', value: 7200 });
		expect(exhibitSize(unchecked, pair)).toEqual({ status: 'estimate', value: 7200 });
		expect(socialGroups(acro, pair, shared['group-types'])).toMatchObject({ status: 'confirmed' });
		expect(socialGroups(unchecked, pair, shared['group-types'])).toMatchObject({ status: 'estimate' });
		expect(rating(unchecked, animal, mutations)).toEqual({ status: 'estimate', value: 3255 });
		expect(cost(unchecked, animal, mutations)).toEqual({ status: 'estimate', value: 20315 });
		expect(sizeAt(unchecked, animal, 'length')).toEqual({ status: 'estimate', value: 10.3 });
	});

	it('gets no numbers that were not measured', () => {
		const bare = { size: acro.size };
		const young = { ...animal, maturity: 50 };
		const none = { status: 'pending', reason: 'no-data' };
		expect(rating(bare, animal, mutations)).toEqual(none);
		expect(cost(bare, animal, mutations)).toEqual(none);
		expect(sizeAt(bare, young, 'length')).toEqual(none);
		expect(sizeAt({}, animal, 'weight')).toEqual(none);
	});
});

it('leaves grouping pending for species that form herds, instead of guessing', () => {
	const herd = { social: { groupType: 'herd' } };
	const types = { herd: { name: 'Herd', formsGroups: true } };
	expect(socialGroups(herd, { males: 2, females: 8 }, types)).toEqual({ status: 'pending', reason: 'grouping-rules' });
});
