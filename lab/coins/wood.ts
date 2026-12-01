// A board of dark red wood, for the medal to hang on (2026-12-01, at the
// user's request — "色は良い感じ。木目をもっと出して": keep the colour of
// the plaster it replaces, and show the grain).
//
// Quarter-sawn, as a mahogany board is for a fine piece: the grain runs
// straight and long, and what shows is not rings but ribbons — bands of
// lighter and darker wood of every width, wandering a little; fine fibres
// within them; open pores drawn out into short dark dashes; and a waxed satin
// whose sheen changes from band to band. (A first try drew growth rings as
// contour lines; they looked contrived — "木目がわざとらしい" — so none here.)

import * as THREE from 'three';
import { fbmField, makeNoise, normalsFromHeight } from '$lib/coins/relief.js';

export interface WoodOptions {
	/** Size of the board, mm. */
	width: number;
	height: number;
	/** Pixels across. */
	px?: number;
	/** Linear RGB of the wood. */
	color?: [number, number, number];
	/** The grain's direction, radians (0: along x). */
	angle?: number;
	seed?: number;
	/** Something hung on the board (centred), mm: the wood darkens round it. */
	hung?: { radius: number };
}

export function woodPanel(o: WoodOptions): THREE.Mesh {
	const W = o.px ?? 2048;
	const H = Math.round((W * o.height) / o.width);
	const mm = o.width / W;
	const n = W * H;
	const seed = o.seed ?? 11;
	const color = o.color ?? [0.07, 0.017, 0.019];
	const ang = o.angle ?? -0.55;
	const ca = Math.cos(ang);
	const sa = Math.sin(ang);

	const wander = makeNoise(seed);
	const ribbon = makeNoise(seed + 1);
	const fibre = makeNoise(seed + 2);
	const pore = makeNoise(seed + 3);
	const stain = fbmField(W, H, 40 / mm, 4, seed + 4);
	const wave = fbmField(W, H, 70 / mm, 3, seed + 5);

	const bands = new Float32Array(n);
	const fib = new Float32Array(n);
	const pores = new Float32Array(n);
	const height = new Float32Array(n);
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const i = y * W + x;
			// Along the grain (u) and across it (v), in mm, the lines wandering a little.
			const u = (x * ca + y * sa) * mm;
			let v = (-x * sa + y * ca) * mm;
			v += wander(u / 220, v / 90) * 3.2 + wander(u / 60 + 9, v / 30) * 0.6;
			// Ribbons: noise stretched hard along the grain, at two widths.
			const b =
				ribbon(u / 180, v / 2.6) * 0.56 +
				ribbon(u / 70 + 3, v / 0.9) * 0.28 +
				ribbon(u / 25 + 7, v / 0.35) * 0.16;
			bands[i] = b;
			// Fibres: finer still.
			fib[i] = fibre(u / 16, v / 0.07) * 0.6 + fibre(u / 5, v / 0.03) * 0.4;
			// Pores: short dashes along the grain, here and there.
			const p = pore(u / 0.8, v / 0.03);
			pores[i] = p > 0.55 ? Math.min(1, (p - 0.55) / 0.12) : 0;
			height[i] = wave[i] * 0.08 + fib[i] * 0.003 - pores[i] * 0.018;
		}
	}
	const normal = normalsFromHeight(height, W, H, mm);

	const hung = o.hung?.radius ?? 0;
	const albedo = new Uint8Array(n * 4);
	const rough = new Uint8Array(n * 4);
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const i = y * W + x;
			let k =
				(1 + stain[i] * 0.2 + wave[i] * 0.06) *
				(1 + bands[i] * 0.3) *
				(1 + fib[i] * 0.11) *
				(1 - pores[i] * 0.45);
			if (hung) {
				const dx = (x + 0.5) * mm - o.width / 2;
				const dy = (y + 0.5) * mm - o.height / 2;
				const d = Math.sqrt(dx * dx + dy * dy) - hung;
				if (d < 6) k *= 0.6 + 0.4 * Math.min(1, Math.max(0, d / 6)) ** 0.7;
			}
			for (let c = 0; c < 3; c++) {
				// The lighter ribbons a touch warmer.
				const warm = c === 1 ? 1 + Math.max(0, bands[i]) * 0.1 : 1;
				albedo[i * 4 + c] = Math.round(Math.min(1, color[c] * k * warm) * 255);
			}
			albedo[i * 4 + 3] = 255;
			// The wax's sheen shifts from ribbon to ribbon.
			const r = 0.52 + bands[i] * 0.1 + pores[i] * 0.25 - fib[i] * 0.03;
			rough[i * 4] = 255;
			rough[i * 4 + 1] = Math.round(Math.min(1, Math.max(0.3, r)) * 255);
			rough[i * 4 + 2] = 0;
			rough[i * 4 + 3] = 255;
		}
	}

	const tex = (data: Uint8Array) => {
		const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.UnsignedByteType);
		t.colorSpace = THREE.NoColorSpace;
		t.generateMipmaps = true;
		t.minFilter = THREE.LinearMipmapLinearFilter;
		t.magFilter = THREE.LinearFilter;
		t.anisotropy = 8;
		t.needsUpdate = true;
		return t;
	};
	const material = new THREE.MeshStandardMaterial({
		map: tex(albedo),
		normalMap: tex(normal),
		roughnessMap: tex(rough),
		roughness: 1,
		metalness: 0
	});
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(o.width, o.height), material);
	mesh.receiveShadow = true;
	return mesh;
}
