// The coin lab (TF GODET Sans case study): a page of its own, outside the
// site's build. `npx vite --config lab/coins/vite.config.ts` serves it;
// lab/coins/render.mjs drives it frame by frame to make stills and films.
import { defineConfig } from 'vite';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname);
const repo = path.resolve(root, '../..');

export default defineConfig({
	root,
	// The site's own static files: the fonts live there.
	publicDir: path.resolve(repo, 'static'),
	resolve: { alias: { $lib: path.resolve(repo, 'src/lib') } },
	// No live reload unless asked for (LAB_HMR=1): render.mjs drives a page
	// for minutes at a time, and a reload half-way through would lose it.
	server: { port: 3200, host: true, fs: { allow: [repo] }, hmr: process.env.LAB_HMR === '1' },
	build: { outDir: path.resolve(root, 'dist'), emptyOutDir: true, target: 'es2022' }
});
