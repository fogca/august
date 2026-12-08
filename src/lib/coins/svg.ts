// The face of a coin as SVG, drawn by the browser itself.
//
// Legends run on circles with <textPath>, so the browser's own shaping sets
// them — kerning, the face's ligatures ('dlig': ME, NE, NT, THE …; 'liga': NN,
// TT, ET …), case-sensitive forms and any weight on the variable axis — exactly
// as the type tester does. Each relief level of a face is one SVG; svg →
// rasterize() gives its coverage, which relief.ts turns into height.
//
// Coordinates are millimetres with the coin's centre at 0,0 and y running
// down (SVG's own), seen from the front of the face.

export interface FontSource {
	/** CSS family name, the same in the page (for measuring) and in the SVG. */
	family: string;
	/** The font file as a data: URL, embedded in every SVG (an SVG drawn as an
	 *  image may not load anything from outside itself). */
	dataUrl: string;
}

export interface TextStyle {
	/** Font size (the em), mm. Caps are 0.7 em in PARADISE Sans. */
	size: number;
	/** Position on the wght axis. */
	weight: number;
	/** Extra space after each letter, em. */
	tracking?: number;
	/** Extra space at each word space, em. */
	wordSpacing?: number;
	/** CSS font-feature-settings. */
	features?: string;
}

export type Element =
	/** Text on a circle. `radius` is the baseline: on 'top' the letters stand
	 *  outward from it and read clockwise, centred at the top; on 'bottom' they
	 *  hang inward and read left to right, centred at the bottom. `arc` (deg)
	 *  spreads the letters to fill that much of the circle; `rotate` (deg,
	 *  clockwise) turns the whole legend. */
	| ({
			type: 'legend';
			text: string;
			radius: number;
			side?: 'top' | 'bottom';
			arc?: number;
			rotate?: number;
	  } & TextStyle)
	/** A line of text; `y` is its baseline, or with `middle` (em) the middle
	 *  of a band that tall above the baseline (0.7: the capitals). `maxWidth`
	 *  (mm) shrinks the size until the line fits. */
	| ({
			type: 'text';
			text: string;
			x?: number;
			y: number;
			anchor?: 'start' | 'middle' | 'end';
			maxWidth?: number;
			middle?: number;
	  } & TextStyle)
	/** A band between r - width/2 and r + width/2. */
	| { type: 'ring'; r: number; width: number }
	| { type: 'disc'; r: number; cx?: number; cy?: number }
	/** Pellets on a circle (denticles, or a beaded border). */
	| { type: 'beads'; r: number; count: number; size: number; offset?: number }
	/** Radial strokes between r1 and r2. */
	| { type: 'rays'; r1: number; r2: number; count: number; width: number; offset?: number }
	/** Any path, filled, or stroked at `stroke` mm. */
	| { type: 'path'; d: string; stroke?: number }
	/** Raw SVG, in the same coordinates. */
	| { type: 'raw'; markup: string };

const DEFAULT_FEATURES = "'kern' 1, 'liga' 1";

let measureSvg: SVGSVGElement | null = null;

/** The advance of a line of text, mm, as the browser sets it. Needs the font
 *  registered in document.fonts under `font.family` (see loadFont). */
export function measure(font: FontSource, text: string, style: TextStyle): number {
	if (!measureSvg) {
		measureSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		measureSvg.setAttribute('width', '10');
		measureSvg.setAttribute('height', '10');
		measureSvg.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden';
		document.body.appendChild(measureSvg);
	}
	const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
	// Measure at 100 user units for precision, then scale.
	const scale = 100 / style.size;
	el.setAttribute('font-size', '100');
	el.setAttribute('font-weight', String(style.weight));
	el.setAttribute('letter-spacing', String((style.tracking ?? 0) * 100));
	el.setAttribute('word-spacing', String((style.wordSpacing ?? 0) * 100));
	el.style.fontFamily = `'${font.family}'`;
	el.style.fontFeatureSettings = style.features ?? DEFAULT_FEATURES;
	el.style.fontVariationSettings = `'wght' ${style.weight}`;
	el.textContent = text;
	measureSvg.appendChild(el);
	const len = el.getComputedTextLength() / scale;
	el.remove();
	return len;
}

function esc(s: string): string {
	return s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function textAttrs(style: TextStyle): string {
	return (
		`font-size="${style.size}" font-weight="${style.weight}" ` +
		`letter-spacing="${(style.tracking ?? 0) * style.size}" ` +
		`word-spacing="${(style.wordSpacing ?? 0) * style.size}" ` +
		`style="font-feature-settings:${style.features ?? DEFAULT_FEATURES};font-variation-settings:'wght' ${style.weight}"`
	);
}

let uid = 0;

/** One element as SVG markup. Legends with `arc` are measured here. */
export function elementMarkup(font: FontSource, el: Element): string {
	switch (el.type) {
		case 'legend': {
			const r = el.radius;
			const id = `lg${uid++}`;
			const top = (el.side ?? 'top') === 'top';
			// A whole circle, so a long legend can run past the half; it starts
			// opposite the legend's centre.
			const d = top
				? `M0,${r}A${r},${r} 0 1 1 0,${-r}A${r},${r} 0 1 1 0,${r}`
				: `M0,${-r}A${r},${r} 0 1 0 0,${r}A${r},${r} 0 1 0 0,${-r}`;
			let style: TextStyle = el;
			if (el.arc) {
				// Spread the letters until the legend spans `arc` degrees.
				const target = (el.arc / 360) * Math.PI * 2 * r;
				const base = measure(font, el.text, { ...el, tracking: 0 });
				const unit = measure(font, el.text, { ...el, tracking: 1 }) - base; // = count × size
				const tracking = unit > 0 ? (target - base) / unit : 0;
				style = { ...el, tracking };
			}
			const circumference = Math.PI * 2 * r;
			// letter-spacing also follows the last letter; pull the centre back by half.
			const offset = circumference / 2 - ((style.tracking ?? 0) * style.size) / 2;
			const rot = el.rotate ? ` transform="rotate(${el.rotate})"` : '';
			return (
				`<path id="${id}" d="${d}" fill="none"/>` +
				`<text ${textAttrs(style)}${rot}><textPath href="#${id}" startOffset="${offset}" text-anchor="middle">${esc(el.text)}</textPath></text>`
			);
		}
		case 'text': {
			let style: TextStyle = el;
			if (el.maxWidth) {
				const len = measure(font, el.text, el);
				if (len > el.maxWidth) style = { ...el, size: (el.size * el.maxWidth) / len };
			}
			const y = el.middle ? el.y + (style.size * el.middle) / 2 : el.y;
			return `<text x="${el.x ?? 0}" y="${y}" text-anchor="${el.anchor ?? 'middle'}" ${textAttrs(style)}>${esc(el.text)}</text>`;
		}
		case 'ring':
			return `<circle r="${el.r}" fill="none" stroke="#fff" stroke-width="${el.width}"/>`;
		case 'disc':
			return `<circle cx="${el.cx ?? 0}" cy="${el.cy ?? 0}" r="${el.r}"/>`;
		case 'beads': {
			const out: string[] = [];
			for (let i = 0; i < el.count; i++) {
				const a = ((i / el.count) * 360 + (el.offset ?? 0)) * (Math.PI / 180);
				out.push(
					`<circle cx="${(el.r * Math.sin(a)).toFixed(4)}" cy="${(-el.r * Math.cos(a)).toFixed(4)}" r="${el.size / 2}"/>`
				);
			}
			return out.join('');
		}
		case 'rays': {
			const out: string[] = [];
			for (let i = 0; i < el.count; i++) {
				const a = ((i / el.count) * 360 + (el.offset ?? 0)) * (Math.PI / 180);
				const s = Math.sin(a);
				const c = -Math.cos(a);
				out.push(
					`<line x1="${(el.r1 * s).toFixed(4)}" y1="${(el.r1 * c).toFixed(4)}" x2="${(el.r2 * s).toFixed(4)}" y2="${(el.r2 * c).toFixed(4)}" stroke="#fff" stroke-width="${el.width}" stroke-linecap="round"/>`
				);
			}
			return out.join('');
		}
		case 'path':
			return el.stroke
				? `<path d="${el.d}" fill="none" stroke="#fff" stroke-width="${el.stroke}" stroke-linejoin="round"/>`
				: `<path d="${el.d}"/>`;
		case 'raw':
			return el.markup;
	}
}

export interface SvgDocOptions {
	/** Side of the square the face is drawn in, mm (centred on 0,0). */
	box: number;
	/** Pixel size of the image. */
	px: number;
	/** Draw outlines instead of solid shapes (the line drawing). */
	outline?: number;
	/** Background; the coverage reads white on black. */
	background?: string;
}

/** A complete SVG document of some elements, white on black. */
export function svgDocument(font: FontSource, markup: string, o: SvgDocOptions): string {
	const h = o.box / 2;
	const paint = o.outline
		? `fill="none" stroke="#fff" stroke-width="${o.outline}" stroke-linejoin="round"`
		: `fill="#fff"`;
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" width="${o.px}" height="${o.px}" viewBox="${-h} ${-h} ${o.box} ${o.box}">` +
		`<style>@font-face{font-family:'${font.family}';src:url(${font.dataUrl}) format('woff2');font-weight:1 1000}` +
		`text{font-family:'${font.family}'}</style>` +
		`<rect x="${-h}" y="${-h}" width="${o.box}" height="${o.box}" fill="${o.background ?? '#000'}"/>` +
		`<g ${paint}>${markup}</g></svg>`
	);
}

/** An SVG document of a strip (the edge): x from 0 to `width`, y from 0 to `height`, mm. */
export function svgStrip(
	font: FontSource,
	markup: string,
	width: number,
	height: number,
	pxW: number,
	pxH: number
): string {
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" width="${pxW}" height="${pxH}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">` +
		`<style>@font-face{font-family:'${font.family}';src:url(${font.dataUrl}) format('woff2');font-weight:1 1000}` +
		`text{font-family:'${font.family}'}</style>` +
		`<rect width="${width}" height="${height}" fill="#000"/><g fill="#fff">${markup}</g></svg>`
	);
}

export interface Coverage {
	/** 0…1 per pixel, rows from the bottom up (v = 0 first), as the textures read. */
	data: Float32Array;
	width: number;
	height: number;
}

/** Draw an SVG document and read back its coverage (the red channel). */
export async function rasterize(svg: string, width: number, height = width): Promise<Coverage> {
	const img = new Image();
	img.decoding = 'sync';
	img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
	await img.decode();
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
	ctx.drawImage(img, 0, 0, width, height);
	const rgba = ctx.getImageData(0, 0, width, height).data;
	const data = new Float32Array(width * height);
	for (let y = 0; y < height; y++) {
		const src = y * width * 4;
		const dst = (height - 1 - y) * width;
		for (let x = 0; x < width; x++) data[dst + x] = rgba[src + x * 4] / 255;
	}
	return { data, width, height };
}

/** Register font bytes for measuring; returns the source for SVGs. */
export async function fontFromBytes(
	family: string,
	bytes: Uint8Array<ArrayBuffer>
): Promise<FontSource> {
	const face = new FontFace(family, bytes, { weight: '1 1000' });
	await face.load();
	document.fonts.add(face);
	let bin = '';
	for (let i = 0; i < bytes.length; i += 0x8000) {
		bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
	}
	return { family, dataUrl: `data:font/woff2;base64,${btoa(bin)}` };
}

/** Fetch the font and register it for measuring; returns the source for SVGs. */
export async function loadFont(family: string, url: string): Promise<FontSource> {
	const buf = await (await fetch(url)).arrayBuffer();
	return fontFromBytes(family, new Uint8Array(buf));
}
