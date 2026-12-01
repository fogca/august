// A coin from its description: the faces' relief drawn as SVG, turned into
// height, normals and finish, and mapped onto displaced meshes.

import * as THREE from 'three';
import { faceGrid, wall } from './geometry.js';
import {
	FINISHES,
	METALS,
	type Finish,
	type FinishName,
	type Metal,
	type MetalName
} from './metals.js';
import { blur, fbmField, normalsFromHeight, shoulder, signedDistance, strokes } from './relief.js';
import { outlinePath, perimeter, type ShapeSpec } from './shape.js';
import {
	elementMarkup,
	measure,
	rasterize,
	svgDocument,
	svgStrip,
	type Element,
	type FontSource,
	type TextStyle
} from './svg.js';

/** One level of relief: everything in it rises (or sinks, if `height` is
 *  negative) the same way. */
export interface ReliefGroup {
	elements: Element[];
	/** mm above the field; negative for incuse. */
	height: number;
	/** Width of the shoulder, mm: a stroke narrower than twice this never
	 *  reaches full height. */
	bevel: number;
	/** Steepness of the shoulder (higher: steeper wall, flatter top). */
	exponent?: number;
	/** Frosted, as a proof's devices (default true). */
	frost?: boolean;
}

export interface FaceSpec {
	groups: ReliefGroup[];
	/** The raised border along every edge of the face (and round a hole). */
	rim?: { width: number; height: number; round?: number; bevel?: number };
	/** How far the field sinks towards the middle, mm. */
	dish?: number;
}

export type EdgeSpec =
	| { kind: 'plain' }
	| { kind: 'reeded'; count: number; depth?: number }
	| {
			kind: 'lettered';
			text: string;
			style: TextStyle;
			/** How many times round the edge. */
			repeat?: number;
			depth?: number;
	  };

export interface CoinSpec {
	id: string;
	/** Largest width, mm. */
	diameter: number;
	thickness: number;
	shape: ShapeSpec;
	/** Diameter of a central hole, mm. */
	hole?: number;
	metal: MetalName;
	/** A bimetallic coin's centre, in another metal. */
	core?: { metal: MetalName; diameter: number };
	finish: FinishName;
	obverse: FaceSpec;
	reverse: FaceSpec;
	edge?: EdgeSpec;
	seed?: number;
}

export type Quality = 'low' | 'medium' | 'high';

export interface BuildOptions {
	font: FontSource;
	/** Pixels across a face's textures. */
	res?: number;
	quality?: Quality;
}

const MESH: Record<Quality, { rings: number; segments: number; edge: number }> = {
	low: { rings: 72, segments: 288, edge: 288 },
	medium: { rings: 180, segments: 720, edge: 1440 },
	high: { rings: 320, segments: 1440, edge: 2880 }
};

/** The square a face's textures cover, mm. */
export const boxFor = (spec: CoinSpec) => spec.diameter * 1.04;

function hash(s: string): number {
	let h = 2166136261;
	for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
	return h >>> 0;
}

/** Everything about a face that doesn't depend on its metal. */
export interface FaceFields {
	size: number;
	/** mm per pixel. */
	mm: number;
	height: Float32Array;
	/** 1 on the frosted design, 0 on the field. */
	frost: Float32Array;
	/** How deep in a recess (0…1). */
	cavity: Float32Array;
	/** How much of a high point or an edge (0…1). */
	ridge: Float32Array;
	scratch: Float32Array;
	/** Hairlines from wiping (0…1). */
	hair: Float32Array;
	/** Clouding from handling (0…1). */
	smudge: Float32Array;
	toning: Float32Array;
	/** 0 outside the coin, 1 inside. */
	inside: Float32Array;
	normal: Uint8Array;
}

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

function holePath(r: number): string {
	return `M${r},0A${r},${r} 0 1 0 ${-r},0A${r},${r} 0 1 0 ${r},0Z`;
}

export async function faceFields(
	spec: CoinSpec,
	face: FaceSpec,
	side: 1 | -1,
	font: FontSource,
	res: number
): Promise<FaceFields> {
	const R = spec.diameter / 2;
	const box = boxFor(spec);
	const px = res;
	const mm = box / px;
	const n = px * px;
	const fin = FINISHES[spec.finish];
	const seed = (spec.seed ?? hash(spec.id)) + (side === 1 ? 0 : 7919);

	// The outline (and hole): distance from every point to the nearest edge.
	const outline = outlinePath(spec.shape, R) + (spec.hole ? holePath(spec.hole / 2) : '');
	const shapeCov = await rasterize(
		svgDocument(font, `<path d="${outline}" fill-rule="evenodd"/>`, { box, px }),
		px
	);
	const edgeDist = signedDistance(shapeCov);
	let maxD = 0;
	for (let i = 0; i < n; i++) if (edgeDist[i] > maxD) maxD = edgeDist[i];
	maxD *= mm;

	const H = new Float32Array(n);
	const frost = new Float32Array(n);
	const inside = new Float32Array(n);
	const rim = face.rim ?? { width: 1, height: 0.26 };
	const rimRound = rim.round ?? Math.min(0.32, rim.width * 0.4);
	const rimBevel = rim.bevel ?? 0.14;
	for (let i = 0; i < n; i++) {
		const d = edgeDist[i] * mm;
		if (d <= 0) continue;
		inside[i] = smooth(d / 0.04);
		let h = 0;
		if (d < rim.width) {
			h =
				rim.height * Math.min(shoulder(d / rimRound, 2), shoulder((rim.width - d) / rimBevel, 2.4));
		}
		if (face.dish && maxD > rim.width) {
			const t = Math.min(1, Math.max(0, (d - rim.width) / (maxD - rim.width)));
			h -= face.dish * (1 - (1 - t) * (1 - t));
		}
		H[i] = h;
	}

	// The design never comes up quite evenly in the strike.
	const uneven = fin.uneven > 0 ? fbmField(px, px, 3 / mm, 3, seed + 61) : null;
	for (const g of face.groups) {
		const markup = g.elements.map((e) => elementMarkup(font, e)).join('');
		const cov = await rasterize(svgDocument(font, markup, { box, px }), px);
		const sd = signedDistance(cov);
		const amp = g.height;
		const exp = g.exponent ?? 2.2;
		const frosted = g.frost ?? true;
		for (let i = 0; i < n; i++) {
			const d = sd[i] * mm;
			if (d <= 0) continue;
			const k = uneven ? 1 + uneven[i] * fin.uneven * 2 : 1;
			H[i] += amp * k * shoulder(d / g.bevel, exp) * inside[i];
			if (frosted) frost[i] = Math.max(frost[i], Math.min(1, d / (g.bevel * 0.3)));
		}
	}

	// A cast or worn surface: low waves, pits, softened edges.
	if (fin.cast > 0) {
		const waves = fbmField(px, px, 3.5 / mm, 4, seed + 11);
		const ripple = fbmField(px, px, 0.5 / mm, 3, seed + 12);
		for (let i = 0; i < n; i++) H[i] += (waves[i] + ripple[i] * 0.35) * fin.cast * inside[i];
	}
	if (fin.pitting > 0) {
		const pits = blur(fbmField(px, px, 0.12 / mm, 2, seed + 13, 0.4), px, px, 0.02 / mm, 1);
		for (let i = 0; i < n; i++) {
			const p = smooth((pits[i] - 0.3) / 0.3);
			H[i] -= p * fin.pitting * inside[i];
		}
	}
	if (fin.nicks > 0) {
		let r = (seed * 2654435761) >>> 0 || 1;
		const rand = () => {
			r ^= r << 13;
			r ^= r >>> 17;
			r ^= r << 5;
			return (r >>> 0) / 4294967296;
		};
		const rimW = rim.width;
		let placed = 0;
		for (let tries = 0; placed < fin.nicks && tries < fin.nicks * 40; tries++) {
			const cx = Math.floor(rand() * px);
			const cy = Math.floor(rand() * px);
			const c = cy * px + cx;
			// Only the rim takes knocks: a coin lands on its edge.
			const e = edgeDist[c] * mm;
			if (e < 0.04 || e > rimW * 0.8) continue;
			placed++;
			// A short, shallow gouge, long one way and narrow the other.
			const len = (0.06 + rand() * 0.18) / mm;
			const wid = (0.015 + rand() * 0.03) / mm;
			const depth = 0.003 + rand() * 0.008;
			const ang = rand() * Math.PI;
			const ca = Math.cos(ang);
			const sa = Math.sin(ang);
			const reach = Math.ceil(len);
			for (let y = Math.max(0, cy - reach); y <= Math.min(px - 1, cy + reach); y++) {
				for (let x = Math.max(0, cx - reach); x <= Math.min(px - 1, cx + reach); x++) {
					const u = ((x - cx) * ca + (y - cy) * sa) / len;
					const v = (-(x - cx) * sa + (y - cy) * ca) / wid;
					const q = u * u + v * v;
					if (q < 1) H[y * px + x] -= depth * (1 - q) * (1 - q) * inside[y * px + x];
				}
			}
		}
	}

	let height: Float32Array = H;
	if (fin.wear > 0) {
		const worn = blur(H, px, px, fin.wear / mm, 2);
		// Wear rounds what stands up, and leaves the recesses as they were.
		for (let i = 0; i < n; i++) worn[i] = Math.min(H[i], worn[i] + 0.25 * (H[i] - worn[i]));
		height = worn;
	}

	// Recesses and ridges, from the height against its neighbourhood.
	const near = blur(height, px, px, 0.1 / mm, 2);
	const wide = blur(height, px, px, 0.55 / mm, 2);
	const cavity = new Float32Array(n);
	const ridge = new Float32Array(n);
	for (let i = 0; i < n; i++) {
		const a = (near[i] - height[i]) / 0.025;
		const b = (wide[i] - height[i]) / 0.1;
		cavity[i] = Math.min(1, Math.max(0, a) * 0.55 + Math.max(0, b) * 0.42) * inside[i];
		ridge[i] = Math.min(1, Math.max(0, (height[i] - near[i]) / 0.02)) * inside[i];
	}

	// Scratches and toning.
	const scratch =
		fin.scratches > 0
			? strokes(px, px, {
					count: fin.scratches,
					seed: seed + 21,
					length: [0.02, 0.22],
					width: Math.max(1, 0.012 / mm),
					alpha: [0.15, 0.7],
					direction: 'any',
					jitter: 0.3
				})
			: new Float32Array(n);
	// Hairlines from wiping: runs of fine parallel scratches.
	const hair = new Float32Array(n);
	if (fin.hairlines > 0) {
		const runs = 7;
		for (let k = 0; k < runs; k++) {
			const run = strokes(px, px, {
				count: Math.ceil(fin.hairlines / runs),
				seed: seed + 71 + k,
				length: [0.08, 0.55],
				width: Math.max(0.6, 0.005 / mm),
				alpha: [0.04, 0.24],
				direction: ((seed * 0.37 + k * 1.618) % 1) * Math.PI,
				jitter: 0.22
			});
			for (let i = 0; i < n; i++) if (run[i] > hair[i]) hair[i] = run[i];
		}
	}
	// Clouding: soft patches where the coin was held.
	const smudge = new Float32Array(n);
	if (fin.smudge > 0) {
		const blot = fbmField(px, px, 1.8 / mm, 3, seed + 81);
		for (let i = 0; i < n; i++) smudge[i] = smooth((blot[i] - 0.05) * 3) * inside[i];
	}
	const toning = new Float32Array(n);
	if (fin.toning > 0) {
		const big = fbmField(px, px, 6 / mm, 4, seed + 31);
		const small = fbmField(px, px, 1.2 / mm, 3, seed + 32);
		for (let i = 0; i < n; i++) toning[i] = big[i] * 0.75 + small[i] * 0.45;
	}

	// Grain on the frosted design (and a little everywhere when not a proof).
	const grain = fbmField(px, px, Math.max(1.2, fin.grainSize / mm), 2, seed + 41, 0.6);
	const amount = new Float32Array(n);
	const base = spec.finish === 'proof' ? 0 : 0.35;
	for (let i = 0; i < n; i++) {
		grain[i] *= fin.grain;
		amount[i] = (base + (1 - base) * frost[i]) * inside[i];
	}
	// Scratches and hairlines cut a little into the normals too.
	// A hairline is a micron or two deep, but its walls are steep: enough to catch light.
	for (let i = 0; i < n; i++) grain[i] -= scratch[i] * 0.0012 + hair[i] * 0.0022;
	for (let i = 0; i < n; i++) if (hair[i] > 0) amount[i] = Math.max(amount[i], inside[i]);
	const normal = normalsFromHeight(height, px, px, mm, { field: grain, amount });

	return {
		size: px,
		mm,
		height,
		frost,
		cavity,
		ridge,
		scratch,
		hair,
		smudge,
		toning,
		inside,
		normal
	};
}

/** Roughness and occlusion (shared by every metal of a face). */
function ormFrom(f: FaceFields, fin: Finish): Uint8Array {
	const n = f.size * f.size;
	const out = new Uint8Array(n * 4);
	for (let i = 0; i < n; i++) {
		const ao = 1 - fin.ao * Math.min(1, f.cavity[i] * 0.9);
		let r = fin.field + (fin.relief - fin.field) * f.frost[i];
		r += 0.22 * fin.dirt * f.cavity[i];
		r -= 0.18 * fin.polish * f.ridge[i];
		r += 0.18 * f.scratch[i];
		r += 0.16 * f.hair[i];
		r += 0.12 * fin.smudge * f.smudge[i];
		r += 0.05 * Math.max(0, f.toning[i]) * fin.toning;
		out[i * 4] = Math.round(Math.min(1, Math.max(0, ao)) * 255);
		out[i * 4 + 1] = Math.round(Math.min(1, Math.max(0.03, r)) * 255);
		out[i * 4 + 2] = 255;
		out[i * 4 + 3] = 255;
	}
	return out;
}

/** The tint of dirt, polish and toning over the metal's own colour. */
function albedoFrom(f: FaceFields, fin: Finish, metal: Metal): Uint8Array {
	const n = f.size * f.size;
	const out = new Uint8Array(n * 4);
	for (let i = 0; i < n; i++) {
		const dirt = Math.min(1, fin.dirt * f.cavity[i] * 1.15);
		const tone = smooth(f.toning[i] * 2.2 + 0.1) * fin.toning;
		const lift =
			1 +
			fin.polish * f.ridge[i] * 0.18 -
			f.scratch[i] * 0.06 -
			f.hair[i] * 0.03 -
			fin.smudge * f.smudge[i] * 0.04;
		for (let c = 0; c < 3; c++) {
			let v = 1 + (metal.dirt[c] - 1) * dirt;
			v *= 1 + (metal.toning[c] - 1) * tone;
			v *= lift;
			out[i * 4 + c] = Math.round(Math.min(1, Math.max(0, v * 0.92)) * 255);
		}
		out[i * 4 + 3] = 255;
	}
	return out;
}

/** Lathe marks: anisotropy along the radius, on the field only. */
function turnedFrom(f: FaceFields): Uint8Array {
	const n = f.size;
	const out = new Uint8Array(n * n * 4);
	for (let y = 0; y < n; y++) {
		for (let x = 0; x < n; x++) {
			const i = y * n + x;
			const dx = x + 0.5 - n / 2;
			const dy = y + 0.5 - n / 2;
			const len = Math.hypot(dx, dy) || 1;
			out[i * 4] = Math.round((dx / len) * 127.5 + 127.5);
			out[i * 4 + 1] = Math.round((dy / len) * 127.5 + 127.5);
			out[i * 4 + 2] = Math.round((1 - f.frost[i]) * f.inside[i] * 255);
			out[i * 4 + 3] = 255;
		}
	}
	return out;
}

type Pixels = Uint8Array | Uint16Array | Float32Array;

function tex(
	data: Pixels,
	w: number,
	h: number,
	format: THREE.PixelFormat,
	type: THREE.TextureDataType,
	mip: boolean
): THREE.DataTexture {
	const t = new THREE.DataTexture(data, w, h, format, type);
	t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
	t.magFilter = THREE.LinearFilter;
	t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
	t.generateMipmaps = mip;
	t.anisotropy = 8;
	t.colorSpace = THREE.NoColorSpace;
	t.needsUpdate = true;
	return t;
}

function heightTexture(h: Float32Array, w: number, hh: number): THREE.DataTexture {
	const half = new Uint16Array(h.length);
	for (let i = 0; i < h.length; i++) half[i] = THREE.DataUtils.toHalfFloat(h[i]);
	return tex(half, w, hh, THREE.RedFormat, THREE.HalfFloatType, false);
}

export interface FaceTextures {
	height: THREE.DataTexture;
	normal: THREE.DataTexture;
	orm: THREE.DataTexture;
	albedo: Map<MetalName, THREE.DataTexture>;
	turned?: THREE.DataTexture;
	fields: FaceFields;
}

export function faceTextures(f: FaceFields, fin: Finish, metals: MetalName[]): FaceTextures {
	const s = f.size;
	const albedo = new Map<MetalName, THREE.DataTexture>();
	for (const m of metals) {
		albedo.set(
			m,
			tex(albedoFrom(f, fin, METALS[m]), s, s, THREE.RGBAFormat, THREE.UnsignedByteType, true)
		);
	}
	return {
		height: heightTexture(f.height, s, s),
		normal: tex(f.normal, s, s, THREE.RGBAFormat, THREE.UnsignedByteType, true),
		orm: tex(ormFrom(f, fin), s, s, THREE.RGBAFormat, THREE.UnsignedByteType, true),
		albedo,
		turned:
			fin.turned > 0
				? tex(turnedFrom(f), s, s, THREE.RGBAFormat, THREE.UnsignedByteType, true)
				: undefined,
		fields: f
	};
}

/** The edge: reeding, lettering or a plain turned band. */
export async function edgeFields(
	spec: CoinSpec,
	font: FontSource
): Promise<{
	w: number;
	h: number;
	mm: number;
	height: Float32Array;
	normal: Uint8Array;
	letters: Float32Array;
}> {
	const R = spec.diameter / 2;
	const P = perimeter(spec.shape, R);
	const T = spec.thickness;
	const w = Math.min(8192, Math.ceil(P / 0.011));
	const mm = P / w;
	const h = Math.max(16, Math.round(T / mm));
	const n = w * h;
	const height = new Float32Array(n);
	const letters = new Float32Array(n);
	const edge = spec.edge ?? { kind: 'plain' };
	if (edge.kind === 'reeded') {
		const depth = edge.depth ?? 0.05;
		for (let x = 0; x < w; x++) {
			const t = ((x + 0.5) / w) * edge.count;
			const f = t - Math.floor(t);
			// A rounded groove between flat lands.
			const groove = Math.max(0, Math.cos((f - 0.5) * Math.PI * 1.6));
			for (let y = 0; y < h; y++) {
				// Fade the reeding out where it meets the faces.
				const v = (y + 0.5) / h;
				const keep = smooth(Math.min(v, 1 - v) / 0.12);
				height[y * w + x] = -depth * Math.pow(groove, 1.5) * keep;
			}
		}
	} else if (edge.kind === 'lettered') {
		const repeat = edge.repeat ?? 2;
		const span = P / repeat;
		const st = edge.style;
		const len = measure(font, edge.text, st);
		const y = T / 2 + st.size * 0.35;
		let markup = '';
		for (let k = 0; k < repeat; k++) {
			const x0 = span * k + (span - len) / 2;
			markup += elementMarkup(font, {
				type: 'text',
				text: edge.text,
				x: x0,
				y,
				anchor: 'start',
				...st
			});
		}
		const cov = await rasterize(svgStrip(font, markup, P, T, w, h), w, h);
		const sd = signedDistance(cov);
		const depth = edge.depth ?? 0.07;
		for (let i = 0; i < n; i++) {
			const d = sd[i] * mm;
			if (d > 0) {
				height[i] = -depth * shoulder(d / 0.05, 2);
				letters[i] = Math.min(1, d / 0.02);
			}
		}
	}
	// Fine turning marks round the band.
	const lines = fbmField(w, h, 2, 1, (spec.seed ?? hash(spec.id)) + 51);
	const bumps = new Float32Array(n);
	for (let y = 0; y < h; y++)
		for (let x = 0; x < w; x++) bumps[y * w + x] = lines[(y % h) * w] * 0.0006;
	const normal = normalsFromHeight(height, w, h, mm, { field: bumps, amount: 1 });
	return { w, h, mm, height, normal, letters };
}

export interface Coin {
	spec: CoinSpec;
	group: THREE.Group;
	obverse: FaceTextures;
	reverse: FaceTextures;
	materials: THREE.MeshPhysicalMaterial[];
	dispose(): void;
}

function faceMaterial(
	metalName: MetalName,
	fin: Finish,
	t: FaceTextures
): THREE.MeshPhysicalMaterial {
	const metal = METALS[metalName];
	const m = new THREE.MeshPhysicalMaterial({
		color: new THREE.Color().setRGB(...metal.color, THREE.LinearSRGBColorSpace),
		metalness: 1,
		roughness: 1,
		map: t.albedo.get(metalName)!,
		roughnessMap: t.orm,
		aoMap: t.orm,
		normalMap: t.normal,
		displacementMap: t.height,
		displacementScale: 1,
		side: THREE.FrontSide
	});
	if (t.turned) {
		m.anisotropy = fin.turned;
		m.anisotropyMap = t.turned;
	}
	return m;
}

export async function buildCoin(spec: CoinSpec, o: BuildOptions): Promise<Coin> {
	const res = o.res ?? 2048;
	const quality = MESH[o.quality ?? 'medium'];
	const fin = FINISHES[spec.finish];
	const metals: MetalName[] = spec.core ? [spec.metal, spec.core.metal] : [spec.metal];
	const R = spec.diameter / 2;
	const T = spec.thickness;
	const box = boxFor(spec);

	const [obvF, revF, edgeF] = await Promise.all([
		faceFields(spec, spec.obverse, 1, o.font, res),
		faceFields(spec, spec.reverse, -1, o.font, res),
		edgeFields(spec, o.font)
	]);
	const obverse = faceTextures(obvF, fin, metals);
	const reverse = faceTextures(revF, fin, metals);

	const group = new THREE.Group();
	group.name = spec.id;
	const materials: THREE.MeshPhysicalMaterial[] = [];
	const segs = (sides: number) => Math.round(quality.segments / sides) * sides;
	const sides =
		spec.shape.kind === 'polygon' || spec.shape.kind === 'reuleaux'
			? spec.shape.sides
			: spec.shape.kind === 'scallop'
				? spec.shape.lobes * 2
				: 1;

	for (const side of [1, -1] as const) {
		const t = side === 1 ? obverse : reverse;
		const z = (side * T) / 2;
		const common = { shape: spec.shape, R, side, z, box };
		if (spec.core) {
			const rc = spec.core.diameter / 2;
			const core = faceGrid({
				...common,
				inner: spec.hole ? spec.hole / 2 : 0,
				outerCircle: rc,
				rings: Math.round(quality.rings * 0.6),
				segments: segs(sides)
			});
			const ring = faceGrid({
				...common,
				inner: rc,
				rings: Math.round(quality.rings * 0.5),
				segments: segs(sides)
			});
			const mc = faceMaterial(spec.core.metal, fin, t);
			const mr = faceMaterial(spec.metal, fin, t);
			materials.push(mc, mr);
			group.add(new THREE.Mesh(core, mc), new THREE.Mesh(ring, mr));
		} else {
			const g = faceGrid({
				...common,
				inner: spec.hole ? spec.hole / 2 : 0,
				rings: quality.rings,
				segments: segs(sides)
			});
			const m = faceMaterial(spec.metal, fin, t);
			materials.push(m);
			group.add(new THREE.Mesh(g, m));
		}
	}

	// The edge.
	const edgeTex = {
		height: heightTexture(edgeF.height, edgeF.w, edgeF.h),
		normal: tex(edgeF.normal, edgeF.w, edgeF.h, THREE.RGBAFormat, THREE.UnsignedByteType, true)
	};
	const edgeOrm = new Uint8Array(edgeF.w * edgeF.h * 4);
	for (let i = 0; i < edgeF.w * edgeF.h; i++) {
		edgeOrm[i * 4] = 255 - Math.round(edgeF.letters[i] * 90);
		edgeOrm[i * 4 + 1] = Math.round((0.2 + edgeF.letters[i] * 0.2) * 255);
		edgeOrm[i * 4 + 2] = 255;
		edgeOrm[i * 4 + 3] = 255;
	}
	const edgeOrmTex = tex(edgeOrm, edgeF.w, edgeF.h, THREE.RGBAFormat, THREE.UnsignedByteType, true);
	const edgeMat = new THREE.MeshPhysicalMaterial({
		color: new THREE.Color().setRGB(...METALS[spec.metal].color, THREE.LinearSRGBColorSpace),
		metalness: 1,
		roughness: 1,
		roughnessMap: edgeOrmTex,
		aoMap: edgeOrmTex,
		normalMap: edgeTex.normal,
		displacementMap: edgeTex.height,
		displacementScale: 1
	});
	materials.push(edgeMat);
	// As many segments round the wall as the edge design has detail.
	const edgeGeo = wall({
		shape: spec.shape,
		R,
		T,
		segments: segs(sides) * Math.max(1, Math.round(quality.edge / quality.segments)),
		rows: Math.max(8, Math.round(edgeF.h / 6)),
		facing: 'out'
	});
	group.add(new THREE.Mesh(edgeGeo, edgeMat));

	if (spec.hole) {
		const holeMat = new THREE.MeshPhysicalMaterial({
			color: new THREE.Color().setRGB(
				...METALS[spec.core?.metal ?? spec.metal].color,
				THREE.LinearSRGBColorSpace
			),
			metalness: 1,
			roughness: 0.25
		});
		materials.push(holeMat);
		group.add(
			new THREE.Mesh(
				wall({
					shape: spec.shape,
					R,
					circle: spec.hole / 2,
					T,
					segments: 360,
					rows: 2,
					facing: 'in'
				}),
				holeMat
			)
		);
	}

	const textures = [
		obverse.height,
		obverse.normal,
		obverse.orm,
		obverse.turned,
		reverse.height,
		reverse.normal,
		reverse.orm,
		reverse.turned,
		...obverse.albedo.values(),
		...reverse.albedo.values(),
		edgeTex.height,
		edgeTex.normal,
		edgeOrmTex
	];
	return {
		spec,
		group,
		obverse,
		reverse,
		materials,
		dispose() {
			group.traverse((o) => {
				if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose();
			});
			for (const m of materials) m.dispose();
			for (const t of textures) t?.dispose();
		}
	};
}

/** Strike a face again with a new design, in place: same coin, same size of
 *  texture, new relief (a weight moving along the axis, frame by frame). */
export async function restrike(
	coin: Coin,
	spec: CoinSpec,
	font: FontSource,
	faces: ('obverse' | 'reverse')[] = ['obverse']
): Promise<void> {
	const fin = FINISHES[spec.finish];
	for (const face of faces) {
		const t = coin[face];
		const size = t.fields.size;
		const f = await faceFields(spec, spec[face], face === 'obverse' ? 1 : -1, font, size);
		const half = new Uint16Array(f.height.length);
		for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(f.height[i]);
		const put = (tex: THREE.DataTexture, data: Pixels) => {
			tex.image.data = data;
			tex.needsUpdate = true;
		};
		put(t.height, half);
		put(t.normal, f.normal);
		put(t.orm, ormFrom(f, fin));
		for (const [metal, tex] of t.albedo) put(tex, albedoFrom(f, fin, METALS[metal]));
		t.fields = f;
	}
}
