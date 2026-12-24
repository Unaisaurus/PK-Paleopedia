/** Reads and checks the data folder from disk. Used by the build, the tests and the scripts, never by the browser. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import type { z } from 'zod';
import { fileId, isSample, mergeShared, type Species } from './merge.ts';
import { sharedSchema, speciesSchema, type Shared } from './schema.ts';
import { ancestry, flattenLabels } from './tree.ts';

export interface SiteData {
	shared: Shared;
	species: Species[];
	labels: Record<string, string>;
}

function readFolder(root: string, folder: string) {
	const path = join(root, folder);
	if (!existsSync(path)) return {};
	const files = readdirSync(path).filter((name) => name.endsWith('.yaml'));
	return Object.fromEntries(
		files.sort().map((name) => [`/${folder}/${name}`, parse(readFileSync(join(path, name), 'utf8')) as unknown])
	);
}

/** Throws one readable message that lists every problem found. */
export function readData({ root = process.cwd(), samples = true } = {}): SiteData {
	const folders = (name: string) => ({
		...readFolder(root, `data/${name}`),
		...(samples ? readFolder(root, `data/samples/${name}`) : {})
	});
	const problems: string[] = [];
	const report = (file: string, error: z.ZodError) =>
		problems.push(...error.issues.map((i) => `${file}: ${i.path.join('.') || 'file'}: ${i.message}`));

	const merged = mergeShared(folders('shared'));
	const parsed = sharedSchema.safeParse(merged);
	if (!parsed.success) {
		report('data/shared', parsed.error);
		throw new Error(describe(problems));
	}
	const shared = parsed.data;

	for (const [id, clade] of Object.entries(shared.clades)) {
		if (clade.parent && !Object.hasOwn(shared.clades, clade.parent))
			problems.push(`data/shared/clades.yaml: ${id}: its parent "${clade.parent}" doesn't exist`);
		else if (ancestry(shared.clades, id).length > 50) problems.push(`data/shared/clades.yaml: ${id} is its own ancestor`);
	}
	for (const [id, trait] of Object.entries(shared.traits))
		if (!Object.hasOwn(shared['trait-categories'], trait.category))
			problems.push(`data/shared/traits.yaml: ${id}: unknown category "${trait.category}"`);
	for (const [id, ailment] of Object.entries(shared.ailments)) {
		if (!Object.hasOwn(shared['ailment-categories'], ailment.category))
			problems.push(`data/shared/ailments.yaml: ${id}: unknown category "${ailment.category}"`);
		for (const next of ailment.leadsTo ?? [])
			if (!Object.hasOwn(shared.ailments, next)) problems.push(`data/shared/ailments.yaml: ${id}: leads to unknown "${next}"`);
	}

	const schema = speciesSchema(shared);
	const species: Species[] = [];
	for (const [path, content] of Object.entries(folders('species'))) {
		const result = schema.safeParse(content);
		if (!result.success) {
			report(path.slice(1), result.error);
			continue;
		}
		const { clade, gameClade } = result.data;
		if (clade && gameClade && !ancestry(shared.clades, clade).includes(gameClade))
			problems.push(`${path.slice(1)}: gameClade "${gameClade}" isn't an ancestor of "${clade}"`);
		species.push({ ...result.data, id: fileId(path), sample: isSample(path) });
	}

	if (problems.length) throw new Error(describe(problems));
	return { shared, species, labels: flattenLabels(parse(readFileSync(join(root, 'data/labels.yaml'), 'utf8'))) };
}

const describe = (problems: string[]) =>
	`${problems.length === 1 ? 'There is a problem' : `There are ${problems.length} problems`} in the data folder:\n` +
	problems.map((p) => `  - ${p}`).join('\n');
