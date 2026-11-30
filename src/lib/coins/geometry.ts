// Meshes for a coin: the two faces as polar grids (dense enough for the
// relief to be displaced into real geometry), the side wall and the wall of a
// hole. Millimetres; the coin lies in the x-y plane, obverse facing +z.

import * as THREE from 'three';
import { radiusAt, type ShapeSpec } from './shape.js';

export interface FaceGridOptions {
	shape: ShapeSpec;
	/** Largest radius, mm. */
	R: number;
	/** Inner boundary radius (a hole, or where a ring meets its core); 0 for none. */
	inner?: number;
	/** Outer boundary as a plain circle of this radius instead of the shape
	 *  (the core of a bimetallic coin). */
	outerCircle?: number;
	rings: number;
	segments: number;
	/** +1 for the obverse (facing +z), -1 for the reverse. */
	side: 1 | -1;
	/** Height of the face's plane, mm (half the thickness, signed by side). */
	z: number;
	/** Side of the square the face's textures cover, mm. */
	box: number;
}

/** A face as rings × segments, rings closer together towards the edge. */
export function faceGrid(o: FaceGridOptions): THREE.BufferGeometry {
	const { rings, segments } = o;
	const count = (rings + 1) * segments;
	const pos = new Float32Array(count * 3);
	const nrm = new Float32Array(count * 3);
	const uv = new Float32Array(count * 2);
	const TAU = Math.PI * 2;
	for (let j = 0; j < segments; j++) {
		// From the top, so a polygon's corners fall on the grid.
		const t = Math.PI / 2 + (j / segments) * TAU;
		const c = Math.cos(t);
		const s = Math.sin(t);
		const rOut = o.outerCircle ?? radiusAt(o.shape, o.R, t);
		const rIn = o.inner ?? 0;
		for (let i = 0; i <= rings; i++) {
			const a = i / rings;
			// More rings near the rim, where the legend is.
			const rho = 0.55 * a + 0.45 * (1 - (1 - a) * (1 - a));
			const r = rIn + (rOut - rIn) * rho;
			const k = i * segments + j;
			const x = r * c;
			const y = r * s;
			pos[k * 3] = x;
			pos[k * 3 + 1] = y;
			pos[k * 3 + 2] = o.z;
			nrm[k * 3 + 2] = o.side;
			// The reverse is mirrored so its design reads correctly from behind.
			uv[k * 2] = 0.5 + (o.side * x) / o.box;
			uv[k * 2 + 1] = 0.5 + y / o.box;
		}
	}
	const index: number[] = [];
	for (let i = 0; i < rings; i++) {
		for (let j = 0; j < segments; j++) {
			const j1 = (j + 1) % segments;
			const a = i * segments + j;
			const b = i * segments + j1;
			const c = (i + 1) * segments + j;
			const d = (i + 1) * segments + j1;
			// Counter-clockwise seen from the side the face looks to.
			if (o.side === 1) index.push(a, d, b, a, c, d);
			else index.push(a, b, d, a, d, c);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
	g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
	g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
	g.setIndex(count > 65535 ? new THREE.Uint32BufferAttribute(index, 1) : index);
	return g;
}

export interface WallOptions {
	shape: ShapeSpec;
	R: number;
	/** A plain circle of this radius instead of the shape (a hole). */
	circle?: number;
	/** Thickness, mm (the wall spans -T/2 … T/2). */
	T: number;
	segments: number;
	rows: number;
	/** Normals out (the edge) or in (a hole). */
	facing: 'out' | 'in';
}

/** The side wall. u runs along the outline by arc length (0…1), starting at
 *  the top and running counter-clockwise seen from the front — so an edge
 *  inscription reads left to right with the obverse up — and v from the
 *  reverse (0) to the obverse (1). */
export function wall(o: WallOptions): THREE.BufferGeometry {
	const { segments, rows } = o;
	const TAU = Math.PI * 2;
	const pts: [number, number][] = [];
	for (let j = 0; j <= segments; j++) {
		const t = Math.PI / 2 + (j / segments) * TAU;
		const r = o.circle ?? radiusAt(o.shape, o.R, t);
		pts.push([r * Math.cos(t), r * Math.sin(t)]);
	}
	const lengths = [0];
	for (let j = 1; j <= segments; j++) {
		lengths.push(lengths[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
	}
	const total = lengths[segments];
	const count = (segments + 1) * (rows + 1);
	const pos = new Float32Array(count * 3);
	const nrm = new Float32Array(count * 3);
	const uv = new Float32Array(count * 2);
	const sign = o.facing === 'out' ? 1 : -1;
	for (let j = 0; j <= segments; j++) {
		const prev = pts[j === 0 ? segments - 1 : j - 1];
		const next = pts[j === segments ? 1 : j + 1];
		// The outline runs counter-clockwise: outward is the tangent turned right.
		let nx = next[1] - prev[1];
		let ny = -(next[0] - prev[0]);
		const len = Math.hypot(nx, ny) || 1;
		nx = (nx / len) * sign;
		ny = (ny / len) * sign;
		for (let i = 0; i <= rows; i++) {
			const k = j * (rows + 1) + i;
			const z = -o.T / 2 + (o.T * i) / rows;
			pos[k * 3] = pts[j][0];
			pos[k * 3 + 1] = pts[j][1];
			pos[k * 3 + 2] = z;
			nrm[k * 3] = nx;
			nrm[k * 3 + 1] = ny;
			uv[k * 2] = lengths[j] / total;
			uv[k * 2 + 1] = i / rows;
		}
	}
	const index: number[] = [];
	for (let j = 0; j < segments; j++) {
		for (let i = 0; i < rows; i++) {
			const a = j * (rows + 1) + i;
			const b = (j + 1) * (rows + 1) + i;
			const c = a + 1;
			const d = b + 1;
			if (o.facing === 'out') index.push(a, b, d, a, d, c);
			else index.push(a, d, b, a, c, d);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
	g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
	g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
	g.setIndex(count > 65535 ? new THREE.Uint32BufferAttribute(index, 1) : index);
	return g;
}
