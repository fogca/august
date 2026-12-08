// The PARADISE coinage: a fictional currency, set in PARADISE Sans.
//
// Seven denominations for the face's seven weights — the heavier the coin,
// the heavier the type: 1 in Thin up to 100 in Black. Each coin is struck in
// its one weight, front and back. The obverse gives the value in Roman
// numerals, as the letter-cutters wrote it; the reverse in figures, with the
// name of the currency. The issuer is the foundry, in Latin: TEMPVS ET FORMA
// (Time & Form), and the year, MMXXVI. Around the reverse, LITTERA SCRIPTA
// MANET — the written letter remains.
//
// The legends use the face's ligatures, standard and discretionary (ET, NE,
// NT, RA …), as the medallists did on a crowded rim, and the interpunct.

import type { CoinSpec, FaceSpec, ReliefGroup } from './coin.js';
import type { MetalName } from './metals.js';
import type { ShapeSpec } from './shape.js';
import type { Element } from './svg.js';

export const LEGEND_FEATURES = "'kern' 1, 'liga' 1, 'dlig' 1, 'case' 1";
/** PARADISE Sans's cap height, in em. */
export const CAP = 0.7;

export interface Denomination {
	value: number;
	roman: string;
	weight: number;
	weightName: string;
	diameter: number;
	thickness: number;
	shape: ShapeSpec;
	metal: MetalName;
	core?: { metal: MetalName; diameter: number };
	hole?: number;
	edge: CoinSpec['edge'];
}

export const DENOMINATIONS: Denomination[] = [
	{
		value: 1,
		roman: 'I',
		weight: 100,
		weightName: 'Thin',
		diameter: 16.25,
		thickness: 1.67,
		shape: { kind: 'circle' },
		metal: 'copper',
		edge: { kind: 'plain' }
	},
	{
		value: 2,
		roman: 'II',
		weight: 200,
		weightName: 'ExtraLight',
		diameter: 18.75,
		thickness: 1.67,
		shape: { kind: 'circle' },
		metal: 'copper',
		edge: { kind: 'reeded', count: 96, depth: 0.04 }
	},
	{
		value: 5,
		roman: 'V',
		weight: 300,
		weightName: 'Light',
		diameter: 21.25,
		thickness: 1.67,
		shape: { kind: 'circle' },
		metal: 'bronze',
		hole: 4.2,
		edge: { kind: 'plain' }
	},
	{
		value: 10,
		roman: 'X',
		weight: 400,
		weightName: 'Regular',
		diameter: 21.5,
		thickness: 1.93,
		shape: { kind: 'scallop', lobes: 7, depth: 0.075 },
		metal: 'gold',
		edge: { kind: 'plain' }
	},
	{
		value: 20,
		roman: 'XX',
		weight: 500,
		weightName: 'Medium',
		diameter: 23.25,
		thickness: 2.14,
		shape: { kind: 'polygon', sides: 8, soften: 0.975 },
		metal: 'gold',
		edge: { kind: 'plain' }
	},
	{
		value: 50,
		roman: 'L',
		weight: 700,
		weightName: 'Bold',
		diameter: 24.25,
		thickness: 2.2,
		shape: { kind: 'reuleaux', sides: 7 },
		metal: 'silver',
		edge: { kind: 'plain' }
	},
	{
		value: 100,
		roman: 'C',
		weight: 900,
		weightName: 'Black',
		diameter: 25.75,
		thickness: 2.2,
		shape: { kind: 'circle' },
		metal: 'silver',
		core: { metal: 'gold', diameter: 18.25 },
		edge: {
			kind: 'lettered',
			text: 'VERBA·VOLANT·SCRIPTA·MANENT',
			style: { size: 1.05, weight: 700, tracking: 0.12, features: LEGEND_FEATURES },
			repeat: 2
		}
	}
];

/** The smallest radius of a shape, for laying out inside it. */
function innerRadius(d: Denomination): number {
	const R = d.diameter / 2;
	switch (d.shape.kind) {
		case 'circle':
			return R;
		case 'polygon':
			return R * Math.cos(Math.PI / d.shape.sides);
		case 'reuleaux':
			return R * 0.95;
		case 'scallop':
			return R * (1 - d.shape.depth);
	}
}

interface Layout {
	R: number;
	/** Inner edge of the rim. */
	rimIn: number;
	rim: NonNullable<FaceSpec['rim']>;
	legendSize: number;
	legendTop: number;
	legendBottom: number;
	/** Height and bevel of the design. */
	relief: { height: number; bevel: number };
}

function layout(d: Denomination): Layout {
	const R = innerRadius(d);
	const rimW = Math.max(0.75, d.diameter * 0.04);
	const rimIn = R - rimW;
	const legendSize = Math.max(1.32, d.diameter * 0.082);
	const gap = d.diameter * 0.03;
	return {
		R,
		rimIn,
		rim: { width: rimW + (d.diameter / 2 - R), height: 0.27 },
		legendSize,
		// Top: the caps stand outward from the baseline.
		legendTop: rimIn - gap - legendSize * CAP,
		// Bottom: the caps hang inward from the baseline.
		legendBottom: rimIn - gap,
		// A narrower shoulder for the lighter weights, so a Thin stem still
		// rises to a crisp ridge instead of a blur.
		relief: { height: 0.2, bevel: 0.032 + (0.05 * (d.weight - 100)) / 800 }
	};
}

function group(elements: Element[], l: Layout, lift = 1): ReliefGroup {
	return { elements, height: l.relief.height * lift, bevel: l.relief.bevel };
}

function legend(
	text: string,
	l: Layout,
	d: Denomination,
	side: 'top' | 'bottom',
	arc: number,
	radius?: number
): Element {
	return {
		type: 'legend',
		text,
		radius: radius ?? (side === 'top' ? l.legendTop : l.legendBottom),
		side,
		arc,
		size: l.legendSize,
		weight: d.weight,
		features: LEGEND_FEATURES
	};
}

function text(
	t: string,
	size: number,
	y: number,
	weight: number,
	tracking = 0
): Extract<Element, { type: 'text' }> {
	return {
		type: 'text',
		text: t,
		y,
		size,
		weight,
		tracking,
		features: LEGEND_FEATURES
	};
}

function obverse(d: Denomination): FaceSpec {
	const l = layout(d);
	const w = d.weight;
	if (d.hole) {
		// Around the hole: the numeral above, the year below.
		const h = d.hole / 2;
		const size = ((l.legendTop - h - 2.2) / CAP) * 0.9;
		return {
			rim: l.rim,
			dish: 0.04,
			groups: [
				group(
					[
						legend('TYPI·PARADISI', l, d, 'top', 150),
						text(d.roman, size, -h - 0.9, w),
						text('MMXXVI', l.legendSize * 0.95, h + 1.15 + l.legendSize * 0.95 * CAP, w, 0.12)
					],
					l
				)
			]
		};
	}
	const inner = d.core ? d.core.diameter / 2 : l.legendTop;
	// The numeral fills the middle: its height a fixed share of the room inside the legend.
	const size = ((inner * (d.core ? 1.05 : 1.1)) / CAP) * (d.roman.length > 1 ? 0.78 : 0.9);
	return {
		rim: l.rim,
		dish: 0.05,
		groups: [
			group(
				[
					legend('TYPI·PARADISI', l, d, 'top', d.core ? 170 : 150),
					legend('MMXXVI', l, d, 'bottom', d.core ? 70 : 60),
					text(d.roman, size, (size * CAP) / 2, w)
				],
				l
			)
		]
	};
}

/** The value with its sign: the ampersand is the PARADISE's, as $ is the
 *  dollar's (2026-12-01, at the user's request — "&を使って架空の通貨を表現する"). */
export const valueWithSign = (value: number) => `&${value}`;

function reverse(d: Denomination): FaceSpec {
	const l = layout(d);
	const w = d.weight;
	const value = valueWithSign(d.value);
	// Width of "&" and figures, roughly, in em; the drawing shrinks it if need be.
	const estimate = 0.78 + 0.62 * String(d.value).length;
	if (d.hole) {
		const h = d.hole / 2;
		const room = l.legendTop - h - 2.2;
		const size = Math.min((room / CAP) * 0.9, (l.legendTop * 1.3) / estimate);
		return {
			rim: l.rim,
			dish: 0.04,
			groups: [
				group(
					[
						legend('LITTERA·SCRIPTA·MANET', l, d, 'top', 175),
						{
							...text(value, size, -h - 0.9, w),
							maxWidth: l.legendTop * 1.3
						},
						text('PARADISE', l.legendSize * 1.05, h + 1.15 + l.legendSize * 1.05 * CAP, w, 0.1)
					],
					l
				)
			]
		};
	}
	const inner = d.core ? d.core.diameter / 2 : l.legendTop;
	const nameSize = l.legendSize * (d.core ? 1.2 : 1.1);
	// The figure as tall as the room allows, and no wider than the field.
	const maxWidth = inner * (d.core ? 1.62 : 1.5);
	const size = Math.min(((inner * 0.98) / CAP) * 0.62, maxWidth / estimate);
	// The figure and the name, centred together.
	const gap = nameSize * 0.62;
	const block = size * CAP + gap + nameSize * CAP;
	const figureBase = -block / 2 + size * CAP;
	return {
		rim: l.rim,
		dish: 0.05,
		groups: [
			group(
				[
					legend('LITTERA·SCRIPTA·MANET', l, d, 'top', d.core ? 200 : 190),
					{ ...text(value, size, figureBase, w), maxWidth },
					text('PARADISE', nameSize, figureBase + gap + nameSize * CAP, w, 0.12)
				],
				l
			)
		]
	};
}

export function coinSpec(d: Denomination, finish: CoinSpec['finish'] = 'proof'): CoinSpec {
	return {
		id: `paradise-${d.value}`,
		diameter: d.diameter,
		thickness: d.thickness,
		shape: d.shape,
		hole: d.hole,
		metal: d.metal,
		core: d.core,
		finish,
		obverse: obverse(d),
		reverse: reverse(d),
		edge: d.edge
	};
}

export const COINS: CoinSpec[] = DENOMINATIONS.map((d) => coinSpec(d));

/** A cast medal for the face: LETTERS CUT TO LAST, from the face's own
 *  concept text ("letters were cut to last, in stone and in metal"). The
 *  reverse sets the alphabet round the new ampersand. */
export function medalSpec(): CoinSpec {
	const D = 62;
	const R = D / 2;
	const rimW = 2.4;
	const size = 7.4;
	const legendR = R - rimW - 1.3 - size * CAP;
	const centre = 7;
	const lead = 7.7;
	const rim = { width: rimW, height: 0.55, round: 0.9, bevel: 0.4 };
	return {
		id: 'paradise-medal',
		diameter: D,
		thickness: 4.2,
		shape: { kind: 'circle' },
		metal: 'gold',
		finish: 'antique',
		obverse: {
			rim,
			dish: 0.35,
			groups: [
				{
					elements: [
						{
							type: 'legend',
							text: 'PARADISE·SANS·PARADISE·TYPE·',
							radius: legendR,
							side: 'top',
							arc: 357,
							size,
							weight: 500,
							features: LEGEND_FEATURES
						}
					],
					height: 0.5,
					bevel: 0.26,
					exponent: 1.8
				},
				{
					elements: [
						text('LETTERS', centre, -lead + (centre * CAP) / 2, 500),
						text('CUT TO', centre, (centre * CAP) / 2, 500),
						text('LAST', centre, lead + (centre * CAP) / 2, 500)
					],
					height: 0.42,
					bevel: 0.24,
					exponent: 1.8
				},
				{
					elements: [{ type: 'beads', r: legendR - 1.7, count: 66, size: 0.62 }],
					height: 0.24,
					bevel: 0.22
				}
			]
		},
		reverse: {
			rim,
			dish: 0.3,
			groups: [
				{
					elements: [
						{
							type: 'legend',
							text: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
							radius: legendR + 0.6,
							side: 'top',
							arc: 330,
							size: size * 0.92,
							weight: 400,
							features: LEGEND_FEATURES
						},
						{ type: 'text', text: '&', y: 13, size: 46, weight: 500 }
					],
					height: 0.45,
					bevel: 0.26,
					exponent: 1.8
				}
			]
		},
		edge: { kind: 'plain' },
		seed: 7
	};
}

/** A coin that reads its own weight: the figure in the middle is its place on
 *  the wght axis, and everything on it is struck at that weight. For the film
 *  in which one coin is struck again and again, from Thin to Black. */
export function weightCoinSpec(weight: number): CoinSpec {
	const D = 30;
	const R = D / 2;
	const rimW = 1.2;
	const size = 2.5;
	const legendR = R - rimW - 0.9 - size * CAP;
	const w = Math.round(weight);
	// The figure two sizes down from the first cut (2026-12-01, at the user's
	// requests — "数字が少し大きすぎる", then "数字もっと小さく").
	const big = 6.9;
	return {
		id: 'paradise-weight',
		diameter: D,
		thickness: 2.4,
		shape: { kind: 'circle' },
		metal: 'silver',
		finish: 'proof',
		obverse: {
			rim: { width: rimW, height: 0.28 },
			dish: 0.05,
			groups: [
				{
					elements: [
						{
							type: 'legend',
							text: 'PARADISE·SANS·PARADISE·TYPE',
							radius: legendR,
							side: 'top',
							arc: 168,
							size,
							weight: w,
							features: LEGEND_FEATURES
						},
						{
							type: 'legend',
							text: 'WGHT',
							radius: R - rimW - 0.9,
							side: 'bottom',
							arc: 40,
							size,
							weight: w,
							features: LEGEND_FEATURES
						},
						{
							// Set tight (2026-12-01, at the user's request — "もっと数字詰めて"):
							// proportional figures, closed up a little.
							type: 'text',
							text: String(w),
							y: (big * CAP) / 2,
							size: big,
							weight: w,
							tracking: -0.045,
							features: "'kern' 1"
						}
					],
					height: 0.22,
					bevel: 0.032 + (0.05 * (w - 100)) / 800
				}
			]
		},
		reverse: {
			rim: { width: rimW, height: 0.28 },
			dish: 0.05,
			groups: [
				{
					elements: [
						{
							type: 'legend',
							text: 'LITTERA·SCRIPTA·MANET',
							radius: legendR,
							side: 'top',
							arc: 168,
							size,
							weight: w,
							features: LEGEND_FEATURES
						},
						{ type: 'text', text: 'G', y: (big * CAP) / 2, size: big * 1.25, weight: w }
					],
					height: 0.22,
					bevel: 0.032 + (0.05 * (w - 100)) / 800
				}
			]
		},
		edge: { kind: 'reeded', count: 120, depth: 0.045 }
	};
}
