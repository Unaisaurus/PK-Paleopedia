import type { Shared } from './schema.ts';

/** A clade and everything above it, from the widest down to the clade itself. */
export function ancestry(clades: Shared['clades'], id: string | undefined): string[] {
	const path: string[] = [];
	for (let at = id; at && path.length <= 50; at = clades[at]?.parent) path.unshift(at);
	return path;
}

/** { browse: { search: "Search" } } becomes { "browse.search": "Search" }. */
export function flattenLabels(tree: object, prefix = ''): Record<string, string> {
	return Object.fromEntries(
		Object.entries(tree).flatMap(([key, value]) =>
			typeof value === 'string' ? [[prefix + key, value]] : Object.entries(flattenLabels(value, `${prefix}${key}.`))
		)
	);
}
