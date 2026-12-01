// The outline of a coin, as a radius for every angle.
//
// Every shape is centred on the origin and measured in millimetres; `R` is the
// largest radius (half the "diameter" a coin is listed at). The polar mesh
// (geometry.ts), the side wall and the SVG mask of the face (svg.ts) all read
// the same function, so they always meet.

export type ShapeSpec =
	/** A plain disc. */
	| { kind: 'circle' }
	/** A regular polygon with a vertex at the top; `soften` trims the corners
	 *  with a circle a little inside R (0.985 → a hairline arc). */
	| { kind: 'polygon'; sides: number; soften?: number }
	/** An odd-sided polygon whose sides are arcs centred on the opposite vertex
	 *  — constant width, as the British 50p. */
	| { kind: 'reuleaux'; sides: number }
	/** Rounded lobes and sharp notches (the "Spanish flower"); `depth` is how far
	 *  the notches cut in, as a fraction of R. */
	| { kind: 'scallop'; lobes: number; depth: number };

const TAU = Math.PI * 2;

/** The radius of the outline at angle `theta` (radians, 0 = +x, counter-clockwise). */
export function radiusAt(shape: ShapeSpec, R: number, theta: number): number {
	switch (shape.kind) {
		case 'circle':
			return R;
		case 'polygon': {
			const n = shape.sides;
			const step = TAU / n;
			// Vertex at the top (theta = π/2).
			const local = mod(theta - Math.PI / 2, step) - step / 2;
			const apothem = R * Math.cos(Math.PI / n);
			const r = apothem / Math.cos(local);
			return Math.min(r, R * (shape.soften ?? 0.985));
		}
		case 'reuleaux': {
			const n = shape.sides;
			const step = TAU / n;
			const start = Math.PI / 2;
			const k = Math.floor(mod(theta - start, TAU) / step);
			const opposite = (k + (n + 1) / 2) % n;
			const phi = start + opposite * step;
			const cx = R * Math.cos(phi);
			const cy = R * Math.sin(phi);
			const w = 2 * R * Math.cos(Math.PI / (2 * n));
			const ux = Math.cos(theta);
			const uy = Math.sin(theta);
			const b = cx * ux + cy * uy;
			return b + Math.sqrt(b * b - (R * R - w * w));
		}
		case 'scallop': {
			const n = shape.lobes;
			const c = Math.abs(Math.cos((n * (theta - Math.PI / 2)) / 2));
			return R * (1 - shape.depth * (1 - Math.pow(c, 0.6)));
		}
	}
}

/** The outline as an SVG path in the face's own coordinates (mm, y down). */
export function outlinePath(shape: ShapeSpec, R: number, samples = 720): string {
	const parts: string[] = [];
	for (let i = 0; i < samples; i++) {
		const t = (i / samples) * TAU;
		const r = radiusAt(shape, R, t);
		// SVG's y runs down; the face is drawn as seen from the front, so flip.
		parts.push(`${i ? 'L' : 'M'}${(r * Math.cos(t)).toFixed(4)},${(-r * Math.sin(t)).toFixed(4)}`);
	}
	return parts.join('') + 'Z';
}

/** Length of the outline (mm) — the width of the edge's own design. */
export function perimeter(shape: ShapeSpec, R: number, samples = 2048): number {
	let len = 0;
	let px = radiusAt(shape, R, 0);
	let py = 0;
	for (let i = 1; i <= samples; i++) {
		const t = (i / samples) * TAU;
		const r = radiusAt(shape, R, t);
		const x = r * Math.cos(t);
		const y = r * Math.sin(t);
		len += Math.hypot(x - px, y - py);
		px = x;
		py = y;
	}
	return len;
}

function mod(a: number, b: number): number {
	return ((a % b) + b) % b;
}
