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
import type { AlignValue } from '$lib/components/TypeTester/presets.js';

/** One of the page's colours (typefaces.ts `palette`). */
export type SlideTone = 'ink' | 'paper' | 'accent' | 'stone';

export type Slide =
	/** A picture. `fit` 'contain' keeps the whole of it, on `bg`. `altJa`: the
	 *  alt text in Japanese. */
	| {
			kind: 'image';
			src: string;
			alt: string;
			altJa?: string;
			fit?: 'cover' | 'contain';
			bg?: string;
	  }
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

/** The first screen of a typeface page, when it is not the plain name. The
 *  media's own size is given so the box is held before it loads. */
export type TopMedia =
	| {
			kind: 'video';
			src: string;
			poster: string;
			width: number;
			height: number;
			alt: string;
			altJa?: string;
			/** The wordmark drawn over the film as a vector, in a colour per shot
			 *  (see lib/actions/filmCanvas.ts); `step` seconds each, `width` the share of the screen's width. */
			mark?: { colors: string[]; step: number; width: number; widthPhone?: number };
	  }
	| {
			kind: 'image';
			src: string;
			width: number;
			height: number;
			alt: string;
			altJa?: string;
	  };

export interface TypefacePageContent {
	/** One word in Bold, as wide as the page. */
	headline: string;
	/** A sentence or two in Medium. */
	subhead: string;
	/** Running text in Regular, in columns. */
	body: string;
	/** Shown straight after the intro (the styles and the spec lines), on every page
	 *  (2026-12-12, 「それは全書体共通で」). */
	slides: Slide[];
	/** A line under the slides: what the pictures are. */
	slidesNote?: string;
	/** The same line in Japanese. */
	slidesNoteJa?: string;
	/** What fills the first screen (100vh). Left out, it is the plain one: the
	 *  name on the colour band. A film or a picture replaces it, and the name is
	 *  in the media itself (the page keeps an h1 for screen readers). */
	top?: TopMedia;
	features?: OtFeature[];
	/** The OpenType section; none for a font with no features to switch. */
	tiles?: FeatureTile[];
	/** The three specimens' weights (the words) and alignment, where they are not
	 *  Medium, Regular, Light and centred. */
	specimens?: { weights: [string, string, string]; align: AlignValue };
}

// Every sample was shaped with HarfBuzz, on and off, in the shipped fonts
// (2026-12-08): each changes with its feature.
const PARADISE_TILES: FeatureTile[] = [
	{ tag: 'liga', name: 'Capital Ligatures', text: '{CA}{NN}ES' },
	{ tag: 'dlig', name: 'Discretionary Ligatures', text: '{THE}ATRE' },
	{ tag: 'case', name: 'Case-Sensitive Forms', text: '{(}A{–}B{)} {[}C{]}' },
	{ tag: 'onum', name: 'Oldstyle Figures', text: '1234567890' },
	// ss01 (Alternate J) left the collection on 2026-12-11 (代表: 「alt Jは全てなしで」).
	{ tag: 'ss03', name: 'Stylistic Set 03 — Alternate Ampersand', text: 'Silk {&} Stone' }
];

const PARADISE_FEATURES: OtFeature[] = [
	{ tag: 'liga', label: 'Standard Ligatures', on: true },
	{ tag: 'dlig', label: 'Discretionary Ligatures' },
	{ tag: 'case', label: 'Case-Sensitive Forms' },
	// On from the start (2026-12-12, "onumが使える場合はonumを優先的に見せたい").
	{ tag: 'onum', label: 'Oldstyle Figures', on: true },
	{ tag: 'tnum', label: 'Tabular Figures' },
	{ tag: 'ss03', label: 'Alternate &' }
];

const coin = (file: string, alt: string, altJa?: string): Slide => ({
	kind: 'image',
	src: `/works/paradise-coinage/${file}`,
	alt,
	altJa
});

/** The pictures of a fictional project, in the order they are shown. */
const concept = (
	face: 'display' | 'sans' | 'maxa' | 'humorist' | 'flare',
	shots: [name: string, alt: string, altJa?: string][]
): Slide[] =>
	shots.map(([name, alt, altJa]) => ({
		kind: 'image',
		src: `/images/brands/photo/${face}-${name}.jpg`,
		alt,
		altJa
	}));

export const TYPEFACE_PAGES: Record<string, TypefacePageContent> = {
	'paradise-display': {
		// Was SILHOUETTE until 2026-12-09, at the user's request (a screenshot of
		// these words; "DisplayはPARADISE MODERN ART MUSEUMとしてテキストやプロダクトを展開して").
		// Always four lines: "PARADISE / MODERN / ART / MUSEUMの4行組は徹底して".
		headline: 'PARADISE\nMODERN\nART\nMUSEUM',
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
				'wall',
				'PARADISE Modern Art Museum, a fictional museum: its name lettered across a concrete wall in PARADISE Display',
				'架空の美術館PARADISE Modern Art Museum。PARADISE Displayで館名を入れたコンクリートの壁'
			],
			[
				'banner',
				'The museum’s new season, 26 to 27, across a periwinkle hoarding on the street',
				'美術館の新シーズン（26–27）を告知する、通り沿いのペリウィンクル色の仮囲い'
			],
			[
				'poster',
				'A framed oxblood poster for the exhibition Quiet Forms, with its dates, hours and the museum at the foot, leaning against a cane chair',
				'展覧会「Quiet Forms」のオックスブラッド色のポスター。下部に会期、開館時間、館名。額装して籐の椅子に立てかけたところ'
			],
			[
				'catalogue',
				'The museum’s oxblood collection catalogue, its cover carrying an arch, floating on white',
				'表紙にアーチをあしらった、美術館のオックスブラッド色の収蔵品カタログ。白背景'
			],
			[
				'letter',
				'A PARADISE Modern Art Museum letter drawn from its periwinkle envelope',
				'ペリウィンクル色の封筒から取り出した、PARADISE Modern Art Museumのレター'
			],
			[
				'cards',
				'A stack of periwinkle PARADISE Modern Art Museum cards and an oxblood card for its curator, on a desk',
				'机の上に置いた、PARADISE Modern Art Museumのペリウィンクル色のカードの束と、オックスブラッド色のキュレーターの名刺'
			]
		]),
		slidesNote: 'Concept work. PARADISE Modern Art Museum is a fictional museum.',
		slidesNoteJa: 'コンセプトワーク。PARADISE Modern Art Museumは架空の美術館です。'
	},
	'paradise-flare': {
		// PARADISE Flare's page (2026-12-10). The headline names Flare's fictional
		// project, a cathedral (2026-12-11, at the user's request — "St. Paradise
		// & Anne Cathedralとかを大見出しにして、ケーススタディもそっち系で"); it
		// was WE ARE PARADISE SUPER FAMILY earlier the same day. The slides are the
		// cathedral's work, as Display's are the museum's and Sans's the running
		// club's (lab/mockups/psd); the subhead is still Sam's placeholder.
		headline: 'St. Paradise\n& Anne Cathedral',
		// The cathedral's opening film (2026-12-12, at the user's request —
		// "サイトに反映, Flareのtop"): ten public-domain and CC0 pictures, cut
		// every 0.8 s under the cathedral's name. Sources are listed in
		// Projects/brands/August/00_Typeface/PARADISE_Flare/Specimen_Cathedral.
		top: {
			kind: 'video',
			src: '/videos/flare_cathedral_top_v4_1920x1280_30fps.mp4',
			poster: '/videos/flare_cathedral_top_v4_poster.jpg',
			width: 1920,
			height: 1280,
			// v4 has no wordmark in it: it is drawn over the film (the picture was soft
			// at the letters' edges as video). Colours follow the Figma poster set, one
			// per shot, in the film's order.
			mark: {
				step: 0.8,
				width: 0.75,
				// 90% on a phone (2026-12-12, "SPではFontTop__mark {width90vwに").
				widthPhone: 0.9,
				colors: [
					'#ACEC3D', // Brueghel & Rubens
					'#FF6A00', // Newton
					'#EF552B', // Wren's section
					'#E99F9F', // Cole
					'#8E56D8', // Malton
					'#6C6EFF', // Romney
					'#00857E', // Chichester elevation
					'#FFB200', // Reynolds
					'#E99F9F', // Rembrandt
					'#6C6EFF' // Madonna and Child
				]
			},
			alt: 'A film for St. Paradise & Anne Cathedral: portraits, sculpture, paintings and interiors cut in quick succession under the cathedral’s name',
			altJa:
				'St. Paradise & Anne Cathedralのフィルム。肖像画、彫刻、絵画、聖堂の内部が素早く切り替わり、大聖堂の名前が重なる'
		},
		subhead:
			'Cut, not drawn: each stroke ends a little wider than it runs, and the line holds the light.',
		body: PARADISE_TESTER_TEXT,
		features: PARADISE_FEATURES,
		tiles: PARADISE_TILES,
		slides: concept('flare', [
			// The three posters, each its own picture, first in the strip (they were one
			// 16:9 image on #f6f6f6 until 2026-12-12: "3枚をf6f6f6で囲ったのはキャンセル
			// して、それぞれの画像として扱って"). Kneller's Newton, Romney's Bishop
			// Porteous, Wren's section of the dome; the artwork is the user's, placed in
			// Projects/brands/August/03_visual/PARADISE.
			[
				'newton',
				'A poster for the cathedral: Kneller’s portrait of Newton, with SP&A and the cathedral’s name in amber',
				'大聖堂のポスター。Kneller作のニュートンの肖像に、SP&Aと大聖堂の名前を琥珀色で重ねたもの'
			],
			[
				'porteous',
				'A poster for the cathedral: Romney’s portrait of Bishop Porteous, with SP&A and the cathedral’s name in blue',
				'大聖堂のポスター。Romney作のポーティアス司教の肖像に、SP&Aと大聖堂の名前を青で重ねたもの'
			],
			[
				'wren',
				'A poster for the cathedral: Wren’s section drawing of the dome, with a page of text and the cathedral’s name over it in rust',
				'大聖堂のポスター。Wrenのドームの断面図に、文章と大聖堂の名前を赤茶色で重ねたもの'
			],
			[
				'carved',
				'St. Paradise & Anne Cathedral, a fictional cathedral: its name cut in capitals, with the year of its founding',
				'架空の大聖堂St. Paradise & Anne Cathedral。大文字で刻んだ名前と、創建の年'
			],
			[
				'banners',
				'Three banners between the columns of the cathedral’s portico: its name, the feast of St. Anne on 26 July, and daily Evensong',
				'大聖堂の柱廊に掛けた3枚のバナー。名前、7月26日の聖アンナの祝日、毎日の夕べの祈り'
			],
			[
				'hymns',
				'The cathedral’s rust paperback hymn book, Hymns & Psalms, floating on grey',
				'大聖堂の赤茶色のペーパーバックの聖歌集「Hymns & Psalms」。グレーの背景'
			],
			[
				'recitals',
				'A poster for the Saturday organ recitals, with the season’s players, in a frame under the porch',
				'土曜のオルガン・リサイタルのポスター。今季の奏者を並べ、ポーチの下に額装したところ'
			],
			[
				'candle',
				'An altar candle from the cathedral shop: its rust box printed in white and pressed',
				'大聖堂の売店の祭壇用キャンドル。白で印刷し、型押しした赤茶色の箱'
			],
			[
				'letter',
				'A letter from the Dean about the new bells, and its rust envelope, on a desk',
				'新しい鐘について首席司祭から届いた手紙と、赤茶色の封筒。机の上'
			]
		]),
		slidesNote: 'Concept work. St. Paradise & Anne Cathedral is a fictional cathedral.',
		slidesNoteJa: 'コンセプトワーク。St. Paradise & Anne Cathedralは架空の大聖堂です。'
	},
	'paradise-sans': {
		// Was INSCRIPTION until 2026-12-09, at the user's request (a screenshot of
		// these three lines; "Paradise sansはこれを").
		headline: 'PARADISE\nRUNNING CLUB\nLONDON',
		// Medium, Regular, Regular, centred from 2026-12-09 ("Medium Regular Regularの
		// 順にして。Center表示で") until 2026-12-11, when every face took Medium,
		// Regular, Light, centred (the page's own default now).
		subhead:
			'Letters cut to last, drawn for the present, their contours shaped by the tool and the material.',
		body: PARADISE_TESTER_TEXT,
		features: PARADISE_FEATURES,
		tiles: PARADISE_TILES,
		slides: [
			...concept('sans', [
				[
					'bus',
					'PARADISE Running Club London, a fictional running club: a yellow bus-stop poster at night, “6:45 every Tuesday”',
					'架空のランニングクラブPARADISE Running Club London。夜のバス停に貼られた黄色のポスター（「6:45 every Tuesday」）'
				],
				[
					'posters',
					'A run of PARADISE Running Club posters pasted along a brick wall',
					'レンガの壁に並べて貼ったPARADISE Running Clubのポスター'
				],
				[
					'cards',
					'Two stacks of the club’s cards, one yellow and one white',
					'クラブのカードの束がふたつ。黄色と白'
				],
				[
					'cups',
					'PARADISE Running Club paper cups in white and black, tumbling over yellow',
					'黄色の背景に転がる、白と黒のPARADISE Running Clubの紙コップ'
				],
				[
					'stationery',
					'The club’s letter, envelope and cards, with “6:45” across the letter',
					'クラブのレター、封筒、カード。レターには大きく「6:45」'
				],
				[
					'tee',
					'A yellow PARADISE Running Club T-shirt on a hanger',
					'ハンガーに掛けた黄色のPARADISE Running ClubのTシャツ'
				]
			]),
			coin(
				'cover.jpg',
				'Twenty-seven letter tokens in gold, cupronickel and copper',
				'金、白銅、銅でつくった27枚の文字のトークン'
			)
		],
		slidesNote: 'Concept work. PARADISE Running Club London is a fictional club.',
		slidesNoteJa: 'コンセプトワーク。PARADISE Running Club Londonは架空のクラブです。'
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
