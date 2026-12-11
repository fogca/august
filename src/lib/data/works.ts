// The foundry's Works: case studies that put a typeface to use, shown at
// /works and /works/<slug> (2026-12-01, at the user's request — "それぞれの制作物を
// フォルダにまとめて、ポートフォリオとしてサイトで掲載できるようにして").
//
// Each work keeps its files in one folder, static/works/<slug>/, with a
// folder inside it for each piece (its films and stills) and a cover.jpg for
// the list. The PARADISE coinage's are filed from the coin lab's renders by
// lab/coins/export-works.mjs; widths and heights here are the files' own.
//
// Copy is English with French and Japanese translations, as the rest of the
// site: the page shows one language at a time (Japanese added 2026-12-11).

import type { Translated } from '$lib/state/lang.svelte';

/** English, with its French and Japanese translations. */
export interface Copy {
	en: string;
	fr: string;
	ja: string;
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
	label: Translated;
	/** Shot on paper white rather than black (the interface film). */
	paper?: boolean;
}

export interface WorkImage {
	kind: 'image';
	src: string;
	width: number;
	height: number;
	alt: Translated;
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
	specs: [Translated, string | Translated][];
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
	alt: Translated,
	paper = false
): WorkImage => ({ kind: 'image', src: `${C}/${src}`, width, height, alt, paper });
const film = (
	src: string,
	poster: string,
	width: number,
	height: number,
	label: Translated,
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
		[{ en: 'Typeface', ja: '書体' }, 'PARADISE Sans'],
		[{ en: 'Year', ja: '制作年' }, '2026'],
		[{ en: 'Type', ja: '種別' }, { en: 'Case study', ja: 'ケーススタディ' }],
		[{ en: 'Medium', ja: 'メディア' }, { en: '3D renders and films', ja: '3DCGの静止画と映像' }]
	],
	summary: {
		en:
			'A fictional currency struck in PARADISE Sans. Seven denominations for the typeface’s seven weights, from &1 in Hair to &100 in Black. Its sign is the ampersand.\n\n' +
			'PARADISE Sans takes its sources from inscriptions that survive to this day, letters cut to last in stone and in metal. A coin is the smallest of those inscriptions. Its legend runs round a rim, its figure fits in a few square millimetres, and both have to survive decades of handling. We struck a currency to see the typeface back in metal.',
		fr:
			'Une monnaie imaginaire frappée en PARADISE Sans. Sept valeurs pour les sept graisses du caractère, de &1 en Hair à &100 en Black. Son symbole est l’esperluette.\n\n' +
			'PARADISE Sans puise ses sources dans des inscriptions parvenues jusqu’à nous, des lettres taillées pour durer dans la pierre et le métal. Une pièce de monnaie est la plus petite de ces inscriptions. Sa légende court le long du listel, son chiffre tient en quelques millimètres carrés, et l’une comme l’autre doivent résister à des décennies de manipulation. Nous avons frappé une monnaie pour voir le caractère revenir au métal.',
		ja:
			'PARADISE Sansで打刻した架空の通貨です。書体の7つのウェイトに合わせて7種類の額面をつくり、&1はHair、&100はBlackで打刻しています。通貨記号にはアンパサンドを使いました。\n\n' +
			'PARADISE Sansは、石や金属に刻まれて今に残る銘文をもとにしています。コインは、そうした銘文のなかでもっとも小さなものです。縁に沿って銘が入り、数字は数平方ミリメートルに収まり、しかもどちらも何十年も人の手に触れ続けることに耐えなければなりません。この書体をもう一度金属の上で見てみるために、通貨をつくりました。'
	},
	cover: still(
		'cover.jpg',
		2400,
		1350,
		{ en: 'Twenty-seven letter tokens in gold, cupronickel and copper', ja: '金、白銅、銅の27枚の文字トークン' }
	),
	hero: {
		media: film(
			'coinage/film.mp4',
			'coinage/obverse.jpg',
			1920,
			1080,
			{ en: 'The seven coins in a row, turning over one after another', ja: '横一列に並んだ7枚のコインが、順に裏返っていく様子' }
		)
	},
	pieces: [
		{
			id: 'coinage',
			title: { en: 'Seven denominations, seven weights', fr: 'Sept valeurs, sept graisses', ja: '7つの額面、7つのウェイト' },
			text: {
				en: 'Each coin is struck in one weight, front and back. The heavier the coin, the heavier the type. The obverse gives the value in Roman numerals, with the issuer’s name in Latin, TYPI·PARADISI, and the year. The reverse gives it in figures after the currency’s sign, the ampersand, with the name PARADISE and the motto LITTERA·SCRIPTA·MANET, the written letter remains.',
				fr: 'Chaque pièce est frappée dans une seule graisse, à l’avers comme au revers. Plus la pièce est lourde, plus le caractère est gras. L’avers donne la valeur en chiffres romains, avec le nom de l’émetteur en latin, TYPI·PARADISI, et l’année. Le revers la donne en chiffres après le symbole de la monnaie, l’esperluette, avec le nom PARADISE et la devise LITTERA·SCRIPTA·MANET, l’écrit demeure.', ja: '各コインは、表裏とも1つのウェイトで打刻しています。重いコインほど、文字も太くなります。表面には額面をローマ数字で入れ、発行者名をラテン語でTYPI·PARADISIと記し、年号を添えました。裏面には通貨記号のアンパサンドに続けて額面を数字で入れ、PARADISEの名と、「書かれた文字は残る」という意味の標語LITTERA·SCRIPTA·MANETを配しています。'
			},
			rows: [
				[
					{
						media: still(
							'coinage/obverse.jpg',
							2400,
							1350,
							{ en: 'Obverses: I, II, V, X, XX, L and C, in Hair to Black', ja: '表面：I、II、V、X、XX、L、C（HairからBlackまで）' }
						),
						caption: {
							en: 'Obverses. I in Hair to C in Black.',
							fr: 'Avers. I en Hair à C en Black.', ja: '表面。HairのIからBlackのCまで。'
						}
					}
				],
				[
					{
						media: still(
							'coinage/reverse.jpg',
							2400,
							1350,
							{ en: 'Reverses: &1, &2, &5, &10, &20, &50 and &100', ja: '裏面：&1、&2、&5、&10、&20、&50、&100' }
						),
						caption: { en: 'Reverses. &1 to &100.', fr: 'Revers. &1 à &100.', ja: '裏面。&1から&100まで。' }
					}
				]
			],
			table: {
				head: [
					{ en: 'Value', fr: 'Valeur', ja: '額面' },
					{ en: 'Numeral', fr: 'Chiffre romain', ja: 'ローマ数字' },
					{ en: 'Weight', fr: 'Graisse', ja: 'ウェイト' },
					{ en: 'Metal', fr: 'Métal', ja: '素材' },
					{ en: 'Shape', fr: 'Forme', ja: '形状' },
					{ en: 'Diameter', fr: 'Diamètre', ja: '直径' }
				],
				rows: [
					{
						weight: 100,
						cells: [
							'&1',
							'I',
							'Hair 100',
							{ en: 'Copper', fr: 'Cuivre', ja: '銅' },
							{ en: 'Round', fr: 'Ronde', ja: '円形' },
							{ en: '16.25 mm', fr: '16,25 mm', ja: '16.25 mm' }
						]
					},
					{
						weight: 200,
						cells: [
							'&2',
							'II',
							'Thin 200',
							{ en: 'Copper', fr: 'Cuivre', ja: '銅' },
							{ en: 'Round, reeded edge', fr: 'Ronde, tranche cannelée', ja: '円形、縁にギザ' },
							{ en: '18.75 mm', fr: '18,75 mm', ja: '18.75 mm' }
						]
					},
					{
						weight: 300,
						cells: [
							'&5',
							'V',
							'Light 300',
							{ en: 'Bronze', fr: 'Bronze', ja: '青銅' },
							{ en: 'Round, holed', fr: 'Ronde, percée', ja: '円形、穴あき' },
							{ en: '21.25 mm', fr: '21,25 mm', ja: '21.25 mm' }
						]
					},
					{
						weight: 400,
						cells: [
							'&10',
							'X',
							'Regular 400',
							{ en: 'Nordic gold', fr: 'Or nordique', ja: 'ノルディックゴールド' },
							{ en: 'Seven-lobed flower', fr: 'Fleur à sept lobes', ja: '7弁の花形' },
							{ en: '21.50 mm', fr: '21,50 mm', ja: '21.50 mm' }
						]
					},
					{
						weight: 500,
						cells: [
							'&20',
							'XX',
							'Medium 500',
							{ en: 'Nordic gold', fr: 'Or nordique', ja: 'ノルディックゴールド' },
							{ en: 'Octagon', fr: 'Octogone', ja: '八角形' },
							{ en: '23.25 mm', fr: '23,25 mm', ja: '23.25 mm' }
						]
					},
					{
						weight: 700,
						cells: [
							'&50',
							'L',
							'Bold 700',
							{ en: 'Cupronickel', fr: 'Cupronickel', ja: '白銅' },
							{ en: 'Heptagon of constant width', fr: 'Heptagone à largeur constante', ja: '定幅の七角形' },
							{ en: '24.25 mm', fr: '24,25 mm', ja: '24.25 mm' }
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
								fr: 'Anneau en cupronickel, cœur en or nordique', ja: '外周は白銅、中心はノルディックゴールド'
							},
							{ en: 'Round, lettered edge', fr: 'Ronde, tranche inscrite', ja: '円形、縁に文字' },
							{ en: '25.75 mm', fr: '25,75 mm', ja: '25.75 mm' }
						]
					}
				]
			}
		},
		{
			id: 'drawings',
			title: { en: 'Drawn, then struck', fr: 'Dessiné, puis frappé', ja: '図面から打刻へ' },
			text: {
				en: 'Every face starts as a drawing set in the font: the legend on its circle, the figure, the rim and the outline of the blank. The same drawing becomes the relief, so what is struck is what was set.',
				fr: 'Chaque face commence par un dessin composé dans le caractère : la légende sur son cercle, le chiffre, le listel et le contour du flan. Ce même dessin devient le relief : ce qui est frappé est ce qui a été composé.', ja: 'どの面も、このフォントで組んだ図面から始まります。円周に沿って入る銘、数字、縁、そして打刻前の円板の輪郭です。同じ図面がそのままレリーフになるので、組んだとおりの文字が打刻されます。'
			},
			rows: [
				[
					{
						media: still(
							'drawings/drawings.jpg',
							2400,
							1350,
							{ en: 'Outline drawings of all fourteen faces of the coinage', ja: '全14面の輪郭図面' }
						),
						caption: {
							en: 'The drawings for the dies, obverse and reverse.',
							fr: 'Les dessins des coins, avers et revers.', ja: '金型の図面。表面と裏面。'
						}
					}
				]
			]
		},
		{
			id: 'legend',
			title: { en: 'The legend, up close', fr: 'La légende, de près', ja: '銘のディテール' },
			text: {
				en: 'On a crowded rim the medallists joined letters to save room. PARADISE Sans keeps the habit in its ligatures, among them ET, NE, NT, TH and LA. Every legend here is set by the browser’s own text engine, with kerning, ligatures and the raised interpunct, and then struck.',
				fr: 'Sur un listel encombré, les médailleurs liaient les lettres pour gagner de la place. PARADISE Sans en garde l’habitude dans ses ligatures, parmi lesquelles ET, NE, NT, TH et LA. Chaque légende est composée ici par le moteur de texte du navigateur lui-même, avec crénage, ligatures et point médian, puis frappée.', ja: 'スペースの限られた縁では、かつてメダルの彫刻師たちが文字をつなげて場所を節約していました。PARADISE Sansはこの手法を合字として受け継いでおり、ET、NE、NT、TH、LAなどを備えています。ここで使った銘はすべてブラウザのテキストエンジンで組んでいます。カーニング、合字、文字の中央の高さに上げた中点を適用したうえで、打刻しています。'
			},
			rows: [
				[
					{
						media: film(
							'legend/film.mp4',
							'legend/still.jpg',
							1920,
							1080,
							{ en: 'Light passing across the legend of the &100 coin', ja: '&100コインの銘の上を光が横切る様子' }
						),
						caption: {
							en: '&100, Black, struck in gold. The ET of TYPI·PARADISI is one ligature.',
							fr: '&100, Black, frappée en or. Le ET de TYPI·PARADISI est une seule ligature.', ja: '&100、Black、金で打刻。TYPI·PARADISIのETは1つの合字です。'
						}
					}
				]
			]
		},
		{
			id: 'restrike',
			title: { en: 'Struck again', fr: 'Frappée à nouveau', ja: 'ウェイトごとの打刻' },
			text: {
				en: 'One coin, struck at every point of the weight axis from 100 to 900 and back. The figure in the middle reads its own weight. A Hair stem rises to a sharp ridge, a Black one to a plateau with sloping sides, as a punch would leave it.',
				fr: 'Une seule pièce, frappée à chaque point de l’axe de graisse, de 100 à 900 et retour. Le chiffre au centre indique sa propre graisse. Un fût Hair s’élève en arête vive, un fût Black en plateau aux flancs inclinés, comme le laisserait un poinçon.', ja: '1枚のコインを、ウェイト軸の100から900まで、そして900から100まで、すべての値で打刻しました。中央の数字は、そのときのウェイトの値です。Hairのステムは鋭い稜線に、Blackのステムは斜面のついた台形になります。実際にポンチで打ったときと同じ形です。'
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
							{ en: 'A proof coin whose figure thickens from 100 to 900 and back', ja: '数字が100から900まで太くなり、また細くなっていくプルーフコイン' }
						)
					}
				],
				[
					{
						media: still('restrike/weight-100.jpg', 1350, 1350, { en: 'The weight coin struck at 100', ja: 'ウェイト100で打刻したコイン' }),
						caption: { en: '100 Hair', fr: '100 Hair', ja: '100 Hair' }
					},
					{
						media: still('restrike/weight-400.jpg', 1350, 1350, { en: 'The weight coin struck at 400', ja: 'ウェイト400で打刻したコイン' }),
						caption: { en: '400 Regular', fr: '400 Regular', ja: '400 Regular' }
					},
					{
						media: still('restrike/weight-900.jpg', 1350, 1350, { en: 'The weight coin struck at 900', ja: 'ウェイト900で打刻したコイン' }),
						caption: { en: '900 Black', fr: '900 Black', ja: '900 Black' }
					}
				]
			]
		},
		{
			id: 'medal',
			title: { en: 'Letters cut to last', fr: 'Des lettres taillées pour durer', ja: 'メダルに刻む文字' },
			text: {
				en: 'A cast medal, 62 millimetres across, hung on a board of red wood under one warm light. The obverse borrows a line from the typeface’s own story. The reverse sets the alphabet round the ampersand.',
				fr: 'Une médaille coulée de 62 millimètres de diamètre, accrochée à un panneau de bois rouge sous une seule lumière chaude. L’avers emprunte une ligne à l’histoire du caractère. Le revers dispose l’alphabet autour de l’esperluette.', ja: '直径62mmの鋳造メダルを赤い木の板に掛け、暖色のライト1灯で撮影しました。表面には、この書体の成り立ちにまつわる一文を入れています。裏面には、アンパサンドを囲むようにアルファベットを配しました。'
			},
			rows: [
				[
					{
						media: film(
							'medal/film.mp4',
							'medal/obverse.jpg',
							1080,
							1350,
							{ en: 'The medal on a wooden board, the light moving across it', ja: '木の板に掛けたメダルと、その上を動く光' }
						),
						caption: {
							en: 'Obverse. PARADISE·SANS·PARADISE·TYPE, set in Medium.',
							fr: 'Avers. PARADISE·SANS·PARADISE·TYPE, composé en Medium.', ja: '表面。PARADISE·SANS·PARADISE·TYPE、Mediumで組版。'
						}
					},
					{
						media: still(
							'medal/reverse.jpg',
							1600,
							2000,
							{ en: 'The medal’s reverse: the alphabet round the ampersand', ja: 'メダルの裏面：アンパサンドを囲むアルファベット' }
						),
						caption: {
							en: 'Reverse. A to Z round the ampersand.',
							fr: 'Revers. De A à Z autour de l’esperluette.', ja: '裏面。アンパサンドを囲むAからZ。'
						}
					}
				]
			]
		},
		{
			id: 'hoard',
			title: { en: 'A hoard of letters', fr: 'Un trésor de lettres', ja: '文字のトークン' },
			text: {
				en: 'Twenty-seven tokens, A to Z and the ampersand, struck in Medium in Nordic gold, cupronickel and copper, and photographed square on against black under one large softbox, close enough that each token catches it at its own angle. Each turns over to its lowercase; the ampersand, to the earlier design, refined and kept as Stylistic Set 03.',
				fr: 'Vingt-sept jetons, de A à Z et l’esperluette, frappés en Medium dans l’or nordique, le cupronickel et le cuivre, et photographiés de face sur fond noir sous une grande boîte à lumière, assez proche pour que chaque jeton la reçoive sous son propre angle. Chacun se retourne sur sa minuscule ; l’esperluette, sur son dessin précédent, affiné et conservé comme jeu stylistique 03.', ja: 'AからZとアンパサンドの27枚のトークンを、Mediumでノルディックゴールド、白銅、銅に打刻しました。黒い背景の上に置いて真上から、大きなソフトボックス1灯で撮影しています。ライトを近づけているので、トークンごとに光の当たる角度が少しずつ違います。裏返すと小文字が現れます。アンパサンドの裏は以前のデザインで、手を加えたうえでスタイリスティックセット03として残しています。'
			},
			rows: [
				[
					{
						media: film(
							'hoard/film.mp4',
							'hoard/capitals.jpg',
							1920,
							1080,
							{ en: 'Twenty-seven letter tokens on black, turning over to their lowercase', ja: '黒い背景の上で27枚の文字トークンが裏返り、小文字が現れる様子' }
						)
					}
				],
				[
					{
						media: still('hoard/capitals.jpg', 2400, 1350, { en: 'Capitals A to Z and the ampersand', ja: '大文字のAからZとアンパサンド' }),
						caption: { en: 'Capitals, in Medium.', fr: 'Capitales, en Medium.', ja: '大文字、Medium。' }
					},
					{
						media: still(
							'hoard/lowercase.jpg',
							2400,
							1350,
							{ en: 'Lowercase a to z and the alternate ampersand', ja: '小文字のaからzと、別デザインのアンパサンド' }
						),
						caption: { en: 'Lowercase, on the reverse.', fr: 'Minuscules, au revers.', ja: '小文字、裏面。' }
					}
				]
			]
		},
		{
			id: 'interface',
			title: { en: 'Small change', fr: 'Petite monnaie', ja: 'アプリのインターフェース' },
			text: {
				en: 'On paper white, the coinage as the parts of an app. A coin in a viewfinder turns over, and a scan line leaves its die drawing behind. Around it, a coin is authenticated, a weight is picked, the ampersand joins letters, a legend orbits, and a wallet counts in its own sign. The lines are the violet of the Paradise Type site.',
				fr: 'Sur fond blanc, la monnaie devenue les éléments d’une application. Une pièce tourne dans un viseur, et une ligne de balayage laisse derrière elle le dessin de son coin. Autour, une pièce est authentifiée, une graisse est choisie, l’esperluette relie des lettres, une légende gravite, et un portefeuille compte dans son propre symbole. Les lignes sont du violet du site Paradise Type.', ja: '白い背景の上で、コインをアプリの画面要素として展開しました。ビューファインダーの中でコインが裏返り、スキャンラインが通ったあとには金型の図面が残ります。その周りには、コインの真贋判定、ウェイトの選択、アンパサンドによる文字の連結、周回する銘、独自の通貨記号で残高を表示するウォレットが並びます。線の色は、Paradise Typeのウェブサイトと同じバイオレットです。'
			},
			rows: [
				[
					{
						media: film(
							'interface/film.mp4',
							'interface/grid.jpg',
							1080,
							1350,
							{ en: 'A coin in a viewfinder is scanned into its drawing, then the view pulls back to nine interface panels built from coins', ja: 'ビューファインダー内のコインがスキャンされて図面に変わり、カメラが引くと、コインでつくった9つのインターフェースパネルが現れる' },
							true
						),
						caption: { en: 'Nine panels, one coinage.', fr: 'Neuf panneaux, une monnaie.', ja: '9つのパネル、1つの通貨。' }
					},
					{
						media: still(
							'interface/scan.jpg',
							1350,
							1688,
							{ en: 'The &100 half struck metal, half die drawing, under a violet scan line', ja: 'バイオレットのスキャンラインを境に、半分は打刻された金属、半分は金型の図面になった&100' },
							true
						),
						caption: {
							en: 'The scan. Metal below the line, the die drawing above.',
							fr: 'Le balayage. Le métal sous la ligne, le dessin du coin au-dessus.', ja: 'スキャン。ラインの下は金属、上は金型の図面。'
						}
					}
				]
			]
		}
	],
	strike: {
		title: { en: 'Strike your own', fr: 'Frappez la vôtre', ja: 'コインをつくる' },
		text: {
			en: 'Type a legend and a figure, then choose a weight, a metal, a finish and a shape. The coin is struck again in your browser each time you change it.',
			fr: 'Saisissez une légende et un chiffre, puis choisissez une graisse, un métal, une finition et une forme. La pièce est frappée de nouveau dans votre navigateur à chaque changement.', ja: '銘と数字を入力し、ウェイト、金属、仕上げ、形状を選んでください。変更するたびに、ブラウザ上でコインが打刻し直されます。'
		}
	},
	colophon: {
		title: { en: 'How it is made', fr: 'Comment c’est fait', ja: '制作方法' },
		text: {
			en: 'Each face is drawn as SVG and set with the font. A distance transform measures how far every point lies from the edge of a letter, and the height follows that distance up a rounded shoulder. The height becomes displaced geometry, normals and a finish: a proof’s mirror field and frosted letters, a satin strike with lathe marks, metal kept for years, or a cast. The studio is brought close: each reflected ray is followed out to a sphere round the coin, so a row of tokens catches one softbox at as many angles. Rendered with three.js; the interface panels are SVG drawn over the render.',
			fr: 'Chaque face est dessinée en SVG et composée avec le caractère. Une transformée de distance mesure à quelle distance chaque point se trouve du bord d’une lettre, et la hauteur suit cette distance le long d’un épaulement arrondi. La hauteur devient géométrie déplacée, normales et finition : le champ miroir et les lettres givrées d’une épreuve, une frappe satinée aux traces de tour, un métal conservé des années, ou une fonte. Le studio est rapproché : chaque rayon réfléchi est suivi jusqu’à une sphère autour de la pièce, si bien qu’une rangée de jetons reçoit une même boîte à lumière sous autant d’angles. Rendu avec three.js ; les panneaux d’interface sont du SVG dessiné par-dessus le rendu.', ja: '各面はSVGで描き、フォントで文字を組んでいます。距離変換で各点が文字の輪郭からどれだけ離れているかを測り、その距離に応じて、丸みのある肩に沿って高さをつけています。この高さをもとに、ジオメトリのディスプレイスメント、法線、仕上げをつくります。仕上げは、鏡面の地につや消しの文字を組み合わせたプルーフ、旋盤跡の残るサテン、長年使われた金属、鋳造の4種類です。撮影スタジオはコインの近くに設定し、反射光を1本ずつコインを囲む球面まで追跡しています。そのため、並んだトークンが1つのソフトボックスの光をそれぞれ異なる角度で受けます。レンダリングにはthree.jsを使い、インターフェースのパネルはレンダリング画像の上にSVGで描いています。'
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
