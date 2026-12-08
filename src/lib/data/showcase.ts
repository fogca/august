// The showcase on a typeface page: a run of full-width specimens, the letters
// themselves doing the talking — after Edito Type's Sirca page (2026-12-06, at the
// user's reference: "微妙。edito-type.com/typefaces/sirca こちら参考"), which has no
// diagrams and no explanations, only very large type, set in the face's styles, that
// the visitor can edit, and a few printed-looking sheets.
//
// Cut down on 2026-12-08 ("今は少しごちゃごちゃしすぎてる", after Peregrin Studio's
// Ashcroft page): each block is a full-width band in one of the page's four colours
// (typefaces.ts `palette`), and one band says one thing.
//
// A typeface page with no `showcase` in typefaces.ts has none of this. The copy is
// the studio's draft: change a line here and the page follows.

/** Which of the page's colours a band is set on. */
export type Tone = 'ink' | 'paper' | 'accent' | 'stone';

/** One block of the showcase. `weight` is a wght on the face's axis; `tone` is
 *  the colour of its band (paper when unset). */
export type ShowcaseBlock = { tone?: Tone } & (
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
	| { kind: 'features'; items: ShowcaseFeature[] }
);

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
		{
			kind: 'posters',
			tone: 'stone',
			items: [
				{
					text: 'Montmartre\nBelleville\nBatignolles\nPigalle\nBastille\nMarais\nAuteuil',
					weight: 300,
					bg: 'var(--tf-accent)',
					fg: 'var(--tf-on-accent)'
				},
				{
					text: 'Saint-Tropez\nCarcassonne\nMarseille\nAvignon\nAntibes\nCassis\nMenton',
					weight: 400,
					bg: 'var(--tf-paper)',
					fg: 'var(--tf-ink)'
				},
				{
					text: 'Ouistreham\nDeauville\nTrouville\nHonfleur\nÉtretat\nCabourg\nDinard',
					weight: 700,
					bg: 'var(--tf-ink)',
					fg: 'var(--tf-paper)'
				}
			]
		},
		{ kind: 'word', tone: 'accent', text: 'Silhouette', weight: 700, leading: 1, tracking: -0.02 }
	],
	blocks: [
		{
			kind: 'features',
			tone: 'stone',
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
