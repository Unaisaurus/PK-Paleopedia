import { createContext } from 'svelte';
import labelFile from '#data/labels.yaml';
import { shared, type Dictionary, type Range } from '../data/index.ts';
import { flattenLabels } from '../data/tree.ts';
import { decimals } from '../numbers.ts';

export const languages = { en: 'English', eu: 'Euskara' } as const;
export type Lang = keyof typeof languages;
export const isLang = (value: string): value is Lang => Object.hasOwn(languages, value);

/** Browsers often don't include Basque number rules. German writes numbers the same way (3.520 and 10,3). */
const numberFormat = { en: 'en', eu: 'de' } as const;

const labels = flattenLabels(labelFile);

/** The Basque texts are only downloaded when they're needed. */
export const loadTexts = async (lang: Lang): Promise<Record<string, string>> =>
	lang === 'eu' ? (await import('#translations/basque.csv')).default : {};

/**
 * All text goes through here. English lives next to the data, and Basque comes from
 * translations/basque.csv. Anything without a Basque text is shown in English.
 */
export class I18n {
	#source: () => { lang: Lang; basque: Record<string, string> };

	constructor(source: () => { lang: Lang; basque: Record<string, string> }) {
		this.#source = source;
	}

	get lang() {
		return this.#source().lang;
	}

	text(id: string, english: string) {
		return this.#source().basque[id] ?? english;
	}

	/** Text that belongs to the website. {name} is replaced by values.name. */
	label(key: string, values: Record<string, string | number> = {}) {
		const english = labels[key];
		if (english === undefined) throw new Error(`data/labels.yaml has no text for "${key}"`);
		return this.text(`labels.${key}`, english).replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match));
	}

	/** A label with separate forms for one and for several. */
	count(key: string, n: number) {
		return this.label(`${key}.${n === 1 ? 'one' : 'other'}`, { n: this.number(n) });
	}

	/** The name of something in a dictionary. */
	term(dictionary: Dictionary, id: string): string;
	term(dictionary: Dictionary, id: string | undefined): string | undefined;
	term(dictionary: Dictionary, id: string | undefined) {
		return id && this.text(`${dictionary}.${id}.name`, shared[dictionary][id]!.name);
	}

	terms(dictionary: Dictionary, ids: string[] | undefined) {
		return ids?.length ? this.list(ids.map((id) => this.term(dictionary, id))) : undefined;
	}

	/** The explanation that goes with something in a dictionary, if there is one. */
	description(dictionary: 'traits' | 'group-types' | 'mating-systems' | 'ailments', id: string) {
		const english = shared[dictionary][id]?.description;
		return english && this.text(`${dictionary}.${id}.description`, english);
	}

	speciesName(species: { id: string; scientificName: string; name?: string }) {
		return species.name ? this.text(`species.${species.id}.name`, species.name) : species.scientificName;
	}

	number(n: number, digits = decimals(n)) {
		return new Intl.NumberFormat(numberFormat[this.lang], {
			minimumFractionDigits: digits,
			maximumFractionDigits: digits
		}).format(n);
	}

	/**
	 * A number or a range with its unit, such as "10.3–11.9 m". Never breaks across lines.
	 * It gets as many decimals as the numbers have, but at least "digits".
	 */
	unit(unit: string, value: number | Range, digits?: number): string;
	unit(unit: string, value: number | Range | undefined, digits?: number): string | undefined;
	unit(unit: string, value: number | Range | undefined, digits = 0) {
		if (value === undefined) return undefined;
		const [from, to] = typeof value === 'number' ? [value, value] : value;
		digits = Math.max(digits, decimals(from), decimals(to));
		const n = from === to ? this.number(from, digits) : `${this.number(from, digits)}–${this.number(to, digits)}`;
		return this.label(`unit.${unit}`, { n }).replaceAll(' ', '\u00a0');
	}

	/** A plain number or range, without a unit. */
	range([from, to]: Range) {
		return from === to ? this.number(from) : `${this.number(from)}–${this.number(to)}`;
	}

	list(items: string[]) {
		return items.join(', ');
	}

	compare(a: string, b: string) {
		return a.localeCompare(b, this.lang);
	}
}

export const [getI18n, setI18n] = createContext<I18n>();
