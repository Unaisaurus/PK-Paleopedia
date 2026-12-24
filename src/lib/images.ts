/**
 * Finds pictures by their path inside the images folder, without the file extension.
 * Adding a file with the right name is all it takes: its placeholder is replaced automatically.
 */
const files = import.meta.glob<string>('/images/**/*.{webp,avif,png,jpg,jpeg,svg}', {
	eager: true,
	query: '?url',
	import: 'default'
});

const images = new Map(
	Object.entries(files).map(([path, url]) => [path.replace('/images/', '').replace(/\.\w+$/, ''), url])
);

export const image = (path: string) => images.get(path);
