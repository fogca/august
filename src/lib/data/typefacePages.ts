// What the lower bands of a typeface page say: the Bold / Medium / Regular
// specimens, the slides under them and the OpenType features a visitor can switch
// (2026-12-08, at the user's request, after Peregrin Studio's Ashcroft page). A
// typeface with no entry here has none of those sections.
//
// The running texts are the ones the Type Tester already used. The slides of a
// face with no photography yet are set in type; put pictures in their place as
// they are made (`kind: 'image'`, 16:9 shows uncropped).

import { aliceText, prideText, PARADISE_TESTER_TEXT } from './typefaces.js';

/** One of the page's colours (typefaces.ts `palette`). */
export type SlideTone = 'ink' | 'paper' | 'accent' | 'stone';

export type Slide =
	/** A picture. `fit` 'contain' keeps the whole of it, on `bg`. */
	| { kind: 'image'; src: string; alt: string; fit?: 'cover' | 'contain'; bg?: string }
	/** Three sheets side by side on stone, a list set on each. */
	| { kind: 'posters'; items: { text: string; weight: number; tone: SlideTone }[] }
	/** One word or sign, large. `size` is in hundredths of the slide's width. */
	| { kind: 'word'; text: string; weight: number; tone: SlideTone; size: number };

export interface OtFeature {
	tag: string;
	label: string;
	/** On unless the visitor turns it off. */
	on?: boolean;
}

/** One tile of the OpenType section. What is in {braces} is what the feature
 *  changes, and is set in the accent colour. `\n` breaks a line. */
export interface FeatureTile {
	tag: string;
	name: string;
	text: string;
}

export interface TypefacePageContent {
	/** One word in Bold, as wide as the page. */
	headline: string;
	/** A sentence or two in Medium. */
	subhead: string;
	/** Running text in Regular, in columns. */
	body: string;
	slides: Slide[];
	features?: OtFeature[];
	/** The OpenType section; none for a font with no features to switch. */
	tiles?: FeatureTile[];
}

// Every sample was shaped with HarfBuzz, on and off, in the shipped fonts
// (2026-12-08): each changes with its feature.
const PARADISE_TILES: FeatureTile[] = [
	{ tag: 'liga', name: 'Capital Ligatures', text: '{CA}{NN}ES' },
	{ tag: 'dlig', name: 'Discretionary Ligatures', text: '{THE}ATRE' },
	{ tag: 'case', name: 'Case-Sensitive Forms', text: '{(}A{–}B{)} {[}C{]}' },
	{ tag: 'onum', name: 'Oldstyle Figures', text: '1234567890' },
	{ tag: 'ss01', name: 'Stylistic Set 01 — Alternate J', text: '{J}azz' },
	{ tag: 'ss03', name: 'Stylistic Set 03 — Alternate Ampersand', text: 'Silk {&} Stone' }
];

const PARADISE_FEATURES: OtFeature[] = [
	{ tag: 'liga', label: 'Standard Ligatures', on: true },
	{ tag: 'dlig', label: 'Discretionary Ligatures' },
	{ tag: 'case', label: 'Case-Sensitive Forms' },
	{ tag: 'onum', label: 'Oldstyle Figures' },
	{ tag: 'tnum', label: 'Tabular Figures' },
	{ tag: 'ss01', label: 'Alternate J' },
	{ tag: 'ss03', label: 'Alternate &' }
];

const coin = (file: string, alt: string): Slide => ({
	kind: 'image',
	src: `/works/paradise-coinage/${file}`,
	alt
});

export const TYPEFACE_PAGES: Record<string, TypefacePageContent> = {
	'paradise-display': {
		headline: 'SILHOUETTE',
		subhead:
			'Where a stroke ends, the line opens. In the Hair the flares are fine and sharp; in the Black they grow into broad, curved feet.',
		body: PARADISE_TESTER_TEXT,
		features: [
			...PARADISE_FEATURES,
			{ tag: 'ss04', label: 'Open R' },
			{ tag: 'ss05', label: 'Alternate G' }
		],
		tiles: [
			{ tag: 'liga', name: 'Standard Ligatures', text: 'O{ffi}cial' },
			...PARADISE_TILES,
			{ tag: 'ss04', name: 'Stylistic Set 04 — Open R', text: '{R}ue {R}ivoli' },
			{ tag: 'ss05', name: 'Stylistic Set 05 — Alternate G', text: '{G}rand {G}ala' }
		],
		slides: [
			{
				kind: 'posters',
				items: [
					{
						text: 'Montmartre\nBelleville\nBatignolles\nPigalle\nBastille\nMarais\nAuteuil',
						weight: 300,
						tone: 'accent'
					},
					{
						text: 'Saint-Tropez\nCarcassonne\nMarseille\nAvignon\nAntibes\nCassis\nMenton',
						weight: 400,
						tone: 'paper'
					},
					{
						text: 'Ouistreham\nDeauville\nTrouville\nHonfleur\nÉtretat\nCabourg\nDinard',
						weight: 700,
						tone: 'ink'
					}
				]
			},
			{ kind: 'word', text: '&', weight: 400, tone: 'accent', size: 44 },
			{ kind: 'word', text: 'Drapé', weight: 700, tone: 'paper', size: 28 }
		]
	},
	'paradise-sans': {
		headline: 'INSCRIPTION',
		subhead:
			'Letters cut to last, drawn for the present. Their contours were shaped by the tool and the material.',
		body: PARADISE_TESTER_TEXT,
		features: PARADISE_FEATURES,
		tiles: PARADISE_TILES,
		slides: [
			coin('cover.jpg', 'Twenty-seven letter tokens in gold, cupronickel and copper'),
			coin('legend/still.jpg', 'The legend TYPI PARADISI struck round the rim of a coin'),
			coin('coinage/obverse.jpg', 'Obverses of the seven coins, in Thin to Black'),
			coin('coinage/reverse.jpg', 'Reverses of the seven coins, &1 to &100'),
			coin('drawings/drawings.jpg', 'Drawings for the dies, obverse and reverse')
		]
	},
	'tf-maxa': {
		headline: 'MID-CENTURY',
		subhead:
			'Two answers to one question: the firmness of the Swiss grotesque and the measure of the classical roman.',
		body: prideText(14),
		features: [
			{ tag: 'case', label: 'Case-Sensitive Forms' },
			{ tag: 'tnum', label: 'Tabular Figures' },
			{ tag: 'ss01', label: 'Alternate R' },
			{ tag: 'ss02', label: 'Alternate y' },
			{ tag: 'ss03', label: 'Alternate t' },
			{ tag: 'ss04', label: 'Second alternate t' }
		],
		tiles: [
			{ tag: 'ss01', name: 'Stylistic Set 01 — Alternate R', text: '{R}adio' },
			{ tag: 'ss02', name: 'Stylistic Set 02 — Alternate y', text: 'G{y}ps{y}' },
			{ tag: 'ss03', name: 'Stylistic Set 03 — Alternate t', text: 'S{t}a{t}ion' },
			{ tag: 'ss04', name: 'Stylistic Set 04 — Second alternate t', text: 'S{t}a{t}ion' },
			{ tag: 'case', name: 'Case-Sensitive Forms', text: '{(}A{–}Z{)}' },
			{ tag: 'tnum', name: 'Tabular Figures', text: '11:11\n08:08' }
		],
		slides: [
			{
				kind: 'posters',
				items: [
					{
						text: 'Basel\nBern\nGenève\nLuzern\nChur\nThun\nBiel',
						weight: 750,
						tone: 'accent'
					},
					{
						text: 'Dresden\nLeipzig\nWeimar\nErfurt\nJena\nHalle\nGera',
						weight: 450,
						tone: 'paper'
					},
					{
						text: '1957\n1961\n1963\n1966\n1968\n1972\n1974',
						weight: 250,
						tone: 'ink'
					}
				]
			},
			{ kind: 'word', text: 'Rag', weight: 850, tone: 'accent', size: 36 },
			{ kind: 'word', text: 'Zürich', weight: 250, tone: 'paper', size: 26 }
		]
	},
	'tf-humorist': {
		headline: 'TIMETABLE',
		subhead:
			'Reticent and Ravenous. Every letter is redrawn from scratch, yet the small gestures of the original stay.',
		body: aliceText(4),
		slides: [
			{
				kind: 'image',
				src: '/images/fonts/ango-case-study-cream.jpg',
				alt: 'A blue jar and a white box for a facial barrier cream, set in TF Humorist — a case study mockup'
			},
			{
				kind: 'image',
				src: '/images/fonts/ango-case-study-mozzarella-brie.webp',
				alt: '“Mozzarella & Brie de Meaux” in a light and a heavy weight of TF Humorist, white on blue',
				fit: 'contain',
				// The picture's own blue.
				bg: '#000eb4'
			},
			{
				kind: 'image',
				src: '/images/fonts/ango-case-study-extinguisher.jpg',
				alt: 'A white fire extinguisher printed in TF Humorist — a case study mockup'
			},
			{
				kind: 'image',
				src: '/images/fonts/ango-hero.jpg',
				alt: 'A moisturiser jar and its box, set in TF Humorist — a case study mockup'
			}
		]
	}
};
