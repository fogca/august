// The colours of the typeface pages and the home panels, on their own so that
// the mockup lab (lab/mockups) prints its pieces in the same ones.

/** The colours of a typeface page (2026-12-08, after Peregrin Studio's
 *  Ashcroft page, at the user's request). The page is a run of full-width bands,
 *  each in one of them. A typeface has two colours and white (PALETTES): change
 *  a pair there and its page and home panel follow. Provisional values. */
export interface TypefacePalette {
	/** The dark colour: the text on paper and stone. */
	ink: string;
	/** The light ground, and the text on ink. */
	paper: string;
	/** One strong colour. */
	accent: string;
	/** Behind posters and tiles. */
	stone: string;
	/** Text on the accent. */
	onAccent: string;
	/** The big lettering on the bands; unset, paper. */
	highlight?: string;
	/** The ground of the coloured bands and the text on it; unset, ink and paper. */
	band?: string;
	onBand?: string;
}

export const DEFAULT_PALETTE: TypefacePalette = {
	ink: '#111111',
	paper: '#f4f2ee',
	accent: '#192899',
	stone: '#cfccc4',
	onAccent: '#f4f2ee'
};

/** The third colour of every pair. */
const WHITE = '#ffffff';

/** Two colours to a typeface and white: a deep colour for the dark bands, one
 *  that goes against it, and white to read on. */
function duotone(deep: string, second: string): TypefacePalette {
	return {
		ink: deep,
		paper: WHITE,
		accent: second,
		stone: second,
		onAccent: deep,
		highlight: second
	};
}

/** The pair the other way up, as on a printed jacket: the bands are the colour
 *  itself, lettered in the dark one. */
function jacket(ground: string, lettering: string): TypefacePalette {
	return {
		ink: lettering,
		paper: WHITE,
		accent: ground,
		stone: ground,
		onAccent: lettering,
		highlight: lettering,
		band: ground,
		onBand: lettering
	};
}

/** Brand colours (2026-12-08, at the user's request — "書体カラーももっとブラン
 *  ディングカラーぽくしてほしい", with identity cards as references, then
 *  "なるべくカラーは2種までに抑えて" and "カラー2種+白"). */
export const PALETTES = {
	/** Oxblood and periwinkle. */
	paradiseDisplay: duotone('#3a0f17', '#b3bfe6'),
	/** Deep green and pale lime (2026-12-10): a fourth pair, clear of the oxblood,
	 *  the yellow, the blue and the coral. Provisional, as the others were. */
	paradiseFlare: duotone('#123f33', '#d8e8a8'),
	/** Yellow-orange lettered in black, after the book jacket the user gave
	 *  ("Paradise sansはこのカラーリングで"). */
	paradiseSans: jacket('#ffb100', '#17130d'),
	/** A deep blue and white only (2026-12-09, at the user's request — "Maxaはもう
	 *  少し深い青と白のみ"). The accent is white too, so its bands run blue and white. */
	maxa: duotone('#172364', '#ffffff'),
	/** Cobalt and coral: Maxa's former pair, moved here the same day (「Maxaのカラー
	 *  リングをHumoristに移して」). It had plum and olive. */
	humorist: duotone('#23317a', '#f29c80')
};
