// Four invented businesses, one to a typeface, each printed in that typeface's
// two colours and white (src/lib/data/typefaces.ts PALETTES). The names, people
// and places are made up.

import { PALETTES } from '../../src/lib/data/palettes';
import { FONTS, Sheet } from './type';

const WHITE = '#fbfaf7';

export type PieceName =
	| 'cardFront'
	| 'cardBack'
	| 'letter'
	| 'envelope'
	| 'poster1'
	| 'poster2'
	| 'poster3'
	| 'cover'
	| 'spine'
	| 'boxFront'
	| 'boxSide'
	| 'boxTop'
	| 'label'
	| 'lid'
	| 'ticket';

/** Printed sizes in cm, and the pixels drawn to each cm. */
export const SIZES: Record<PieceName, [number, number, number]> = {
	cardFront: [8.8, 5.5, 220],
	cardBack: [8.8, 5.5, 220],
	letter: [21, 29.7, 90],
	envelope: [22, 11, 100],
	poster1: [42, 59.4, 42],
	poster2: [42, 59.4, 42],
	poster3: [42, 59.4, 42],
	cover: [15, 21, 130],
	spine: [2.6, 21, 130],
	boxFront: [9, 13, 140],
	boxSide: [5, 13, 140],
	boxTop: [9, 5, 140],
	label: [25.1, 6.6, 100],
	lid: [8.6, 8.6, 130],
	ticket: [14, 6, 160]
};

export interface Brand {
	/** Grounds of the four pictures. */
	surface: { desk: string; wall: string; goods: string; book: string };
	/** Paper-edge colour of the cards and the book's cover. */
	edge: { card: string; cover: string };
	/** The colour each piece is printed on. */
	grounds: Record<PieceName, string>;
	piece: (name: PieceName) => Sheet;
}

type Draw = Record<PieceName, (s: Sheet) => void>;

function brand(
	family: string,
	grounds: Record<PieceName, string>,
	draw: Draw,
	rest: Pick<Brand, 'surface' | 'edge'>
): Brand {
	return {
		...rest,
		grounds,
		piece(name) {
			const [w, h, ppc] = SIZES[name];
			const sheet = new Sheet(w, h, ppc, grounds[name], family);
			draw[name](sheet);
			return sheet;
		}
	};
}

const LOREM_DATE = '4 May 2027';

// ── Noon Supper Club (PARADISE Sans): a Friday table, and its book. ──
function noon(): Brand {
	const Y = PALETTES.paradiseSans.accent;
	const K = PALETTES.paradiseSans.ink;
	const W = WHITE;
	const caps = { weight: 500, tracking: 0.04 };
	return brand(
		FONTS.sans.family,
		{
			cardFront: Y,
			cardBack: K,
			letter: W,
			envelope: Y,
			poster1: Y,
			poster2: K,
			poster3: W,
			cover: Y,
			spine: Y,
			boxFront: Y,
			boxSide: K,
			boxTop: Y,
			label: Y,
			lid: K,
			ticket: Y
		},
		{
			cardFront(s) {
				const size = s.fit('NOON', 7.8, { weight: 600 });
				s.foil('NOON', 0.5, 3.35, { size, weight: 600, color: K });
				s.text('SUPPER CLUB', 4.4, 4.75, { ...caps, size: 0.42, color: K, align: 'center' });
			},
			cardBack(s) {
				s.text('Louise Ferrand', 0.7, 1.4, { size: 0.55, weight: 500, color: Y });
				s.text('Host', 0.7, 2.05, { size: 0.36, color: Y });
				s.text('14 Quay of the Five Ovens', 0.7, 4.3, { size: 0.34, color: Y });
				s.text('Fridays, at twelve', 0.7, 4.85, { size: 0.34, color: Y });
				s.text('12:00', 8.1, 1.4, { size: 0.55, weight: 500, color: Y, align: 'right' });
			},
			letter(s) {
				s.text('NOON SUPPER CLUB', 10.5, 2.7, { ...caps, size: 0.72, color: K, align: 'center' });
				s.rect(2.2, 3.5, 16.6, 0.04, K);
				s.text(LOREM_DATE, 2.2, 5.2, { size: 0.38, color: K });
				s.text('Dear guest,', 2.2, 6.9, { size: 0.42, color: K });
				let y = 8.1;
				for (const p of [
					'There is a chair for you on Friday. We open the door a little before twelve and sit down when the bread comes out of the oven, whether or not everyone has found their place.',
					'This month the table is long and the menu is short: a soup of white beans, a loaf baked that morning, and the last of the pears from the wall behind the kitchen.',
					'Bring nothing but an appetite and one story you have not yet told us.'
				])
					y = s.para(p, 2.2, y, 16.6, 0.72, { size: 0.42, color: K }) + 0.5;
				s.text('Until Friday,', 2.2, y + 0.4, { size: 0.42, color: K });
				s.text('Louise', 2.2, y + 1.9, { size: 1.1, weight: 300, color: K });
				s.rect(0, 26.9, 21, 2.8, Y);
				s.text('14 Quay of the Five Ovens', 2.2, 28.5, { size: 0.36, color: K });
				s.text('Fridays, at twelve', 18.8, 28.5, { size: 0.36, color: K, align: 'right' });
			},
			envelope(s) {
				s.foil('NOON', 1.4, 3.2, { size: 2, weight: 600, color: K });
				s.text('14 Quay of the Five Ovens', 1.4, 4.2, { size: 0.36, color: K });
				s.text('Mr Théo Marchand', 11.5, 7.2, { size: 0.48, color: K });
				s.text('3 Rue du Levain', 11.5, 7.95, { size: 0.48, color: K });
			},
			poster1(s) {
				const size = s.fit('12', 31, { weight: 500 });
				s.text('12', 21, 38.5, { size, weight: 500, color: K, align: 'center' });
				s.text('NOON SUPPER CLUB', 21, 5.2, { ...caps, size: 1.7, color: K, align: 'center' });
				s.text('Every Friday, one long table', 21, 46, { size: 2, color: K, align: 'center' });
				s.text('14 Quay of the Five Ovens', 21, 55, { size: 1.2, color: K, align: 'center' });
			},
			poster2(s) {
				for (const [i, word] of ['SOUP', 'BREAD', 'PEARS'].entries()) {
					const size = s.fit(word, 37, { weight: 600 });
					s.text(word, 21, 19 + i * 14.2, { size: Math.min(size, 15.5), weight: 600, color: Y, align: 'center' });
				}
				s.text('This Friday at twelve', 21, 55.5, { size: 1.6, color: Y, align: 'center' });
			},
			poster3(s) {
				s.text('THE LONG', 3.5, 10, { size: 6.4, weight: 500, color: K });
				s.text('TABLE', 3.5, 16.6, { size: 6.4, weight: 500, color: K });
				const dates = [
					['7 May', 'White beans'],
					['14 May', 'First peas'],
					['21 May', 'River trout'],
					['28 May', 'Cherries'],
					['4 June', 'New oil'],
					['11 June', 'Open fire']
				];
				dates.forEach(([day, dish], i) => {
					const y = 25 + i * 4.6;
					s.rect(3.5, y - 2.6, 35, 0.1, K);
					s.text(day, 3.5, y, { size: 1.8, weight: 600, color: K });
					s.text(dish, 38.5, y, { size: 1.8, weight: 300, color: K, align: 'right' });
				});
				s.rect(0, 53, 42, 6.4, Y);
				s.text('Noon Supper Club', 21, 57, { size: 1.8, color: K, align: 'center' });
			},
			cover(s) {
				s.foil('NOON SUPPER CLUB', 7.5, 2.4, { size: 0.58, weight: 500, color: K, align: 'center' });
				s.foil('Book Three — Bread', 7.5, 3.3, { size: 0.58, color: K, align: 'center' });
				// Both words set to the same measure.
				const line = (word: string, y: number) =>
					s.foil(word, 0.9, y, { size: s.fit(word, 13.2, { weight: 600 }), weight: 600, color: K });
				line('NOON', 9.9);
				line('SUPPER', 13.9);
				s.foil('Louise Ferrand  &  Théo Marchand', 7.5, 18, { size: 0.46, color: K, align: 'center' });
				s.foil('FIVE OVENS', 7.5, 19.9, { size: 0.34, weight: 600, tracking: 0.08, color: K, align: 'center' });
			},
			spine(s) {
				s.upright('NOON SUPPER — BOOK THREE', 1.7, 19.6, { ...caps, size: 0.75, color: K });
			},
			boxFront(s) {
				s.foil('NOON', 4.5, 3.6, { size: s.fit('NOON', 7.6, { weight: 600 }), weight: 600, color: K, align: 'center' });
				s.rect(0.7, 4.6, 7.6, 0.05, K);
				s.text('OLIVE OIL', 4.5, 7, { ...caps, size: 1, color: K, align: 'center' });
				s.text('First pressing, 500 ml', 4.5, 8.2, { size: 0.45, color: K, align: 'center' });
				s.text('For the long table', 4.5, 12, { size: 0.45, color: K, align: 'center' });
			},
			boxSide(s) {
				s.upright('NOON SUPPER CLUB', 3, 12.2, { ...caps, size: 0.8, color: Y });
			},
			boxTop(s) {
				s.text('NOON', 4.5, 3.2, { size: 1.8, weight: 600, color: K, align: 'center' });
			},
			label(s) {
				for (const x of [6.3, 18.8]) {
					s.text('NOON', x, 2.7, { size: 2, weight: 600, color: K, align: 'center' });
					s.text('Fig & Black Pepper', x, 4.2, { size: 0.72, color: K, align: 'center' });
					s.text('PRESERVE, 340 g', x, 5.4, { ...caps, size: 0.4, color: K, align: 'center' });
				}
			},
			lid(s) {
				s.foil('N', 4.3, 6, { size: 4.8, weight: 600, color: Y, align: 'center' });
			},
			ticket(s) {
				s.text('ONE SEAT', 0.8, 1.8, { ...caps, size: 0.7, color: K });
				s.foil('12:00', 0.8, 4.9, { size: 2.9, weight: 600, color: K });
				s.rect(10, 0.6, 0.05, 4.8, K);
				s.text('Friday', 12, 2.4, { size: 0.6, color: K, align: 'center' });
				s.text('No. 047', 12, 3.6, { size: 0.6, color: K, align: 'center' });
			}
		},
		{ surface: { desk: K, wall: '#e9e6df', goods: Y, book: K }, edge: { card: Y, cover: Y } }
	);
}

// ── Maison Vellane (PARADISE Display): a perfumer. ──
function vellane(): Brand {
	const O = PALETTES.paradiseDisplay.ink;
	const P = PALETTES.paradiseDisplay.accent;
	const W = WHITE;
	return brand(
		FONTS.display.family,
		{
			cardFront: P,
			cardBack: O,
			letter: W,
			envelope: P,
			poster1: P,
			poster2: O,
			poster3: W,
			cover: P,
			spine: P,
			boxFront: O,
			boxSide: O,
			boxTop: P,
			label: P,
			lid: P,
			ticket: P
		},
		{
			cardFront(s) {
				s.foil('V', 4.4, 4.25, { size: 4.4, weight: 400, color: O, align: 'center' });
			},
			cardBack(s) {
				s.foil('VELLANE', 4.4, 2.55, { size: 1.05, weight: 400, tracking: 0.06, color: P, align: 'center' });
				s.text('Apolline Roux, nez', 4.4, 3.65, { size: 0.36, color: P, align: 'center' });
				s.text('8 Chemin des Iris, Grasse', 4.4, 4.7, { size: 0.32, color: P, align: 'center' });
			},
			letter(s) {
				s.text('VELLANE', 10.5, 3.2, { size: 1.5, tracking: 0.08, color: O, align: 'center' });
				s.text('Maison de parfum', 10.5, 4.15, { size: 0.4, color: O, align: 'center' });
				s.text(LOREM_DATE, 2.6, 6.6, { size: 0.4, color: O });
				s.text('Madame,', 2.6, 8.2, { size: 0.46, color: O });
				let y = 9.5;
				for (const p of [
					'The first iris of the year was cut on Monday. It will rest for three summers before it is worth distilling, and we have set aside the first flacon of that harvest in your name.',
					'Until then, the library on the Chemin des Iris is open on Thursday evenings. Come and smell the work while it is still unfinished.',
					'We enclose two strips: the fig of last August, and an amber we have not yet named.'
				])
					y = s.para(p, 2.6, y, 15.8, 0.78, { size: 0.46, color: O }) + 0.55;
				s.text('Apolline', 2.6, y + 1.4, { size: 1.2, weight: 200, color: O });
				s.text('8 Chemin des Iris, Grasse', 10.5, 28.1, { size: 0.36, color: O, align: 'center' });
			},
			envelope(s) {
				s.foil('VELLANE', 11, 6.1, { size: 1.9, tracking: 0.08, color: O, align: 'center' });
				s.text('8 Chemin des Iris, Grasse', 11, 7.7, { size: 0.36, color: O, align: 'center' });
			},
			poster1(s) {
				s.text('Iris', 21, 37, { size: s.fit('Iris', 35, { weight: 800 }), weight: 800, color: O, align: 'center' });
				s.text('VELLANE', 21, 6, { size: 2.6, tracking: 0.12, color: O, align: 'center' });
				s.text('Eau de parfum No. 4', 21, 47.5, { size: 2.2, color: O, align: 'center' });
				s.text('Three summers in the making', 21, 54, { size: 1.3, color: O, align: 'center' });
			},
			poster2(s) {
				s.text('&', 21, 40, { size: 40, weight: 300, color: P, align: 'center' });
				s.text('Figue', 4, 9.5, { size: 5.2, color: P });
				s.text('Ambre', 38, 52, { size: 5.2, color: P, align: 'right' });
				s.text('VELLANE', 21, 56.8, { size: 1.2, tracking: 0.16, color: P, align: 'center' });
			},
			poster3(s) {
				const lines = ['Le Jardin', 'des', 'Odeurs'];
				lines.forEach((l, i) => s.text(l, 21, 17 + i * 9.4, { size: 8.4, weight: 300, color: O, align: 'center' }));
				s.rect(16, 42, 10, 0.08, O);
				s.text('Thursdays, from six', 21, 47, { size: 1.8, color: O, align: 'center' });
				s.text('8 Chemin des Iris, Grasse', 21, 50.6, { size: 1.4, color: O, align: 'center' });
				s.rect(0, 54.4, 42, 5, P);
			},
			cover(s) {
				s.foil('VELLANE', 7.5, 2.5, { size: 0.8, tracking: 0.14, color: O, align: 'center' });
				s.foil('Le Catalogue des', 7.5, 9, { size: 1.35, weight: 300, color: O, align: 'center' });
				const size = s.fit('ODEURS', 13.2, { weight: 500 });
				s.foil('ODEURS', 7.5, 13.4, { size, weight: 500, color: O, align: 'center' });
				s.foil('Volume II', 7.5, 19.2, { size: 0.5, color: O, align: 'center' });
			},
			spine(s) {
				s.upright('LE CATALOGUE DES ODEURS', 1.65, 19.4, { size: 0.72, tracking: 0.08, color: O });
			},
			boxFront(s) {
				s.rect(1, 2.6, 7, 7.8, P);
				s.text('VELLANE', 4.5, 4.3, { size: 0.85, tracking: 0.08, color: O, align: 'center' });
				s.text('Iris', 4.5, 7.4, { size: 3, weight: 700, color: O, align: 'center' });
				s.text('No. 4, 100 ml', 4.5, 9.4, { size: 0.42, color: O, align: 'center' });
				s.foil('Grasse', 4.5, 11.8, { size: 0.45, color: P, align: 'center' });
			},
			boxSide(s) {
				s.upright('VELLANE', 3.2, 10.6, { size: 1.35, tracking: 0.16, color: P });
			},
			boxTop(s) {
				s.text('V', 2.5 + 2, 3.8, { size: 3.2, color: O, align: 'center' });
			},
			label(s) {
				for (const x of [6.3, 18.8]) {
					s.text('VELLANE', x, 1.8, { size: 0.9, tracking: 0.12, color: O, align: 'center' });
					s.text('Figue', x, 4.3, { size: 2.3, weight: 700, color: O, align: 'center' });
					s.text('Bougie parfumée', x, 5.6, { size: 0.48, color: O, align: 'center' });
				}
			},
			lid(s) {
				s.foil('V', 4.3, 6.1, { size: 5, color: O, align: 'center' });
			},
			ticket(s) {
				s.foil('Soirée d’été', 7, 3, { size: 1.7, weight: 300, color: O, align: 'center' });
				s.text('VELLANE, Thursday 18 June, 8 Chemin des Iris', 7, 4.6, { size: 0.38, color: O, align: 'center' });
			}
		},
		{ surface: { desk: O, wall: '#e8e6e3', goods: P, book: O }, edge: { card: P, cover: P } }
	);
}

// ── Halle Orbe (Maxa): a design triennale. ──
function orbe(): Brand {
	const C = PALETTES.maxa.ink;
	const R = PALETTES.maxa.accent;
	const W = WHITE;
	return brand(
		FONTS.maxa.family,
		{
			cardFront: C,
			cardBack: W,
			letter: W,
			envelope: C,
			poster1: C,
			poster2: R,
			poster3: W,
			cover: C,
			spine: C,
			boxFront: C,
			boxSide: R,
			boxTop: C,
			label: R,
			lid: C,
			ticket: C
		},
		{
			cardFront(s) {
				s.circle(6.4, 2.75, 1.85, R);
				s.text('Halle', 0.6, 1.4, { size: 0.9, weight: 450, color: W });
				s.text('Orbe', 0.6, 4.9, { size: 1.9, weight: 750, color: W });
			},
			cardBack(s) {
				s.text('Jonas Weidner', 0.6, 1.3, { size: 0.55, weight: 650, color: C });
				s.text('Curator', 0.6, 2, { size: 0.36, color: C });
				s.text('Halle Orbe', 0.6, 4.2, { size: 0.34, color: C });
				s.text('21 Orbital Square', 0.6, 4.75, { size: 0.34, color: C });
				s.circle(7.4, 1.3, 0.8, R);
			},
			letter(s) {
				s.text('Halle Orbe', 2.2, 3, { size: 1.2, weight: 750, color: C });
				s.circle(17.6, 2.6, 1.2, R);
				s.rect(2.2, 4.4, 16.6, 0.05, C);
				s.text(LOREM_DATE, 2.2, 5.6, { size: 0.38, color: C });
				s.text('Subject', 8.4, 5.6, { size: 0.38, weight: 650, color: C });
				s.text('Loan of the 1963 chairs', 8.4, 6.2, { size: 0.38, color: C });
				s.text('Dear Ms Aubert,', 2.2, 8.4, { size: 0.42, color: C });
				let y = 9.6;
				for (const p of [
					'The third Orbe Triennale opens on 4 May in the hall where the first was held. We would like to bring back the stacking chairs your family kept, and set them under the same skylight.',
					'Our conservators will collect them in April and return them in October. Insurance and transport are ours.',
					'A catalogue and two day tickets follow under separate cover.'
				])
					y = s.para(p, 2.2, y, 16.6, 0.72, { size: 0.42, color: C }) + 0.5;
				s.text('Jonas Weidner', 2.2, y + 1.6, { size: 0.42, weight: 650, color: C });
				s.text('21 Orbital Square', 2.2, 28, { size: 0.36, color: C });
			},
			envelope(s) {
				s.circle(3.4, 3.2, 1.8, R);
				s.text('Halle Orbe', 1.6, 9.4, { size: 0.9, weight: 750, color: W });
				s.text('Ms C. Aubert', 12.4, 6.4, { size: 0.48, color: W });
				s.text('5 Linden Steps', 12.4, 7.15, { size: 0.48, color: W });
			},
			poster1(s) {
				s.circle(21, 22, 15.5, R);
				s.text('Orbe', 3.2, 45, { size: s.fit('Orbe', 35.6, { weight: 800 }), weight: 800, color: W });
				s.text('Design Triennale', 3.2, 50, { size: 2, color: W });
				s.text('4 May – 28 September', 3.2, 53.4, { size: 2, color: W });
				s.text('Halle Orbe', 3.2, 6, { size: 2, weight: 650, color: W });
				s.text('III', 38.8, 6, { size: 2, weight: 650, color: W, align: 'right' });
			},
			poster2(s) {
				s.text('63', 3.2, 31, { size: s.fit('63', 35.6, { weight: 850 }), weight: 850, color: C });
				s.text('Chairs, lamps, timetables:', 3.2, 42, { size: 2.2, color: C });
				s.text('the year design was for everyone', 3.2, 45.4, { size: 2.2, color: C });
				s.rect(3.2, 50, 35.6, 0.12, C);
				s.text('Halle Orbe', 3.2, 55, { size: 2.4, weight: 750, color: C });
				s.circle(36.2, 54.2, 2.2, C);
			},
			poster3(s) {
				s.text('Programme', 3.2, 8, { size: 5, weight: 750, color: C });
				const rows = [
					['May', 'Opening night'],
					['June', 'The chair room'],
					['July', 'Night of lamps'],
					['August', 'Print workshop'],
					['September', 'Closing talks']
				];
				rows.forEach(([month, what], i) => {
					const y = 15 + i * 7.2;
					s.rect(3.2, y, 35.6, 0.12, C);
					s.circle(5, y + 3.4, 1.4, R);
					s.text(month, 8.6, y + 4, { size: 1.8, weight: 750, color: C });
					s.text(what, 22, y + 4, { size: 1.8, weight: 350, color: C });
				});
				s.rect(0, 52, 42, 7.4, C);
				s.text('21 Orbital Square', 3.2, 56.6, { size: 1.8, color: W });
			},
			cover(s) {
				s.circle(11.4, 6, 5.4, R);
				s.text('Catalogue', 1, 2, { size: 0.7, weight: 650, color: W });
				s.text('Orbe', 1, 15.8, { size: s.fit('Orbe', 13, { weight: 850 }), weight: 850, color: W });
				s.text('Design Triennale III', 1, 18, { size: 0.75, color: W });
				s.text('Halle Orbe', 1, 19.4, { size: 0.75, color: W });
			},
			spine(s) {
				s.upright('Orbe — Design Triennale III', 1.7, 19.6, { size: 0.8, weight: 650, color: W });
			},
			boxFront(s) {
				s.circle(4.5, 4.6, 3.2, R);
				s.text('Orbe', 0.8, 10.3, { size: s.fit('Orbe', 7.4, { weight: 800 }), weight: 800, color: W });
				s.text('12 colour pencils', 0.8, 11.9, { size: 0.5, color: W });
			},
			boxSide(s) {
				s.upright('Halle Orbe', 3.3, 12.2, { size: 1.3, weight: 750, color: C });
			},
			boxTop(s) {
				s.circle(4.5, 2.5, 1.7, R);
			},
			label(s) {
				for (const x of [6.3, 18.8]) {
					s.circle(x - 3.6, 3.3, 1.9, C);
					s.text('Orbe', x - 1, 3.4, { size: 1.9, weight: 800, color: C });
					s.text('Drawing pins, 100', x - 1, 4.7, { size: 0.55, color: C });
				}
			},
			lid(s) {
				s.circle(4.3, 4.3, 2.6, R);
			},
			ticket(s) {
				s.circle(11.2, 3, 1.9, R);
				s.text('Day ticket', 0.8, 1.7, { size: 0.65, weight: 650, color: W });
				s.text('Orbe III', 0.8, 4.2, { size: 1.9, weight: 800, color: W });
				s.text('No. 0412', 0.8, 5.3, { size: 0.42, color: W });
			}
		},
		{ surface: { desk: R, wall: '#e8e7e3', goods: C, book: R }, edge: { card: C, cover: C } }
	);
}

// ── Pellmoor Line (Humorist): a coast railway. ──
function pellmoor(): Brand {
	const M = PALETTES.humorist.ink;
	const L = PALETTES.humorist.accent;
	const W = WHITE;
	const STOPS = ['Pellmoor', 'Heron Cross', 'Saltings', 'Wrayford', 'Gull Point', 'Cobb Harbour'];
	const tide = (s: Sheet, y: number, step: number, width: number, color: string, n = 3) => {
		for (let i = 0; i < n; i++) s.waves(y + i * step, step * 0.35, s.w / 4, width, color);
	};
	return brand(
		FONTS.humorist.family,
		{
			cardFront: L,
			cardBack: M,
			letter: W,
			envelope: L,
			poster1: M,
			poster2: L,
			poster3: W,
			cover: L,
			spine: L,
			boxFront: L,
			boxSide: M,
			boxTop: L,
			label: L,
			lid: M,
			ticket: L
		},
		{
			cardFront(s) {
				s.foil('PELLMOOR', 4.4, 2.1, { size: 1.15, weight: 450, tracking: 0.04, color: M, align: 'center' });
				s.foil('LINE', 4.4, 3.35, { size: 1.15, weight: 450, tracking: 0.04, color: M, align: 'center' });
				tide(s, 4.2, 0.36, 0.09, M);
			},
			cardBack(s) {
				s.text('Agnes Pym', 0.7, 1.4, { size: 0.6, weight: 650, color: L });
				s.text('Booking clerk', 0.7, 2.1, { size: 0.38, color: L });
				s.text('Pellmoor Station', 0.7, 4.3, { size: 0.36, color: L });
				s.text('Platform side', 0.7, 4.85, { size: 0.36, color: L });
			},
			letter(s) {
				s.text('PELLMOOR LINE', 10.5, 3, { size: 0.95, weight: 650, tracking: 0.06, color: M, align: 'center' });
				tide(s, 3.8, 0.35, 0.07, M, 2);
				s.text(LOREM_DATE, 2.2, 6.2, { size: 0.4, color: M });
				s.text('Dear traveller,', 2.2, 8, { size: 0.45, color: M });
				let y = 9.3;
				for (const p of [
					'From the first of June the coast trains run every hour, and the last of them waits at Gull Point until the ferry is in, however late the tide has made it.',
					'Your season ticket is enclosed. It is good for the line, the harbour boat and a cup of something hot in the waiting room at Saltings.',
					'Should the sea come over the rails again, we will send a bus and our apologies.'
				])
					y = s.para(p, 2.2, y, 16.6, 0.75, { size: 0.45, color: M }) + 0.5;
				s.text('Agnes Pym', 2.2, y + 1.6, { size: 0.45, weight: 650, color: M });
				s.rect(0, 27.2, 21, 2.5, L);
				s.text('Pellmoor Station, platform side', 10.5, 28.6, { size: 0.38, color: M, align: 'center' });
			},
			envelope(s) {
				s.foil('PELLMOOR LINE', 1.4, 2.4, { size: 0.85, weight: 650, tracking: 0.05, color: M });
				tide(s, 8.4, 0.5, 0.1, M);
				s.text('Mr E. Calloway', 11.8, 4.8, { size: 0.5, color: M });
				s.text('The Net Loft, Wrayford', 11.8, 5.6, { size: 0.5, color: M });
			},
			poster1(s) {
				s.text('TO THE', 21, 15, { size: s.fit('TO THE', 34, { weight: 650 }), weight: 650, color: L, align: 'center' });
				s.text('SEA', 21, 33.5, { size: s.fit('SEA', 34, { weight: 750 }), weight: 750, color: L, align: 'center' });
				tide(s, 39, 2, 0.55, L, 4);
				s.text('PELLMOOR LINE', 21, 51.5, { size: 2.6, weight: 550, tracking: 0.08, color: L, align: 'center' });
				s.text('Summer service from the first of June', 21, 55.2, { size: 1.4, color: L, align: 'center' });
			},
			poster2(s) {
				s.text('Timetable', 3.5, 9, { size: 5.4, weight: 650, color: M });
				s.text('Weekdays, towards the harbour', 3.5, 12.6, { size: 1.5, color: M });
				const times = [
					['6.10', '9.40', '17.05'],
					['6.22', '9.52', '17.17'],
					['6.31', '10.01', '17.26'],
					['6.44', '10.14', '17.39'],
					['6.58', '10.28', '17.53'],
					['7.09', '10.39', '18.04']
				];
				STOPS.forEach((stop, i) => {
					const y = 20 + i * 5.2;
					s.rect(3.5, y - 3.2, 35, 0.12, M);
					s.text(stop, 3.5, y, { size: 1.9, weight: 550, color: M });
					times[i].forEach((t, k) =>
						s.text(t, 26 + k * 6.25, y, { size: 1.7, color: M, align: 'right' })
					);
				});
				s.rect(0, 53, 42, 6.4, M);
				s.text('PELLMOOR LINE', 21, 57, { size: 1.8, tracking: 0.1, color: L, align: 'center' });
			},
			poster3(s) {
				s.text('Mind', 21, 18, { size: 12, weight: 350, color: M, align: 'center' });
				s.text('the tide', 21, 29, { size: s.fit('the tide', 34, { weight: 350 }), weight: 350, color: M, align: 'center' });
				tide(s, 35.5, 2.2, 0.5, M, 4);
				s.rect(0, 47, 42, 12.4, L);
				s.text('Trains wait for the ferry.', 21, 52.4, { size: 1.8, color: M, align: 'center' });
				s.text('The ferry waits for nobody.', 21, 55.6, { size: 1.8, color: M, align: 'center' });
			},
			cover(s) {
				s.foil('PELLMOOR LINE', 7.5, 2.4, { size: 0.65, weight: 650, tracking: 0.08, color: M, align: 'center' });
				const size = s.fit('SUMMER', 13.2, { weight: 750 });
				s.foil('SUMMER', 7.5, 9.8, { size, weight: 750, color: M, align: 'center' });
				s.foil('Timetable and guide to the coast', 7.5, 12.2, { size: 0.55, color: M, align: 'center' });
				tide(s, 14.8, 0.9, 0.18, M, 4);
				s.foil('2027', 7.5, 19.9, { size: 0.6, color: M, align: 'center' });
			},
			spine(s) {
				s.upright('PELLMOOR LINE — SUMMER 2027', 1.65, 19.4, { size: 0.68, weight: 650, tracking: 0.05, color: M });
			},
			boxFront(s) {
				s.text('PELLMOOR', 4.5, 2.9, { size: 1.2, weight: 650, tracking: 0.03, color: M, align: 'center' });
				s.text('Travel', 4.5, 6, { size: 2.2, weight: 350, color: M, align: 'center' });
				s.text('biscuits', 4.5, 8.2, { size: 2.2, weight: 350, color: M, align: 'center' });
				tide(s, 9.8, 0.5, 0.12, M);
				s.text('Oat and sea salt, 12', 4.5, 12.2, { size: 0.45, color: M, align: 'center' });
			},
			boxSide(s) {
				s.upright('PELLMOOR LINE', 3.15, 12.2, { size: 1.05, weight: 650, tracking: 0.06, color: L });
			},
			boxTop(s) {
				tide(s, 1.7, 0.8, 0.18, M);
			},
			label(s) {
				for (const x of [6.3, 18.8]) {
					s.text('PELLMOOR', x, 2, { size: 0.95, weight: 650, tracking: 0.08, color: M, align: 'center' });
					s.text('Sea salt toffee', x, 4, { size: 1.2, weight: 350, color: M, align: 'center' });
					s.text('For the journey', x, 5.4, { size: 0.45, color: M, align: 'center' });
				}
			},
			lid(s) {
				s.foil('PL', 4.3, 4.6, { size: 3.2, weight: 650, color: L, align: 'center' });
				tide(s, 5.7, 0.55, 0.12, L);
			},
			ticket(s) {
				s.text('PELLMOOR LINE', 0.8, 1.4, { size: 0.55, weight: 650, tracking: 0.08, color: M });
				s.foil('Pellmoor to Gull Point', 0.8, 3.4, { size: 1.1, weight: 550, color: M });
				s.text('Single, second class', 0.8, 4.9, { size: 0.45, color: M });
				s.text('No. 2841', 13.2, 4.9, { size: 0.45, color: M, align: 'right' });
			}
		},
		{ surface: { desk: M, wall: '#e7e6df', goods: M, book: M }, edge: { card: L, cover: L } }
	);
}

export const BRANDS = { sans: noon, display: vellane, maxa: orbe, humorist: pellmoor };
export type BrandName = keyof typeof BRANDS;
