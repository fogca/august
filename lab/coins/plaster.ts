// A troweled plaster wall, drawn from noise: broad undulations, the creases
// the trowel leaves, fine grain and a few hairline cracks.

import * as THREE from 'three';
import { fbmField, makeNoise, normalsFromHeight, strokes } from '$lib/coins/relief.js';

export interface PlasterOptions {
	/** Size of the wall, mm. */
	width: number;
	height: number;
	/** Pixels across. */
	px?: number;
	/** Linear RGB. */
	color?: [number, number, number];
	seed?: number;
}

export function plasterWall(o: PlasterOptions): THREE.Mesh {
	const W = o.px ?? 1600;
	const H = Math.round((W * o.height) / o.width);
	const mm = o.width / W;
	const n = W * H;
	const seed = o.seed ?? 3;
	const color = o.color ?? [0.072, 0.017, 0.019];

	const big = fbmField(W, H, 34 / mm, 4, seed);
	const trowel = fbmField(W, H, 13 / mm, 3, seed + 1);
	const patch = fbmField(W, H, 6 / mm, 3, seed + 4);
	const grain = fbmField(W, H, 0.7 / mm, 2, seed + 2, 0.6);
	// The trowel's sweeps: noise stretched along one direction, and its
	// ridged form for the crests the blade leaves.
	const sweeps = new Float32Array(n);
	const ridges = new Float32Array(n);
	{
		const noise = makeNoise(seed + 6);
		const a = -0.55;
		const ca = Math.cos(a);
		const sa = Math.sin(a);
		const long = 22 / mm;
		const short = 5 / mm;
		for (let y = 0; y < H; y++) {
			for (let x = 0; x < W; x++) {
				const u = (x * ca + y * sa) / long;
				const v = (-x * sa + y * ca) / short;
				let f = 0;
				let amp = 1;
				let freq = 1;
				let total = 0;
				for (let o = 0; o < 4; o++) {
					f += noise(u * freq + o * 17.3, v * freq + o * 9.1) * amp;
					total += amp;
					amp *= 0.5;
					freq *= 2.1;
				}
				f /= total;
				const i = y * W + x;
				sweeps[i] = f;
				const r = 1 - Math.min(1, Math.abs(f) * 3);
				ridges[i] = r * r * r * r;
			}
		}
	}
	const cracks = strokes(W, H, {
		count: 40,
		seed: seed + 3,
		length: [0.01, 0.07],
		width: 1.1,
		alpha: [0.35, 0.95],
		direction: 'any',
		jitter: 1.4
	});

	const height = new Float32Array(n);
	for (let i = 0; i < n; i++) {
		height[i] =
			big[i] * 0.7 +
			sweeps[i] * 0.35 +
			ridges[i] * 0.09 +
			trowel[i] * 0.12 +
			Math.max(0, patch[i]) * 0.1 +
			grain[i] * 0.04 -
			cracks[i] * 0.1;
	}
	const normal = normalsFromHeight(height, W, H, mm);

	const albedo = new Uint8Array(n * 4);
	for (let i = 0; i < n; i++) {
		const k =
			(1 + big[i] * 0.25 + patch[i] * 0.1 + grain[i] * 0.08 + sweeps[i] * 0.3 + ridges[i] * 0.25) *
			(1 - cracks[i] * 0.45);
		for (let c = 0; c < 3; c++) albedo[i * 4 + c] = Math.round(Math.min(1, color[c] * k) * 255);
		albedo[i * 4 + 3] = 255;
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
		roughness: 0.93,
		metalness: 0
	});
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(o.width, o.height), material);
	mesh.receiveShadow = true;
	return mesh;
}
