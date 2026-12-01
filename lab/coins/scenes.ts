// The lab's scenes. Each sets itself up once and then draws any moment `t`
// (seconds) on request, so a film can be rendered frame by frame.

import * as THREE from 'three';
import {
	boxFor,
	buildCoin,
	restrike,
	type Coin,
	type CoinSpec,
	type Quality
} from '$lib/coins/coin.js';
import {
	CAP,
	COINS,
	DENOMINATIONS,
	LEGEND_FEATURES,
	coinSpec,
	medalSpec,
	valueWithSign,
	weightCoinSpec,
	type Denomination
} from '$lib/coins/designs.js';
import { environment, type EnvPreset } from '$lib/coins/studio.js';
import { outlinePath } from '$lib/coins/shape.js';
import { elementMarkup, svgDocument, type FontSource } from '$lib/coins/svg.js';
import { fbmField, normalsFromHeight } from '$lib/coins/relief.js';
import { plasterWall } from './plaster.js';
import { woodPanel } from './wood.js';
import type { PostOptions } from './post.js';

export interface SceneContext {
	renderer: THREE.WebGLRenderer;
	scene: THREE.Scene;
	camera: THREE.PerspectiveCamera;
	font: FontSource;
	params: URLSearchParams;
	width: number;
	height: number;
	overlay: HTMLElement;
	setStatus: (s: string) => void;
}

export interface SceneRun {
	duration: number;
	fps?: number;
	frame: (t: number) => void | Promise<void>;
	/** The photographic finish (post.ts); left out, the frame is the bare render. */
	post?: PostOptions;
}

export type Scene = (ctx: SceneContext) => Promise<SceneRun>;

function pickSpec(id: string | null): CoinSpec {
	if (id === 'medal') return medalSpec();
	return COINS.find((c) => c.id === `godet-${id}`) ?? COINS[COINS.length - 1];
}

/** Put the camera so a thing of `size` mm fills `fill` of the frame's height. */
function frame(cam: THREE.PerspectiveCamera, size: number, fill = 0.8) {
	const dist = size / 2 / fill / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
	cam.position.set(0, 0, dist);
	cam.near = dist / 10;
	cam.far = dist * 10;
	cam.lookAt(0, 0, 0);
	cam.updateProjectionMatrix();
}

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Screen position (px) of a point in the scene. */
function toScreen(ctx: SceneContext, p: THREE.Vector3): { x: number; y: number } {
	const v = p.clone().project(ctx.camera);
	return { x: ((v.x + 1) / 2) * ctx.width, y: ((1 - v.y) / 2) * ctx.height };
}

/** Text over the picture, set in the face itself. */
function label(
	ctx: SceneContext,
	text: string,
	css: Partial<CSSStyleDeclaration> & Record<string, string>
): HTMLDivElement {
	const el = document.createElement('div');
	el.textContent = text;
	Object.assign(el.style, {
		position: 'absolute',
		whiteSpace: 'pre',
		fontFamily: "'GODET Sans'",
		fontFeatureSettings: "'kern' 1, 'liga' 1",
		...css
	});
	ctx.overlay.appendChild(el);
	return el;
}

export const SCENES: Record<string, Scene> = {
	/** The face as drawn (the SVG behind the relief), for checking type. */
	async svg(ctx) {
		const spec = pickSpec(ctx.params.get('coin'));
		const face = ctx.params.get('face') === 'reverse' ? spec.reverse : spec.obverse;
		const box = boxFor(spec);
		const markup = face.groups
			.flatMap((g) => g.elements.map((e) => elementMarkup(ctx.font, e)))
			.join('');
		const svg = svgDocument(ctx.font, markup, { box, px: Math.min(ctx.width, ctx.height) });
		ctx.overlay.innerHTML = svg;
		ctx.overlay.style.cssText += ';display:grid;place-items:center;background:#000';
		return { duration: 1, frame() {} };
	},

	/** The seven coins in a row, Thin to Black. &face=reverse for the figures;
	 *  &finish=… for another finish; &labels=0 for the coins alone. */
	async lineup(ctx) {
		const p = ctx.params;
		const finish = (p.get('finish') as CoinSpec['finish']) ?? 'artefact';
		const res = Number(p.get('res') ?? 2048);
		const quality = (p.get('quality') as Quality) ?? 'medium';
		const coins: { d: Denomination; coin: Coin }[] = [];
		for (const d of DENOMINATIONS) {
			ctx.setStatus(`building ${d.value}…`);
			coins.push({
				d,
				coin: await buildCoin(coinSpec(d, finish), { font: ctx.font, res, quality })
			});
		}
		ctx.scene.environment = environment(ctx.renderer, (p.get('env') as EnvPreset) ?? 'noir');
		ctx.scene.background = p.get('bg') ? new THREE.Color(`#${p.get('bg')}`) : null;
		const gap = Number(p.get('gap') ?? 5.5);
		const total =
			DENOMINATIONS.reduce((a, d) => a + d.diameter, 0) + gap * (DENOMINATIONS.length - 1);
		let x = -total / 2;
		for (const { d, coin } of coins) {
			coin.group.position.x = x + d.diameter / 2;
			// Sit the coins on a common baseline, as type on a line.
			coin.group.position.y = (d.diameter - DENOMINATIONS[DENOMINATIONS.length - 1].diameter) / 2;
			x += d.diameter + gap;
			ctx.scene.add(coin.group);
		}
		const cam = ctx.camera;
		cam.fov = 14;
		const aspect = ctx.width / ctx.height;
		const dist = total / 2 / 0.88 / (Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * aspect);
		cam.position.set(0, -dist * Math.sin(THREE.MathUtils.degToRad(6)), dist);
		cam.near = dist / 10;
		cam.far = dist * 10;
		cam.lookAt(0, 0, 0);
		cam.updateProjectionMatrix();
		cam.updateMatrixWorld();

		const reverse = p.get('face') === 'reverse';
		const flip = p.has('flip');
		if (p.get('labels') !== '0') {
			const W = ctx.width;
			const fg = p.get('fg') ?? '#bdb8ae';
			for (const { d, coin } of coins) {
				const base = toScreen(
					ctx,
					new THREE.Vector3(coin.group.position.x, coin.group.position.y - d.diameter / 2, 0)
				);
				label(ctx, `${d.weightName}`, {
					left: `${base.x}px`,
					top: `${base.y + W * 0.018}px`,
					transform: 'translateX(-50%)',
					fontSize: `${W * 0.0105}px`,
					fontVariationSettings: `'wght' ${d.weight}`,
					fontWeight: String(d.weight),
					color: fg
				});
				label(
					ctx,
					flip
						? `${d.roman} · ${valueWithSign(d.value)}`
						: reverse
							? valueWithSign(d.value)
							: d.roman,
					{
						left: `${base.x}px`,
						top: `${base.y + W * 0.034}px`,
						transform: 'translateX(-50%)',
						fontSize: `${W * 0.0105}px`,
						fontVariationSettings: `'wght' ${d.weight}`,
						fontWeight: String(d.weight),
						color: '#6f6b64'
					}
				);
			}
			label(ctx, 'TF GODET Sans', {
				left: `${W * 0.03}px`,
				top: `${W * 0.025}px`,
				fontSize: `${W * 0.0105}px`,
				fontWeight: '400',
				color: fg
			});
			label(ctx, 'The GODET coinage\nSeven denominations, seven weights', {
				right: `${W * 0.03}px`,
				top: `${W * 0.025}px`,
				textAlign: 'right',
				fontSize: `${W * 0.0105}px`,
				fontWeight: '400',
				lineHeight: '1.3',
				color: '#6f6b64'
			});
		}
		const duration = Number(p.get('duration') ?? 10);
		return {
			duration,
			post: { bloom: 0.16, grain: 0.028, vignette: 0.22 },
			frame(t) {
				const a = (t / duration) * Math.PI * 2;
				coins.forEach(({ coin }, i) => {
					const ph = a - i * 0.55;
					// &flip: each coin turns over in turn, and back, round a vertical axis.
					let turn = 0;
					if (flip) {
						const there = clamp01((t - (0.12 + i * 0.045) * duration) / (0.09 * duration));
						const back = clamp01((t - (0.6 + i * 0.045) * duration) / (0.09 * duration));
						turn = Math.PI * (ease(there) - ease(back));
					}
					coin.group.rotation.set(
						THREE.MathUtils.degToRad(-8 + Math.sin(ph) * 4),
						(reverse ? Math.PI : 0) +
							turn +
							THREE.MathUtils.degToRad(Math.cos(ph) * (flip ? 8 : 14)),
						0
					);
				});
				ctx.scene.environmentRotation.y = Math.sin(a) * 0.25;
			}
		};
	},

	/** The cast medal on a plaster wall under one warm light (after the
	 *  SOLDELRIO medal the brief pointed to). &face=reverse for the alphabet;
	 *  the light rakes slowly across the letters over the film. */
	async medal(ctx) {
		const p = ctx.params;
		const spec = medalSpec();
		spec.metal = (p.get('metal') as CoinSpec['metal']) ?? 'gold';
		ctx.setStatus('building the medal…');
		const coin = await buildCoin(spec, {
			font: ctx.font,
			res: Number(p.get('res') ?? 3072),
			quality: (p.get('quality') as Quality) ?? 'high'
		});
		const reverse = p.get('face') === 'reverse';
		if (reverse) coin.group.rotation.y = Math.PI;
		coin.group.traverse((o) => {
			o.castShadow = true;
			o.receiveShadow = true;
		});
		ctx.scene.add(coin.group);

		const wallW = Number(p.get('wall') ?? 128);
		const wallH = (wallW * ctx.height) / ctx.width;
		// Wood since 2026-12-01 (the user's "木目をもっと出して"); &surface=plaster
		// for the troweled wall it replaced.
		const surface = {
			width: wallW * 1.3,
			height: wallH * 1.3,
			px: Number(p.get('wallres') ?? 3072),
			seed: 5,
			hung: { radius: spec.diameter / 2 }
		};
		const wall = p.get('surface') === 'plaster' ? plasterWall(surface) : woodPanel(surface);
		wall.position.z = -spec.thickness / 2 - 0.02;
		ctx.scene.add(wall);

		ctx.scene.environment = environment(ctx.renderer, 'warm');
		ctx.scene.environmentIntensity = Number(p.get('ambient') ?? 0.3);
		// The room is kept dim for the wall; the metal still mirrors all of it.
		// (A material's own envMap is what lets its intensity differ from the scene's.)
		const luster = Number(p.get('luster') ?? 1.6);
		for (const m of coin.materials) {
			m.envMap = ctx.scene.environment;
			m.envMapIntensity = luster;
		}
		ctx.scene.background = new THREE.Color(0x100403);

		// A narrow pool from the upper right, falling away to the lower left.
		const spot = new THREE.SpotLight(0xffd6ae, Number(p.get('light') ?? 11), 0, 0.14, 1, 0);
		spot.castShadow = true;
		spot.shadow.mapSize.set(4096, 4096);
		spot.shadow.bias = -0.0002;
		spot.shadow.normalBias = 0.02;
		spot.shadow.radius = 6;
		spot.shadow.camera.near = 100;
		spot.shadow.camera.far = 1200;
		ctx.scene.add(spot, spot.target);
		ctx.renderer.shadowMap.enabled = true;
		ctx.renderer.shadowMap.type = THREE.PCFShadowMap;

		const cam = ctx.camera;
		cam.fov = 24;
		cam.aspect = ctx.width / ctx.height;
		const dist = wallW / 2 / (Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect);
		cam.position.set(0, 0, dist);
		cam.near = dist / 10;
		cam.far = dist * 10;
		cam.lookAt(0, 0, 0);
		cam.updateProjectionMatrix();

		const duration = Number(p.get('duration') ?? 12);
		const sweep = Number(p.get('sweep') ?? 1);
		return {
			duration,
			post: { bloom: 0.1, grain: 0.04, vignette: 0.55 },
			frame(t) {
				// The light comes from the upper right and swings a little across.
				const a = THREE.MathUtils.degToRad(
					38 + sweep * 16 * Math.sin((t / duration) * Math.PI * 2)
				);
				const r = 560;
				spot.position.set(r * Math.cos(a), r * Math.sin(a), 300);
				spot.target.position.set(12, 10, 0);
				ctx.scene.environmentRotation.z = sweep * 0.12 * Math.sin((t / duration) * Math.PI * 2);
			}
		};
	},

	/** One coin struck again and again along the weight axis: the figure in
	 *  the middle reads its own weight, 100 to 900 and back. */
	async restrike(ctx) {
		const p = ctx.params;
		const duration = Number(p.get('duration') ?? 8);
		const res = Number(p.get('res') ?? 1536);
		const wAt = (t: number) => 100 + 800 * (0.5 - 0.5 * Math.cos((t / duration) * Math.PI * 2));
		const specAt = (w: number) => {
			const s = weightCoinSpec(w);
			s.finish = (p.get('finish') as CoinSpec['finish']) ?? s.finish;
			s.metal = (p.get('metal') as CoinSpec['metal']) ?? s.metal;
			return s;
		};
		ctx.setStatus('building…');
		const coin = await buildCoin(specAt(wAt(0)), {
			font: ctx.font,
			res,
			quality: (p.get('quality') as Quality) ?? 'medium'
		});
		ctx.scene.add(coin.group);
		ctx.scene.environment = environment(ctx.renderer, (p.get('env') as EnvPreset) ?? 'cameo');
		ctx.scene.background = p.get('bg') ? new THREE.Color(`#${p.get('bg')}`) : null;
		frame(ctx.camera, 30, Number(p.get('fill') ?? 0.78));
		let struck = Math.round(wAt(0));
		return {
			duration,
			post: { bloom: 0.05, grain: 0.03, vignette: 0.22 },
			async frame(t) {
				const w = Math.round(wAt(t));
				if (w !== struck) {
					await restrike(coin, specAt(w), ctx.font);
					struck = w;
				}
				const a = (t / duration) * Math.PI * 2;
				// Turned only a little, so the mirror field never flares over the figure.
				coin.group.rotation.set(
					THREE.MathUtils.degToRad(-4 + Math.sin(a) * 2),
					THREE.MathUtils.degToRad(Math.sin(a * 2) * 5),
					0
				);
				ctx.scene.environmentRotation.y = Math.sin(a) * 0.2;
			}
		};
	},

	/** The alphabet as a hoard of tokens, A to Z and the ampersand, all in
	 *  Medium (2026-12-01, at the user's request — "Mediumでウェイト固定"),
	 *  laid out by hand on dark felt and photographed from an angle; each
	 *  lifts off the felt and turns over to its lowercase. */
	async hoard(ctx) {
		const p = ctx.params;
		const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ&';
		const cols = Number(p.get('cols') ?? 9);
		const rows = Math.ceil(chars.length / cols);
		const D = 20;
		const pitch = Number(p.get('pitch') ?? 24.5);
		const metals: CoinSpec['metal'][] = ['gold', 'silver', 'copper'];
		const res = Number(p.get('res') ?? 1024);
		const quality = (p.get('quality') as Quality) ?? 'low';
		const finish = (p.get('finish') as CoinSpec['finish']) ?? 'handled';
		const w = Number(p.get('weight') ?? 500);
		const T = 1.9;
		// Laid by hand: a little off the grid, a little turned.
		let r0 = 12345;
		const rand = () => {
			r0 ^= r0 << 13;
			r0 ^= r0 >>> 17;
			r0 ^= r0 << 5;
			return (r0 >>> 0) / 4294967296;
		};
		const tokens: {
			group: THREE.Group;
			col: number;
			row: number;
			base: THREE.Vector3;
			turn: number;
		}[] = [];
		for (let i = 0; i < chars.length; i++) {
			const ch = chars[i];
			const size = 9.4 / CAP;
			const lower = ch === '&' ? '&' : ch.toLowerCase();
			// Capitals centred on the cap height, lowercase on the x-height.
			const glyph = (t: string, ss = false) => ({
				type: 'text' as const,
				text: t,
				y: (size * (t === t.toUpperCase() ? CAP : 0.469)) / 2,
				size,
				weight: w,
				features: ss ? "'kern' 1, 'ss03' 1" : LEGEND_FEATURES
			});
			const bevel = 0.032 + (0.05 * (w - 100)) / 800;
			const spec: CoinSpec = {
				id: `token-${i}`,
				diameter: D,
				thickness: T,
				shape: { kind: 'circle' },
				metal: metals[i % 3],
				finish,
				obverse: {
					rim: { width: 0.85, height: 0.24 },
					dish: 0.04,
					groups: [{ elements: [glyph(ch)], height: 0.28, bevel }]
				},
				reverse: {
					rim: { width: 0.85, height: 0.24 },
					dish: 0.04,
					groups: [{ elements: [glyph(lower, ch === '&')], height: 0.28, bevel }]
				},
				edge: { kind: 'reeded', count: 80, depth: 0.04 },
				seed: 100 + i
			};
			ctx.setStatus(`building ${ch}…`);
			const coin = await buildCoin(spec, { font: ctx.font, res, quality });
			coin.group.traverse((o) => (o.castShadow = o.receiveShadow = true));
			const col = i % cols;
			const row = Math.floor(i / cols);
			const base = new THREE.Vector3(
				(col - (cols - 1) / 2) * pitch + (rand() - 0.5) * 1.6,
				((rows - 1) / 2 - row) * pitch + (rand() - 0.5) * 1.6,
				0
			);
			coin.group.position.copy(base);
			ctx.scene.add(coin.group);
			tokens.push({ group: coin.group, col, row, base, turn: (rand() - 0.5) * 0.14 });
		}

		// Dark felt under them.
		const feltW = cols * pitch * 1.9;
		const feltH = rows * pitch * 2.6;
		const fpx = 2048;
		const fph = Math.round((fpx * feltH) / feltW);
		const fmm = feltW / fpx;
		const fuzz = fbmField(fpx, fph, 0.22 / fmm, 3, 77, 0.6);
		const lumps = fbmField(fpx, fph, 9 / fmm, 3, 78);
		const fh = new Float32Array(fpx * fph);
		const fc = new Uint8Array(fpx * fph * 4);
		for (let i = 0; i < fh.length; i++) {
			fh[i] = fuzz[i] * 0.06 + lumps[i] * 0.1;
			const k = 0.9 + fuzz[i] * 0.25 + lumps[i] * 0.12;
			fc[i * 4] = Math.round(Math.min(1, 0.03 * k) * 255);
			fc[i * 4 + 1] = Math.round(Math.min(1, 0.028 * k) * 255);
			fc[i * 4 + 2] = Math.round(Math.min(1, 0.026 * k) * 255);
			fc[i * 4 + 3] = 255;
		}
		const ftex = (data: Uint8Array) => {
			const t = new THREE.DataTexture(data, fpx, fph, THREE.RGBAFormat, THREE.UnsignedByteType);
			t.colorSpace = THREE.NoColorSpace;
			t.generateMipmaps = true;
			t.minFilter = THREE.LinearMipmapLinearFilter;
			t.magFilter = THREE.LinearFilter;
			t.anisotropy = 8;
			t.needsUpdate = true;
			return t;
		};
		const felt = new THREE.Mesh(
			new THREE.PlaneGeometry(feltW, feltH),
			new THREE.MeshStandardMaterial({
				map: ftex(fc),
				normalMap: ftex(normalsFromHeight(fh, fpx, fph, fmm)),
				roughness: 1,
				metalness: 0
			})
		);
		felt.position.z = -T / 2 - 0.02;
		felt.receiveShadow = true;
		ctx.scene.add(felt);

		ctx.scene.environment = environment(ctx.renderer, (p.get('env') as EnvPreset) ?? 'noir');
		ctx.scene.background = new THREE.Color(0x050505);
		// One low key from beyond the tray, for long shadows on the felt; placed
		// where its glint on the metal falls outside the picture.
		const key = new THREE.DirectionalLight(0xfff1e0, Number(p.get('light') ?? 1.3));
		key.position.set(-70, 250, 75);
		key.castShadow = true;
		key.shadow.mapSize.set(4096, 4096);
		const sc = key.shadow.camera;
		sc.left = -cols * pitch * 0.7;
		sc.right = cols * pitch * 0.7;
		sc.top = rows * pitch * 0.9;
		sc.bottom = -rows * pitch * 0.9;
		sc.near = 50;
		sc.far = 800;
		key.shadow.bias = -0.0004;
		key.shadow.radius = 5;
		key.shadow.blurSamples = 16;
		ctx.scene.add(key);
		ctx.renderer.shadowMap.enabled = true;
		// PCF, which draws the shadow from the far side of each token: no acne on its own face.
		ctx.renderer.shadowMap.type = THREE.PCFShadowMap;

		// From an angle, as a photograph of a tray on a table.
		const cam = ctx.camera;
		cam.fov = 22;
		const aspect = ctx.width / ctx.height;
		const tilt = THREE.MathUtils.degToRad(Number(p.get('tilt') ?? 34));
		const fill = Number(p.get('fill') ?? 0.95);
		const dist =
			(cols * pitch) / 2 / fill / (Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * aspect);
		cam.position.set(0, -dist * Math.sin(tilt), dist * Math.cos(tilt));
		cam.near = dist / 10;
		cam.far = dist * 10;
		cam.lookAt(0, 0, 0);
		cam.updateProjectionMatrix();

		const duration = Number(p.get('duration') ?? 10);
		return {
			duration,
			post: {
				bloom: 0.08,
				grain: 0.035,
				vignette: 0.35,
				dof: { focus: dist, aperture: Number(p.get('aperture') ?? 0.00032), maxblur: 0.01 }
			},
			frame(t) {
				for (const tok of tokens) {
					// A wave from the top left: up off the felt, over, down; and back.
					const delay = (tok.col + tok.row * 1.5) * 0.028 * duration;
					const there = clamp01((t - 0.1 * duration - delay) / (0.08 * duration));
					const back = clamp01((t - 0.58 * duration - delay) / (0.08 * duration));
					const k = ease(there) - ease(back);
					const lift = Math.sin(Math.PI * (there < 1 ? there : back));
					tok.group.rotation.set(0, Math.PI * k, tok.turn);
					tok.group.position.set(tok.base.x, tok.base.y, tok.base.z + lift * 11.5);
				}
				ctx.scene.environmentRotation.y = Math.sin((t / duration) * Math.PI * 2) * 0.12;
			}
		};
	},

	/** The drawings behind the relief, as plates: every face of the coinage
	 *  in outline, obverses above, reverses below, with their particulars. */
	async plates(ctx) {
		const W = ctx.width;
		const H = ctx.height;
		const fg = ctx.params.get('fg') ?? '#e9e3d7';
		const muted = '#8a8378';
		ctx.overlay.style.cssText += `;background:${ctx.params.get('bg') ? '#' + ctx.params.get('bg') : '#050505'}`;
		const cols = DENOMINATIONS.length;
		const cell = (W * 0.94) / cols;
		const size = cell * 0.82;
		const top = H * 0.17;
		const rowGap = H * 0.36;
		const stroke = Number(ctx.params.get('stroke') ?? 0.045);
		DENOMINATIONS.forEach((d, i) => {
			const spec = coinSpec(d);
			for (const [row, face] of [spec.obverse, spec.reverse].entries()) {
				const box = d.diameter * 1.04;
				const R = d.diameter / 2;
				const rimW = face.rim?.width ?? 1;
				const inner = d.shape.kind === 'circle' ? R - rimW : R - rimW * 1.1;
				const lines =
					`<path d="${outlinePath(d.shape, R)}"/>` +
					`<path d="${outlinePath(d.shape, inner)}"/>` +
					(d.hole ? `<circle r="${d.hole / 2}"/><circle r="${d.hole / 2 + rimW * 0.8}"/>` : '') +
					(d.core ? `<circle r="${d.core.diameter / 2}"/>` : '') +
					face.groups.flatMap((g) => g.elements.map((e) => elementMarkup(ctx.font, e))).join('');
				const svg = svgDocument(ctx.font, lines, {
					box,
					px: Math.round(size),
					outline: (stroke * d.diameter) / 25.75,
					background: 'transparent'
				});
				const holder = document.createElement('div');
				holder.innerHTML = svg;
				Object.assign(holder.style, {
					position: 'absolute',
					left: `${W * 0.03 + cell * i + (cell - size) / 2}px`,
					top: `${top + row * rowGap}px`,
					width: `${size}px`,
					height: `${size}px`,
					color: fg
				});
				const el = holder.firstElementChild as SVGElement;
				el.querySelector('g')?.setAttribute('stroke', fg);
				ctx.overlay.appendChild(holder);
				label(ctx, row === 0 ? `${d.roman}` : `${valueWithSign(d.value)} GODET`, {
					left: `${W * 0.03 + cell * i + cell / 2}px`,
					top: `${top + row * rowGap + size + H * 0.018}px`,
					transform: 'translateX(-50%)',
					fontSize: `${W * 0.0098}px`,
					fontVariationSettings: `'wght' ${d.weight}`,
					fontWeight: String(d.weight),
					fontFeatureSettings: LEGEND_FEATURES,
					color: fg
				});
				label(ctx, `${d.weightName} ${d.weight}`, {
					left: `${W * 0.03 + cell * i + cell / 2}px`,
					top: `${top + row * rowGap + size + H * 0.044}px`,
					transform: 'translateX(-50%)',
					fontSize: `${W * 0.0085}px`,
					color: muted
				});
			}
		});
		label(ctx, 'TF GODET Sans', {
			left: `${W * 0.03}px`,
			top: `${H * 0.05}px`,
			fontSize: `${W * 0.0105}px`,
			color: fg
		});
		label(ctx, 'The GODET coinage\nDrawings for the dies, obverse and reverse', {
			right: `${W * 0.03}px`,
			top: `${H * 0.05}px`,
			textAlign: 'right',
			lineHeight: '1.3',
			fontSize: `${W * 0.0105}px`,
			color: muted
		});
		return { duration: 1, frame() {} };
	},

	/** A mirror ball in an environment: where the lights really are. */
	async ball(ctx) {
		const env = (ctx.params.get('env') as EnvPreset) ?? 'debug';
		ctx.scene.environment = environment(ctx.renderer, env);
		const ball = new THREE.Mesh(
			new THREE.SphereGeometry(10, 128, 64),
			new THREE.MeshStandardMaterial({
				metalness: 1,
				roughness: Number(ctx.params.get('r') ?? 0.02)
			})
		);
		ctx.scene.add(ball);
		frame(ctx.camera, 22, 0.8);
		return { duration: 1, frame() {} };
	},

	/** One coin, turning slowly; ?coin=100|50|…|1|medal, &face=reverse. */
	async inspect(ctx) {
		const p = ctx.params;
		const spec = pickSpec(p.get('coin'));
		if (p.get('finish')) spec.finish = p.get('finish') as CoinSpec['finish'];
		// &metal=gold&solid=1: the same coin struck whole in one metal.
		if (p.get('metal')) spec.metal = p.get('metal') as CoinSpec['metal'];
		if (p.has('solid')) spec.core = undefined;
		ctx.setStatus(`building ${spec.id}…`);
		const coin = await buildCoin(spec, {
			font: ctx.font,
			res: Number(p.get('res') ?? 2048),
			quality: (p.get('quality') as Quality) ?? 'medium'
		});
		ctx.scene.environment = environment(ctx.renderer, (p.get('env') as EnvPreset) ?? 'cameo');
		ctx.scene.background = p.get('bg') ? new THREE.Color(`#${p.get('bg')}`) : null;
		// &luster=: how strongly the metal mirrors the room, as on the medal.
		if (p.has('luster')) {
			for (const m of coin.materials) {
				m.envMap = ctx.scene.environment;
				m.envMapIntensity = Number(p.get('luster'));
			}
		}
		ctx.scene.add(coin.group);
		if (p.has('normals')) {
			// Show the shading normals as colour (red = right, green = up).
			coin.group.traverse((o) => {
				const mesh = o as THREE.Mesh;
				if (!mesh.isMesh) return;
				const m = mesh.material as THREE.MeshPhysicalMaterial;
				mesh.material = new THREE.MeshNormalMaterial({
					normalMap: m.normalMap,
					displacementMap: m.displacementMap,
					displacementScale: 1
				});
			});
		}
		frame(ctx.camera, spec.diameter, Number(p.get('fill') ?? 0.8));
		// A close-up: aim at a point on the face (mm from the centre, y up).
		if (p.has('cx') || p.has('cy')) {
			const cx = Number(p.get('cx') ?? 0);
			const cy = Number(p.get('cy') ?? 0);
			ctx.camera.position.x += cx;
			ctx.camera.position.y += cy;
			ctx.camera.lookAt(cx, cy, 0);
		}
		const reverse = p.get('face') === 'reverse';
		const tilt = Number(p.get('tilt') ?? 18);
		const spin = Number(p.get('spin') ?? 1);
		const pitch = THREE.MathUtils.degToRad(Number(p.get('pitch') ?? 0));
		const yaw = THREE.MathUtils.degToRad(Number(p.get('yaw') ?? 0));
		const duration = Number(p.get('duration') ?? 8);
		const sweep = p.has('sweep') ? Number(p.get('sweep')) : null;
		// &dof=1: focus on the point aimed at, on the face as the coin is held.
		const aim = new THREE.Vector3(
			Number(p.get('cx') ?? 0),
			Number(p.get('cy') ?? 0),
			spec.thickness / 2
		).applyEuler(new THREE.Euler(pitch, (reverse ? Math.PI : 0) + yaw, 0));
		const post: PostOptions = {
			bloom: 0.16,
			grain: 0.035,
			vignette: 0.25,
			dof: p.has('dof')
				? { focus: ctx.camera.position.distanceTo(aim), aperture: 0.00055, maxblur: 0.012 }
				: undefined
		};
		if (sweep !== null) {
			// The coin holds still and the light travels across it, once.
			return {
				duration,
				post,
				frame(t) {
					coin.group.rotation.set(pitch, (reverse ? Math.PI : 0) + yaw, 0);
					const k = ease(t / duration);
					ctx.scene.environmentRotation.set(0, (k - 0.5) * sweep, (k - 0.5) * sweep * 0.35);
				}
			};
		}
		return {
			duration,
			post,
			frame(t) {
				const a = (t / duration) * Math.PI * 2;
				coin.group.rotation.set(
					pitch + THREE.MathUtils.degToRad(Math.sin(a) * tilt * 0.6),
					(reverse ? Math.PI : 0) + THREE.MathUtils.degToRad(Math.cos(a) * tilt * spin),
					0
				);
				ctx.scene.environmentRotation.y = ease(0.5 + 0.5 * Math.sin(a)) * 0.6 - 0.3;
			}
		};
	}
};
