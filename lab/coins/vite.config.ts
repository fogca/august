// The coin lab (PARADISE Sans case study): a page of its own, outside the
// site's build. `npx vite --config lab/coins/vite.config.ts` serves it;
// lab/coins/render.mjs drives it frame by frame to make stills and films.
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname);
const repo = path.resolve(root, '../..');

// The newest PARADISE Sans the site serves (ParadiseSans-VF31.woff2 …): every coin
// is struck in whichever is current when the server starts.
const fonts = fs.readdirSync(path.join(repo, 'static/fonts'));
const newest = fonts
	.map((f) => /^ParadiseSans-VF(\d+)\.woff2$/.exec(f))
	.filter((m): m is RegExpExecArray => m !== null)
	.sort((a, b) => Number(b[1]) - Number(a[1]))[0]?.[0];
if (!newest) throw new Error('No ParadiseSans-VF*.woff2 in static/fonts');

export default defineConfig({
	root,
	plugins: [
		{
			// `import font from 'virtual:paradise-font'`: the path of that newest build.
			name: 'paradise-font',
			resolveId: (id) => (id === 'virtual:paradise-font' ? '\0virtual:paradise-font' : null),
			load: (id) =>
				id === '\0virtual:paradise-font'
					? `export default ${JSON.stringify(`/fonts/${newest}`)};`
					: null
		}
	],
	// The site's own static files: the fonts live there.
	publicDir: path.resolve(repo, 'static'),
	resolve: { alias: { $lib: path.resolve(repo, 'src/lib') } },
	// No live reload unless asked for (LAB_HMR=1): render.mjs drives a page
	// for minutes at a time, and a reload half-way through would lose it.
	server: { port: 3200, host: true, fs: { allow: [repo] }, hmr: process.env.LAB_HMR === '1' },
	build: { outDir: path.resolve(root, 'dist'), emptyOutDir: true, target: 'es2022' }
});
