// Pricing data for Apres Guerre
// Architecture: typeface → package → tier × selected style count.
// EUR only — the foundry's single sale currency. No JPY/USD conversion.

// null = "Contact us" (Global tier — no self-serve price)
export type Price = number | null;

// ── Formatting ───────────────────────────────────────────────────────────────

/** Prices are kept to whole tens of euros (2026-12-02, the user's request). */
export function roundTen(eur: number): number {
	return Math.round(eur / 10) * 10;
}

export function formatPrice(price: Price): string {
	if (price === null) return 'Contact';
	return `€${price.toLocaleString('de-DE')}`;
}

// ── Tier curve ───────────────────────────────────────────────────────────────

export interface TierDef {
	index: number; // 1–7
	name: string; // SS / S / M / L / XL / Custom
	label: string; // company-size range shown to buyers
	labelJa: string; // the same range, in Japanese ("5名まで")
	// Machine-readable headcount ceiling for this tier — null only for
	// Custom (uncapped/Contact).
	maxHeadcount: number | null;
	// EUR per style, at this tier. The actual charge is this × however many
	// styles are selected (see computeEur) — buying the full set earns a 50%
	// discount off that per-style rate; anything less than the full set pays
	// the rate straight. null = Global — no self-serve rate, Contact only.
	perStyleEur: number | null;
}

// Per-style rate curve (2026-12-02: ×1.5 of the earlier 30/50/80/130/210/340,
// at the user's request, then settled on round tens: 45/75/120/195/315/510 →
// 50/80/120/200/320/510). 2026-12-03: the first tier became Duo (2 people)
// and went from 50 to 60, at the user's request. 2026-12-12 (at the user's
// request — "Solo=1, S=~5, M~10, L~50, XL~100 Custom=100~でお問い合わせ"): the tiers
// are SS (Solo & Student, 1 person, €60), S (5), M (10), L (50), XL (100) and Custom above 100,
// which is a quote; Duo / Team / Studio / Agency / Brand became SS / S / M / L /
// XL, and Firm (500) went. Also 2026-12-12 (the user: "Sサイズでは、書体は€100~"):
// S went from €80 to €100 a style, and the others were set by Sam, for the
// market: SS €60 stays the way in, then €100 / 150 / 250 / 400. Every price shown or charged is also rounded to €10
// (roundTen), so the rates need not be tidy multiples of one another.
export const TIER_DEFS: TierDef[] = [
	{
		index: 1,
		name: 'SS',
		label: 'Solo & Student',
		labelJa: '個人・学生（1名）',
		maxHeadcount: 1,
		perStyleEur: 60
	},
	{
		index: 2,
		name: 'S',
		label: 'Up to 5',
		labelJa: '5名まで',
		maxHeadcount: 5,
		perStyleEur: 100
	},
	{
		index: 3,
		name: 'M',
		label: 'Up to 10',
		labelJa: '10名まで',
		maxHeadcount: 10,
		perStyleEur: 150
	},
	{
		index: 4,
		name: 'L',
		label: 'Up to 50',
		labelJa: '50名まで',
		maxHeadcount: 50,
		perStyleEur: 250
	},
	{
		index: 5,
		name: 'XL',
		label: 'Up to 100',
		labelJa: '100名まで',
		maxHeadcount: 100,
		perStyleEur: 400
	},
	// Index 6 (Firm, up to 500) is gone: above 100 people is a quote.
	{
		index: 7,
		name: 'Custom',
		label: '100+',
		labelJa: '101名以上',
		maxHeadcount: null,
		perStyleEur: null
	}
];

// Duo (the first tier) is the one tier scoped to desktop-only use (print, PDF, locally
// installed applications) — same narrow scope as before. Team and above
// bundle full commercial use — web embedding, app/game embedding, and
// broadcast/streaming — into that same per-style rate; there is no separate
// Web / App / Books purchase any more.
export type TierScope = 'desktop' | 'full';

export function getTierScope(tierIndex: number): TierScope {
	return tierIndex === 1 ? 'desktop' : 'full';
}

export const SCOPE_BLURB: Record<TierScope, string> = {
	desktop: 'Desktop use only — print, PDF, and locally installed applications.',
	full: 'Includes Desktop, Web, App, and Book License.'
};

export const SCOPE_BLURB_JA: Record<TierScope, string> = {
	desktop: 'デスクトップでの使用のみ（印刷物、PDF、パソコンにインストールしたアプリケーション）。',
	full: 'デスクトップ、Web、アプリ、書籍のライセンスが含まれます。'
};

/** What a licence covers, in one line, for the licence model of its typeface:
 *  with toppings, the licence is ordinary design work and brands' uses are
 *  added per brand (see TOPPINGS). */
export function scopeBlurb(tierIndex: number, licensing: PackageDef['licensing']): string {
	if (licensing === 'toppings') return TOPPING_SCOPE_BLURB;
	return SCOPE_BLURB[getTierScope(tierIndex)];
}

export const TOPPING_SCOPE_BLURB =
	'Ordinary design work — print, packaging, signage, presentations. Add what else you use the fonts for.';

export const TOPPING_SCOPE_BLURB_JA =
	'印刷物、パッケージ、サイン、プレゼン資料など、通常のデザイン制作に使えます。そのほかの用途があれば追加してください。';

/** scopeBlurb, in Japanese. */
export function scopeBlurbJa(tierIndex: number, licensing: PackageDef['licensing']): string {
	if (licensing === 'toppings') return TOPPING_SCOPE_BLURB_JA;
	return SCOPE_BLURB_JA[getTierScope(tierIndex)];
}

export function getTierDef(tierIndex: number): TierDef | undefined {
	return TIER_DEFS.find((t) => t.index === tierIndex);
}

export function getTierLabel(tierIndex: number): string {
	return getTierDef(tierIndex)?.label ?? '';
}

export function getTierName(tierIndex: number): string {
	return getTierDef(tierIndex)?.name ?? '';
}

/** Global (no self-serve rate) — not something to silently price as free. */
export function isEnterpriseTier(tierIndex: number): boolean {
	return getTierDef(tierIndex)?.perStyleEur === null;
}

// ── Package definitions ──────────────────────────────────────────────────────

export type TypefaceSlug =
	| 'norma'
	| 'paradise-sans'
	| 'paradise-display'
	| 'paradise-flare'
	| 'tf-humorist'
	| 'tf-maxa';

export interface PackageDef {
	id: string;
	label: string;
	// Styles / weights included (display only)
	detail: string;
	// The same, in Japanese (display only — Stripe keeps `detail`).
	detailJa?: string;
	// The full style list — what "Complete Collection" selects, and the set
	// a buyer picks a custom subset from.
	styles?: string[];
	// Whether each weight also ships an Italic. When true, the style list renders as a
	// 2-column layout (upright left, italic right). Gigi Sans has no italics.
	italic?: boolean;
	// Buyer selects individual styles. The StyleList renders as toggleable chips.
	selectable?: boolean;
	// Reference-only "from" price for marketing teasers (fonts list / detail
	// pages) — the cheapest real entry point: the first tier's (Duo) own
	// per-style rate, for a single style (no collection discount applied).
	// Not used in the actual checkout computation (see computeEur), which
	// always derives from tier × selected style count.
	baseEur: number;
	// Early access (2026-11-06): where the family stands, and so what its price
	// is multiplied by (STAGE_FACTORS). Absent = 'release', full price. The
	// stage is moved by hand, in this table.
	stage?: ReleaseStage;
	// The version shown beside the stage ("0.3").
	version?: string;
	// The styles already drawn. The rest of `styles` is promised: Complete
	// Collection includes it (delivered as it is drawn), a single style of it
	// can't be bought yet. Absent = all of them.
	availableStyles?: string[];
	// The family's Regular — the one style a brand starts with (see TOPPINGS).
	defaultStyle?: string;
	// Essentials (2026-12-02, the brand-wide ladder — see discountRateFor): the
	// few styles most work needs, offered as a package of their own. From this
	// many styles up, short of the whole family, the Essentials discount applies.
	essentials?: string[];
	// 'bundled' (the default, Norma): one licence covers desktop, web, app and
	// book. 'toppings': the licence is for ordinary design work (desktop,
	// print); a brand's logo, web, social … are bought per brand and style.
	licensing?: 'bundled' | 'toppings';
	// Shown for review before the sale opens (the domain isn't public yet): the
	// pages and the purchase screens work, but checkout only goes through with a
	// Stripe TEST key. Take this off to open the sale.
	preview?: boolean;
}

export interface TypefacePricing {
	slug: TypefaceSlug;
	packages: PackageDef[];
}

/** An italic style's name is its upright's plus this ("40" → "40i"). */
export const ITALIC_SUFFIX = 'i';

/** A numbered label ("20 ExtraLight") for the italic of weight `base`: the number
 *  takes the suffix ("20i ExtraLight"). Labels without the number are unchanged. */
export function italicLabel(label: string, base: string): string {
	if (label === base) return `${base}${ITALIC_SUFFIX}`;
	return label.startsWith(`${base} `)
		? `${base}${ITALIC_SUFFIX}${label.slice(base.length)}`
		: label;
}

// Norma ships 20 numeric weights (name × 10 = wght; 40 = Book, 95 = Ultra),
// upright only — a single weight axis from Hairline to Ultra.
// (No italic masters yet; do not advertise italics until they actually ship.)
export const STEINER_WEIGHTS: string[] = [
	'1',
	'5',
	'10',
	'15',
	'20',
	'25',
	'30',
	'35',
	'40',
	'45',
	'50',
	'55',
	'60',
	'65',
	'70',
	'75',
	'80',
	'85',
	'90',
	'95'
];

export const TYPEFACE_PRICING: TypefacePricing[] = [
	{
		slug: 'norma',
		packages: [
			{
				id: 'norma-complete',
				label: 'Norma',
				detail: '20 weights — Hairline to Ultra',
				detailJa: '20ウェイト（Hairline〜Ultra）',
				styles: STEINER_WEIGHTS,
				italic: false,
				selectable: true,
				// The first tier's (Duo) own per-style rate — the cheapest single entry
				// point, before any collection discount.
				baseEur: 60
			}
		]
	},
	{
		// Humorist, for review (2026-11-06): early access, sold with toppings. The
		// nine weights drawn so far, each upright and italic; the italics are
		// promised, not drawn. The final family is ten weights (20 styles) —
		// styles gets its tenth when its name is settled.
		slug: 'tf-humorist',
		packages: [
			{
				id: 'tf-humorist-complete',
				label: 'TF Humorist',
				detail: '9 weights, upright and italic',
				detailJa: '9ウェイト、正体とイタリック',
				styles: ['10', '20', '30', '40', '50', '60', '70', '80', '90'].flatMap((w) => [
					w,
					`${w}${ITALIC_SUFFIX}`
				]),
				availableStyles: ['10', '20', '30', '40', '50', '60', '70', '80', '90'],
				defaultStyle: '40', // Regular
				// Regular, Medium and Bold, each upright and italic (6 styles).
				essentials: ['40', '50', '70'].flatMap((w) => [w, `${w}${ITALIC_SUFFIX}`]),
				italic: true,
				selectable: true,
				licensing: 'toppings',
				preview: true,
				baseEur: 60
			}
		]
	},
	{
		// Maxa, for review (2026-12-02, at the user's request — the Coming soon
		// button opens the purchase): ten weights, upright only, sold on the
		// brand-wide ladder (see discountRateFor), early access, with toppings.
		slug: 'tf-maxa',
		packages: [
			{
				id: 'tf-maxa-complete',
				label: 'TF Maxa',
				detail: '10 weights, Hair to Black, and the variable font',
				detailJa: '10ウェイト（Hair〜Black）とバリアブルフォント',
				styles: ['5', '15', '25', '35', '45', '55', '65', '75', '85', '95'],
				defaultStyle: '45', // Regular
				// Regular, Medium and Bold.
				essentials: ['45', '55', '75'],
				italic: false,
				selectable: true,
				licensing: 'toppings',
				preview: true,
				baseEur: 60
			}
		]
	},
	{
		// PARADISE Sans (2026-12-02): seven weights, upright only, all drawn (VF43).
		// Sold on the brand-wide ladder (see discountRateFor) — the variable font
		// comes with the Complete Collection alone — with toppings. On sale since
		// 2026-12-11 (no longer a preview), with Display and Flare.
		slug: 'paradise-sans',
		packages: [
			{
				id: 'paradise-sans-complete',
				label: 'PARADISE Sans',
				detail: '7 weights, Hair to Black, and the variable font',
				detailJa: '7ウェイト（Hair〜Black）とバリアブルフォント',
				styles: ['10', '20', '30', '40', '50', '70', '90'],
				defaultStyle: '40', // Regular
				// Light, Regular and Bold.
				essentials: ['30', '40', '70'],
				italic: false,
				selectable: true,
				licensing: 'toppings',
				baseEur: 60
			}
		]
	},
	{
		// PARADISE Display and Flare go on sale with Sans (2026-12-11, at the
		// user's request — "PARADISEは全て購入可能な状況にしよう"): the same seven
		// weights, ladder and toppings. No files in fulfilment/files.ts yet, so
		// their buyers are served by hand until the files are uploaded.
		slug: 'paradise-display',
		packages: [
			{
				id: 'paradise-display-complete',
				label: 'PARADISE Display',
				detail: '7 weights, Hair to Black, and the variable font',
				detailJa: '7ウェイト（Hair〜Black）とバリアブルフォント',
				styles: ['10', '20', '30', '40', '50', '70', '90'],
				defaultStyle: '40', // Regular
				// Light, Regular and Bold.
				essentials: ['30', '40', '70'],
				italic: false,
				selectable: true,
				licensing: 'toppings',
				baseEur: 60
			}
		]
	},
	{
		slug: 'paradise-flare',
		packages: [
			{
				id: 'paradise-flare-complete',
				label: 'PARADISE Flare',
				detail: '7 weights, Hair to Black, and the variable font',
				detailJa: '7ウェイト（Hair〜Black）とバリアブルフォント',
				styles: ['10', '20', '30', '40', '50', '70', '90'],
				defaultStyle: '40', // Regular
				// Light, Regular and Bold.
				essentials: ['30', '40', '70'],
				italic: false,
				selectable: true,
				licensing: 'toppings',
				baseEur: 60
			}
		]
	}
];

export function getTypefacePricing(slug: TypefaceSlug): TypefacePricing | undefined {
	return TYPEFACE_PRICING.find((tp) => tp.slug === slug);
}

export function getPackage(slug: TypefaceSlug, packageId: string): PackageDef | undefined {
	return getTypefacePricing(slug)?.packages.find((p) => p.id === packageId);
}

// ── Release stages (early access) ────────────────────────────────────────────
// A family on sale before it is finished costs less the less finished it is:
// the price is multiplied by its stage's factor, and the buyer keeps every
// update to the family for good (the download side comes with the signed
// links). Stages are moved by hand — no timers, no stock counters.

export type ReleaseStage = 'early' | 'beta' | 'rc' | 'release';

export const STAGE_FACTORS: Record<ReleaseStage, number> = {
	early: 0.4,
	beta: 0.6,
	rc: 0.8,
	release: 1
};

export const STAGE_LABELS: Record<ReleaseStage, string> = {
	early: 'Early Access',
	beta: 'Beta',
	rc: 'Release Candidate',
	release: 'Release'
};

export const STAGE_LABELS_JA: Record<ReleaseStage, string> = {
	early: 'アーリーアクセス',
	beta: 'ベータ版',
	rc: 'リリース候補版',
	release: 'リリース'
};

export function packageStage(pkg: PackageDef): ReleaseStage {
	return pkg.stage ?? 'release';
}

export function stageFactor(pkg: PackageDef): number {
	return STAGE_FACTORS[packageStage(pkg)];
}

/** `price` after the stage's factor — the same rounding computeTotal's
 *  early-access line uses, so a price shown here adds up with the total. */
export function stagedPrice(pkg: PackageDef, price: number): number {
	return price - Math.round(price * (1 - stageFactor(pkg)));
}

/** The styles promised but not drawn yet. */
export function unavailableStyles(pkg: PackageDef): string[] {
	if (!pkg.availableStyles) return [];
	const drawn = new Set(pkg.availableStyles);
	return (pkg.styles ?? []).filter((style) => !drawn.has(style));
}

export function isItalicStyle(style: string): boolean {
	return style.endsWith(ITALIC_SUFFIX);
}

// ── Toppings ─────────────────────────────────────────────────────────────────
// For a typeface sold with toppings (2026-11-06, the user's design after
// Rellence and Kontrapunkt): ordinary design work — print, packaging, signage,
// presentations — is the licence itself. The licensee's logo, website, social
// media and the add-ons are toppings on that licence: each adds its ratio of the
// per-style rate to every style's price, so a style costs
//     rate at the licensee's size × (1 + the toppings' ratios)
// and the package discounts (Complete, the Essentials) apply to that whole. The
// purchase page starts with none (2026-12-02, the user's flow: the licensee's
// size first, then the toppings one by one); each is added from there.

export type ToppingId =
	| 'logo'
	| 'web'
	| 'social'
	| 'youtube'
	| 'commercial'
	| 'cinema'
	| 'corporate'
	| 'server'
	| 'thirdparty'
	| 'naming';

export interface ToppingOption {
	id: string;
	label: string;
	labelJa: string;
	/** × the per-style rate, added to every style's price. */
	ratio: number;
}

export interface ToppingDef {
	id: ToppingId;
	label: string;
	labelJa: string;
	/** What it covers, in a line — the row's tooltip. */
	blurb: string;
	blurbJa: string;
	/** Priced once for the license (ratio × the size's rate), not on every style:
	 *  a logo costs the same whether it's set in one weight or in all of them
	 *  (2026-12-02, the user's request). The package discounts don't touch it. */
	fixed?: boolean;
	/** A flat price in euros, once for the typeface, whatever the size and the styles
	 *  (added to a fixed topping's ratio × the rate, which is nothing for it). */
	flatEur?: number;
	/** What a grouped topping covers, listed under its row once it is on. */
	includes?: { label: string; labelJa: string }[];
	/** Rows that share a group are shown folded under one heading on the purchase
	 *  page, each still chosen and priced on its own. */
	group?: { id: string; label: string; labelJa: string; blurb: string; blurbJa: string };
	/** The volume it is bought at; a topping with several lists them in a select,
	 *  one with a single option shows it as the row's note. */
	options: ToppingOption[];
}

// Two steps (2026-12-12, the user's request — "Sサイズでは、書体は€100~で、Web,
// Social, YouTubeではそれぞれ50ずつ加算、AppからBroadcastでは+100"): the light uses
// (web, social, YouTube, third party & clients) add half the size's per-style rate to
// every style, the heavier ones add the whole of it — at S, €50 and €100 on a €100
// style. 2026-12-13 (the user: "App・Game・Publishing・Broadcastはどれも同じ金額…
// Commercialみたいな形に。LogoはSで+100"): the logo moved to the heavier step, and
// app, game, e-book and broadcast became one row, Commercial, at that step. The logo is no longer a single fee for the license (it
// was "fixed"): it is priced on every style like the rest, so one weight and the
// whole family no longer sit close together. One volume each; a larger one is
// a quote.
const LIGHT_USE = 0.5;
// Naming a typeface after the licensee (2026-12-13, the user's request — "書体の
// 命名…高くてもいい"; €500, a flat price for the license whatever its size and
// styles): once for each typeface, outside every discount.
const NAMING_EUR = 500;
const EMBEDDED_USE = 1;
// Industry (2026-12-13, the user's request — "CinemaやCorporate、Xserverなども加えて
// +300で…それぞれ+300"): the largest uses, each three rates on every style — €300
// at S — chosen one by one, under one folded heading.
const INDUSTRY_USE = 3;
const INDUSTRY_GROUP = {
	id: 'industry',
	label: 'Industry',
	labelJa: '産業・大規模',
	blurb: 'The largest uses — cinema, company-wide corporate use, and hosting services. Each is added on its own.',
	blurbJa: '最も大規模な使用（Cinema、Corporate、Serverなど）。それぞれ個別に追加します。'
};

// One row each on the purchase page (2026-12-02, the user's request): the app,
// the game and the book are no longer one add-on, each is priced for itself.
export const TOPPINGS: ToppingDef[] = [
	{
		id: 'logo',
		label: 'Logo',
		labelJa: 'ロゴ',
		blurb: 'Your logo or wordmark, set in the font or drawn from it.',
		blurbJa: 'フォントで組んだ、またはフォントをもとに描いたロゴやワードマーク。',
		options: [{ id: 'logo-1', label: '1 logo', labelJa: 'ロゴ1点', ratio: EMBEDDED_USE }]
	},
	{
		id: 'web',
		label: 'Web',
		labelJa: 'Web',
		blurb: 'Your own website(s), by web font, registered by domain.',
		blurbJa: '自社のWebサイトでのWebフォントとしての使用。ドメインごとに登録します。',
		options: [
			{ id: 'web-100k', label: 'Up to 100K views / month', labelJa: '月間10万PVまで', ratio: LIGHT_USE }
		]
	},
	{
		id: 'social',
		label: 'Social',
		labelJa: 'SNS',
		blurb: 'Your social media posts and profiles.',
		blurbJa: '自社のSNSの投稿やプロフィールでの使用。',
		options: [{ id: 'social', label: 'Up to 3 accounts', labelJa: '3アカウントまで', ratio: LIGHT_USE }]
	},
	{
		id: 'youtube',
		label: 'YouTube',
		labelJa: 'YouTube',
		blurb: 'Your YouTube channel — thumbnails, titles and captions in your videos.',
		blurbJa: '自社のYouTubeチャンネルでの使用（サムネイル、タイトル、動画内のテロップ）。',
		options: [{ id: 'youtube', label: '1 channel', labelJa: '1チャンネル', ratio: LIGHT_USE }]
	},
	{
		id: 'commercial',
		label: 'Commercial',
		labelJa: '商用',
		blurb:
			'Products and media made with the fonts: apps and server software, games, e-books, and film, TV, streaming and paid advertising.',
		blurbJa:
			'フォントを組み込んだ製品・メディアでの使用：アプリ・サーバー用ソフトウェア、ゲーム、電子書籍、映画・テレビ・動画配信・有料広告。',
		includes: [
			{ label: 'App', labelJa: 'アプリ' },
			{ label: 'Game', labelJa: 'ゲーム' },
			{ label: 'Publishing', labelJa: '出版（電子書籍）' },
			{ label: 'Broadcast', labelJa: '映像・放送' }
		],
		options: [
			{
				id: 'commercial',
				label: 'All four, one price',
				labelJa: '4種まとめて',
				ratio: EMBEDDED_USE
			}
		]
	},
	{
		id: 'cinema',
		label: 'Cinema',
		labelJa: 'Cinema',
		blurb: 'Theatrical release in cinemas and on stage.',
		blurbJa: '映画館・劇場での公開。',
		group: INDUSTRY_GROUP,
		options: [{ id: 'cinema', label: 'Theatrical release', labelJa: '劇場公開', ratio: INDUSTRY_USE }]
	},
	{
		id: 'corporate',
		label: 'Corporate',
		labelJa: 'Corporate',
		blurb: 'Company-wide corporate use, across the whole organisation and its group companies.',
		blurbJa: '全社的な法人利用（グループ会社を含む組織全体での使用）。',
		group: INDUSTRY_GROUP,
		options: [{ id: 'corporate', label: 'Company-wide', labelJa: '全社利用', ratio: INDUSTRY_USE }]
	},
	{
		id: 'server',
		label: 'Server',
		labelJa: 'Server',
		blurb:
			'Servers and hosting services that offer the fonts to their customers, such as Xserver.',
		blurbJa: 'Xserverなど、フォントを利用者に提供するサーバー・ホスティングサービス。',
		group: INDUSTRY_GROUP,
		options: [
			{ id: 'server', label: 'Hosting services (Xserver etc.)', labelJa: 'ホスティング（Xserverなど）', ratio: INDUSTRY_USE }
		]
	},
	{
		id: 'thirdparty',
		label: 'Third Party & Clients',
		labelJa: '第三者・クライアント',
		blurb:
			'Work made for your clients, and freelancers or printers who use the fonts to produce your work.',
		blurbJa:
			'クライアントの制作物での使用、およびお客様の制作物のためにフォントを使用するフリーランスや印刷会社。',
		options: [
			{
				id: 'thirdparty',
				label: 'Clients and third parties',
				labelJa: 'クライアント・第三者',
				ratio: LIGHT_USE
			}
		]
	},
	{
		id: 'naming',
		label: 'Naming',
		labelJa: '書体の命名',
		blurb: 'Call the typeface by your own company name and use it that way in your products.',
		blurbJa: '書体に自社の名前をつけ、その名前で製品に使用する権利。',
		fixed: true,
		flatEur: NAMING_EUR,
		options: [
			{ id: 'naming', label: 'Under your own name', labelJa: '自社名で命名', ratio: 0 }
		]
	}
];

export interface Use {
	topping: ToppingId;
	option: string;
}

export function getTopping(id: string): ToppingDef | undefined {
	return TOPPINGS.find((t) => t.id === id);
}

export function getToppingOption(
	toppingId: string,
	optionId: string
): { topping: ToppingDef; option: ToppingOption } | undefined {
	const topping = getTopping(toppingId);
	const option = topping?.options.find((o) => o.id === optionId);
	return topping && option ? { topping, option } : undefined;
}

/** The ratios of the toppings that are priced on every style, or (with `fixed`)
 *  of those priced once for the license; unknown ones count for nothing — the
 *  order check refuses them before a price is taken. */
export function usesFlatEur(uses: Use[]): number {
	return uses.reduce(
		(sum, use) => sum + (getToppingOption(use.topping, use.option)?.topping.flatEur ?? 0),
		0
	);
}

export function usesRatio(uses: Use[], fixed = false): number {
	return uses.reduce((sum, use) => {
		const found = getToppingOption(use.topping, use.option);
		return found && (found.topping.fixed === true) === fixed ? sum + found.option.ratio : sum;
	}, 0);
}

/** Sharing the fonts with a subcontractor (a freelancer, a printer): a share of
 *  the licence's price for each — not a flat fee (2026-12-02, the user's
 *  request), so it follows the licensee's size and the package. */
export const SUB_LICENSE_RATE = 0.2;
export const MAX_SUBCONTRACTORS = 5;
export const SUB_OPTIONS = [1, 2, 3, 4, 5];

/** What `count` subcontractors cost on a licence that comes to `licenceEur`
 *  once its discounts are taken off (early access included, so a family still in
 *  development costs its subcontractors less too). */
export function subLicenseEur(licenceEur: number, count: number): number {
	return count > 0 ? roundTen(licenceEur * SUB_LICENSE_RATE * count) : 0;
}

/** How many website domains one Web topping can register. */
export const MAX_WEB_DOMAINS = 10;

/** A website domain as typed ("https://www.Example.com/shop") → its host
 *  ("www.example.com"), or null if it isn't one. */
export function normalizeDomain(input: string): string | null {
	const host = input
		.trim()
		.toLowerCase()
		.replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
		.split(/[/?#:]/)[0];
	return /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)
		? host
		: null;
}

// ── Price calculation ────────────────────────────────────────────────────────
//
// One ladder for every typeface (2026-12-02, at the user's request — "ブランド全体で
// 共通にしよう"), the same whatever the family's size: a style on its own pays the
// rate; the Essentials (PackageDef.essentials) take 30% off, and what lies between
// is in even steps (see ladderRate); the Complete Collection takes 50% off, and it
// alone carries the variable font (the user's: "Completeの付加価値はVF"). The
// steps depend on the package's own Essentials count, not on a fraction of the
// family, so a seven-style and a twenty-style family read alike.

/** The style count the ladder's discount starts at. */
export const LADDER_FROM = 3;
export const ESSENTIALS_DISCOUNT = 0.3;
export const COMPLETE_DISCOUNT = 0.5;

/** What the Complete Collection has that nothing short of it does. */
export const COMPLETE_EXTRA = 'Includes the variable font';
export const COMPLETE_EXTRA_JA = 'バリアブルフォント付き';

/** The second of a weight/italic pair costs half (2026-12-02, after Edito Type's
 *  license page, at the user's request): pick the Regular and its Italic is half
 *  price, and the other way round. */
export const PAIR_DISCOUNT = 0.5;

/** A style count, or the styles themselves (which also lets weight/italic pairs
 *  count). */
export type StyleSelection = number | string[];

const countOf = (styles: StyleSelection) => (Array.isArray(styles) ? styles.length : styles);

/** How many weights have both their upright and their italic in `styles`. */
function pairsIn(pkg: PackageDef, styles: StyleSelection): number {
	if (!pkg.italic || !Array.isArray(styles)) return 0;
	const set = new Set(styles);
	return styles.filter((s) => !isItalicStyle(s) && set.has(s + ITALIC_SUFFIX)).length;
}

// The discount rate falls as styles are added (2026-12-02, the user's request —
// "選択していくと、どんどん単価が落ちていくのがわかる"): from nothing at one style,
// in even steps to the Essentials' 30% at the Essentials' count, then in even
// steps to the Complete Collection's 50% at the whole family. A family with no
// Essentials has no steps in between.
export function ladderRate(pkg: PackageDef, styleCount: number): number {
	const total = pkg.styles?.length ?? 0;
	if (total === 0 || styleCount <= 0) return 0;
	if (styleCount >= total) return COMPLETE_DISCOUNT;
	const essentials = pkg.essentials?.length ?? 0;
	if (essentials < 2 || essentials >= total) return 0;
	// Two styles pay in full; the discount starts with the third (2026-12-12, the
	// user's request — "Single Stylesは2スタイルでは割引されないように。3スタイルから").
	// A package whose Essentials are fewer than that keeps its own.
	if (styleCount < LADDER_FROM && styleCount < essentials) return 0;
	if (styleCount <= essentials) return (ESSENTIALS_DISCOUNT * (styleCount - 1)) / (essentials - 1);
	return (
		ESSENTIALS_DISCOUNT +
		((COMPLETE_DISCOUNT - ESSENTIALS_DISCOUNT) * (styleCount - essentials)) / (total - essentials)
	);
}

// The discount rate for a given package × selection: the steeper of the ladder and
// what the pairs come to (they don't stack, so a package's own rates stay what
// they were set to).
function discountRateFor(pkg: PackageDef, styles: StyleSelection): number {
	const count = countOf(styles);
	if (count <= 0) return 0;
	const pairRate = (PAIR_DISCOUNT * pairsIn(pkg, styles)) / count;
	return Math.max(ladderRate(pkg, count), pairRate);
}

// The part of a price that doesn't follow the styles: the fixed toppings (the
// logo), once for the license.
function fixedEur(pkg: PackageDef, tierIndex: number, uses: Use[]): number {
	const rate = getTierDef(tierIndex)?.perStyleEur;
	if (!rate || pkg.licensing !== 'toppings') return 0;
	return roundTen(rate * usesRatio(uses, true)) + usesFlatEur(uses);
}

// Gross EUR for a given package × tier × selected styles (× the toppings, for a
// package sold with them), before any volume discount — the "was" price shown
// struck through when a discount applies. Returns null for the Global tier (no
// self-serve rate).
export function computeGrossEur(
	pkg: PackageDef,
	tierIndex: number,
	styles: StyleSelection,
	uses: Use[] = []
): Price {
	const tier = getTierDef(tierIndex);
	const styleCount = countOf(styles);
	if (!tier || tier.perStyleEur === null || styleCount <= 0) return null;
	const perStyle = pkg.licensing === 'toppings' ? 1 + usesRatio(uses) : 1;
	return roundTen(tier.perStyleEur * perStyle * styleCount) + fixedEur(pkg, tierIndex, uses);
}

// Final EUR — the styles' gross price reduced by whichever discount the
// selection qualifies for (see discountRateFor), plus the fixed toppings, which
// no discount touches.
export function computeEur(
	pkg: PackageDef,
	tierIndex: number,
	styles: StyleSelection,
	uses: Use[] = []
): Price {
	const gross = computeGrossEur(pkg, tierIndex, styles, uses);
	if (gross === null) return null;
	const fixed = fixedEur(pkg, tierIndex, uses);
	const rate = discountRateFor(pkg, styles);
	return rate > 0 ? roundTen((gross - fixed) * (1 - rate)) + fixed : gross;
}

export function getPrice(
	pkg: PackageDef,
	tierIndex: number,
	styles: StyleSelection,
	uses: Use[] = []
): Price {
	return computeEur(pkg, tierIndex, styles, uses);
}

export function getGrossPrice(
	pkg: PackageDef,
	tierIndex: number,
	styles: StyleSelection,
	uses: Use[] = []
): Price {
	return computeGrossEur(pkg, tierIndex, styles, uses);
}

// The per-style rate alone (no count, no discount) — what Step 1's intake
// preview shows, since it resolves a tier before Step 3 has picked any
// styles yet.
export function getPerStylePrice(tierIndex: number): Price {
	return getTierDef(tierIndex)?.perStyleEur ?? null;
}

// ── Project / Client License ─────────────────────────────────────────────────
// Retired from checkout 2026-11-06: a client's logo, web … are now toppings
// (see TOPPINGS). These stay only for /licensing, until that page's copy is
// rewritten for the new licences.
// Flat-priced, single-brand-scoped licence for a design studio or agency
// buying on behalf of one client. Full scope (desktop/web/app/broadcast) like
// Team-and-above, but restricted to one named brand identity — not
// transferable to the buyer's other projects or clients. Priced independent
// of both the agency's own tier and the client's company size: a narrower
// product, not a discount off either. Unaffected by the per-style pricing
// above — always this one flat number, whatever the client wants delivered.
export const PROJECT_LICENSE_EUR = 600;
export const PROJECT_LICENSE_LABEL = 'Project License';
export const PROJECT_LICENSE_BLURB =
	'For a studio or agency buying on behalf of one client. Full commercial use, scoped to a single brand identity — not a company-wide licence.';

// ── Flat package list for the Select Fonts section ───────────────────────────

// IDs excluded from the "Select Fonts" flat listing
const EXCLUDED_FROM_FLAT: string[] = [];

export interface FlatPackage extends PackageDef {
	typefaceSlug: TypefaceSlug;
}

/** Returns all purchasable packages across typefaces in display order, excluding single-weight. */
export function getFlatPackages(): FlatPackage[] {
	const result: FlatPackage[] = [];
	for (const tf of TYPEFACE_PRICING) {
		for (const pkg of tf.packages) {
			if (!EXCLUDED_FROM_FLAT.includes(pkg.id)) {
				result.push({ ...pkg, typefaceSlug: tf.slug });
			}
		}
	}
	return result;
}

// ── Checkout form encoding ───────────────────────────────────────────────────
// An order can hold several typefaces (2026-11-05), each with its own styles,
// so a selected style travels as "<packageId>:<style>" — the page writes it,
// the checkout action reads it back (see $lib/server/checkout-order).

export const STYLE_FIELD_SEPARATOR = ':';

export function encodeStyleField(packageId: string, style: string): string {
	return `${packageId}${STYLE_FIELD_SEPARATOR}${style}`;
}

/** A value without a separator is the pre-multi-typeface form: no package. */
export function decodeStyleField(value: string): { packageId: string | null; style: string } {
	const at = value.indexOf(STYLE_FIELD_SEPARATOR);
	if (at < 0) return { packageId: null, style: value };
	return { packageId: value.slice(0, at), style: value.slice(at + 1) };
}
