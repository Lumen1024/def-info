import process from 'node:process';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// GitHub Pages serves the project site from /<repository>. For a custom domain
// run the build with BASE_PATH="" so that all links become root-relative.
const base = (process.env.BASE_PATH ?? '/def-info').replace(/\/+$/, '');

export default defineConfig({
	plugins: [
		sveltekit({
			paths: { base: base as '' | `/${string}` },
			prerender: { entries: ['*'] },
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: undefined,
				precompress: false,
				strict: true
			})
		})
	]
});
