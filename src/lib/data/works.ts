// The foundry's Works: case studies that put a typeface to use, shown at
// /works and /works/<slug> (2026-12-01, at the user's request — "それぞれの制作物を
// フォルダにまとめて、ポートフォリオとしてサイトで掲載できるようにして").
//
// Each work keeps its files in one folder, static/works/<slug>/, with a
// folder inside it for each piece (its films and stills) and a cover.jpg for
// the list. The PARADISE coinage's are filed from the coin lab's renders by
// lab/coins/export-works.mjs; widths and heights here are the files' own.
//
// Copy is English with a French translation, as the rest of the site: the
// page shows one language at a time, and Japanese falls through to English.

/** English, with its French translation. */
export interface Copy {
	en: string;
	fr: string;
}

export interface WorkFilm {
	kind: 'film';
	src: string;
	/** A still from the film, shown until it plays (and in its place for a
	 *  visitor who asks for reduced motion, until they press play). */
	poster: string;
	width: number;
	height: number;
	/** What the film shows, for a screen reader. */
	label: string;
	/** Shot on paper white rather than black (the interface film). */
	paper?: boolean;
}

export interface WorkImage {
	kind: 'image';
	src: string;
	width: number;
	height: number;
	alt: string;
	/** Shot on paper white rather than black. */
	paper?: boolean;
}

export type WorkMedia = WorkFilm | WorkImage;

/** One picture or film, and what it says under it. */
export interface WorkFigure {
	media: WorkMedia;
	caption?: Copy;
}

/** A table of particulars set under a piece's pictures. */
export interface WorkTable {
	head: Copy[];
	/** Each row's cells, and the weight the row is set at (the coinage's
	 *  values are set in their own weights). */
	rows: { cells: (string | Copy)[]; weight?: number }[];
}

export interface WorkPiece {
	/** Its folder in the work's, and its anchor on the page. */
	id: string;
	title: Copy;
	text: Copy;
	/** Rows of figures, each row side by side (one to three). */
	rows: WorkFigure[][];
	/** A row narrower than the page (a square film, say), as a share of it. */
	narrow?: number;
	table?: WorkTable;
}

export interface Work {
	slug: string;
	title: string;
	/** The typeface it shows (a slug in typefaces.ts); the title is set in it. */
	typeface: string;
	/** CSS font-family of that typeface, for the title. */
	fontFamily: string;
	year: number;
	/** The spec lines under the title, "Label: value". */
	specs: [string, string][];
	summary: Copy;
	/** On the list, and the work's picture when it is shared. */
	cover: WorkImage;
	/** The film at the top of the work's page. */
	hero: WorkFigure;
	pieces: WorkPiece[];
	/** Strike your own: the coin struck in the visitor's browser. */
	strike?: { title: Copy; text: Copy };
	colophon: { title: Copy; text: Copy };
}

const C = '/works/paradise-coinage';
const still = (
	src: string,
	width: number,
	height: number,
	alt: string,
	paper = false
): WorkImage => ({ kind: 'image', src: `${C}/${src}`, width, height, alt, paper });
const film = (
	src: string,
	poster: string,
	width: number,
	height: number,
	label: string,
	paper = false
): WorkFilm => ({
	kind: 'film',
	src: `${C}/${src}`,
	poster: `${C}/${poster}`,
	width,
	height,
	label,
	paper
});

const PARADISE_COINAGE: Work = {
	slug: 'paradise-coinage',
	title: 'The PARADISE Coinage',
	typeface: 'paradise-sans',
	fontFamily: 'PARADISE Sans',
	year: 2026,
	specs: [
		['Typeface', 'PARADISE Sans'],
		['Year', '2026'],
		['Type', 'Case study'],
		['Medium', '3D renders and films']
	],
	summary: {
		en:
			'A fictional currency struck in PARADISE Sans. Seven denominations for the typeface’s seven weights, from &1 in Thin to &100 in Black. Its sign is the ampersand.\n\n' +
			'PARADISE Sans takes its sources from inscriptions that survive to this day, letters cut to last in stone and in metal. A coin is the smallest of those inscriptions. Its legend runs round a rim, its figure fits in a few square millimetres, and both have to survive decades of handling. We struck a currency to see the typeface back in metal.',
		fr:
			'Une monnaie imaginaire frappée en PARADISE Sans. Sept valeurs pour les sept graisses du caractère, de &1 en Thin à &100 en Black. Son symbole est l’esperluette.\n\n' +
			'PARADISE Sans puise ses sources dans des inscriptions parvenues jusqu’à nous, des lettres taillées pour durer dans la pierre et le métal. Une pièce de monnaie est la plus petite de ces inscriptions. Sa légende court le long du listel, son chiffre tient en quelques millimètres carrés, et l’une comme l’autre doivent résister à des décennies de manipulation. Nous avons frappé une monnaie pour voir le caractère revenir au métal.'
	},
	cover: still(
		'cover.jpg',
		2400,
		1350,
		'Twenty-seven letter tokens in gold, cupronickel and copper'
	),
	hero: {
		media: film(
			'coinage/film.mp4',
			'coinage/obverse.jpg',
			1920,
			1080,
			'The seven coins in a row, turning over one after another'
		)
	},
	pieces: [
		{
			id: 'coinage',
			title: { en: 'Seven denominations, seven weights', fr: 'Sept valeurs, sept graisses' },
			text: {
				en: 'Each coin is struck in one weight, front and back. The heavier the coin, the heavier the type. The obverse gives the value in Roman numerals, with the issuer’s name in Latin, TYPI·PARADISI, and the year. The reverse gives it in figures after the currency’s sign, the ampersand, with the name PARADISE and the motto LITTERA·SCRIPTA·MANET, the written letter remains.',
				fr: 'Chaque pièce est frappée dans une seule graisse, à l’avers comme au revers. Plus la pièce est lourde, plus le caractère est gras. L’avers donne la valeur en chiffres romains, avec le nom de l’émetteur en latin, TYPI·PARADISI, et l’année. Le revers la donne en chiffres après le symbole de la monnaie, l’esperluette, avec le nom PARADISE et la devise LITTERA·SCRIPTA·MANET, l’écrit demeure.'
			},
			rows: [
				[
					{
						media: still(
							'coinage/obverse.jpg',
							2400,
							1350,
							'Obverses: I, II, V, X, XX, L and C, in Thin to Black'
						),
						caption: {
							en: 'Obverses. I in Thin to C in Black.',
							fr: 'Avers. I en Thin à C en Black.'
						}
					}
				],
				[
					{
						media: still(
							'coinage/reverse.jpg',
							2400,
							1350,
							'Reverses: &1, &2, &5, &10, &20, &50 and &100'
						),
						caption: { en: 'Reverses. &1 to &100.', fr: 'Revers. &1 à &100.' }
					}
				]
			],
			table: {
				head: [
					{ en: 'Value', fr: 'Valeur' },
					{ en: 'Numeral', fr: 'Chiffre romain' },
					{ en: 'Weight', fr: 'Graisse' },
					{ en: 'Metal', fr: 'Métal' },
					{ en: 'Shape', fr: 'Forme' },
					{ en: 'Diameter', fr: 'Diamètre' }
				],
				rows: [
					{
						weight: 100,
						cells: [
							'&1',
							'I',
							'Thin 100',
							{ en: 'Copper', fr: 'Cuivre' },
							{ en: 'Round', fr: 'Ronde' },
							{ en: '16.25 mm', fr: '16,25 mm' }
						]
					},
					{
						weight: 200,
						cells: [
							'&2',
							'II',
							'ExtraLight 200',
							{ en: 'Copper', fr: 'Cuivre' },
							{ en: 'Round, reeded edge', fr: 'Ronde, tranche cannelée' },
							{ en: '18.75 mm', fr: '18,75 mm' }
						]
					},
					{
						weight: 300,
						cells: [
							'&5',
							'V',
							'Light 300',
							{ en: 'Bronze', fr: 'Bronze' },
							{ en: 'Round, holed', fr: 'Ronde, percée' },
							{ en: '21.25 mm', fr: '21,25 mm' }
						]
					},
					{
						weight: 400,
						cells: [
							'&10',
							'X',
							'Regular 400',
							{ en: 'Nordic gold', fr: 'Or nordique' },
							{ en: 'Seven-lobed flower', fr: 'Fleur à sept lobes' },
							{ en: '21.50 mm', fr: '21,50 mm' }
						]
					},
					{
						weight: 500,
						cells: [
							'&20',
							'XX',
							'Medium 500',
							{ en: 'Nordic gold', fr: 'Or nordique' },
							{ en: 'Octagon', fr: 'Octogone' },
							{ en: '23.25 mm', fr: '23,25 mm' }
						]
					},
					{
						weight: 700,
						cells: [
							'&50',
							'L',
							'Bold 700',
							{ en: 'Cupronickel', fr: 'Cupronickel' },
							{ en: 'Heptagon of constant width', fr: 'Heptagone à largeur constante' },
							{ en: '24.25 mm', fr: '24,25 mm' }
						]
					},
					{
						weight: 900,
						cells: [
							'&100',
							'C',
							'Black 900',
							{
								en: 'Cupronickel ring, Nordic gold centre',
								fr: 'Anneau en cupronickel, cœur en or nordique'
							},
							{ en: 'Round, lettered edge', fr: 'Ronde, tranche inscrite' },
							{ en: '25.75 mm', fr: '25,75 mm' }
						]
					}
				]
			}
		},
		{
			id: 'drawings',
			title: { en: 'Drawn, then struck', fr: 'Dessiné, puis frappé' },
			text: {
				en: 'Every face starts as a drawing set in the font: the legend on its circle, the figure, the rim and the outline of the blank. The same drawing becomes the relief, so what is struck is what was set.',
				fr: 'Chaque face commence par un dessin composé dans le caractère : la légende sur son cercle, le chiffre, le listel et le contour du flan. Ce même dessin devient le relief : ce qui est frappé est ce qui a été composé.'
			},
			rows: [
				[
					{
						media: still(
							'drawings/drawings.jpg',
							2400,
							1350,
							'Outline drawings of all fourteen faces of the coinage'
						),
						caption: {
							en: 'The drawings for the dies, obverse and reverse.',
							fr: 'Les dessins des coins, avers et revers.'
						}
					}
				]
			]
		},
		{
			id: 'legend',
			title: { en: 'The legend, up close', fr: 'La légende, de près' },
			text: {
				en: 'On a crowded rim the medallists joined letters to save room. PARADISE Sans keeps the habit in its ligatures, among them ET, NE, NT, TH and LA. Every legend here is set by the browser’s own text engine, with kerning, ligatures and the raised interpunct, and then struck.',
				fr: 'Sur un listel encombré, les médailleurs liaient les lettres pour gagner de la place. PARADISE Sans en garde l’habitude dans ses ligatures, parmi lesquelles ET, NE, NT, TH et LA. Chaque légende est composée ici par le moteur de texte du navigateur lui-même, avec crénage, ligatures et point médian, puis frappée.'
			},
			rows: [
				[
					{
						media: film(
							'legend/film.mp4',
							'legend/still.jpg',
							1920,
							1080,
							'Light passing across the legend of the &100 coin'
						),
						caption: {
							en: '&100, Black, struck in gold. The ET of TYPI·PARADISI is one ligature.',
							fr: '&100, Black, frappée en or. Le ET de TYPI·PARADISI est une seule ligature.'
						}
					}
				]
			]
		},
		{
			id: 'restrike',
			title: { en: 'Struck again', fr: 'Frappée à nouveau' },
			text: {
				en: 'One coin, struck at every point of the weight axis from 100 to 900 and back. The figure in the middle reads its own weight. A Thin stem rises to a sharp ridge, a Black one to a plateau with sloping sides, as a punch would leave it.',
				fr: 'Une seule pièce, frappée à chaque point de l’axe de graisse, de 100 à 900 et retour. Le chiffre au centre indique sa propre graisse. Un fût Thin s’élève en arête vive, un fût Black en plateau aux flancs inclinés, comme le laisserait un poinçon.'
			},
			narrow: 0.5,
			rows: [
				[
					{
						media: film(
							'restrike/film.mp4',
							'restrike/weight-400.jpg',
							1080,
							1080,
							'A proof coin whose figure thickens from 100 to 900 and back'
						)
					}
				],
				[
					{
						media: still('restrike/weight-100.jpg', 1350, 1350, 'The weight coin struck at 100'),
						caption: { en: '100 Thin', fr: '100 Thin' }
					},
					{
						media: still('restrike/weight-400.jpg', 1350, 1350, 'The weight coin struck at 400'),
						caption: { en: '400 Regular', fr: '400 Regular' }
					},
					{
						media: still('restrike/weight-900.jpg', 1350, 1350, 'The weight coin struck at 900'),
						caption: { en: '900 Black', fr: '900 Black' }
					}
				]
			]
		},
		{
			id: 'medal',
			title: { en: 'Letters cut to last', fr: 'Des lettres taillées pour durer' },
			text: {
				en: 'A cast medal, 62 millimetres across, hung on a board of red wood under one warm light. The obverse borrows a line from the typeface’s own story. The reverse sets the alphabet round the ampersand.',
				fr: 'Une médaille coulée de 62 millimètres de diamètre, accrochée à un panneau de bois rouge sous une seule lumière chaude. L’avers emprunte une ligne à l’histoire du caractère. Le revers dispose l’alphabet autour de l’esperluette.'
			},
			rows: [
				[
					{
						media: film(
							'medal/film.mp4',
							'medal/obverse.jpg',
							1080,
							1350,
							'The medal on a wooden board, the light moving across it'
						),
						caption: {
							en: 'Obverse. PARADISE·SANS·PARADISE·TYPE, set in Medium.',
							fr: 'Avers. PARADISE·SANS·PARADISE·TYPE, composé en Medium.'
						}
					},
					{
						media: still(
							'medal/reverse.jpg',
							1600,
							2000,
							'The medal’s reverse: the alphabet round the ampersand'
						),
						caption: {
							en: 'Reverse. A to Z round the ampersand.',
							fr: 'Revers. De A à Z autour de l’esperluette.'
						}
					}
				]
			]
		},
		{
			id: 'hoard',
			title: { en: 'A hoard of letters', fr: 'Un trésor de lettres' },
			text: {
				en: 'Twenty-seven tokens, A to Z and the ampersand, struck in Medium in Nordic gold, cupronickel and copper, and photographed square on against black under one large softbox, close enough that each token catches it at its own angle. Each turns over to its lowercase; the ampersand, to the earlier design, refined and kept as Stylistic Set 03.',
				fr: 'Vingt-sept jetons, de A à Z et l’esperluette, frappés en Medium dans l’or nordique, le cupronickel et le cuivre, et photographiés de face sur fond noir sous une grande boîte à lumière, assez proche pour que chaque jeton la reçoive sous son propre angle. Chacun se retourne sur sa minuscule ; l’esperluette, sur son dessin précédent, affiné et conservé comme jeu stylistique 03.'
			},
			rows: [
				[
					{
						media: film(
							'hoard/film.mp4',
							'hoard/capitals.jpg',
							1920,
							1080,
							'Twenty-seven letter tokens on black, turning over to their lowercase'
						)
					}
				],
				[
					{
						media: still('hoard/capitals.jpg', 2400, 1350, 'Capitals A to Z and the ampersand'),
						caption: { en: 'Capitals, in Medium.', fr: 'Capitales, en Medium.' }
					},
					{
						media: still(
							'hoard/lowercase.jpg',
							2400,
							1350,
							'Lowercase a to z and the alternate ampersand'
						),
						caption: { en: 'Lowercase, on the reverse.', fr: 'Minuscules, au revers.' }
					}
				]
			]
		},
		{
			id: 'interface',
			title: { en: 'Small change', fr: 'Petite monnaie' },
			text: {
				en: 'On paper white, the coinage as the parts of an app. A coin in a viewfinder turns over, and a scan line leaves its die drawing behind. Around it, a coin is authenticated, a weight is picked, the ampersand joins letters, a legend orbits, and a wallet counts in its own sign. The lines are the violet of the Paradise Type site.',
				fr: 'Sur fond blanc, la monnaie devenue les éléments d’une application. Une pièce tourne dans un viseur, et une ligne de balayage laisse derrière elle le dessin de son coin. Autour, une pièce est authentifiée, une graisse est choisie, l’esperluette relie des lettres, une légende gravite, et un portefeuille compte dans son propre symbole. Les lignes sont du violet du site Paradise Type.'
			},
			rows: [
				[
					{
						media: film(
							'interface/film.mp4',
							'interface/grid.jpg',
							1080,
							1350,
							'A coin in a viewfinder is scanned into its drawing, then the view pulls back to nine interface panels built from coins',
							true
						),
						caption: { en: 'Nine panels, one coinage.', fr: 'Neuf panneaux, une monnaie.' }
					},
					{
						media: still(
							'interface/scan.jpg',
							1350,
							1688,
							'The &100 half struck metal, half die drawing, under a violet scan line',
							true
						),
						caption: {
							en: 'The scan. Metal below the line, the die drawing above.',
							fr: 'Le balayage. Le métal sous la ligne, le dessin du coin au-dessus.'
						}
					}
				]
			]
		}
	],
	strike: {
		title: { en: 'Strike your own', fr: 'Frappez la vôtre' },
		text: {
			en: 'Type a legend and a figure, then choose a weight, a metal, a finish and a shape. The coin is struck again in your browser each time you change it.',
			fr: 'Saisissez une légende et un chiffre, puis choisissez une graisse, un métal, une finition et une forme. La pièce est frappée de nouveau dans votre navigateur à chaque changement.'
		}
	},
	colophon: {
		title: { en: 'How it is made', fr: 'Comment c’est fait' },
		text: {
			en: 'Each face is drawn as SVG and set with the font. A distance transform measures how far every point lies from the edge of a letter, and the height follows that distance up a rounded shoulder. The height becomes displaced geometry, normals and a finish: a proof’s mirror field and frosted letters, a satin strike with lathe marks, metal kept for years, or a cast. The studio is brought close: each reflected ray is followed out to a sphere round the coin, so a row of tokens catches one softbox at as many angles. Rendered with three.js; the interface panels are SVG drawn over the render.',
			fr: 'Chaque face est dessinée en SVG et composée avec le caractère. Une transformée de distance mesure à quelle distance chaque point se trouve du bord d’une lettre, et la hauteur suit cette distance le long d’un épaulement arrondi. La hauteur devient géométrie déplacée, normales et finition : le champ miroir et les lettres givrées d’une épreuve, une frappe satinée aux traces de tour, un métal conservé des années, ou une fonte. Le studio est rapproché : chaque rayon réfléchi est suivi jusqu’à une sphère autour de la pièce, si bien qu’une rangée de jetons reçoit une même boîte à lumière sous autant d’angles. Rendu avec three.js ; les panneaux d’interface sont du SVG dessiné par-dessus le rendu.'
		}
	}
};

/** Every work, newest first. */
export const WORKS: Work[] = [PARADISE_COINAGE];

export const getWork = (slug: string): Work | undefined => WORKS.find((w) => w.slug === slug);

/** Slugs a work answered to before a rename (a 301 — see works/[slug]/+page.ts). */
export const LEGACY_WORK_SLUGS: Record<string, string> = {
	'godet-coinage': 'paradise-coinage'
};

/** The works that show a typeface, for a link from its page. */
export const worksFor = (typeface: string): Work[] => WORKS.filter((w) => w.typeface === typeface);

/** A run of copy, split where an inscription in capitals joined by
 *  interpuncts (TEMPVS·ET·FORMA) begins and ends: those are set with the
 *  face's case-sensitive forms, which raise the interpunct to the middle of
 *  the capitals, as it stands on the coins. */
export function inscriptions(text: string): { text: string; caps: boolean }[] {
	const parts: { text: string; caps: boolean }[] = [];
	let last = 0;
	for (const m of text.matchAll(/[A-Z&]+(?:·[A-Z&]+)+/g)) {
		if (m.index > last) parts.push({ text: text.slice(last, m.index), caps: false });
		parts.push({ text: m[0], caps: true });
		last = m.index + m[0].length;
	}
	if (last < text.length) parts.push({ text: text.slice(last), caps: false });
	return parts;
}
