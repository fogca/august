// What the lower bands of a typeface page say: the Bold / Medium / Regular
// specimens, the slides under them and the OpenType features a visitor can switch
// (2026-12-08, at the user's request, after Peregrin Studio's Ashcroft page). A
// typeface with no entry here has none of those sections.
//
// The running texts are the ones the Type Tester already used. The slides are
// pictures of a fictional project for each face (2026-12-08, at the user's
// request — "仮想のPJを模して"), rendered by lab/mockups into
// static/images/brands/. 16:9 shows uncropped; `posters` and `word` slides, set
// in type, can still be used for a face with no pictures.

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

/** The four pictures of a fictional project, in the order they are shown. */
const concept = (
	face: 'display' | 'sans' | 'maxa' | 'humorist',
	alts: [desk: string, posters: string, goods: string, book: string]
): Slide[] =>
	(['desk', 'posters', 'goods', 'book'] as const).map((scene, i) => ({
		kind: 'image',
		src: `/images/brands/${face}-${scene}.jpg`,
		alt: alts[i]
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
			'Maison Vellane, a fictional perfume house: letterhead, envelope, invitation and cards set in PARADISE Display',
			'Three Maison Vellane posters: Iris, Figue & Ambre, and Le Jardin des Odeurs',
			'A Maison Vellane perfume carton and scented candle, with a card and invitations',
			'The Maison Vellane catalogue of scents, with cards and an invitation'
		]),
		slidesNote: 'Concept work. Maison Vellane is a fictional brand.'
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
				'Noon Supper Club, a fictional Friday table: letter, envelope, seat ticket and cards set in PARADISE Sans',
				'Three Noon Supper Club posters: the figure 12, “Soup Bread Pears”, and the dates of the long table',
				'A Noon olive oil carton and a jar of fig preserve, with a card and seat tickets',
				'The Noon Supper Club book on bread, with cards and a seat ticket'
			]),
			coin('cover.jpg', 'Twenty-seven letter tokens in gold, cupronickel and copper')
		],
		slidesNote: 'Concept work. Noon Supper Club is a fictional brand.'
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
			'Halle Orbe, a fictional design triennale: letterhead, envelope, day ticket and cards set in TF Maxa',
			'Three Halle Orbe posters: “Orbe”, the number 63, and the programme',
			'Halle Orbe colour pencils and a jar of drawing pins, with a card and day tickets',
			'The Halle Orbe triennale catalogue, with cards and a day ticket'
		]),
		slidesNote: 'Concept work. Halle Orbe is a fictional institution.'
	},
	'tf-humorist': {
		headline: 'TIMETABLE',
		subhead:
			'Reticent and Ravenous. Every letter is redrawn from scratch, yet the small gestures of the original stay.',
		body: aliceText(4),
		slides: concept('humorist', [
			'Pellmoor Line, a fictional coast railway: letterhead, envelope, ticket and cards set in TF Humorist',
			'Three Pellmoor Line posters: “To the Sea”, the timetable, and “Mind the tide”',
			'Pellmoor Line travel biscuits and sea salt toffee, with a card and tickets',
			'The Pellmoor Line summer timetable and guide, with cards and a ticket'
		]),
		slidesNote: 'Concept work. Pellmoor Line is a fictional railway.'
	}
};
