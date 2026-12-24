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

function readFile(root: string, file: string): unknown {
	try {
		return parse(readFileSync(join(root, file), 'utf8'));
	} catch (error) {
		throw new Error(describe([`${file}: ${(error as Error).message}`]), { cause: error });
	}
}

function readFolder(root: string, folder: string) {
	const path = join(root, folder);
	if (!existsSync(path)) return {};
	const files = readdirSync(path).filter((name) => name.endsWith('.yaml'));
	return Object.fromEntries(files.sort().map((name) => [`/${folder}/${name}`, readFile(root, `${folder}/${name}`)]));
}

/** Throws one readable message that lists every problem found. */
export function readData({ root = process.cwd(), samples = true } = {}): SiteData {
	const folders = (name: string) => ({
		...readFolder(root, `data/${name}`),
		...(samples ? readFolder(root, `data/samples/${name}`) : {})
	});
	const problems: string[] = [];
	const report = (file: string, content: unknown, error: z.ZodError) =>
		problems.push(...error.issues.map((issue) => `${file}: ${place(content, issue.path)}: ${explain(issue)}`));

	const merged = mergeShared(folders('shared'));
	const parsed = sharedSchema.safeParse(merged);
	if (!parsed.success) {
		report('data/shared', merged, parsed.error);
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
			report(path.slice(1), content, result.error);
			continue;
		}
		const { clade, gameClade } = result.data;
		if (clade && gameClade && !ancestry(shared.clades, clade).includes(gameClade))
			problems.push(`${path.slice(1)}: gameClade "${gameClade}" isn't an ancestor of "${clade}"`);
		species.push({ ...result.data, id: fileId(path), sample: isSample(path) });
	}

	if (problems.length) throw new Error(describe(problems));
	return { shared, species, labels: flattenLabels(readFile(root, 'data/labels.yaml') as Parameters<typeof flattenLabels>[0]) };
}

/** Where something is in a file, such as "growth → both → maturity 75 → smallest". Lists count from 1. */
function place(content: unknown, path: PropertyKey[]) {
	let here = content as Record<PropertyKey, unknown> | undefined;
	const steps = path.map((key) => {
		const inList = Array.isArray(here);
		here = here?.[key] as typeof here;
		if (!inList) return String(key);
		return here?.maturity === undefined ? `item ${Number(key) + 1}` : `maturity ${String(here.maturity)}`;
	});
	return steps.join(' → ') || 'file';
}

/** "20,315" reads as 20 followed by a field called 315. */
const explain = (issue: z.core.$ZodIssue) =>
	issue.code === 'unrecognized_keys' && issue.keys.some((key) => /^\d+$/.test(key))
		? 'there is a comma inside a number. Write 20315 instead of 20,315, and 7.6 instead of 7,6'
		: issue.message;

const describe = (problems: string[]) =>
	`${problems.length === 1 ? 'There is a problem' : `There are ${problems.length} problems`} in the data folder:\n` +
	problems.map((p) => `  - ${p}`).join('\n');
