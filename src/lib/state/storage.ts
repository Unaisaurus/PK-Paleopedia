/**
 * Small things remembered in this browser. If the browser refuses to store them,
 * the site still works and simply doesn't remember.
 */
const PREFIX = 'pk-paleopedia.';

export function read<T>(key: string): T | undefined {
	try {
		return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null') ?? undefined;
	} catch {
		return undefined;
	}
}

export function write(key: string, value: unknown) {
	try {
		localStorage.setItem(PREFIX + key, JSON.stringify(value));
	} catch {
		// Private windows and full storage end up here.
	}
}
