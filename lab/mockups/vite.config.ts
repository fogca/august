// The mockup lab: brand pictures for the typeface pages, a page of its own
// outside the site's build. `npx vite --config lab/mockups/vite.config.ts`
// serves it; lab/mockups/render.mjs takes the pictures.
import { defineConfig } from 'vite';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname);
const repo = path.resolve(root, '../..');

export default defineConfig({
	root,
	// The site's own static files: the fonts live there.
	publicDir: path.resolve(repo, 'static'),
	server: { port: 3201, host: '127.0.0.1', fs: { allow: [repo] }, hmr: false }
});
