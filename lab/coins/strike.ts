// "Strike your own": a coin you can turn in your hand, with its legend, its
// figure, its weight, metal, finish and shape set by you. Each change strikes
// the coin again (quickly at first, then finer once you stop).

import * as THREE from 'three';
import { buildCoin, type Coin, type CoinSpec, type FaceSpec } from '$lib/coins/coin.js';
import { CAP, LEGEND_FEATURES } from '$lib/coins/designs.js';
import type { FinishName, MetalName } from '$lib/coins/metals.js';
import type { ShapeSpec } from '$lib/coins/shape.js';
import { environment, makeRenderer, type EnvPreset } from '$lib/coins/studio.js';
import { measure, type Element, type FontSource } from '$lib/coins/svg.js';

export interface StrikeState {
	legend: string;
	centre: string;
	below: string;
	weight: number;
	metal: MetalName;
	finish: FinishName;
	shape: 'round' | 'octagon' | 'flower' | 'heptagon';
}

export const WEIGHT_NAMES: [number, string][] = [
	[100, 'Thin'],
	[200, 'ExtraLight'],
	[300, 'Light'],
	[400, 'Regular'],
	[500, 'Medium'],
	[700, 'Bold'],
	[900, 'Black']
];

export function weightName(w: number): string {
	let best = WEIGHT_NAMES[0];
	for (const n of WEIGHT_NAMES) if (Math.abs(n[0] - w) < Math.abs(best[0] - w)) best = n;
	return best[0] === w ? best[1] : `${best[1]}`;
}

const SHAPES: Record<StrikeState['shape'], { shape: ShapeSpec; inner: number }> = {
	round: { shape: { kind: 'circle' }, inner: 1 },
	octagon: { shape: { kind: 'polygon', sides: 8, soften: 0.975 }, inner: Math.cos(Math.PI / 8) },
	flower: { shape: { kind: 'scallop', lobes: 7, depth: 0.075 }, inner: 0.925 },
	heptagon: { shape: { kind: 'reuleaux', sides: 7 }, inner: 0.95 }
};

/** Spaces in a legend are struck as interpuncts, as on the old medals. */
const punctuate = (s: string) => s.trim().replace(/\s+/g, '·');

/** The coin for a state. */
export function strikeSpec(s: StrikeState, font: FontSource): CoinSpec {
	const D = 28;
	const { shape, inner } = SHAPES[s.shape];
	const R = (D / 2) * inner;
	const rimW = 1.15;
	const rimIn = R - rimW;
	const w = Math.round(s.weight);
	const bevel = 0.032 + (0.05 * (w - 100)) / 800;
	const gap = 0.75;

	// The legend shrinks, if it must, to stay within 300° of its circle.
	const legendFit = (text: string, size: number, radius: number, maxDeg: number) => {
		const len = measure(font, text, { size, weight: w, tracking: 0.1, features: LEGEND_FEATURES });
		const max = (maxDeg / 360) * Math.PI * 2 * radius;
		return len > max ? Math.max(size * 0.55, (size * max) / len) : size;
	};
	const legendSize0 = 2.3;
	const legend = punctuate(s.legend);
	const below = punctuate(s.below);
	const sizeTop = legend ? legendFit(legend, legendSize0, rimIn - gap - legendSize0 * CAP, 290) : 0;
	const sizeBottom = below ? legendFit(below, legendSize0, rimIn - gap, 110) : 0;
	const topR = rimIn - gap - sizeTop * CAP;

	const els: Element[] = [];
	if (legend) {
		els.push({
			type: 'legend',
			text: legend,
			radius: topR,
			side: 'top',
			size: sizeTop,
			weight: w,
			tracking: 0.1,
			features: LEGEND_FEATURES
		});
	}
	if (below) {
		els.push({
			type: 'legend',
			text: below,
			radius: rimIn - gap,
			side: 'bottom',
			size: sizeBottom,
			weight: w,
			tracking: 0.12,
			features: LEGEND_FEATURES
		});
	}
	const centre = s.centre.trim();
	if (centre) {
		// As big as fits between the legends: its height, and its width.
		const room = (legend ? topR : rimIn) - 1.2;
		let size = (room * 1.15) / CAP;
		const len = measure(font, centre, { size, weight: w, features: LEGEND_FEATURES });
		const maxW = room * 1.7;
		if (len > maxW) size *= maxW / len;
		els.push({
			type: 'text',
			text: centre,
			y: (size * CAP) / 2,
			size,
			weight: w,
			features: LEGEND_FEATURES
		});
	}
	const obverse: FaceSpec = {
		rim: { width: rimW + (D / 2 - R), height: 0.27 },
		dish: 0.05,
		groups: els.length ? [{ elements: els, height: 0.22, bevel }] : []
	};
	const backLegend = 'TF·GODET·SANS·TIME·&·FORM';
	const backSize = 2.3;
	const reverse: FaceSpec = {
		rim: { width: rimW + (D / 2 - R), height: 0.27 },
		dish: 0.05,
		groups: [
			{
				elements: [
					{
						type: 'legend',
						text: backLegend,
						radius: rimIn - gap - backSize * CAP,
						side: 'top',
						arc: 200,
						size: backSize,
						weight: w,
						features: LEGEND_FEATURES
					},
					{ type: 'text', text: '&', y: 4.6, size: 15, weight: w }
				],
				height: 0.22,
				bevel
			}
		]
	};
	return {
		id: 'struck',
		diameter: D,
		thickness: 2.2,
		shape,
		metal: s.metal,
		finish: s.finish,
		obverse,
		reverse,
		edge: s.shape === 'round' ? { kind: 'reeded', count: 110, depth: 0.045 } : { kind: 'plain' },
		seed: 11
	};
}

interface Option<T> {
	value: T;
	label: string;
}

function segmented<T extends string>(
	name: string,
	options: Option<T>[],
	value: T,
	onChange: (v: T) => void
): HTMLElement {
	const wrap = document.createElement('div');
	wrap.className = 'strike-seg';
	wrap.setAttribute('role', 'radiogroup');
	wrap.setAttribute('aria-label', name);
	for (const o of options) {
		const b = document.createElement('button');
		b.type = 'button';
		b.textContent = o.label;
		b.setAttribute('role', 'radio');
		b.setAttribute('aria-checked', String(o.value === value));
		b.addEventListener('click', () => {
			for (const c of wrap.children) c.setAttribute('aria-checked', 'false');
			b.setAttribute('aria-checked', 'true');
			onChange(o.value);
		});
		wrap.appendChild(b);
	}
	return wrap;
}

function field(label: string, control: HTMLElement, id?: string): HTMLElement {
	const row = document.createElement('div');
	row.className = 'strike-row';
	const l = document.createElement(id ? 'label' : 'span');
	l.className = 'strike-label';
	l.textContent = label;
	if (id) l.setAttribute('for', id);
	row.append(l, control);
	return row;
}

export interface MountOptions {
	font: FontSource;
	initial?: Partial<StrikeState>;
}

/** Build the viewer and its controls inside `root`. */
export function mountStrike(root: HTMLElement, o: MountOptions): () => void {
	const state: StrikeState = {
		legend: 'TEMPVS ET FORMA',
		centre: 'C',
		below: 'MMXXVI',
		weight: 900,
		metal: 'gold',
		finish: 'mint',
		shape: 'round',
		...o.initial
	};

	root.classList.add('strike');
	const stage = document.createElement('div');
	stage.className = 'strike-stage';
	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-label', 'The coin. Drag to turn it.');
	const status = document.createElement('p');
	status.className = 'strike-status';
	status.setAttribute('aria-live', 'polite');
	const turn = document.createElement('button');
	turn.type = 'button';
	turn.className = 'strike-turn';
	turn.textContent = 'Turn over';
	stage.append(canvas, status, turn);

	const panel = document.createElement('div');
	panel.className = 'strike-panel';
	const input = (id: string, value: string, max: number, key: 'legend' | 'centre' | 'below') => {
		const el = document.createElement('input');
		el.id = id;
		el.type = 'text';
		el.value = value;
		el.maxLength = max;
		el.spellcheck = false;
		el.autocomplete = 'off';
		el.addEventListener('input', () => {
			state[key] = el.value;
			schedule();
		});
		return el;
	};
	const weight = document.createElement('input');
	weight.id = 'strike-weight';
	weight.type = 'range';
	weight.min = '100';
	weight.max = '900';
	weight.step = '1';
	weight.value = String(state.weight);
	const weightOut = document.createElement('output');
	weightOut.className = 'strike-weight-out';
	const showWeight = () => {
		weightOut.textContent = `${state.weight} ${weightName(state.weight)}`;
		weightOut.style.fontVariationSettings = `'wght' ${state.weight}`;
	};
	showWeight();
	weight.addEventListener('input', () => {
		state.weight = Number(weight.value);
		showWeight();
		schedule();
	});
	const weightWrap = document.createElement('div');
	weightWrap.className = 'strike-weight';
	weightWrap.append(weight, weightOut);

	panel.append(
		field('Legend', input('strike-legend', state.legend, 48, 'legend'), 'strike-legend'),
		field('Middle', input('strike-centre', state.centre, 8, 'centre'), 'strike-centre'),
		field('Below', input('strike-below', state.below, 24, 'below'), 'strike-below'),
		field('Weight', weightWrap, 'strike-weight'),
		field(
			'Metal',
			segmented<MetalName>(
				'Metal',
				[
					{ value: 'gold', label: 'Gold' },
					{ value: 'silver', label: 'Silver' },
					{ value: 'copper', label: 'Copper' },
					{ value: 'bronze', label: 'Bronze' }
				],
				state.metal,
				(v) => {
					state.metal = v;
					schedule(true);
				}
			)
		),
		field(
			'Finish',
			segmented<FinishName>(
				'Finish',
				[
					{ value: 'proof', label: 'Proof' },
					{ value: 'mint', label: 'Satin' },
					{ value: 'artefact', label: 'Kept' },
					{ value: 'antique', label: 'Cast' }
				],
				state.finish,
				(v) => {
					state.finish = v;
					schedule(true);
				}
			)
		),
		field(
			'Shape',
			segmented<StrikeState['shape']>(
				'Shape',
				[
					{ value: 'round', label: 'Round' },
					{ value: 'octagon', label: 'Octagon' },
					{ value: 'flower', label: 'Flower' },
					{ value: 'heptagon', label: 'Heptagon' }
				],
				state.shape,
				(v) => {
					state.shape = v;
					schedule(true);
				}
			)
		)
	);
	const hint = document.createElement('p');
	hint.className = 'strike-hint';
	hint.textContent = 'Spaces in a legend are struck as interpuncts. Drag the coin to turn it.';
	panel.appendChild(hint);
	root.append(stage, panel);

	// Three.
	const renderer = makeRenderer(canvas, 10, 10, Math.min(2, window.devicePixelRatio || 1));
	renderer.toneMappingExposure = 1.15;
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(20, 1, 1, 2000);
	const envs = new Map<EnvPreset, THREE.Texture>();
	const env = (p: EnvPreset) => {
		if (!envs.has(p)) envs.set(p, environment(renderer, p));
		return envs.get(p)!;
	};
	const holder = new THREE.Group();
	scene.add(holder);
	const dist = 28 / 2 / 0.74 / Math.tan(THREE.MathUtils.degToRad(10));
	camera.position.set(0, 0, dist);
	camera.near = dist / 10;
	camera.far = dist * 10;

	const resize = () => {
		const r = stage.getBoundingClientRect();
		const w = Math.max(1, Math.round(r.width));
		const h = Math.max(1, Math.round(r.height));
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		// Keep the coin whole in a narrow frame.
		camera.fov =
			w < h
				? 2 *
					THREE.MathUtils.radToDeg(
						Math.atan(Math.tan(THREE.MathUtils.degToRad(10)) / camera.aspect)
					)
				: 20;
		camera.updateProjectionMatrix();
	};
	const ro = new ResizeObserver(resize);
	ro.observe(stage);
	resize();

	// Striking: quick at 1024 px, then finer when nothing has changed for a moment.
	let coin: Coin | null = null;
	let token = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let fine: ReturnType<typeof setTimeout> | undefined;
	const strike = async (res: number) => {
		const mine = ++token;
		status.textContent = 'Striking…';
		const t0 = performance.now();
		const spec = strikeSpec(state, o.font);
		const next = await buildCoin(spec, { font: o.font, res, quality: 'medium' });
		if (mine !== token) {
			next.dispose();
			return;
		}
		if (coin) {
			holder.remove(coin.group);
			coin.dispose();
		}
		coin = next;
		holder.add(coin.group);
		scene.environment = env(state.finish === 'proof' ? 'cameo' : 'noir');
		status.textContent = `Struck in ${((performance.now() - t0) / 1000).toFixed(1)} s · ${state.weight} ${weightName(state.weight)}`;
		if (res < 2048) {
			clearTimeout(fine);
			fine = setTimeout(() => strike(2048), 900);
		}
	};
	const schedule = (now = false) => {
		clearTimeout(timer);
		clearTimeout(fine);
		timer = setTimeout(() => strike(1024), now ? 0 : 160);
	};

	// Turning it by hand.
	let yaw = 0.25;
	let pitch = -0.12;
	let vYaw = 0;
	let vPitch = 0;
	let target = 0;
	let dragging = false;
	let last = { x: 0, y: 0 };
	let idle = 0;
	canvas.addEventListener('pointerdown', (e) => {
		dragging = true;
		last = { x: e.clientX, y: e.clientY };
		canvas.setPointerCapture(e.pointerId);
	});
	canvas.addEventListener('pointermove', (e) => {
		if (!dragging) return;
		const dx = e.clientX - last.x;
		const dy = e.clientY - last.y;
		last = { x: e.clientX, y: e.clientY };
		vYaw = dx * 0.008;
		vPitch = dy * 0.006;
		yaw += vYaw;
		pitch = Math.max(-0.9, Math.min(0.9, pitch + vPitch));
		target = yaw;
		idle = 0;
	});
	const end = () => (dragging = false);
	canvas.addEventListener('pointerup', end);
	canvas.addEventListener('pointercancel', end);
	turn.addEventListener('click', () => {
		target = Math.round((yaw + Math.PI) / Math.PI) * Math.PI;
		vYaw = 0;
		idle = 0;
	});

	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	let visible = true;
	const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
	io.observe(stage);
	let raf = 0;
	let prev = performance.now();
	const loop = (now: number) => {
		raf = requestAnimationFrame(loop);
		const dt = Math.min(0.05, (now - prev) / 1000);
		prev = now;
		if (!visible) return;
		if (!dragging) {
			idle += dt;
			if (Math.abs(target - yaw) > 0.001 && vYaw === 0) {
				yaw += (target - yaw) * Math.min(1, dt * 5);
			} else {
				vYaw *= Math.pow(0.04, dt);
				vPitch *= Math.pow(0.04, dt);
				if (Math.abs(vYaw) < 0.0005) vYaw = 0;
				yaw += vYaw;
				target = yaw;
			}
			pitch += (-0.12 - pitch) * Math.min(1, dt * 1.5);
		}
		const sway = reduce ? 0 : Math.sin(now / 2400) * 0.14 * Math.min(1, idle / 2);
		holder.rotation.set(pitch, yaw + sway, 0);
		scene.environmentRotation.y = reduce ? 0 : Math.sin(now / 5200) * 0.25;
		renderer.render(scene, camera);
	};
	raf = requestAnimationFrame(loop);
	schedule(true);

	return () => {
		cancelAnimationFrame(raf);
		ro.disconnect();
		io.disconnect();
		clearTimeout(timer);
		clearTimeout(fine);
		coin?.dispose();
		for (const t of envs.values()) t.dispose();
		renderer.dispose();
	};
}
