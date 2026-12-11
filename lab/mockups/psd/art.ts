// Artwork for the replaceable areas of the photographic mockups (jobs.mjs). Each
// piece is drawn at the pixel size of the area it goes into. Coordinates are in
// hundredths of the piece's width; `h` is its height in the same units.
//
// Areas that the mockup multiplies on to paper show white as the paper itself,
// so light type on a dark ground still prints there; they use PAPER, not W.

import { PALETTES } from '../../../src/lib/data/palettes';
import { FONTS, Sheet, type Style } from '../type';

const W = '#fbfaf7';
const PAPER = '#ffffff';
const CLEAR = 'rgba(0, 0, 0, 0)';
// Every fictional brand is "PARADISE …" (2026-12-09, at the user's request —
// "モックアップはPARADISE〇〇で統一して欲しい"); until then they were Noon Supper
// Club, Maison Vellane, Halle Orbe and Pellmoor Line. Since the same day Sans's is
// the Running Club London (it was the Supper Club) and Display's the Modern Art
// Museum (it was Parfums).
const BRAND = 'PARADISE';

export interface Piece {
	w: number;
	h: number;
	bg: string;
	draw: (s: Sheet, h: number) => void;
}

type Kit = Record<string, Piece>;
type Loose = Omit<Style, 'size'>;

const piece = (w: number, h: number, bg: string, draw: Piece['draw']): Piece => ({
	w,
	h,
	bg,
	draw
});

/** A ring: a disc with a smaller one of the ground cut out of it. */
function ring(s: Sheet, x: number, y: number, r: number, color: string, ground: string) {
	s.circle(x, y, r, color);
	s.circle(x, y, r * 0.84, ground);
}

/** A line set to a given width, centred on x = 50 unless told otherwise. */
function fit(s: Sheet, str: string, y: number, width: number, style: Loose, x = 50) {
	const size = s.fit(str, width, style);
	s.text(str, x, y, { align: 'center', ...style, size });
	return size;
}

/** A line set to a given width from the left edge at x. */
function fitLeft(s: Sheet, str: string, x: number, y: number, width: number, style: Loose) {
	const size = s.fit(str, width, style);
	s.text(str, x, y, { ...style, size });
	return size;
}

/** Text turned a quarter, centred on (x, y), reading upwards. */
function turned(s: Sheet, str: string, x: number, y: number, style: Style) {
	s.upright(str, x, y, { ...style, align: 'center' });
}

/** Lines of text one under another, `leading` apart. */
function lines(s: Sheet, rows: string[], x: number, y: number, leading: number, style: Style) {
	rows.forEach((row, i) => s.text(row, x, y + i * leading, style));
}

// ── PARADISE Running Club London (PARADISE Sans) ─────────────────────────────
// Was PARADISE Supper Club until 2026-12-09, when 代表 set the page's specimen to
// "PARADISE / RUNNING CLUB / LONDON" and asked for "モックアップもそっち系にして".
function club(): Kit {
	const Y = PALETTES.paradiseSans.accent;
	const K = PALETTES.paradiseSans.ink;
	const mark = { weight: 600 };
	const caps = { weight: 500, tracking: 0.12 };
	const address = 'Victoria Park, London E3';
	const NAME = 'RUNNING CLUB';

	/** The three lines of the name, one under another, the widest set to `width`. */
	const stack = (s: Sheet, x: number, y: number, width: number, color: string) => {
		const style = { weight: 600, color };
		const size = s.fit(NAME, width, style);
		lines(s, [BRAND, NAME, 'LONDON'], x, y, size * 0.98, { ...style, size });
		return size;
	};

	/** Fly-posters, in three designs, at the pixel size of each frame. */
	const poster = (design: 'time' | 'pace' | 'club', w: number, hpx: number) =>
		piece(w, hpx, design === 'pace' ? K : design === 'time' ? Y : W, (s, h) => {
			const ink = design === 'pace' ? Y : K;
			if (design === 'time') {
				s.text(`${BRAND} ${NAME}`, 50, 9, { ...caps, size: 4.2, color: ink, align: 'center' });
				fit(s, '6:45', 92, 84, { weight: 500, color: ink });
				s.rect(8, 104, 84, 0.5, ink);
				fit(s, 'Every Tuesday', 118, 84, { weight: 500, color: ink });
			} else if (design === 'pace') {
				const style = { weight: 500, color: ink };
				const size = s.fit('left behind', 84, style);
				lines(s, ['Five easy', 'miles, and', 'no one', 'left behind'], 8, 32, size * 0.96, {
					...style,
					size
				});
				s.text(`${BRAND} ${NAME}`, 50, 122, {
					...caps,
					size: 4.2,
					color: ink,
					align: 'center'
				});
			} else {
				s.text(`${BRAND} ${NAME}`, 50, 9, { ...caps, size: 4.2, color: ink, align: 'center' });
				fit(s, BRAND, 52, 84, { ...mark, color: ink });
				s.para(
					'A loop of the park, a slow last mile and a cup of tea at the gate, in the last of the daylight.',
					8,
					74,
					70,
					6.4,
					{ size: 4.8, color: ink }
				);
				s.circle(80, 112, 11, Y);
			}
			s.text(address, 50, h - 6, { size: 3.6, color: ink, align: 'center' });
		});

	return {
		// The bus stop: a wide yellow screen, the name large on the left and the hour on the right.
		busStop: piece(3440, 1440, Y, (s, h) => {
			stack(s, 4.5, 15.5, 60, K);
			fit(s, '6:45', h * 0.55, 20, { weight: 500, color: K }, 84);
			s.text('EVERY TUESDAY', 94.5, h * 0.7, { ...caps, size: 1.7, color: K, align: 'right' });
			s.text(address, 94.5, h - 4.4, { size: 1.5, color: K, align: 'right' });
		}),
		// T-shirt: ink only, multiplied on to the cloth.
		tee: piece(1720, 2208, CLEAR, (s, h) => {
			stack(s, 24, h * 0.4, 52, K);
			s.text('Tuesdays at 6:45', 24, h * 0.62, { size: 2.6, color: K });
		}),
		posterTime: poster('time', 1250, 1768),
		posterPace: poster('pace', 1250, 1768),
		posterClub: poster('club', 1250, 1768),
		posterTimeSmall: poster('time', 766, 1082),
		posterClubSmall: poster('club', 766, 1082),
		// Card stacks: the mockup colours the edges, the print the top card.
		cardFront: piece(1713, 1109, Y, (s, h) => {
			fit(s, BRAND, h * 0.5, 62, { ...mark, color: K });
			s.text(NAME, 50, h * 0.64, { ...caps, size: 4.2, color: K, align: 'center' });
		}),
		cardBack: piece(1713, 1109, PAPER, (s, h) => {
			s.text('Louise Ferrand', 8, 13, { weight: 500, size: 5.4, color: K });
			s.text('Head coach', 8, 20, { size: 4.2, color: K });
			s.circle(84, 16, 7, Y);
			s.text('Tuesdays at 6:45', 8, h - 13, { size: 4.2, color: K });
			s.text(address, 8, h - 6.5, { size: 4.2, color: K });
		}),
		cupWhite: piece(3000, 2773, W, (s, h) => {
			fit(s, BRAND, h * 0.56, 40, { ...mark, color: K });
			s.text(NAME, 50, h * 0.64, { ...caps, size: 1.9, color: K, align: 'center' });
		}),
		cupInk: piece(3000, 2773, K, (s, h) => {
			fit(s, '6:45', h * 0.58, 22, { weight: 500, color: Y });
			s.text(`${BRAND} ${NAME}`, 50, h * 0.66, {
				...caps,
				size: 1.9,
				color: Y,
				align: 'center'
			});
		}),
		letter: piece(2480, 3508, W, (s, h) => {
			s.text(`${BRAND} ${NAME}`, 8, 9, { ...caps, size: 2.4, color: K });
			s.text(address, 92, 9, { size: 2, color: K, align: 'right' });
			s.rect(8, 12, 84, 0.15, K);
			fit(s, '6:45', 40, 50, { weight: 600, color: K }, 29);
			s.text('Dear runner,', 8, 54, { size: 2.3, color: K });
			let y = 59;
			for (const p of [
				'There is a place for you in the group on Tuesday. We meet at the park gate at a quarter to seven and set off at seven, at a pace where everyone can still talk.',
				'This month the loop is five miles: round the lake, up the hill, and a slow last mile back to the gate for a cup of tea.',
				'Bring trainers, something warm for afterwards and one story you have not yet told us.'
			])
				y = s.para(p, 8, y, 62, 3.6, { size: 2.3, color: K }) + 2;
			s.text('Louise', 8, y + 6, { size: 5.6, weight: 300, color: K });
			s.rect(0, h - 8, 100, 8, Y);
			s.text('Tuesdays, at a quarter to seven', 8, h - 3.2, { size: 2.3, weight: 500, color: K });
		}),
		envelope: piece(3500, 1805, Y, (s, h) => {
			fitLeft(s, BRAND, 6, 17, 34, { ...mark, color: K });
			s.text(NAME, 6, 22.5, { ...caps, size: 1.9, color: K });
			lines(s, ['Mr Daniel Okafor', '3 Cranmer Road', 'London E9'], 58, h - 16, 3.4, {
				size: 2.3,
				color: K
			});
		}),
		card: piece(2000, 1295, Y, (s, h) => {
			fit(s, BRAND, h * 0.52, 64, { ...mark, color: K });
			s.text(NAME, 50, h * 0.66, { ...caps, size: 4, color: K, align: 'center' });
		}),
		cardName: piece(2000, 1295, K, (s, h) => {
			s.text('Louise Ferrand', 8, 13, { weight: 500, size: 5.2, color: Y });
			s.text('Head coach', 8, 20, { size: 4, color: Y });
			s.text('Tuesdays at 6:45', 8, h - 13, { size: 4, color: Y });
			s.text(address, 8, h - 6.5, { size: 4, color: Y });
		})
	};
}

// ── PARADISE Modern Art Museum (PARADISE Display) ────────────────────────────
// Was PARADISE Parfums until 2026-12-09, when 代表 set the page to "PARADISE
// MODERN ART MUSEUM" ("Displayは…テキストやプロダクトを展開して").
function museum(): Kit {
	const O = PALETTES.paradiseDisplay.ink;
	const P = PALETTES.paradiseDisplay.accent;
	const wide = { weight: 400, tracking: 0.16 };
	const NAME = 'MODERN ART MUSEUM';
	/** The name always sets in four lines (代表, 2026-12-09: "PARADISE / MODERN / ART /
	 *  MUSEUM の4行組は徹底して"): one under another, the widest, PARADISE, set to
	 *  `width`. `y` is the top of the block; returns its height. */
	const LOCKUP = [BRAND, 'MODERN', 'ART', 'MUSEUM'];
	const lockup = (
		s: Sheet,
		x: number,
		y: number,
		width: number,
		color: string,
		align: 'left' | 'center' = 'left'
	) => {
		const style = { weight: 400, color, align };
		const size = s.fit(BRAND, width, style);
		const leading = size * 0.98;
		lines(s, LOCKUP, x, y + size * 0.82, leading, { ...style, size });
		return leading * LOCKUP.length;
	};

	/** An arch: a half disc on a rectangle. */
	const arch = (s: Sheet, x: number, y: number, w: number, h: number, color: string) => {
		s.circle(x + w / 2, y + w / 2, w / 2, color);
		s.rect(x, y + w / 2, w, h - w / 2, color);
	};
	/** A stand-in for an artwork: a framed arch, a sun and a horizon, in two colours. */
	const artwork = (
		s: Sheet,
		x: number,
		y: number,
		w: number,
		h: number,
		ink: string,
		bg: string
	) => {
		arch(s, x, y, w, h, ink);
		arch(s, x + w * 0.1, y + w * 0.1, w * 0.8, h - w * 0.1 - w * 0.1, bg);
		s.circle(x + w / 2, y + h * 0.56, w * 0.2, ink);
		s.rect(x + w * 0.1, y + h - w * 0.1 - h * 0.18, w * 0.8, h * 0.18, ink);
	};
	/** A small label over its line, as in an exhibition poster's columns. */
	const column = (
		s: Sheet,
		x: number,
		y: number,
		label: string,
		value: string,
		color: string,
		size = 3
	) => {
		s.text(label, x, y, { size, weight: 500, color });
		s.text(value, x, y + size * 1.5, { size, weight: 300, color });
	};

	return {
		// The lettering across a concrete wall: the four lines, in oxblood on periwinkle.
		wall: piece(4200, 1800, P, (s, h) => {
			const block = s.fit(BRAND, 33, { weight: 400, color: O }) * 0.98 * LOCKUP.length;
			lockup(s, 6, (h - block) / 2, 33, O);
			s.text('Open daily', 94, h - 9, { size: 1.5, color: O, align: 'right' });
			s.text('1 Museum Square', 94, h - 5.5, { size: 1.5, color: O, align: 'right' });
		}),
		// The catalogue: an oxblood cover, and its spine.
		coverFront: piece(2457, 3500, O, (s, h) => {
			// The spine's band hides the cover's left fifth, so the layout starts at 24.
			lockup(s, 24, 14, 50, P);
			artwork(s, 24, 70, 34, 42, P, O);
			s.rect(24, h - 22, 64, 0.25, P);
			s.text('Collection catalogue', 24, h - 14, { size: 3.4, weight: 300, color: P });
			s.text('2026', 88, h - 14, { size: 3.4, weight: 300, color: P, align: 'right' });
		}),
		coverSpine: piece(321, 3500, O, (s, h) => {
			turned(s, `${BRAND} ${NAME}`, 50, h * 0.5, {
				...wide,
				size: 38,
				color: P
			});
		}),
		// The season banner across a wall: the four lines, and the years.
		banner: piece(3500, 1171, P, (s, h) => {
			// Kept above the bollards that stand in front of this wall.
			lockup(s, 4, 3, 17, O);
			s.text('NEW SEASON', 66, 3.4, {
				size: 1.4,
				weight: 500,
				tracking: 0.3,
				color: O,
				align: 'center'
			});
			fit(s, '26\u201427', 16.5, 42, { weight: 700, color: O }, 66);
		}),
		// An exhibition poster: the artwork, the dates, the title in two weights, the
		// visiting days and hours, and the museum at the foot.
		poster: piece(3000, 4500, O, (s, h) => {
			artwork(s, 8, 8, 46, 58, P, O);
			s.text('EXHIBITION', 60, 13, { size: 2.4, weight: 500, tracking: 0.3, color: P });
			s.text('15.06', 60, 47, { size: 8.4, weight: 400, color: P });
			s.text('\u2014 05.07', 60, 58, { size: 8.4, weight: 400, color: P });
			s.text('Quiet Forms', 8, 86, { size: 14, weight: 700, color: P });
			s.text('Sculpture, 1950 to today', 8, 99, { size: 7, weight: 300, color: P });
			column(s, 8, 112, 'Visiting days', 'Tuesday to Sunday', P, 3.2);
			column(s, 54, 112, 'Opening hours', '10:00 \u2014 18:00', P, 3.2);
			s.rect(8, h - 25, 84, 0.25, P);
			lockup(s, 8, h - 21, 14, P);
			column(s, 54, h - 20, 'Monday closed', 'Free for members', P, 2.6);
			column(s, 76, h - 20, 'Find us', '1 Museum Sq.', P, 2.6);
		}),
		letter: piece(2508, 1550, W, (s) => {
			lockup(s, 8, 5, 21, O);
			lines(s, ['1 Museum Square', 'Tuesday to Sunday', '10:00 \u2014 18:00'], 92, 9, 3, {
				size: 2,
				color: O,
				align: 'right'
			});
			s.text('Dear Ms Aubert,', 8, 33, { size: 2.3, color: O });
			s.para(
				'Your membership card is enclosed. It opens every gallery, the late evenings on the first Friday of the month and the previews of each new exhibition.',
				8,
				39,
				62,
				3.7,
				{ size: 2.3, color: O }
			);
		}),
		envelope: piece(2340, 1068, P, (s, h) => {
			lockup(s, 8, 5, 13, O);
			lines(s, ['Ms C. Aubert', '7 Harbour Road', 'Bristol'], 56, h - 14, 4, {
				size: 2.9,
				color: O
			});
		}),
		// Business cards on a desk: a periwinkle deck and one oxblood card,
		// multiplied on to the photographed paper.
		deck: piece(2550, 1650, P, (s, h) => {
			const block = s.fit(BRAND, 24, { weight: 400, color: O }) * 0.98 * LOCKUP.length;
			lockup(s, 50, (h - block) / 2, 24, O, 'center');
		}),
		card: piece(2550, 1650, O, (s, h) => {
			s.text('Hélène Vasseur', 8, 14, { size: 5, weight: 500, color: P });
			s.text('Curator of Sculpture', 8, 21, { size: 4, weight: 300, color: P });
			lines(s, [`${BRAND} Modern Art Museum`, '1 Museum Square'], 8, h - 12, 5.4, {
				size: 3.4,
				color: P
			});
			s.text('P', 92, 18, { size: 12, weight: 300, color: P, align: 'right' });
		})
	};
}

// ── PARADISE Hall (Maxa) ─────────────────────────────────────────────────────
function orbe(): Kit {
	const C = PALETTES.maxa.ink;
	const R = PALETTES.maxa.accent;
	const heavy = { weight: 800 };
	const strong = { weight: 700 };
	const dates = '4 May – 28 September';

	/** A wide sign: the disc on the right, the name on the left. */
	const wide = (w: number, hpx: number, bg: string, ink: string, disc: string) =>
		piece(w, hpx, bg, (s, h) => {
			s.circle(78, h / 2, h * 0.34, disc);
			s.text(`${BRAND} Hall`, 5, h * 0.17, { ...strong, size: h * 0.07, color: ink });
			s.text(BRAND, 5, h * 0.7, { ...heavy, size: s.fit(BRAND, 60, heavy), color: ink });
			s.text('Design Triennale III', 5, h * 0.83, { size: h * 0.07, color: ink });
			s.text(dates, 5, h * 0.92, { size: h * 0.07, color: ink });
		});

	return {
		bannerA: piece(840, 2335, C, (s, h) => {
			s.text(`${BRAND} Hall`, 10, 18, {
				...strong,
				size: Math.min(10, s.fit(`${BRAND} Hall`, 80, strong)),
				color: W
			});
			s.circle(50, 100, 40, R);
			fit(s, BRAND, 192, 80, { ...heavy, color: W });
			s.text('Design Triennale', 10, 214, { size: 8.4, color: W });
			s.text('4 May – 28 Sept', 10, h - 34, { size: 8.4, color: W });
		}),
		bannerB: piece(840, 2335, R, (s, h) => {
			s.text('III', 10, 18, { ...strong, size: 10, color: C });
			fit(s, '19', 92, 80, { weight: 850, color: C });
			fit(s, '63', 158, 80, { weight: 850, color: C });
			s.text('Chairs, lamps,', 10, 200, { size: 8.4, color: C });
			s.text('timetables', 10, 212, { size: 8.4, color: C });
			s.circle(22, h - 36, 11, C);
		}),
		bannerC: piece(840, 2335, W, (s, h) => {
			s.circle(50, 52, 40, C);
			ring(s, 50, 138, 40, C, W);
			s.text('Everyone’s', 10, 214, { ...heavy, size: 14.5, color: C });
			s.text('design', 10, 231, { ...heavy, size: 14.5, color: C });
			s.text(`${BRAND} Hall`, 10, h - 34, { ...strong, size: 8.4, color: C });
		}),
		hall: piece(786, 1192, C, (s, h) => {
			s.text(`${BRAND} Hall`, 8, 12, { ...strong, size: 7, color: W });
			s.text('III', 92, 12, { ...strong, size: 7, color: R, align: 'right' });
			s.circle(50, 60, 36, R);
			fit(s, BRAND, 126, 84, { ...heavy, color: W });
			s.text('Design Triennale', 8, 138, { size: 5.4, color: W });
			s.text(dates, 8, h - 6, { size: 5.4, color: W });
		}),
		billboard: wide(3060, 985, R, C, C),
		// Printed straight on to the shirt, which the mockup colours.
		shirt: piece(2921, 2264, CLEAR, (s, h) => {
			s.circle(50, h * 0.34, 8.5, C);
			fit(s, BRAND, h * 0.6, 40, { ...heavy, color: C });
			s.text('Design Triennale III', 50, h * 0.66, { size: 1.8, color: C, align: 'center' });
		}),
		posterA4: piece(2480, 3508, R, (s) => {
			s.text(`${BRAND} Hall`, 8, 9, { ...strong, size: 3.6, color: C });
			s.text('III', 92, 9, { ...strong, size: 3.6, color: C, align: 'right' });
			s.circle(50, 50, 34, C);
			fit(s, BRAND, 118, 84, { ...heavy, color: C });
			s.text('Design Triennale', 8, 128, { size: 3.4, color: C });
			s.text(dates, 92, 128, { size: 3.4, color: C, align: 'right' });
		}),
		letter: piece(2480, 3508, W, (s, h) => {
			s.text(`${BRAND} Hall`, 8, 9, { ...strong, size: 3, color: C });
			ring(s, 89, 8, 3, C, W);
			s.text('Dear Ms Aubert,', 8, 30, { size: 2.3, color: C });
			s.para(
				'Thank you for lending us the timetable clock from the old ferry hall. It will hang in the second room, between a chair from 1963 and a lamp nobody can date.',
				8,
				36,
				62,
				3.7,
				{ size: 2.3, color: C }
			);
			s.text('Design Triennale III', 8, h - 9, { size: 2.3, color: C });
			s.text(dates, 92, h - 9, { size: 2.3, color: C, align: 'right' });
		}),
		cardFace: piece(2000, 1295, R, (s, h) => {
			s.circle(76, h / 2, h * 0.32, C);
			// Narrow enough to pass under the disc.
			s.text(BRAND, 7, h * 0.86, { ...heavy, size: s.fit(BRAND, 52, heavy), color: C });
		}),
		cardName: piece(2000, 1295, W, (s, h) => {
			s.text('Camille Aubert', 7, 14, { ...strong, size: 5.2, color: C });
			s.text('Curator', 7, 21, { size: 4.2, color: C });
			s.text(`${BRAND} Hall`, 7, h - 7, { ...strong, size: 4.2, color: C });
			ring(s, 88, h - 10, 4.5, C, W);
		}),
		envelope: piece(2500, 1782, W, () => {}),
		envelopeLabel: piece(1500, 1123, W, (s, h) => {
			s.text(`${BRAND} Hall`, 8, 14, { ...strong, size: 5.4, color: C });
			ring(s, 88, 11, 4.5, C, W);
			lines(s, ['Ms C. Aubert', '2 Rue de la Gare', 'Saint-Malo'], 8, h - 24, 7.6, {
				size: 5.6,
				color: C
			});
		}),
		envelopeBack: piece(2500, 1782, R, (s, h) => {
			s.circle(50, h / 2, h * 0.3, C);
		}),
		pass: piece(1011, 1642, C, (s, h) => {
			// The clip covers the top of the card, so the name sits at its foot.
			s.circle(50, 56, 32, R);
			fit(s, 'Visitor', 112, 80, { ...heavy, color: W });
			s.text('C. Aubert', 10, h - 24, { size: 7.4, color: W });
			s.text(`${BRAND} Hall`, 10, h - 12, { ...strong, size: 7.4, color: W });
		}),
		strap: piece(236, 1200, R, (s, h) => {
			const style = { ...heavy, size: 52, color: C };
			const step = s.measure(`${BRAND} III`, style) + 36;
			for (let y = step / 2; y < h + step / 2; y += step) turned(s, `${BRAND} III`, 66, y, style);
		})
	};
}

// ── PARADISE Line (Humorist) ─────────────────────────────────────────────────
function pellmoor(): Kit {
	const M = PALETTES.humorist.ink;
	const L = PALETTES.humorist.accent;
	const head = { weight: 650 };
	const caps = { weight: 600, tracking: 0.1 };

	/** Rows of tide lines, `step` apart from y. */
	const tide = (
		s: Sheet,
		y: number,
		step: number,
		weight: number,
		color: string,
		n = 3,
		length = 25
	) => {
		for (let i = 0; i < n; i++) s.waves(y + i * step, step * 0.36, length, weight, color);
	};

	const container = (color: string) =>
		piece(2459, 769, CLEAR, (s, h) => {
			s.text(`${BRAND} LINE`, 5, h * 0.52, {
				...head,
				size: s.fit(`${BRAND} LINE`, 68, head),
				color
			});
			tide(s, h * 0.7, h * 0.09, h * 0.03, color, 3, 14);
		});

	return {
		platform: piece(1163, 1758, M, (s, h) => {
			s.text(`${BRAND} LINE`, 50, 15, { ...caps, size: 5.4, color: L, align: 'center' });
			fit(s, 'TO THE', 46, 82, { ...head, color: L });
			fit(s, 'SEA', 92, 82, { weight: 750, color: L });
			tide(s, 104, 6, 1.5, L, 4);
			s.text('Summer service from the first of June', 50, h - 10, {
				size: 3.8,
				color: L,
				align: 'center'
			});
		}),
		signboard: piece(3440, 1440, L, (s, h) => {
			s.text('Mind the tide', 5, h * 0.4, {
				weight: 450,
				size: s.fit('Mind the tide', 52, { weight: 450 }),
				color: M
			});
			tide(s, h * 0.56, h * 0.09, h * 0.022, M, 4);
			const rows = [
				['Quayside', '6.10', '9.40'],
				['Saltings', '6.31', '10.01'],
				['Gull Point', '6.58', '10.28'],
				['Cobb Harbour', '7.09', '10.39']
			];
			s.rect(60.5, h * 0.12, 0.12, h * 0.34, M);
			rows.forEach(([stop, a, b], i) => {
				const y = h * (0.17 + i * 0.09);
				s.text(stop, 63, y, { weight: 550, size: 2.1, color: M });
				s.text(a, 87, y, { size: 2.1, color: M, align: 'right' });
				s.text(b, 95, y, { size: 2.1, color: M, align: 'right' });
			});
		}),
		containerA: container(L),
		containerB: container(M),
		containerC: container(L),
		containerD: container(M),
		teaTag: piece(1360, 1530, CLEAR, (s, h) => {
			s.text(BRAND, 50, h * 0.34, { ...caps, size: 10.5, color: M, align: 'center' });
			s.text('Platform tea', 50, h * 0.52, { weight: 400, size: 12.5, color: M, align: 'center' });
			tide(s, h * 0.66, h * 0.06, 1.4, M, 3, 20);
		}),
		trailer: piece(2630, 605, M, (s, h) => {
			// Tide lines run the length of the trailer and stop short of the name.
			tide(s, h * 0.32, h * 0.12, 0.35, L, 4, 6);
			s.rect(0, 0, 64, h, M);
			s.text(`${BRAND} LINE`, 4, h * 0.56, {
				...head,
				size: s.fit(`${BRAND} LINE`, 56, head),
				color: L
			});
			s.text('Rail and sea, since 1887', 4, h * 0.76, { size: 1.6, color: L });
		}),
		cabDoor: piece(536, 851, PAPER, (s, h) => {
			s.text('PL', 50, h * 0.46, { ...head, size: 40, color: M, align: 'center' });
			tide(s, h * 0.56, 5, 1.6, M, 3, 20);
		}),
		// The stationery set: printed on white paper and multiplied on.
		tube: piece(1451, 863, L, (s, h) => {
			fit(s, `${BRAND} LINE`, h * 0.44, 80, { ...head, color: M });
			tide(s, h * 0.6, 4, 0.8, M, 3, 12);
		}),
		folderSmall: piece(1754, 2480, M, (s, h) => {
			s.text(`${BRAND} LINE`, 8, 10, { ...caps, size: 3.6, color: PAPER });
			fitLeft(s, 'Summer', 8, 62, 74, { ...head, color: PAPER });
			fitLeft(s, 'timetable', 8, 84, 84, { ...head, color: PAPER });
			tide(s, 100, 4, 0.7, PAPER, 3, 14);
			s.text('1 June – 30 September', 8, h - 8, { size: 3.6, color: PAPER });
		}),
		envelopeC4: piece(3827, 2705, L, (s, h) => {
			s.text(`${BRAND} LINE`, 6, 9, { ...caps, size: 2.4, color: M });
			lines(s, ['Mrs E. Pascoe', 'Gull Point Signal Box', 'Cobb Harbour'], 56, h - 20, 3.6, {
				size: 2.6,
				color: M
			});
			tide(s, h - 7, 2.4, 0.3, M, 3, 8);
		}),
		folder: piece(3345, 2141, M, (s, h) => {
			fitLeft(s, BRAND, 7, h * 0.5, 64, { ...head, color: PAPER });
			tide(s, h * 0.64, 3, 0.4, PAPER, 3, 10);
			s.text('Rail and sea, since 1887', 7, h - 7, { size: 2.4, color: PAPER });
		}),
		letter: piece(2480, 3508, PAPER, (s) => {
			s.text(`${BRAND} LINE`, 8, 9, { ...caps, size: 2.4, color: M });
			s.text('Harbour Station, Quayside', 92, 9, { size: 2, color: M, align: 'right' });
			tide(s, 14, 1.6, 0.2, L, 3, 6);
			s.text('Dear Mrs Pascoe,', 8, 32, { size: 2.3, color: M });
			s.para(
				'From the first of June the morning train will run through to Cobb Harbour again, and the tea urn returns to platform one.',
				8,
				38,
				62,
				3.7,
				{ size: 2.3, color: M }
			);
		}),
		invite: piece(1200, 761, L, (s, h) => {
			fit(s, 'To the sea', h * 0.48, 76, { ...head, color: M });
			s.text('First train, 1 June, 6.10', 50, h * 0.68, { size: 4.6, color: M, align: 'center' });
		}),
		card: piece(1004, 650, M, (s, h) => {
			s.text('Edith Pascoe', 8, 16, { weight: 550, size: 6, color: PAPER });
			s.text('Signal keeper', 8, 24, { size: 4.6, color: PAPER });
			tide(s, h - 16, 2.6, 0.5, PAPER, 3, 10);
			s.text(`${BRAND} LINE`, 8, h - 6, { ...caps, size: 4, color: PAPER });
		}),
		envelope: piece(2344, 1343, PAPER, (s, h) => {
			s.text(`${BRAND} LINE`, 6, 10, { ...caps, size: 2.8, color: M });
			tide(s, 14, 1.8, 0.25, L, 2, 7);
			lines(s, ['Mrs E. Pascoe', 'Gull Point Signal Box'], 56, h - 12, 4, { size: 3, color: M });
		})
	};
}

// ── St. Paradise & Anne Cathedral (PARADISE Flare) ───────────────────────────
// Flare's fictional project (2026-12-11, at the user's request — "Flareは
// St. Paradise & Anne Cathedral とかを大見出しにして、ケーススタディもそっち系で").
// Flare comes from cut letters, so the set starts with the name carved; then
// the banners, the hymn book, a recital poster, the shop's candle and a letter.
function cathedral(): Kit {
	const R = PALETTES.paradiseFlare.ink;
	const INK = '#000000';
	const caps = { weight: 500, tracking: 0.14 };
	const FULL = 'St. Paradise & Anne Cathedral';
	const CLOSE = '1 Cathedral Close';
	/** The name in two lines, as on the typeface page: the longer line set to `width`. */
	const name = (
		s: Sheet,
		x: number,
		y: number,
		width: number,
		color: string,
		align: 'left' | 'center' = 'center',
		weight = 500
	) => {
		const style = { weight, color, align };
		const size = s.fit('& Anne Cathedral', width, style);
		lines(s, ['St. Paradise', '& Anne Cathedral'], x, y + size * 0.78, size * 1.02, { ...style, size });
		return size * 2.04;
	};
	/** A thin rule, centred on x = 50. */
	const rule = (s: Sheet, y: number, width: number, color: string, weight = 0.2) =>
		s.rect(50 - width / 2, y, width, weight, color);

	/** A tall banner: a small line at the head, words stacked large, a line at the foot. */
	const banner = (bg: string, ink: string, head: string, words: string[], foot: string[]) =>
		piece(840, 2335, bg, (s, h) => {
			s.text(head, 50, 18, { ...caps, size: 7.4, color: ink, align: 'center' });
			const style = { weight: 600, color: ink, align: 'center' as const };
			const widest = words.reduce((a, b) => (s.measure(a, { ...style, size: 1 }) > s.measure(b, { ...style, size: 1 }) ? a : b));
			const size = s.fit(widest, 76, style);
			const block = size * 0.98 * words.length;
			lines(s, words, 50, h * 0.42 - block / 2 + size * 0.8, size * 0.98, { ...style, size });
			rule(s, h - 46, 30, ink, 0.5);
			lines(s, foot, 50, h - 33, 10.4, { size: 8, color: ink, align: 'center' });
		});

	return {
		// The name cut into a stone-coloured sheet: capitals, as an inscription is,
		// and the year in numerals. A mask: black is what is pressed.
		carved: piece(4500, 3000, CLEAR, (s, h) => {
			const style = { weight: 500, color: INK, align: 'center' as const, tracking: 0.06 };
			const size = s.fit('CATHEDRAL', 40, style);
			lines(s, ['ST. PARADISE', '& ANNE', 'CATHEDRAL'], 50, h * 0.5 - size * 0.9, size * 1.08, {
				...style,
				size
			});
			rule(s, h * 0.5 + size * 2.05, 8, INK, 0.12);
			s.text('FOUNDED MCCLXVIII', 50, h * 0.5 + size * 2.75, { ...caps, size: 1.3, color: INK, align: 'center' });
		}),
		bannerName: banner(R, PAPER, 'Cathedral', ['St.', 'Paradise', '& Anne'], ['Founded 1268', 'Open daily']),
		bannerFeast: banner(PAPER, R, 'Feast of St. Anne', ['26', 'July'], ['Sung Eucharist', 'at 10:30']),
		bannerEvensong: banner(R, PAPER, 'Daily', ['Even-', 'song'], ['at 17:30', 'All welcome']),
		// The hymn book: a rust paperback lettered in white, and its spine.
		hymnCover: piece(1772, 2480, R, (s, h) => {
			s.text(FULL.toUpperCase(), 50, 11, { ...caps, size: 2.6, color: PAPER, align: 'center' });
			const style = { weight: 600, color: PAPER, align: 'center' as const };
			const size = s.fit('Hymns', 70, style);
			lines(s, ['Hymns', '& Psalms'], 50, h * 0.48, size * 0.96, { ...style, size });
			rule(s, h - 24, 20, PAPER, 0.3);
			s.text('Words edition', 50, h - 15, { size: 4, color: PAPER, align: 'center' });
		}),
		hymnSpine: piece(240, 1963, R, (s, h) => {
			turned(s, 'Hymns & Psalms', 52, h * 0.42, { weight: 600, size: 44, color: PAPER });
			turned(s, 'St. Paradise & Anne', 52, h * 0.82, { size: 26, color: PAPER });
		}),
		// Saturday organ recitals: the season's players, the hour, and the name at the foot.
		recitals: piece(2052, 3000, R, (s, h) => {
			s.text('SATURDAYS AT 12:30', 8, 10, { ...caps, size: 2.6, color: PAPER });
			s.text('FREE', 92, 10, { ...caps, size: 2.6, color: PAPER, align: 'right' });
			const style = { weight: 600, color: PAPER };
			const size = s.fit('Recitals', 84, style);
			lines(s, ['Organ', 'Recitals'], 8, 16 + size * 0.8, size * 0.96, { ...style, size });
			let y = 16 + size * 2.2;
			for (const [date, who, what] of [
				['7 Feb', 'Clara Whitlock', 'Bach, Franck'],
				['14 Feb', 'Tobias Rennard', 'Buxtehude, Messiaen'],
				['21 Feb', 'Hannah Okoye', 'Vierne, Howells'],
				['28 Feb', 'The Cathedral Organist', 'Widor, Bach']
			]) {
				s.rect(8, y - 4.6, 84, 0.2, PAPER);
				s.text(date, 8, y, { weight: 500, size: 3.2, color: PAPER });
				s.text(who, 30, y, { weight: 500, size: 3.2, color: PAPER });
				s.text(what, 92, y, { size: 3.2, color: PAPER, align: 'right' });
				y += 7.6;
			}
			s.rect(8, h - 24, 84, 0.2, PAPER);
			name(s, 8, h - 19, 44, PAPER, 'left');
			s.text(CLOSE, 92, h - 14.6, { size: 2.6, color: PAPER, align: 'right' });
			s.text('Retiring collection', 92, h - 10.8, { size: 2.6, color: PAPER, align: 'right' });
		}),
		// The shop's altar candle: its box printed white and pressed. A mask.
		candle: piece(1123, 1439, CLEAR, (s, h) => {
			s.text('ST. PARADISE & ANNE', 50, 14, { ...caps, size: 3.4, color: INK, align: 'center' });
			s.text('CATHEDRAL', 50, 19, { ...caps, size: 3.4, color: INK, align: 'center' });
			const style = { weight: 600, color: INK, align: 'center' as const };
			const size = s.fit('Candle', 60, style);
			lines(s, ['Altar', 'Candle'], 50, h * 0.52, size * 0.96, { ...style, size });
			rule(s, h - 26, 16, INK, 0.3);
			lines(s, ['Beeswax, dipped in', 'the cathedral workshop'], 50, h - 18, 5, {
				size: 3.6,
				color: INK,
				align: 'center'
			});
		}),
		// A letter from the Dean, and its rust envelope.
		letter: piece(1470, 1920, PAPER, (s, h) => {
			name(s, 50, 8, 40, R);
			s.text(CLOSE, 50, 25, { size: 2.4, color: R, align: 'center' });
			s.text('Dear Mr Halloran,', 10, 38, { size: 2.9, color: R });
			let y = 45;
			for (const p of [
				'Thank you for the gift towards the new bells. The founders have cast the tenor, and it will be hung in the north tower before the feast of St. Anne.',
				'You will hear it first on the evening of 25 July, when the bells ring in the feast. A place has been kept for you at Evensong.'
			])
				y = s.para(p, 10, y, 80, 4.4, { size: 2.9, color: R }) + 2.6;
			s.text('Yours sincerely,', 10, y + 4, { size: 2.9, color: R });
			s.text('The Dean', 10, y + 14, { weight: 500, size: 4.2, color: R });
			rule(s, h - 9, 80, R, 0.15);
			s.text('Founded 1268', 10, h - 4.5, { size: 2.2, color: R });
			s.text('Open daily', 90, h - 4.5, { size: 2.2, color: R, align: 'right' });
		}),
		envelope: piece(1338, 1920, R, (s, h) => {
			// The mockup turns this face a quarter; kept clear of its corner and edge.
			name(s, 46, 20, 40, PAPER, 'left');
			lines(s, ['Mr J. Halloran', '12 Chapter Row', 'Westgate'], 16, h - 30, 5, {
				size: 3.6,
				color: PAPER
			});
		})
	};
}

export const ART: Record<string, () => Kit> = {
	sans: club,
	display: museum,
	maxa: orbe,
	humorist: pellmoor,
	flare: cathedral
};
export const ART_FONTS: Record<string, string> = {
	sans: FONTS.sans.family,
	display: FONTS.display.family,
	maxa: FONTS.maxa.family,
	humorist: FONTS.humorist.family,
	flare: FONTS.flare.family
};
