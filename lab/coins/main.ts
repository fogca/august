// The coin lab: one scene at a time, chosen by the URL.
//
//   /?scene=inspect&coin=100&env=cameo
//
// In a browser a scene plays in real time. With &capture=1 it waits instead,
// and render.mjs moves it frame by frame through window.__seek(t).

import * as THREE from 'three';
import { loadFont } from '$lib/coins/svg.js';
import { makeRenderer } from '$lib/coins/studio.js';
import paradiseFont from 'virtual:paradise-font';
import { makePost, type Post } from './post.js';
import { SCENES, type SceneContext } from './scenes.js';

declare global {
	interface Window {
		__ready: Promise<{ duration: number; fps: number; width: number; height: number }>;
		__seek: (t: number) => Promise<void>;
		__error?: string;
	}
}

const params = new URLSearchParams(location.search);
const capture = params.has('capture');
if (capture) document.body.classList.add('capture');
const status = document.getElementById('status')!;

async function main() {
	const name = params.get('scene') ?? 'inspect';
	const scene = SCENES[name];
	if (!scene) throw new Error(`No scene "${name}". Scenes: ${Object.keys(SCENES).join(', ')}`);

	const width = Number(params.get('w') ?? window.innerWidth);
	const height = Number(params.get('h') ?? window.innerHeight);
	const dpr = Number(params.get('dpr') ?? (capture ? 1 : Math.min(2, window.devicePixelRatio)));
	const canvas = document.getElementById('gl') as HTMLCanvasElement;
	const renderer = makeRenderer(canvas, width, height, dpr);
	renderer.toneMappingExposure = Number(params.get('exposure') ?? 1.15);
	const font = await loadFont('PARADISE Sans', paradiseFont);
	await document.fonts.load("400 16px 'PARADISE Sans'");

	const ctx: SceneContext = {
		renderer,
		scene: new THREE.Scene(),
		camera: new THREE.PerspectiveCamera(20, width / height, 1, 2000),
		font,
		params,
		width,
		height,
		overlay: document.getElementById('overlay')!,
		setStatus: (s) => (status.textContent = s)
	};
	const t0 = performance.now();
	const run = await scene(ctx);
	status.textContent = `${name} ready in ${((performance.now() - t0) / 1000).toFixed(1)}s`;

	// The photographic finish, unless the scene or the URL (&post=0) says not.
	let post: Post | null = null;
	if (run.post && params.get('post') !== '0') {
		const num = (k: string, v: number | undefined) => (params.has(k) ? Number(params.get(k)) : v);
		if (!ctx.scene.background) ctx.scene.background = new THREE.Color(0x050505);
		post = makePost(renderer, ctx.scene, ctx.camera, width, height, {
			...run.post,
			bloom: num('bloom', run.post.bloom),
			grain: num('grain', run.post.grain),
			vignette: num('vignette', run.post.vignette),
			dof:
				run.post.dof && params.get('dof') !== '0'
					? { ...run.post.dof, aperture: num('aperture', run.post.dof.aperture)! }
					: undefined
		});
	}
	const draw = async (t: number) => {
		await run.frame(t);
		if (post) post.render(t);
		else renderer.render(ctx.scene, ctx.camera);
	};

	window.__seek = async (t: number) => {
		await draw(t);
		// Wait for the GPU, so a screenshot taken now shows this frame.
		const gl = renderer.getContext();
		const px = new Uint8Array(4);
		gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
	};

	if (!capture) {
		// In real time a slow frame (a restrike) is skipped over, not waited for.
		const start = performance.now();
		let busy = false;
		const loop = () => {
			const t = ((performance.now() - start) / 1000) % run.duration;
			if (!busy) {
				busy = true;
				draw(t).finally(() => (busy = false));
			} else if (post) {
				post.render(t);
			} else {
				renderer.render(ctx.scene, ctx.camera);
			}
			requestAnimationFrame(loop);
		};
		loop();
	} else {
		await draw(Number(params.get('t') ?? 0));
	}
	return { duration: run.duration, fps: run.fps ?? 30, width, height };
}

window.__ready = main().catch((e) => {
	console.error(e);
	window.__error = String(e?.stack ?? e);
	status.textContent = String(e);
	throw e;
});
