// A board of dark red wood, for the medal to hang on (2026-12-01, at the
// user's request — "色は良い感じ。木目をもっと出して": keep the colour of
// the plaster it replaces, and show the grain).
//
// Wood reads as wood by its grain: growth rings that wave across the board,
// each a pale band of earlywood and a thin dark line of latewood; long fine
// fibres; the open pores of a coarse-grained timber, drawn out as dashes; and
// a satin of wax that catches the light along the fibres. The rings stand a
// little proud, as on a brushed board, so a raking light finds them.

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
	/** Distance between growth rings, mm. */
	ring?: number;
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
	const ring = (o.ring ?? 3.3) / mm;
	const ca = Math.cos(ang);
	const sa = Math.sin(ang);

	const warp = makeNoise(seed);
	const figure = makeNoise(seed + 1);
	const fibre = makeNoise(seed + 2);
	const pore = makeNoise(seed + 3);
	const stain = fbmField(W, H, 30 / mm, 4, seed + 4);
	const wave = fbmField(W, H, 60 / mm, 3, seed + 5);

	const height = new Float32Array(n);
	const late = new Float32Array(n);
	const fib = new Float32Array(n);
	const pores = new Float32Array(n);
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const i = y * W + x;
			// Along the grain (u) and across it (v), in pixels.
			const u = x * ca + y * sa;
			const v = -x * sa + y * ca;
			// The rings wander: a slow wave across the board and a slower one along it.
			const w =
				warp(u / (90 / mm), v / (40 / mm)) * ring * 3 +
				warp(u / (30 / mm) + 7, v / (14 / mm)) * ring * 0.5;
			const r = (v + w) / ring + figure(u / (120 / mm), v / (60 / mm)) * 0.6;
			const ph = r - Math.floor(r);
			// Earlywood rises slowly; the latewood is a thin dark line at the ring's end.
			const lw = Math.max(0, (ph - 0.7) / 0.27);
			late[i] = lw * lw * (3 - 2 * lw) * (1 - Math.max(0, (ph - 0.97) / 0.03));
			// Fine fibres, long along the grain.
			fib[i] =
				fibre(u / (14 / mm), v / (0.09 / mm)) * 0.6 + fibre(u / (5 / mm), v / (0.04 / mm)) * 0.4;
			// Open pores, drawn out into dashes.
			const p = pore(u / (1.4 / mm), v / (0.07 / mm));
			pores[i] = p > 0.5 ? Math.min(1, (p - 0.5) / 0.15) : 0;
			height[i] =
				wave[i] * 0.25 + late[i] * 0.045 + fib[i] * 0.012 - pores[i] * 0.035 + stain[i] * 0.02;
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
				(1 + stain[i] * 0.22 + wave[i] * 0.1) *
				(1 - late[i] * 0.52) *
				(1 + fib[i] * 0.17) *
				(1 - pores[i] * 0.6);
			if (hung) {
				const dx = (x + 0.5) * mm - o.width / 2;
				const dy = (y + 0.5) * mm - o.height / 2;
				const d = Math.sqrt(dx * dx + dy * dy) - hung;
				if (d < 6) k *= 0.6 + 0.4 * Math.min(1, Math.max(0, d / 6)) ** 0.7;
			}
			for (let c = 0; c < 3; c++) {
				// Earlywood a touch warmer and lighter than the latewood.
				const warm = c === 1 ? 1 + (1 - late[i]) * 0.12 : 1;
				albedo[i * 4 + c] = Math.round(Math.min(1, color[c] * k * warm) * 255);
			}
			albedo[i * 4 + 3] = 255;
			// Waxed: satin along the fibres, duller in the pores and the latewood.
			const r = 0.5 + late[i] * 0.12 + pores[i] * 0.3 - fib[i] * 0.05;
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
