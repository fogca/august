// From coverage to metal: height, normals, roughness and the dirt in the
// recesses, as plain arrays (rows from the bottom up, as the textures read).
//
// A relief letter's profile comes from its distance field: every point inside
// a stroke knows how far it is from the stroke's edge, and the height follows
// that distance up a rounded shoulder. So a Black stem is a plateau with
// sloping sides and a Thin one a sharp ridge — what a punch does to metal.

import type { Coverage } from './svg.js';

const INF = 1e20;

/** Squared Euclidean distance transform of one line (Felzenszwalb & Huttenlocher). */
function edt1d(
	grid: Float32Array,
	offset: number,
	stride: number,
	length: number,
	f: Float64Array,
	v: Int32Array,
	z: Float64Array
): void {
	v[0] = 0;
	z[0] = -INF;
	z[1] = INF;
	f[0] = grid[offset];
	for (let q = 1, k = 0; q < length; q++) {
		f[q] = grid[offset + q * stride];
		const q2 = q * q;
		let s: number;
		do {
			const r = v[k];
			s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2;
		} while (s <= z[k] && --k > -1);
		k++;
		v[k] = q;
		z[k] = s;
		z[k + 1] = INF;
	}
	for (let q = 0, k = 0; q < length; q++) {
		while (z[k + 1] < q) k++;
		const r = v[k];
		const qr = q - r;
		grid[offset + q * stride] = f[r] + qr * qr;
	}
}

function edt2d(grid: Float32Array, w: number, h: number): void {
	const n = Math.max(w, h);
	const f = new Float64Array(n);
	const v = new Int32Array(n);
	const z = new Float64Array(n + 1);
	for (let x = 0; x < w; x++) edt1d(grid, x, w, h, f, v, z);
	for (let y = 0; y < h; y++) edt1d(grid, y * w, 1, w, f, v, z);
}

/** Signed distance to the edge of the covered area, in pixels: positive
 *  inside, negative outside. Anti-aliased edges give sub-pixel accuracy. */
export function signedDistance(cov: Coverage): Float32Array {
	const { data, width: w, height: h } = cov;
	const outer = new Float32Array(w * h);
	const inner = new Float32Array(w * h);
	for (let i = 0; i < data.length; i++) {
		const a = data[i];
		if (a >= 0.999) {
			outer[i] = 0;
			inner[i] = INF;
		} else if (a <= 0.001) {
			outer[i] = INF;
			inner[i] = 0;
		} else {
			const d = 0.5 - a;
			outer[i] = d > 0 ? d * d : 0;
			inner[i] = d < 0 ? d * d : 0;
		}
	}
	edt2d(outer, w, h);
	edt2d(inner, w, h);
	const out = new Float32Array(w * h);
	for (let i = 0; i < out.length; i++) out[i] = Math.sqrt(inner[i]) - Math.sqrt(outer[i]);
	return out;
}

/** The shoulder of a relief: 0 at the edge, 1 once `t` reaches 1; steep at
 *  the foot, rounding over at the top. */
export function shoulder(t: number, exponent = 2.2): number {
	if (t <= 0) return 0;
	if (t >= 1) return 1;
	return 1 - Math.pow(1 - t, exponent);
}

/** Separable box blur, run `passes` times (3 ≈ a gaussian). */
export function blur(
	src: Float32Array,
	w: number,
	h: number,
	radius: number,
	passes = 2
): Float32Array {
	const r = Math.max(1, Math.round(radius));
	const a = Float32Array.from(src);
	const b = new Float32Array(src.length);
	const norm = 1 / (2 * r + 1);
	for (let p = 0; p < passes; p++) {
		for (let y = 0; y < h; y++) {
			const row = y * w;
			let acc = 0;
			for (let x = -r; x <= r; x++) acc += a[row + clamp(x, 0, w - 1)];
			for (let x = 0; x < w; x++) {
				b[row + x] = acc * norm;
				acc += a[row + Math.min(x + r + 1, w - 1)] - a[row + Math.max(x - r, 0)];
			}
		}
		for (let x = 0; x < w; x++) {
			let acc = 0;
			for (let y = -r; y <= r; y++) acc += b[clamp(y, 0, h - 1) * w + x];
			for (let y = 0; y < h; y++) {
				a[y * w + x] = acc * norm;
				acc += b[Math.min(y + r + 1, h - 1) * w + x] - b[Math.max(y - r, 0) * w + x];
			}
		}
	}
	return a;
}

function clamp(v: number, lo: number, hi: number): number {
	return v < lo ? lo : v > hi ? hi : v;
}

/** Smooth value noise on a lattice, -1…1; deterministic for a seed. */
export function makeNoise(seed: number): (x: number, y: number) => number {
	const perm = new Uint8Array(512);
	const vals = new Float32Array(256);
	let s = seed >>> 0 || 1;
	const rand = () => {
		s ^= s << 13;
		s ^= s >>> 17;
		s ^= s << 5;
		return (s >>> 0) / 4294967296;
	};
	const p = Array.from({ length: 256 }, (_, i) => i);
	for (let i = 255; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[p[i], p[j]] = [p[j], p[i]];
	}
	for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
	for (let i = 0; i < 256; i++) vals[i] = rand() * 2 - 1;
	return (x: number, y: number) => {
		const xi = Math.floor(x);
		const yi = Math.floor(y);
		const xf = x - xi;
		const yf = y - yi;
		const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
		const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
		const X = xi & 255;
		const Y = yi & 255;
		const a = vals[perm[perm[X] + Y]];
		const b = vals[perm[perm[X + 1] + Y]];
		const c = vals[perm[perm[X] + Y + 1]];
		const d = vals[perm[perm[X + 1] + Y + 1]];
		return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
	};
}

/** Fractal noise over a w×h field; `scale` is the size of the largest
 *  feature in pixels. Returns -1…1 (roughly). */
export function fbmField(
	w: number,
	h: number,
	scale: number,
	octaves: number,
	seed: number,
	gain = 0.5
): Float32Array {
	const noise = makeNoise(seed);
	const out = new Float32Array(w * h);
	let amp = 1;
	let freq = 1 / scale;
	let total = 0;
	for (let o = 0; o < octaves; o++) {
		const off = o * 37.17;
		for (let y = 0; y < h; y++) {
			const row = y * w;
			const ny = y * freq + off;
			for (let x = 0; x < w; x++) out[row + x] += noise(x * freq + off, ny) * amp;
		}
		total += amp;
		amp *= gain;
		freq *= 2;
	}
	for (let i = 0; i < out.length; i++) out[i] /= total;
	return out;
}

/** Tangent-space normals from a height field (mm), packed as RGBA bytes.
 *  `mmPerPx` turns the pixel grid into the same units as the heights;
 *  `bump` (optional) adds fine detail to the normals only. */
export function normalsFromHeight(
	height: Float32Array,
	w: number,
	h: number,
	mmPerPx: number,
	bump?: { field: Float32Array; amount: Float32Array | number }
): Uint8Array {
	const out = new Uint8Array(w * h * 4);
	const inv = 1 / (2 * mmPerPx);
	for (let y = 0; y < h; y++) {
		const y0 = Math.max(y - 1, 0) * w;
		const y1 = Math.min(y + 1, h - 1) * w;
		const row = y * w;
		for (let x = 0; x < w; x++) {
			const x0 = Math.max(x - 1, 0);
			const x1 = Math.min(x + 1, w - 1);
			let dx = (height[row + x1] - height[row + x0]) * inv;
			let dy = (height[y1 + x] - height[y0 + x]) * inv;
			if (bump) {
				const k = typeof bump.amount === 'number' ? bump.amount : bump.amount[row + x];
				if (k) {
					const f = bump.field;
					dx += (f[row + x1] - f[row + x0]) * inv * k;
					dy += (f[y1 + x] - f[y0 + x]) * inv * k;
				}
			}
			const len = Math.sqrt(dx * dx + dy * dy + 1);
			const i = (row + x) * 4;
			out[i] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
			out[i + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
			out[i + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
			out[i + 3] = 255;
		}
	}
	return out;
}

/** Strokes drawn at random on a canvas — scratches, or the lines of brushing.
 *  Returns coverage 0…1, rows bottom-up. */
export function strokes(
	w: number,
	h: number,
	opts: {
		count: number;
		seed: number;
		/** Line length as a fraction of the width (min, max). */
		length: [number, number];
		/** Line width in pixels. */
		width: number;
		alpha: [number, number];
		/** Direction in radians, or 'any', or 'concentric' (arcs round the centre). */
		direction: number | 'any' | 'concentric';
		/** Wobble of a stroke's direction, radians. */
		jitter?: number;
	}
): Float32Array {
	const canvas = document.createElement('canvas');
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
	ctx.fillStyle = '#000';
	ctx.fillRect(0, 0, w, h);
	ctx.lineCap = 'round';
	ctx.lineWidth = opts.width;
	let s = opts.seed >>> 0 || 1;
	const rand = () => {
		s ^= s << 13;
		s ^= s >>> 17;
		s ^= s << 5;
		return (s >>> 0) / 4294967296;
	};
	for (let i = 0; i < opts.count; i++) {
		const a = opts.alpha[0] + rand() * (opts.alpha[1] - opts.alpha[0]);
		ctx.strokeStyle = `rgba(255,255,255,${a})`;
		ctx.beginPath();
		if (opts.direction === 'concentric') {
			const r = Math.sqrt(rand()) * w * 0.5;
			const start = rand() * Math.PI * 2;
			const len = (opts.length[0] + rand() * (opts.length[1] - opts.length[0])) * Math.PI * 2;
			ctx.arc(w / 2, h / 2, r, start, start + len);
		} else {
			const x = rand() * w;
			const y = rand() * h;
			const len = (opts.length[0] + rand() * (opts.length[1] - opts.length[0])) * w;
			const dir =
				(opts.direction === 'any' ? rand() * Math.PI : opts.direction) +
				(rand() - 0.5) * (opts.jitter ?? 0);
			const dx = (Math.cos(dir) * len) / 2;
			const dy = (Math.sin(dir) * len) / 2;
			ctx.moveTo(x - dx, y - dy);
			ctx.lineTo(x + dx, y + dy);
		}
		ctx.stroke();
	}
	const rgba = ctx.getImageData(0, 0, w, h).data;
	const out = new Float32Array(w * h);
	for (let y = 0; y < h; y++) {
		const src = y * w * 4;
		const dst = (h - 1 - y) * w;
		for (let x = 0; x < w; x++) out[dst + x] = rgba[src + x * 4] / 255;
	}
	return out;
}
