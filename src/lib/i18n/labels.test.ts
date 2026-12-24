import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { readData } from '../data/files.ts';

const { labels } = readData();
const source = readdirSync('src', { recursive: true, encoding: 'utf8' })
	.filter((file) => /\.(ts|svelte)$/.test(file) && !file.includes('.test.'))
	.map((file) => readFileSync(`src/${file}`, 'utf8'))
	.join('\n');

const groups = [...new Set(Object.keys(labels).map((key) => key.split('.')[0]))].join('|');
/** Labels written out in full, such as 'browse.search'. */
const whole = new Set([...source.matchAll(new RegExp(`['"\`]((?:${groups})\\.[a-z0-9.-]+)['"\`]`, 'g'))].map((m) => m[1]!));
/** Labels put together from a group and something else, such as `sort.${name}`. */
const partial = [...source.matchAll(new RegExp(`\`((?:${groups})\\.(?:[a-z-]+[.-])*)\\$\\{`, 'g'))].map((m) => m[1]!);

it('has a text for every label the site uses', () => {
	expect([...whole].filter((key) => !(key in labels) && !(`${key}.other` in labels))).toEqual([]);
});

it('has no labels that the site never uses', () => {
	const used = (key: string) => whole.has(key.replace(/\.(one|other)$/, '')) || partial.some((prefix) => key.startsWith(prefix));
	expect(Object.keys(labels).filter((key) => !used(key))).toEqual([]);
});
