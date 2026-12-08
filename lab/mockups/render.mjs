// Takes the pictures for the typeface pages into static/images/brands/.
//
//   npx vite --config lab/mockups/vite.config.ts &     (serves the lab on :3201)
//   node lab/mockups/render.mjs [brand ...] [--draft]
//
// Needs Playwright; PLAYWRIGHT names its folder where it is not installed here.
// Draws with the installed Chrome on the GPU.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright');
const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');

const args = process.argv.slice(2);
const draft = args.includes('--draft');
const asked = args.filter((a) => !a.startsWith('--'));
const brands = asked.length ? asked : ['display', 'sans', 'maxa', 'humorist'];
const scenes = ['desk', 'posters', 'goods', 'book'];
const size = draft ? 'w=1000&h=563&n=24' : 'w=2400&h=1350&n=160';
const out = draft ? path.join(repo, 'lab/mockups/out') : path.join(repo, 'static/images/brands');
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
	channel: 'chrome',
	args: ['--use-angle=metal', '--ignore-gpu-blocklist']
});
const page = await browser.newPage({ viewport: { width: 1200, height: 675 } });
page.on('console', (m) => m.type() === 'error' && console.log('[page]', m.text().slice(0, 300)));
page.on('pageerror', (e) => console.log('[page error]', e.message));
for (const brand of brands) {
	for (const scene of scenes) {
		const t0 = Date.now();
		await page.goto(`http://127.0.0.1:3201/?brand=${brand}&scene=${scene}&${size}`);
		await page.waitForFunction(() => window.__shot);
		const url = await page.evaluate(() => window.__shot);
		const file = path.join(out, `${brand}-${scene}.jpg`);
		fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
		console.log(file.replace(repo + '/', ''), `${(fs.statSync(file).size / 1024) | 0} KB`, `${((Date.now() - t0) / 1000).toFixed(1)}s`);
	}
}
await browser.close();
