// Builds the case study as one HTML page: the template (case-study/page.html)
// with the font embedded and the coin-striking script bundled in. three.js
// itself loads from a CDN; with --local it is copied beside the page instead,
// for checking the page from a local server.
//
//   node lab/coins/build-artifact.mjs [--local]
//
// Writes lab/coins/out/case-study/index.html; the films and stills it shows
// are expected in lab/coins/out/ (render-all.sh) and copied to media/.

import { build } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname);
const repo = path.resolve(root, '../..');
const out = path.join(root, 'out/case-study');
const local = process.argv.includes('--local');
const THREE_VERSION = JSON.parse(
	fs.readFileSync(path.join(repo, 'node_modules/three/package.json'), 'utf8')
).version;

fs.mkdirSync(out, { recursive: true });
await build({
	configFile: false,
	logLevel: 'warn',
	// Non-ASCII as escapes (the interpunct in the legends), whatever the page's encoding.
	esbuild: { charset: 'ascii' },
	resolve: { alias: { $lib: path.join(repo, 'src/lib') } },
	build: {
		outDir: path.join(root, 'dist/case-study'),
		emptyOutDir: true,
		minify: true,
		target: 'es2022',
		lib: {
			entry: path.join(root, 'case-study/entry.ts'),
			formats: ['es'],
			fileName: () => 'strike.js'
		},
		rollupOptions: { external: ['three'] }
	}
});

const js = fs
	.readFileSync(path.join(root, 'dist/case-study/strike.js'), 'utf8')
	.replace(/<\/script/gi, '<\\/script');
// The newest PARADISE Sans the site serves.
const newest = fs
	.readdirSync(path.join(repo, 'static/fonts'))
	.map((f) => /^ParadiseSans-VF(\d+)\.woff2$/.exec(f))
	.filter(Boolean)
	.sort((a, b) => Number(b[1]) - Number(a[1]))[0][0];
const font = fs.readFileSync(path.join(repo, 'static/fonts', newest)).toString('base64');
let threeUrl = `https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/build/three.module.js`;
if (local) {
	fs.mkdirSync(path.join(out, 'vendor'), { recursive: true });
	for (const f of ['three.module.js', 'three.core.js']) {
		fs.copyFileSync(path.join(repo, 'node_modules/three/build', f), path.join(out, 'vendor', f));
	}
	threeUrl = './vendor/three.module.js';
}
// The published page gets its charset from the host's skeleton; a local copy needs its own.
const html =
	(local ? '<meta charset="utf-8" />\n' : '') +
	fs
		.readFileSync(path.join(root, 'case-study/page.html'), 'utf8')
		.replaceAll('{{FONT_B64}}', font)
		.replace('{{THREE_URL}}', threeUrl)
		.replace('{{STRIKE_JS}}', () => js);
fs.writeFileSync(path.join(out, 'index.html'), html);

// The media, from the renders: only what the page shows, and nothing left
// over from an earlier build.
const media = path.join(out, 'media');
fs.rmSync(media, { recursive: true, force: true });
fs.mkdirSync(media, { recursive: true });
const used = new Set([...html.matchAll(/media\/([\w.-]+\.(?:mp4|jpg))/g)].map((m) => m[1]));
for (const f of used) {
	const from = path.join(root, 'out', f);
	if (!fs.existsSync(from))
		throw new Error(`The page shows media/${f}, but out/${f} is not rendered`);
	fs.copyFileSync(from, path.join(media, f));
}
console.log(
	`wrote ${path.relative(repo, out)}/index.html (${(html.length / 1024).toFixed(0)} KB, ${newest}) and ${used.size} media files`
);
