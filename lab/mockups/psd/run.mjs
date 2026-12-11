// Renders the photographic mockup pictures of the fictional brands.
//
//   node lab/mockups/psd/run.mjs art [brand]          draw the artwork only
//   node lab/mockups/psd/run.mjs shots [name ...]     put it into the mockups
//   python3 lab/mockups/psd/publish.py $WORK/shots    into static/images/brands/photo/
//
// The mockup PSDs are bought files kept outside this public repository; MOCKUPS
// names their folder and WORK a scratch folder for copies of them. `shots`
// drives Adobe Photoshop (macOS asks once for permission). Originals are never
// opened. `art` needs Playwright (PLAYWRIGHT names its folder).
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { JOBS } from './jobs.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const repo = path.resolve(here, '../../..');
const MOCKUPS = process.env.MOCKUPS ?? path.join(os.homedir(), 'Dropbox/assets/mockup/@Mockups');
const WORK = process.env.WORK ?? path.join(os.tmpdir(), 'mockup-work');
const APP = process.env.PHOTOSHOP ?? 'Adobe Photoshop 2025';
const artDir = path.join(repo, 'lab/mockups/out/art');
const [command, ...asked] = process.argv.slice(2);

async function art() {
	const require = createRequire(import.meta.url);
	const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright');
	const { createServer } = await import('vite');
	const server = await createServer({ configFile: path.join(here, '../vite.config.ts') });
	await server.listen();
	const browser = await chromium.launch({ channel: 'chrome' });
	try {
		const page = await browser.newPage();
		page.on('pageerror', (e) => console.log('[page error]', e.message));
		await page.goto(new URL('psd/index.html', server.resolvedUrls.local[0]).href);
		await page.waitForFunction(() => window.__ready);
		await page.evaluate(() => window.__ready);
		for (const brand of asked.length ? asked : ['sans', 'display', 'maxa', 'humorist', 'flare']) {
			fs.mkdirSync(path.join(artDir, brand), { recursive: true });
			for (const name of await page.evaluate((b) => window.__names(b), brand)) {
				const url = await page.evaluate(([b, n]) => window.__draw(b, n), [brand, name]);
				fs.writeFileSync(
					path.join(artDir, brand, `${name}.png`),
					Buffer.from(url.split(',')[1], 'base64')
				);
			}
			console.log('art', brand);
		}
	} finally {
		await browser.close();
		await server.close();
	}
}

function shots() {
	fs.mkdirSync(path.join(WORK, 'psd'), { recursive: true });
	fs.mkdirSync(path.join(WORK, 'shots'), { recursive: true });
	const script = fs.readFileSync(path.join(here, 'render.jsx'), 'utf8');
	let failed = 0;
	for (const job of JOBS.filter((j) => !asked.length || asked.some((a) => j.name.startsWith(a)))) {
		const copy = path.join(WORK, 'psd', path.basename(job.psd));
		if (!fs.existsSync(copy)) fs.copyFileSync(path.join(MOCKUPS, job.psd), copy);
		const art = Object.fromEntries(
			Object.entries(job.art).map(([id, name]) => [id, path.join(artDir, job.brand, `${name}.png`)])
		);
		for (const file of Object.values(art))
			if (!fs.existsSync(file)) throw new Error(`no artwork ${file}`);
		const out = path.join(WORK, 'shots', `${job.name}.jpg`);
		const jsx = path.join(WORK, 'job.jsx');
		fs.writeFileSync(
			jsx,
			`var JOB = ${JSON.stringify({ ...job, art, file: copy, out })};\n${script}`
		);
		const t0 = Date.now();
		const result = execFileSync(
			'osascript',
			[
				'-e',
				'on run argv',
				'-e',
				'with timeout of 900 seconds',
				'-e',
				`tell application "${APP}" to do javascript (read (POSIX file (item 1 of argv)) as «class utf8»)`,
				'-e',
				'end timeout',
				'-e',
				'end run',
				jsx
			],
			{ encoding: 'utf8' }
		).trim();
		console.log(job.name, `${((Date.now() - t0) / 1000).toFixed(0)}s`, result);
		if (!result.startsWith('ok')) failed++;
	}
	if (failed) process.exitCode = 1;
}

if (command === 'art') await art();
else if (command === 'shots') shots();
else console.log('usage: run.mjs art [brand ...] | shots [name ...]');
