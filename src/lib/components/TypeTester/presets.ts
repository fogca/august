// Norma weight axis definitions (Variable Font wght axis values)
// Numeric naming scheme (2026-06-11): name = wght / 10, except "1" = wght 1.
// 20 weights: 1, 5, 10, ... 95 (40 = Book, 95 = Ultra).
export interface WeightDef {
	id: number;
	/** Numeric name — the canonical one (name x 10 = wght, except Hair at 1) */
	name: string;
	/** Word for the same step. Shown beside the number; the nine CSS keywords
	 *  sit at their standard axis values so a menu reads as expected. */
	label: string;
	/** The typographic word ("Regular"), for the lookups that find a step by it
	 *  when `label` is only a number (Humorist, 2026-12-09). */
	word?: string;
	axisValue: number;
}

/** One line of the Type Tester, set the way Kontrapunkt Type's tester rows
 *  are (2026-11-04, at the user's request): its own text, weight and size —
 *  from a single word the width of the screen down to running text — rather
 *  than one text at every weight. A line carries no name of its own; the row
 *  says only the typeface and the wght it is set at. */
export interface TesterLine {
	text: string;
	/** The wght it is set at */
	wght: number;
	/** Starting size in px, on a desktop screen and on a phone */
	sizeDesktop: number;
	sizeMobile: number;
	/** Keeps a phone's display size at sizeMobile on screens wider than 390px;
	 *  narrower ones still scale it down */
	holdSizeMobile?: boolean;
	/** Unitless line-height */
	lineHeight: number;
	/** Letter-spacing in em — large sizes are drawn in tighter than the
	 *  face's own spacing, as in the reference */
	letterSpacing?: number;
	/** Columns on a desktop screen (running text; a phone always has one) */
	columns?: number;
	/** How the line starts out set; unset, the tester's own default */
	align?: 'left' | 'center' | 'right';
}

/** The name of the step nearest to a wght value ("Regular"). The site says a
 *  weight by its name wherever one is shown — a wght number is never put on
 *  screen (2026-11-04, at the user's request — "wght550などの表記は全面禁止"). */
export function weightName(weights: WeightDef[], wght: number): string {
	let best: WeightDef | undefined;
	for (const w of weights) {
		if (!best || Math.abs(w.axisValue - wght) < Math.abs(best.axisValue - wght)) best = w;
	}
	return best?.label ?? '';
}

const WEIGHT_LABELS = [
	'Hair',
	'Line',
	'Thin',
	'UltraLight',
	'ExtraLight',
	'SemiLight',
	'Light',
	'Book',
	'Regular',
	'Text',
	'Medium',
	'Demibold',
	'Semibold',
	'Dark',
	'Bold',
	'UltraBold',
	'ExtraBold',
	'Heavy',
	'Black',
	'Ultra'
];

export const WEIGHTS: WeightDef[] = [
	1,
	...Array.from({ length: 19 }, (_, i) => (i + 1) * 5)
].map((n, i) => ({
	id: n,
	name: String(n),
	label: WEIGHT_LABELS[i],
	axisValue: n === 1 ? 1 : n * 10
}));

// Ango's own 9-stop axis (150/250/.../950 — matches its Glyphs instance
// names directly, unlike Norma's compressed 1-95 naming). Both masters
// (Hair 150 / Ultra 950) are drawn and exported as a real variable font;
// the other 7 stops are genuine interpolation between them.
// name follows the same convention as WEIGHTS above (name x 10 = wght) —
// id/axisValue stay the real wght values (150-950); only the displayed
// name is scaled down to match Norma's own numbering.
// Revised 2026-09-22, at the user's request: the Ultra master's own axis
// position moved from wght 850 to 950, so Ango's scale now reaches 950
// and genuinely earns the "Ultra" label — matching Norma's own top stop
// instead of standing in with "Heavy" as the earlier revision's note
// explained. 850 becomes "Black" (Heavy < Black < Ultra, the conventional
// order once a scale has all three), and every intermediate stop's
// rendered weight shifted slightly since it now interpolates across the
// wider 150-950 span.
// Revised 2026-11-06 (Ango-VF34): ten weights on the same scale as Maxica —
// the Hair master moved to wght 50 (its stem thinned to 11 units) and the
// stops are named Hair / Thin / ExtraLight / Light / Regular / Medium /
// SemiBold / Bold / ExtraBold / Black (the Ultra master is the Black stop).
export const ANGO_WEIGHTS: WeightDef[] = [
	{ id: 50, name: '1', label: '1', word: 'Hair', axisValue: 50 },
	{ id: 150, name: '10', label: '10', word: 'Thin', axisValue: 150 },
	{ id: 250, name: '20', label: '20', word: 'ExtraLight', axisValue: 250 },
	{ id: 350, name: '30', label: '30', word: 'Light', axisValue: 350 },
	// Book -> Regular (2026-09, at the user's request) — also fixes a
	// previously unnoticed side effect in GlyphSet.svelte: its default-weight
	// lookup matches on label === 'Regular', so with no label saying exactly
	// that, it fell through to weights[weights.length-1] (the heaviest stop)
	// as Ango's default inspected weight instead of this one.
	{ id: 450, name: '40', label: '40', word: 'Regular', axisValue: 450 },
	{ id: 550, name: '50', label: '50', word: 'Medium', axisValue: 550 },
	{ id: 650, name: '60', label: '60', word: 'SemiBold', axisValue: 650 },
	{ id: 750, name: '70', label: '70', word: 'Bold', axisValue: 750 },
	{ id: 850, name: '80', label: '80', word: 'ExtraBold', axisValue: 850 },
	{ id: 950, name: '90', label: '90', word: 'Black', axisValue: 950 }
];

// Renamed 2026-12-09, at the user's request ("HUMORISTのウェイトを1,10,20,30,40,50,
// 60,70,80,90として。今後追加する斜体にはiをつけて、1i, 10iとするように"): the names
// run 1, 10 ... 90 (it was 5, 15 ... 95); id/axisValue are the font's own and
// unchanged. The labels are the numbers alone (2026-12-09, "数字を先程共有した1や、
// 10,20iなどとして" / "Thinとかは不要"); `word` keeps Thin, Regular ... for lookups.
// A future italic is its upright's name plus "i" (ITALIC_SUFFIX in
// pricing.ts: 1i, 10i ...). The font files still carry the old instance names.

// Maxa: the same ten positions as Ango, its own names (2026-12-02, at the user's request —
// "650 Semibold => Bold, 750 Bold => Black, 850 Extrabold => Super, 950 Black => Ultra";
// 650's stem matches Unica77 / Helvetica Bold).
const MAXA_WORDS: Record<number, string> = { 650: 'Bold', 750: 'Black', 850: 'Super', 950: 'Ultra' };
export const MAXA_WEIGHTS: WeightDef[] = ANGO_WEIGHTS.map((w) => {
	const word = MAXA_WORDS[w.id] ?? w.word ?? w.label;
	return {
		...w,
		// Maxa keeps the name × 10 = wght numbering (5, 15 ... 95)
		name: String(w.id / 10),
		// numbered, as the font names them (2026-12-02, "45 Regular, 95 Ultraみたいに")
		label: `${w.id / 10} ${word}`,
		word
	};
});

// Gigi Sans (Quad Sans until 2026-11-26, Quaint Sans until 11-27): five weights (at the user's
// request, 2026-11-26 — "Thin Light Regular Bold Black"). Thin 100 and Black
// 900 are drawn masters; since VF03 (11-27) the ones in between are all
// interpolated (the drawn stem-62 master is not a stop). Seven since VF20
// (11-29, "Regularを中心に7weight展開に…Mediumを追加して"): ExtraLight and
// Medium joined, Regular in the middle. Renamed 2026-12-05 (at the user's request —
// "SansもDisplayもHair, Thin, Light, Regular, Medium, Bold, Blackにして"): Thin is
// Hair and ExtraLight is Thin, the same stops; PARADISE Display uses them too. The
// font files still carry the old names until the next PARADISE Sans build.
export const PARADISE_WEIGHTS: WeightDef[] = [
	{ id: 100, name: '10', label: 'Hair', axisValue: 100 },
	{ id: 200, name: '20', label: 'Thin', axisValue: 200 },
	{ id: 300, name: '30', label: 'Light', axisValue: 300 },
	{ id: 400, name: '40', label: 'Regular', axisValue: 400 },
	{ id: 500, name: '50', label: 'Medium', axisValue: 500 },
	{ id: 700, name: '70', label: 'Bold', axisValue: 700 },
	{ id: 900, name: '90', label: 'Black', axisValue: 900 }
];

// Maximum characters allowed in the textarea
export const MAX_CHARS = 500;

// Control defaults and ranges
export const FONT_SIZE_MIN = 12;
export const FONT_SIZE_MAX = 240;
// Viewport-dependent defaults: chairman directive 2026-05-07
export const FONT_SIZE_DEFAULT_DESKTOP = 36;
export const FONT_SIZE_DEFAULT_MOBILE = 20;
export const FONT_SIZE_DEFAULT = FONT_SIZE_DEFAULT_DESKTOP;
// Breakpoint at which mobile default applies
export const MOBILE_BREAKPOINT_PX = 768;
/** The phone width a tester line's sizeMobile is set for (2026-11-08): 390px,
 *  less the text's 5px side margins (WeightRow). A display line is scaled to
 *  the phone it is on, so it fills a 360px or 430px screen the same way. */
export const PHONE_BASE_WIDTH_PX = 390;
/** Lines this size and up on a phone are display lines (scaled to the
 *  screen); running text below it keeps its size. */
export const PHONE_DISPLAY_MIN_PX = 30;
/** The desktop width a tester line's sizeDesktop is set for (2026-11-09):
 *  1440px, i.e. 1360px of text between the 40px side paddings. Display lines
 *  shrink with narrower desktop windows (never grow) so they stay one line. */
export const DESKTOP_BASE_TEXT_WIDTH_PX = 1360;
export const DESKTOP_SIDE_PADDING_PX = 40;
/** Lines this size and up on desktop are display lines (scaled down on
 *  narrower windows); running text below it keeps its size. */
export const DESKTOP_DISPLAY_MIN_PX = 60;

// Switch: show the large specimen line and its size slider. 2026-08-30 — back
// on (a 1-2 word specimen, not the body copy, is the tester's main content
// now). Flip back to false to hide both again — the markup and state stay in
// WeightRow either way, just gated.
export const SHOW_ROW_TITLE = true;

// Switch: show the body copy under each word, and its own size slider.
// 2026-08-30 — off for now in favour of the specimen line above (see
// SHOW_ROW_TITLE); defaultNotes stays intact in typefaces.ts, just not
// rendered while this is false.
export const SHOW_ROW_NOTE = false;

// Per-weight-row default sizes (independent tester rows). 2026-08-30 — 64/36,
// sized for a short 1-2 word specimen rather than a running line of text.
export const WEIGHT_ROW_SIZE_DEFAULT_DESKTOP = 64;
export const WEIGHT_ROW_SIZE_DEFAULT_MOBILE = 36;

// Body copy under each word — its own slider, so these are just the starting
// points. Unused while SHOW_ROW_NOTE is false, kept for when it flips back.
export const WEIGHT_ROW_NOTE_DEFAULT_DESKTOP = 48;
export const WEIGHT_ROW_NOTE_DEFAULT_MOBILE = 16;

export const LETTER_SPACING_MIN = -0.05;
export const LETTER_SPACING_MAX = 0.2;
export const LETTER_SPACING_DEFAULT = 0;
export const LETTER_SPACING_STEP = 0.005;

export const LINE_HEIGHT_MIN = 0.9;
export const LINE_HEIGHT_MAX = 2.0;
export const LINE_HEIGHT_DEFAULT = 1.2;
export const LINE_HEIGHT_STEP = 0.05;

export type AlignValue = 'left' | 'center' | 'right' | 'justify';
export const ALIGN_OPTIONS: AlignValue[] = ['left', 'center', 'right', 'justify'];
export const ALIGN_DEFAULT: AlignValue = 'left';

// Per-weight-row default alignment (independent tester rows). Both centered
// as of 2026-08-31 (desktop used to be left).
export const WEIGHT_ROW_ALIGN_DEFAULT_DESKTOP: AlignValue = 'center';
export const WEIGHT_ROW_ALIGN_DEFAULT_MOBILE: AlignValue = 'center';

// Preset texts (bilingual intentional — .notdef shows for unsupported chars)
export const PRESETS: Record<string, string> = {
	pangram: 'The quick brown fox jumps over the lazy dog 1234567890',
	word: 'Norma',
	numbers: '0123456789',
	symbols: '. , - ; : ! ? & @ # $ %',
	bilingual: 'Norma — 意味を運ぶ媒質\nThe aether carries meaning before sight.'
};
