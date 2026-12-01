// A troweled plaster wall, drawn rather than photographed.
//
// What makes plaster read as plaster under a raking light is how it was laid:
// patches spread one over another by the trowel, each smoothed flat with a
// slight ridge where the blade lifted; air pores; a few hairline cracks; the
// high spots burnished to a dull sheen and dust left in the hollows. Each of
// those is a layer here, summed into a height (for the normals), a colour and
// a roughness.

import * as THREE from 'three';
import { blur, fbmField, makeNoise, normalsFromHeight } from '$lib/coins/relief.js';

export interface PlasterOptions {
	/** Size of the wall, mm. */
	width: number;
	height: number;
	/** Pixels across. */
	px?: number;
	/** Linear RGB. */
	color?: [number, number, number];
	seed?: number;
	/** Something hung on the wall (centred), mm: the plaster darkens round it. */
	hung?: { radius: number };
}

function rng(seed: number): () => number {
	let s = seed >>> 0 || 1;
	return () => {
		s ^= s << 13;
		s ^= s >>> 17;
		s ^= s << 5;
		return (s >>> 0) / 4294967296;
	};
}

/** Read a canvas back as 0…1 values, rows from the bottom (as the textures read). */
function readBack(canvas: HTMLCanvasElement): Float32Array {
	const { width: w, height: h } = canvas;
	const rgba = canvas.getContext('2d')!.getImageData(0, 0, w, h).data;
	const out = new Float32Array(w * h);
	for (let y = 0; y < h; y++) {
		const src = y * w * 4;
		const dst = (h - 1 - y) * w;
		for (let x = 0; x < w; x++) out[dst + x] = rgba[src + x * 4] / 255;
	}
	return out;
}

export function plasterWall(o: PlasterOptions): THREE.Mesh {
	const W = o.px ?? 2048;
	const H = Math.round((W * o.height) / o.width);
	const mm = o.width / W;
	const n = W * H;
	const seed = o.seed ?? 3;
	const color = o.color ?? [0.07, 0.017, 0.019];
	const rand = rng(seed * 7919);

	// 1. The lay of the plaster: soft lumps where it was pushed on thick, the
	//    shapes bent (domain-warped) as a trowel bends them, and thin creases
	//    where one stroke met the next.
	const warpX = fbmField(W, H, 34 / mm, 3, seed + 20);
	const warpY = fbmField(W, H, 34 / mm, 3, seed + 21);
	const lumpNoise = makeNoise(seed + 22);
	const creaseNoise = makeNoise(seed + 23);
	const lumps = new Float32Array(n);
	const creases = new Float32Array(n);
	{
		const sl = 15 / mm;
		const sc = 11 / mm;
		// The trowel works along one diagonal: stretch the shapes that way.
		const ca = Math.cos(-0.55);
		const sa = Math.sin(-0.55);
		for (let y = 0; y < H; y++) {
			for (let x = 0; x < W; x++) {
				const i = y * W + x;
				const rx = (x * ca + y * sa) * 0.7;
				const ry = -x * sa + y * ca;
				const u = rx / sl + warpX[i] * 1.6;
				const v = ry / sl + warpY[i] * 1.6;
				let f = 0;
				let amp = 1;
				let fr = 1;
				for (let o2 = 0; o2 < 4; o2++) {
					f += lumpNoise(u * fr + o2 * 5.3, v * fr + o2 * 2.9) * amp;
					amp *= 0.5;
					fr *= 2.03;
				}
				lumps[i] = f / 1.875;
				// A crease only here and there, where one stroke stopped.
				const c = creaseNoise(rx / sc + warpX[i] * 2.2, ry / sc + warpY[i] * 2.2);
				const r = 1 - Math.min(1, Math.abs(c) * 9);
				const here = Math.max(0, lumpNoise(rx / (sc * 2.3) + 40, ry / (sc * 2.3) - 40));
				creases[i] = r * r * r * Math.min(1, here * 2.2);
			}
		}
	}
	// The blade's direction: noise stretched along one diagonal, and its ridged
	// form for the crests it leaves.
	const sweeps = new Float32Array(n);
	const ridges = new Float32Array(n);
	{
		const noise = makeNoise(seed + 6);
		const ca = Math.cos(-0.55);
		const sa = Math.sin(-0.55);
		const long = 22 / mm;
		const short = 5 / mm;
		for (let y = 0; y < H; y++) {
			for (let x = 0; x < W; x++) {
				const u = (x * ca + y * sa) / long;
				const v = (-x * sa + y * ca) / short;
				let f = 0;
				let amp = 1;
				let fr = 1;
				for (let o2 = 0; o2 < 4; o2++) {
					f += noise(u * fr + o2 * 17.3, v * fr + o2 * 9.1) * amp;
					amp *= 0.5;
					fr *= 2.1;
				}
				f /= 1.875;
				const i = y * W + x;
				sweeps[i] = f;
				const r = 1 - Math.min(1, Math.abs(f) * 3);
				ridges[i] = r * r * r * r;
			}
		}
	}
	const ctx = (() => {
		const canvas = document.createElement('canvas');
		canvas.width = W;
		canvas.height = H;
		return canvas.getContext('2d', { willReadFrequently: true })!;
	})();
	const canvas = ctx.canvas;

	// 2. Pores and 3. hairline cracks.
	ctx.fillStyle = '#000';
	ctx.fillRect(0, 0, W, H);
	const pores = Math.round((o.width * o.height) / 9);
	for (let k = 0; k < pores; k++) {
		const r = (0.06 + Math.pow(rand(), 3) * 0.4) / mm;
		ctx.fillStyle = `rgba(255,255,255,${0.5 + rand() * 0.5})`;
		ctx.beginPath();
		ctx.ellipse(
			rand() * W,
			rand() * H,
			r,
			r * (0.6 + rand() * 0.4),
			rand() * Math.PI,
			0,
			Math.PI * 2
		);
		ctx.fill();
	}
	const poreMap = readBack(canvas);
	ctx.fillStyle = '#000';
	ctx.fillRect(0, 0, W, H);
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	const cracks = Math.round((o.width * o.height) / 2200);
	for (let k = 0; k < cracks; k++) {
		let x = rand() * W;
		let y = rand() * H;
		let dir = rand() * Math.PI * 2;
		const steps = 30 + Math.floor(rand() * 90);
		ctx.lineWidth = Math.max(0.8, (0.04 + rand() * 0.06) / mm);
		ctx.strokeStyle = `rgba(255,255,255,${0.5 + rand() * 0.5})`;
		ctx.beginPath();
		ctx.moveTo(x, y);
		for (let i = 0; i < steps; i++) {
			dir += (rand() - 0.5) * 0.9;
			x += (Math.cos(dir) * 0.45) / mm;
			y += (Math.sin(dir) * 0.45) / mm;
			ctx.lineTo(x, y);
		}
		ctx.stroke();
	}
	const crackMap = readBack(canvas);

	// 4. The wall's own waves, fine grain and old stains.
	const big = fbmField(W, H, 40 / mm, 4, seed);
	const mid = fbmField(W, H, 7 / mm, 3, seed + 4);
	const grain = fbmField(W, H, 0.5 / mm, 2, seed + 2, 0.6);
	const stain = fbmField(W, H, 22 / mm, 4, seed + 5);

	const height = new Float32Array(n);
	for (let i = 0; i < n; i++) {
		height[i] =
			big[i] * 0.8 +
			lumps[i] * 0.45 +
			sweeps[i] * 0.3 +
			ridges[i] * 0.07 +
			mid[i] * 0.06 -
			creases[i] * 0.06 +
			grain[i] * 0.03 -
			poreMap[i] * 0.09 -
			crackMap[i] * 0.07;
	}
	// High spots and hollows, against the neighbourhood.
	const near = blur(height, W, H, 0.8 / mm, 2);
	const normal = normalsFromHeight(height, W, H, mm);

	// Where something hangs, the plaster round it gets less light and more dust.
	const hung = o.hung?.radius ?? 0;

	const albedo = new Uint8Array(n * 4);
	const rough = new Uint8Array(n * 4);
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const i = y * W + x;
			const rel = Math.max(-1, Math.min(1, (height[i] - near[i]) / 0.05));
			const top = Math.max(0, rel);
			const hollow = Math.max(0, -rel);
			let k =
				(1 +
					big[i] * 0.18 +
					stain[i] * 0.22 +
					lumps[i] * 0.1 +
					sweeps[i] * 0.12 +
					ridges[i] * 0.12 +
					grain[i] * 0.05) *
				(1 + top * 0.16) *
				(1 - hollow * 0.3) *
				(1 - creases[i] * 0.25) *
				(1 - poreMap[i] * 0.55) *
				(1 - crackMap[i] * 0.5);
			if (hung) {
				const dx = (x + 0.5) * mm - o.width / 2;
				const dy = (y + 0.5) * mm - o.height / 2;
				const d = Math.sqrt(dx * dx + dy * dy) - hung;
				if (d < 6) k *= 0.55 + 0.45 * Math.min(1, Math.max(0, d / 6)) ** 0.7;
			}
			// Burnished tops lose a little of their red to a dusty sheen.
			for (let c = 0; c < 3; c++) {
				const v = color[c] * k * (1 + top * (c === 0 ? 0 : 0.25));
				albedo[i * 4 + c] = Math.round(Math.min(1, v) * 255);
			}
			albedo[i * 4 + 3] = 255;
			const r = 0.9 - top * 0.3 + hollow * 0.06 + poreMap[i] * 0.1;
			rough[i * 4] = 255;
			rough[i * 4 + 1] = Math.round(Math.min(1, Math.max(0.35, r)) * 255);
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
