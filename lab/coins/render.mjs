// Renders the coin lab's scenes to stills and films.
//
//   npx vite --config lab/coins/vite.config.ts &        (serves the lab on :3200)
//   node lab/coins/render.mjs still 'scene=inspect&coin=100' out.png --w 1600 --h 1600
//   node lab/coins/render.mjs film  'scene=inspect&coin=100' out.mp4 --w 1920 --h 1080
//
// Needs Playwright (with its Chromium) and, for films, ffmpeg. The page is
// drawn in software (SwiftShader) when there is no GPU, so a frame can take
// a few seconds; frames are written as PNGs first and kept, so a film that
// stops half-way picks up where it left off (--resume).

import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
let playwright;
try {
	playwright = require('playwright');
} catch {
	const globalRoot = execFileSync('npm', ['root', '-g']).toString().trim();
	playwright = require(path.join(globalRoot, 'playwright'));
}

const [mode, query, out, ...rest] = process.argv.slice(2);
if (!mode || !query || !out) {
	console.error(
		'usage: render.mjs still|film "<query>" <out> [--w 1920 --h 1080 --dpr 1 --t 0 --fps 30 --from 0 --to <s> --base http://localhost:3200]'
	);
	process.exit(1);
}
const opt = {};
for (let i = 0; i < rest.length; i += 2) opt[rest[i].replace(/^--/, '')] = rest[i + 1];
const w = Number(opt.w ?? 1920);
const h = Number(opt.h ?? 1080);
const dpr = Number(opt.dpr ?? 1);
const base = opt.base ?? 'http://localhost:3200';

// Software drawing by default; LAB_CHANNEL=chrome LAB_ANGLE=metal draws with the
// installed Chrome on the GPU, many times faster.
const angle = process.env.LAB_ANGLE ?? 'swiftshader';
const browser = await playwright.chromium.launch({
	channel: process.env.LAB_CHANNEL,
	args: [`--use-angle=${angle}`, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
});
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
page.on('console', (m) => {
	if (m.type() === 'error' || m.type() === 'warning') console.log(`[page ${m.type()}]`, m.text());
});
page.on('pageerror', (e) => console.log('[page error]', e.message));

const url = `${base}/?${query}&capture=1&w=${w}&h=${h}&dpr=${dpr}`;
console.log('open', url);
const t0 = Date.now();
// Vite may reload the page once while it settles after an edit: try again.
let info;
for (let attempt = 0; ; attempt++) {
	try {
		await page.goto(url, { waitUntil: 'load', timeout: 120000 });
		info = await page.evaluate(() => window.__ready);
		break;
	} catch (e) {
		if (attempt >= 2) throw e;
		console.log('retrying:', String(e).split('\n')[0]);
	}
}
console.log(`ready in ${((Date.now() - t0) / 1000).toFixed(1)}s`, info);

if (mode === 'still') {
	await page.evaluate((t) => window.__seek(t), Number(opt.t ?? 0));
	fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
	await page.screenshot({
		path: out,
		type: out.endsWith('.jpg') ? 'jpeg' : 'png',
		quality: out.endsWith('.jpg') ? 95 : undefined
	});
	console.log('wrote', out);
} else {
	const fps = Number(opt.fps ?? info.fps ?? 30);
	const from = Number(opt.from ?? 0);
	const to = Number(opt.to ?? info.duration);
	const frames = Math.round((to - from) * fps);
	const dir = opt.frames ?? out.replace(/\.[a-z0-9]+$/, '') + '.frames';
	fs.mkdirSync(dir, { recursive: true });
	for (let i = 0; i < frames; i++) {
		const file = path.join(dir, `f${String(i).padStart(5, '0')}.png`);
		if (opt.resume && fs.existsSync(file)) continue;
		const s = Date.now();
		await page.evaluate((t) => window.__seek(t), from + i / fps);
		await page.screenshot({ path: file });
		if (i % 10 === 0)
			console.log(`frame ${i + 1}/${frames} (${((Date.now() - s) / 1000).toFixed(1)}s)`);
	}
	const scale = dpr !== 1 ? ['-vf', `scale=${w}:${h}:flags=lanczos`] : [];
	execFileSync(
		'ffmpeg',
		[
			'-y',
			'-v',
			'error',
			'-framerate',
			String(fps),
			'-i',
			path.join(dir, 'f%05d.png'),
			...scale,
			'-c:v',
			'libx264',
			'-preset',
			'slow',
			'-crf',
			String(opt.crf ?? 18),
			'-pix_fmt',
			'yuv420p',
			'-movflags',
			'+faststart',
			out
		],
		{ stdio: 'inherit' }
	);
	console.log('wrote', out);
}
await browser.close();
