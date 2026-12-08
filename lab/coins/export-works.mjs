// Files the PARADISE coinage's renders for the site's Works pages: one folder for
// the work, one inside it for each piece, under the names src/lib/data/works.ts
// reads (2026-12-01, at the user's request — "それぞれの制作物をフォルダにまとめ
// て、ポートフォリオとしてサイトで掲載できるようにして").
//
//   bash lab/coins/render-all.sh all       (the renders, into lab/coins/out/)
//   node lab/coins/export-works.mjs        (then this)
//
// static/works/paradise-coinage/
//   cover.jpg                 the work's picture on /works
//   coinage/    film.mp4  obverse.jpg  reverse.jpg
//   drawings/   drawings.jpg
//   legend/     film.mp4  still.jpg
//   restrike/   film.mp4  weight-100.jpg  weight-400.jpg  weight-900.jpg
//   medal/      film.mp4  obverse.jpg  reverse.jpg
//   hoard/      film.mp4  capitals.jpg  lowercase.jpg
//   interface/  film.mp4  grid.jpg  scan.jpg
//
// A folder is emptied before it is filled, so nothing stale stays behind.

import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname);
const repo = path.resolve(root, '../..');
const from = path.join(root, 'out');
const to = path.join(repo, 'static/works/paradise-coinage');

/** piece folder → { file in the folder: render in lab/coins/out } */
const PIECES = {
	coinage: {
		'film.mp4': 'coinage-flip.mp4',
		'obverse.jpg': 'coinage-obverse.jpg',
		'reverse.jpg': 'coinage-reverse.jpg'
	},
	drawings: { 'drawings.jpg': 'coinage-drawings.jpg' },
	legend: { 'film.mp4': 'legend-macro.mp4', 'still.jpg': 'legend-macro.jpg' },
	restrike: {
		'film.mp4': 'restrike.mp4',
		'weight-100.jpg': 'weight-100.jpg',
		'weight-400.jpg': 'weight-400.jpg',
		'weight-900.jpg': 'weight-900.jpg'
	},
	medal: {
		'film.mp4': 'medal-light.mp4',
		'obverse.jpg': 'medal-obverse.jpg',
		'reverse.jpg': 'medal-reverse.jpg'
	},
	hoard: {
		'film.mp4': 'alphabet-flip.mp4',
		'capitals.jpg': 'alphabet-capitals.jpg',
		'lowercase.jpg': 'alphabet-lowercase.jpg'
	},
	interface: {
		'film.mp4': 'interface.mp4',
		'grid.jpg': 'interface-grid.jpg',
		'scan.jpg': 'interface-scan.jpg'
	}
};
const COVER = 'alphabet-capitals.jpg';

const missing = [COVER, ...Object.values(PIECES).flatMap((p) => Object.values(p))].filter(
	(f) => !fs.existsSync(path.join(from, f))
);
if (missing.length) {
	console.error(`Not rendered yet (lab/coins/out): ${missing.join(', ')}`);
	process.exit(1);
}

fs.mkdirSync(to, { recursive: true });
fs.copyFileSync(path.join(from, COVER), path.join(to, 'cover.jpg'));
let bytes = fs.statSync(path.join(to, 'cover.jpg')).size;
for (const [piece, files] of Object.entries(PIECES)) {
	const dir = path.join(to, piece);
	fs.rmSync(dir, { recursive: true, force: true });
	fs.mkdirSync(dir);
	for (const [name, render] of Object.entries(files)) {
		fs.copyFileSync(path.join(from, render), path.join(dir, name));
		bytes += fs.statSync(path.join(dir, name)).size;
	}
}
console.log(
	`filed ${Object.keys(PIECES).length} pieces in ${path.relative(repo, to)} (${(bytes / 1e6).toFixed(1)} MB)`
);
