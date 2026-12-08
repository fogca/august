// The showcase on a typeface page: a run of full-width specimens, the letters
// themselves doing the talking — after Edito Type's Sirca page (2026-12-06, at the
// user's reference: "微妙。edito-type.com/typefaces/sirca こちら参考"), which has no
// diagrams and no explanations, only very large type, set in the face's styles, that
// the visitor can edit, and a few printed-looking sheets.
//
// A typeface page with no `showcase` in typefaces.ts has none of this. The copy is
// the studio's draft: change a line here and the page follows.

/** One block of the showcase. `weight` is a wght on the face's axis. */
export type ShowcaseBlock =
	/** A black band that lists the styles, each set in itself. */
	| { kind: 'styles' }
	/** Large editable type, with a menu to change its style. `\n` breaks a line.
	 *  With `fit` (the default) the longest line spans the width of the page and
	 *  `size` is not read; otherwise `size` is the font size, any CSS length (`cqw`
	 *  is a hundredth of the block's width). */
	| {
			kind: 'word';
			text: string;
			weight: number;
			fit?: boolean;
			size?: string;
			/** Line height, as a multiple of the size. */
			leading?: number;
			/** Letter-spacing in em. */
			tracking?: number;
			align?: 'left' | 'center';
			/** `font-feature-settings`, e.g. '"dlig" 1'. */
			features?: string;
	  }
	/** The same text in several styles, side by side, at reading size. */
	| { kind: 'text'; text: string; weights: number[]; size: string; leading?: number }
	/** Panels in colour, a list set on each — the face as a printed poster. */
	| { kind: 'posters'; items: ShowcasePoster[] }
	/** Sheets of paper with crop marks, one word large on each. */
	| { kind: 'cards'; items: ShowcaseCard[] }
	/** One tile per OpenType feature. In `text`, what is in {braces} is set white,
	 *  to show what the feature changes. */
	| { kind: 'features'; items: ShowcaseFeature[] };

export interface ShowcasePoster {
	text: string;
	weight: number;
	bg: string;
	fg: string;
}

export interface ShowcaseCard {
	text: string;
	weight: number;
}

export interface ShowcaseFeature {
	name: string;
	text: string;
	/** `font-feature-settings` that turn the feature on; none for one that is on
	 *  already (standard ligatures). */
	features?: string;
}

export interface Showcase {
	/** The blocks above the Type Tester — the first thing a visitor meets after the
	 *  introduction (2026-12-07, at the user's request: the picture-like blocks first). */
	lead: ShowcaseBlock[];
	/** The blocks below the Type Tester. */
	blocks: ShowcaseBlock[];
}

/** GODET Display's showcase. The words are France's — "godet" is a French sewing
 *  term, the piece of cloth let into a seam that the face is named for — and the
 *  studio's own. */
export const GODET_DISPLAY_SHOWCASE: Showcase = {
	lead: [
		{ kind: 'styles' },
		{ kind: 'word', text: 'Silhouette', weight: 700, leading: 1, tracking: -0.02 },
		{
			kind: 'posters',
			items: [
				{
					text: 'Montmartre\nBelleville\nBatignolles\nPigalle\nBastille\nMarais\nAuteuil',
					weight: 300,
					bg: 'var(--brand-blue)',
					fg: 'var(--brand-paper)'
				},
				{
					text: 'Saint-Tropez\nCarcassonne\nMarseille\nAvignon\nAntibes\nCassis\nMenton',
					weight: 400,
					bg: '#edeae3',
					fg: '#1a1a1a'
				},
				{
					text: 'Ouistreham\nDeauville\nTrouville\nHonfleur\nÉtretat\nCabourg\nDinard',
					weight: 700,
					bg: '#111',
					fg: 'var(--brand-paper)'
				}
			]
		}
	],
	blocks: [
		{
			kind: 'text',
			text:
				'A godet is a piece of cloth let into a seam, a wedge that lets the line open. ' +
				'The letters here do the same: a plain skeleton, and at the end of each stroke a small flared serif. ' +
				'In the Hair the flares are fine and sharp; in the Black they grow into broad, curved feet. ' +
				'Between the two the weight changes by degrees, and the flares change with it.\n\n' +
				'Seven weights on one axis, from Hair to Black. ' +
				'The contrast between thick and thin is stronger than in the sans it was drawn beside, ' +
				'and the proportions are the same, so the two can be set together.',
			weights: [300, 400, 500, 700],
			size: '15px',
			leading: 1.5
		},
		{ kind: 'word', text: 'Time & Form', weight: 400, leading: 1, tracking: -0.02, features: '"ss03" 1' },
		{
			kind: 'word',
			text: 'A godet is let into\na seam so that\nthe line may flare.',
			weight: 300,
			leading: 1.02,
			tracking: -0.02,
			align: 'center'
		},
		{
			kind: 'cards',
			items: [
				{ text: 'RAGE', weight: 100 },
				{ text: 'RAGE', weight: 900 }
			]
		},
		{
			kind: 'word',
			text: 'Bordeaux\nBiarritz\nChamonix\nMarseille',
			weight: 900,
			leading: 0.86,
			tracking: -0.02
		},
		{ kind: 'word', text: 'ATTIRE', weight: 400, leading: 1, tracking: -0.01 },
		{
			kind: 'word',
			text:
				'WHAT IS CUT STRAIGHT\nFALLS STRAIGHT. WHAT IS\nLET IN OPENS, SWINGS,\nAND COMES TO REST.',
			weight: 300,
			leading: 1.5,
			tracking: -0.01,
			align: 'center'
		},
		{
			kind: 'features',
			items: [
				{ name: 'Standard Ligatures', text: 'O{ffi}cial' },
				{ name: 'Discretionary Ligatures', text: '{THE}ATRE', features: '"dlig" 1' },
				{ name: 'Case-Sensitive Forms', text: '{(}A{–}B{)} {[}C{]}', features: '"case" 1' },
				{ name: 'Oldstyle Figures', text: '1234567890', features: '"onum" 1' },
				{ name: 'Stylistic Set 01 — Alternate J', text: '{J}azz', features: '"ss01" 1' },
				{ name: 'Stylistic Set 03 — Alternate Ampersand', text: 'Time {&} Form', features: '"ss03" 1' }
			]
		}
	]
};
