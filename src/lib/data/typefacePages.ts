// What the lower bands of a typeface page say: the Bold / Medium / Regular
// specimens, the slides under them and the OpenType features a visitor can switch
// (2026-12-08, at the user's request, after Peregrin Studio's Ashcroft page). A
// typeface with no entry here has none of those sections.
//
// The running texts are the ones the Type Tester already used. The slides are
// pictures of a fictional project for each face (2026-12-08, at the user's
// request — "仮想のPJを模して"). The artwork is set in the face and put into
// photographic mockups by lab/mockups/psd; the pictures are in
// static/images/brands/photo/. 16:9 shows uncropped; `posters` and `word`
// slides, set in type, can still be used for a face with no pictures.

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
	/** A line under the slides: what the pictures are. */
	slidesNote?: string;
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

/** The pictures of a fictional project, in the order they are shown. */
const concept = (
	face: 'display' | 'sans' | 'maxa' | 'humorist',
	shots: [name: string, alt: string][]
): Slide[] =>
	shots.map(([name, alt]) => ({
		kind: 'image',
		src: `/images/brands/photo/${face}-${name}.jpg`,
		alt
	}));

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
		slides: concept('display', [
			[
				'curtain',
				'PARADISE Parfums, a fictional perfume house: a periwinkle box lettered in PARADISE Display, held out between curtains'
			],
			['deboss', 'PARADISE pressed into periwinkle paper, in raking light'],
			['poster', 'A framed oxblood poster for Iris leaning against a cane chair'],
			['carton', 'The oxblood carton of Iris, eau de parfum No. 4'],
			['letter', 'A PARADISE Parfums letter drawn from its periwinkle envelope'],
			[
				'cards',
				'A stack of periwinkle PARADISE Parfums cards and an oxblood card for its nose, on a desk'
			]
		]),
		slidesNote: 'Concept work. PARADISE Parfums is a fictional brand.'
	},
	'paradise-sans': {
		headline: 'INSCRIPTION',
		subhead:
			'Letters cut to last, drawn for the present. Their contours were shaped by the tool and the material.',
		body: PARADISE_TESTER_TEXT,
		features: PARADISE_FEATURES,
		tiles: PARADISE_TILES,
		slides: [
			...concept('sans', [
				[
					'bread',
					'PARADISE Supper Club, a fictional Friday table: a sourdough loaf in a paper bag printed in PARADISE Sans'
				],
				['posters', 'A run of PARADISE Supper Club posters pasted along a brick wall'],
				['cards', 'Two stacks of the club’s cards, one yellow and one white'],
				['cups', 'PARADISE Supper Club paper cups in white and black, tumbling over yellow'],
				['stationery', 'The club’s letter, envelope and cards, with “12:00” across the letter'],
				['lighter', 'A yellow lighter with PARADISE SUPPER CLUB running up its side']
			]),
			coin('cover.jpg', 'Twenty-seven letter tokens in gold, cupronickel and copper')
		],
		slidesNote: 'Concept work. PARADISE Supper Club is a fictional brand.'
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
		slides: concept('maxa', [
			[
				'banners',
				'PARADISE Hall, a fictional design triennale: three banners set in TF Maxa, hung between stone columns'
			],
			['billboard', 'A white PARADISE Hall billboard against a blue sky'],
			['hall', 'A deep-blue PARADISE Hall banner hung from a truss in a concrete hall'],
			['print', 'PARADISE Hall’s poster, letter, envelopes and cards laid out on deep blue'],
			['shirt', 'A white PARADISE Hall T-shirt against the sky'],
			['pass', 'A visitor’s pass on a white lanyard']
		]),
		slidesNote: 'Concept work. PARADISE Hall is a fictional institution.'
	},
	'tf-humorist': {
		headline: 'TIMETABLE',
		subhead:
			'Reticent and Ravenous. Every letter is redrawn from scratch, yet the small gestures of the original stay.',
		body: aliceText(4),
		slides: concept('humorist', [
			[
				'platform',
				'PARADISE Line, a fictional coast railway: a “To the Sea” poster in TF Humorist on a station platform'
			],
			['truck', 'A cobalt PARADISE Line lorry in a concrete hall'],
			[
				'stationery',
				'PARADISE Line stationery: a summer timetable, envelopes, cards and a poster tube'
			],
			['containers', 'PARADISE Line shipping containers in cobalt and coral, one lifted by crane'],
			['escalator', '“Mind the tide”: a timetable sign above an escalator'],
			['tea', 'A tea bag with a PARADISE platform tea tag']
		]),
		slidesNote: 'Concept work. PARADISE Line is a fictional railway.'
	}
};
