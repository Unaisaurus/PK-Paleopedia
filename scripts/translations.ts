/**
 * npm run translations
 *
 * Refreshes translations/basque.csv, the sheet with every text on the site. It adds new texts, updates the
 * English, and points out where the English changed after it was translated. It never deletes a translation.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import Papa from 'papaparse';
import { readData } from '../src/lib/data/files.ts';

const SHEET = 'translations/basque.csv';
const CHANGED = 'The English has changed. Please check the Basque, then clear this note.';
const UNUSED = 'No longer used on the site.';

interface Row {
	ID: string;
	Where: string;
	English: string;
	Basque: string;
	Note: string;
}

const { shared, species, labels } = readData({ samples: false });

/** Every text on the site, with the same IDs that I18n looks them up by. */
const texts = new Map<string, { where: string; english: string }>();
const add = (id: string, where: string, english: string | undefined) => {
	if (english) texts.set(id, { where, english: english.trim() });
};

for (const [key, english] of Object.entries(labels)) add(`labels.${key}`, 'Website', english);

for (const [dictionary, entries] of Object.entries(shared)) {
	const where = dictionary.charAt(0).toUpperCase() + dictionary.slice(1).replaceAll('-', ' ');
	for (const [id, entry] of Object.entries<{ name: string; description?: string; treatment?: string }>(entries)) {
		add(`${dictionary}.${id}.name`, where, entry.name);
		add(`${dictionary}.${id}.description`, where, entry.description);
		add(`${dictionary}.${id}.treatment`, where, entry.treatment);
	}
}

for (const animal of species) {
	const text = (id: string, english: string | undefined) =>
		add(`species.${animal.id}.${id}`, animal.scientificName, english);
	text('name', animal.name);
	text('biography', animal.biography);
	for (const skin of animal.skins) text(`skins.${skin.id}`, skin.name);
	animal.nigel?.forEach((quote, i) => text(`nigel.${i + 1}`, quote));
	for (const picture of animal.gallery ?? []) text(`gallery.${picture.id}`, picture.name);
}

const old = new Map(
	Papa.parse<Row>(readFileSync(SHEET, 'utf8'), { header: true, skipEmptyLines: 'greedy' }).data.map((row) => [row.ID, row])
);

const rows: Row[] = [...texts].map(([ID, { where, english }]) => {
	const before = old.get(ID);
	const Basque = before?.Basque ?? '';
	const changed = Basque && before && before.English !== english;
	const note = before?.Note === UNUSED ? '' : (before?.Note ?? '');
	return { ID, Where: where, English: english, Basque, Note: changed ? CHANGED : note };
});
// Translations whose text is gone stay at the end, in case it comes back under another ID.
for (const [ID, row] of old) if (!texts.has(ID) && row.Basque) rows.push({ ...row, Note: UNUSED });

writeFileSync(SHEET, Papa.unparse(rows, { newline: '\n' }) + '\n');

const added = [...texts.keys()].filter((id) => !old.has(id)).length;
const translated = rows.filter((row) => row.Basque && row.Note !== UNUSED).length;
const check = rows.filter((row) => row.Note === CHANGED).length;
console.log(`${texts.size} texts: ${translated} translated, ${added} new.${check ? ` ${check} to check again.` : ''}`);
