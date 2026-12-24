import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readData } from './files.ts';

/** A copy of the data folder to make mistakes in. */
let root: string;
beforeAll(() => {
	root = mkdtempSync(join(tmpdir(), 'pk-paleopedia-'));
});
afterAll(() => rmSync(root, { recursive: true }));

function mistake(right: string, wrong: string) {
	cpSync('data', join(root, 'data'), { recursive: true });
	const file = join(root, 'data/species/acrocanthosaurus-atokensis.yaml');
	const content = readFileSync(file, 'utf8');
	expect(content.split(right)).toHaveLength(2);
	writeFileSync(file, content.replace(right, wrong));
	return () => readData({ root });
}

describe('a mistake in the data', () => {
	it.each([
		['a mistyped ID', 'tropical, wetland', 'tropicl, wetland', 'habitat → biomes → item 1: "tropicl" isn\'t in the biomes list. Did you mean "tropical"?'],
		['a unit', 'weight: 1210', 'weight: 1.21 t', 'growth → both → maturity 75 → smallest → weight: write a plain number'],
		['a decimal comma', 'length: 7.6', 'length: 7,6', 'growth → both → maturity 75 → smallest: there is a comma inside a number'],
		['a comma for the thousands', 'cost: 20315', 'cost: 20,315', 'maturity 100 → smallest: there is a comma inside a number'],
		['a dot for the thousands', 'cost: 20315', 'cost: 20.315', 'maturity 100 → smallest → cost: write a whole number'],
		['commas in a range', 'clutch: [6, 12]', 'clutch: [6,000, 12,000]', 'breeding → clutch: write two plain numbers'],
		['a colon in a text', '- Each side of its upper jaw', '- Careful: each side of its upper jaw', 'inside "quotes" if it has a colon in it'],
		['ages out of order', 'maturity: 25', 'maturity: 5', 'growth → both: list the ages from youngest to oldest'],
		['a broken file', 'tropical, wetland, coastal]', 'tropical, wetland, coastal', 'data/species/acrocanthosaurus-atokensis.yaml: Flow sequence']
	])('explains %s', (_, right, wrong, message) => {
		expect(mistake(right, wrong)).toThrow(message);
	});

	it('is not leaving out what was never measured', () => {
		expect(mistake('      largest: { length: 10.6, height: 4.1, weight: 5140 }\n', '')).not.toThrow();
	});
});
