import { describe, expect, it } from 'vitest';
import { readData } from '../data/files.ts';
import { cost } from './cost.ts';
import { exhibitSize } from './exhibit.ts';
import { rating } from './rating.ts';
import { adultMeasurements, sizeFromWeight } from './size.ts';
import { socialGroups } from './social.ts';
import type { Animal } from './types.ts';

const { shared, species } = readData();
const { mutations } = shared;
const acro = species.find((s) => s.id === 'acrocanthosaurus-atokensis')!;

describe.each(species.filter((s) => s.checks))('$scientificName matches what the game showed', (animal) => {
	it.each(animal.checks!.animals ?? [])('animal %o', (check) => {
		for (const sex of check.sex ? [check.sex] : (['male', 'female'] as const)) {
			const size =
				check.size === 'smallest' ? 0 : check.size === 'largest' ? 1 : sizeFromWeight(animal, sex, check.weight!)!;
			const subject: Animal = { sex, maturity: check.maturity, size, mutation: check.mutation };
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
	const adult = (size: number, mutation?: string): Animal => ({ sex: 'male', maturity: 100, size, mutation });

	it('has the measured ratings at both extremes, and its Base Rating halfway', () => {
		expect(rating(acro, adult(0), mutations)).toEqual({ status: 'confirmed', value: 3255 });
		expect(rating(acro, adult(1), mutations)).toEqual({ status: 'confirmed', value: 3785 });
		expect(rating(acro, adult(0.5), mutations)).toMatchObject({ value: acro.management!.baseRating });
	});

	it('multiplies the rating for a mutation and rounds up', () => {
		expect(rating(acro, adult(1, 'albinism'), mutations)).toMatchObject({ value: 7570 });
		expect(rating(acro, adult(1, 'melanism'), mutations)).toMatchObject({ value: 9463 }); // 9,462.5
		expect(rating(acro, adult(1, 'leucism'), mutations)).toMatchObject({ value: 11355 });
	});

	it.each([
		[0, 0, 3005],
		[0, 1, 3089],
		[30, 0, 7558],
		[30, 1, 8282],
		[100, 0, 20315],
		[100, 1, 23623]
	])('costs what the game showed at %i%% maturity and size %i', (maturity, size, value) => {
		for (const sex of ['male', 'female'] as const)
			expect(cost(acro, { sex, maturity, size }, mutations)).toEqual({ status: 'confirmed', value });
	});

	it('labels a cost between measured points as an estimate', () => {
		expect(cost(acro, { sex: 'male', maturity: 60, size: 0.5 }, mutations)).toMatchObject({ status: 'estimate' });
		expect(cost(acro, adult(0.5), mutations)).toMatchObject({ status: 'estimate' });
	});

	it('gives no number where the rule is unknown', () => {
		expect(rating(acro, { sex: 'male', maturity: 30, size: 1 }, mutations)).toEqual({ status: 'pending', reason: 'young-rating' });
		expect(cost(acro, adult(1, 'leucism'), mutations)).toEqual({ status: 'pending', reason: 'mutation-cost' });
	});

	it('adds up exhibit space for larger groups', () => {
		expect(exhibitSize(acro, { males: 0, females: 0 })).toMatchObject({ value: 0 });
		expect(exhibitSize(acro, { males: 1, females: 0 })).toMatchObject({ value: 3200 });
		expect(exhibitSize(acro, { males: 0, females: 1 })).toMatchObject({ value: 4000 });
		expect(exhibitSize(acro, { males: 3, females: 2 })).toMatchObject({ value: 3200 + 2 * 3040 + 4000 + 3800 });
	});

	it('gives the listed measurements at both extremes', () => {
		expect(adultMeasurements(acro, 'male', 0).weight).toBeCloseTo(4640);
		expect(adultMeasurements(acro, 'male', 1).weight).toBeCloseTo(7290);
		expect(adultMeasurements(acro, 'female', 1)).toMatchObject({ length: 11.9, height: 4.6 });
	});
});

it('only calls a result confirmed for species that were checked in the game', () => {
	const unchecked = { ...acro, checks: undefined };
	const pair = { males: 1, females: 1 };
	expect(exhibitSize(acro, pair)).toEqual({ status: 'confirmed', value: 7200 });
	expect(exhibitSize(unchecked, pair)).toEqual({ status: 'estimate', value: 7200 });
	expect(socialGroups(acro, pair, shared['group-types'])).toMatchObject({ status: 'confirmed' });
	expect(socialGroups(unchecked, pair, shared['group-types'])).toMatchObject({ status: 'estimate' });
	expect(rating(unchecked, { sex: 'male', maturity: 100, size: 0.5 }, mutations)).toMatchObject({ status: 'estimate' });
});

it('leaves grouping pending for species that form herds, instead of guessing', () => {
	const herd = { social: { groupType: 'herd' } };
	const types = { herd: { name: 'Herd', formsGroups: true } };
	expect(socialGroups(herd, { males: 2, females: 8 }, types)).toEqual({ status: 'pending', reason: 'grouping-rules' });
});
