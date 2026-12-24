import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import { dataFiles } from './scripts/data-plugin.ts';

export default defineConfig({
	plugins: [
		dataFiles(),
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
			},
			// 404.html lets the site itself handle addresses that don't exist.
			adapter: adapter({ fallback: '404.html' }),
			// The folder the site lives in, such as "/PK-Paleopedia" on GitHub Pages.
			paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` }
		})
	],
	server: { fs: { allow: ['.'] } },
	test: { include: ['src/**/*.test.ts'] }
});
