<!-- Typeface page. Third pass, 2026-12-08: the styles-one-line-each list is gone
     ("VersaillesからChambéryまでのはいらない"); that dark band is now the name,
     animated (NameMotion), over a long text (designNotes.ts) in the Regular. The
     introduction is at least a screen tall, and the rules on dark are fainter.

     Order set by the user, 2026-12-08 (second pass), band by band:
     name; introduction (the earlier one: style list, description and spec lines to
     the right); on dark, the styles one line each and the concept text as a Regular
     tester; on paper, the animated setting (SpecimenStage); on dark again, Bold,
     Medium and Regular specimens; a 16:9 slider the width of the screen; the Type
     Tester's weight rows; OpenType features; Glyph Overview; Information; buy; the other typefaces.
     The Header has no ground of its own here, as on the rest of the site. The
     notes below about a Header that took each band's colour no longer hold.

     First pass the same day: reorganised, at the user's request ("カラーなど設定して、
     シンプルに見やすく書体紹介する" / "今は少しごちゃごちゃしすぎてる"), after
     peregrinstudio.com/work/ashcroft: the page is a run of full-width bands in the
     typeface's four colours (typefaces.ts `palette`, [data-tone] below), one thing to
     a band: name, introduction, the styles one line each, specimens, Type Tester,
     glyphs, information, buy. The Header takes the colour of the band under it.
     Earlier history follows.

     Top of the page redone 2026-10-30, at the user's request, after
     Kontrapunkt Type's typeface pages (type.kontrapunkt.com): the name, with
     the "PF" prefix dropped, as wide as the page; a rule; then the spec lines
     (two columns) and the description (the wider column); a Buy pill fixed at
     the bottom of the screen (centred on SP, bottom right on PC — Klim's "Buy
     fonts" made a fixture, 2026-11-05) that opens that typeface's purchase. The colour band with the classification headline
     that stood here (Figma node 12:127, "ogast", file UEy0lKKtgP8jN4x2DWZUOB)
     is gone — the classification is a spec line now. What follows (the
     gallery, Type Tester, weights …) is unchanged. A placeholder (Maxica, Quad
     Sans: not finished) stops after the Type Tester. The gallery
     tiles still take their colours from the `homeSection` data the home
     page's typeface section uses (typefaces.ts), so the two never disagree.

     Figma's three gallery photos are borrowed mockup shots of unrelated
     type ("Aska"/"Saffron" proof sheets — checked during research) and no
     typeface here has application photography of its own yet, so the three
     blocks render as solid colour + real typographic content (the user's
     own fallback plan): a large glyph, the wght-sweep video where one
     exists (Norma) or the tagline set in the face's lightest weight, and
     the A–Z/a–z specimen proof. Real photography drops into the same three
     slots when it exists. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { dragScroll } from '$lib/actions/dragScroll';
	import { fitText } from '$lib/actions/fitText';
	import { playInView } from '$lib/actions/playInView';
	import { filmCanvas } from '$lib/actions/filmCanvas';
	import { CATHEDRAL_MARK } from '$lib/data/cathedralMark.js';
	import TitleOutline from '$lib/components/fonts/TitleOutline.svelte';
	import { TITLE_PATHS } from '$lib/data/titlePaths.js';
	import GlyphSet from '$lib/components/fonts/GlyphSet.svelte';
	import GlyphShowcase from '$lib/components/fonts/GlyphShowcase.svelte';
	import GlyphOverview from '$lib/components/fonts/GlyphOverview.svelte';
	import SpecimenTester from '$lib/components/fonts/SpecimenTester.svelte';
	import {
		WEIGHT_ROW_SIZE_DEFAULT_DESKTOP,
		WEIGHT_ROW_SIZE_DEFAULT_MOBILE
	} from '$lib/components/TypeTester/presets.js';
	import SpecimenStage from '$lib/components/fonts/SpecimenStage.svelte';
	import Slider from '$lib/components/fonts/Slider.svelte';
	import FeatureTiles from '$lib/components/fonts/FeatureTiles.svelte';
	import RelatedTypefaces from '$lib/components/fonts/RelatedTypefaces.svelte';
	import { TYPEFACE_PAGES } from '$lib/data/typefacePages.js';
	import { SPECIMEN_PATHS } from '$lib/data/specimenPaths.js';
	import NameMotion from '$lib/components/fonts/NameMotion.svelte';
	import { NAME_PATHS } from '$lib/data/namePaths.js';
	import { DESIGN_NOTES } from '$lib/data/designNotes.js';
	import FontInformation from '$lib/components/fonts/FontInformation.svelte';
	import {
		getPackage,
		packageStage,
		stageFactor,
		STAGE_LABELS,
		STAGE_LABELS_JA
	} from '$lib/data/pricing.js';
	import type { TypefaceSlug } from '$lib/data/pricing.js';
	import { DEFAULT_PALETTE, displayName, displayNameAsSet, isListed } from '$lib/data/typefaces.js';
	import { worksFor } from '$lib/data/works.js';
	import type { GalleryItem } from '$lib/data/typefaces.js';
	import type { PageData } from './$types.js';
	import T from '$lib/components/T.svelte';
	import { t, type Translated } from '$lib/state/lang.svelte';

	let { data }: { data: PageData } = $props();

	// Gallery block A cycles through the glyphs instead of showing one fixed
	// one (2026-09, at the user's request — "1つ目のaとなってるのは、A-zまで
	// 切り替わるアニメーションにして"), and since 2026-10 runs on past the caps
	// into lowercase and then the figures ("大文字のあと小文字・数字と続いて
	// ほしい"): A-Z, a-z, 0-9, then round again. GLYPHS rather than
	// tf.glyphOrder or similar: this is a generic showcase of the basic
	// Latin set, not tied to any per-typeface data (every face here ships all
	// 62).
	const range = (from: string, to: string) =>
		Array.from({ length: to.charCodeAt(0) - from.charCodeAt(0) + 1 }, (_, i) =>
			String.fromCharCode(from.charCodeAt(0) + i)
		);
	const GLYPHS = [...range('A', 'Z'), ...range('a', 'z'), ...range('0', '9')];
	// A hard, fast cut (2026-10, at the user's request — "ふわっとfadeをかける
	// のではなく、無骨に早めに切り替わる"): 160ms a glyph, so the full 62 take
	// about 10s. It was 900ms with a 0.3s fade-in.
	const GALLERY_LETTER_INTERVAL = 160;
	let galleryLetterIndex = $state(0);

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const id = setInterval(() => {
			galleryLetterIndex = (galleryLetterIndex + 1) % GLYPHS.length;
		}, GALLERY_LETTER_INTERVAL);
		return () => clearInterval(id);
	});

	// On a phone held upright the Header and the Buy pill stay hidden while the
	// name draws itself (CSS below, ~2.4s) and come back after. Touching or
	// scrolling the page brings them back at once: someone who reaches for the
	// page is not waiting for the show.
	onMount(() => {
		const intro = window.matchMedia(
			'(max-width: 767.98px) and (orientation: portrait) and (prefers-reduced-motion: no-preference)'
		).matches;
		if (!intro) return;
		const root = document.documentElement;
		const events = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
		const skip = () => root.classList.add('title-intro-skip');
		for (const e of events) window.addEventListener(e, skip, { passive: true, once: true });
		return () => {
			for (const e of events) window.removeEventListener(e, skip);
			root.classList.remove('title-intro-skip');
		};
	});

	// The pill goes once the Glyph Overview is behind (2026-12-11, at the user's
	// request — "Coming Soonや購入ボタンはGlyph Overviewセクションが終わったら非表示
	// になるように"): when that band's foot has risen past the foot of the screen.
	// A page without the overview keeps it until the buy block comes in.
	let pillGone = $state(false);
	/** The page's top film, once mounted (the canvas that draws the wordmark over it needs it). */
	let filmEl = $state<HTMLVideoElement>();
	onMount(() => {
		const update = () => {
			const glyphs = document.getElementById('glyphs');
			const end = glyphs
				? glyphs.getBoundingClientRect().bottom
				: (document.getElementById('buy')?.getBoundingClientRect().top ?? Infinity);
			pillGone = end < window.innerHeight;
		};
		update();
		window.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update);
		return () => {
			window.removeEventListener('scroll', update);
			window.removeEventListener('resize', update);
		};
	});

	// Use $derived so these stay reactive if data changes on navigation
	const tf = $derived(data.typeface);
	const isAvailable = $derived(tf.status === 'available');
	// What /buy can sell of it: a package in the pricing table, for a listed
	// typeface (2026-12-11: the PARADISE families are on sale while in
	// development; an unlisted one such as Maxa or Humorist is not).
	const buyPackage = $derived(getPackage(tf.slug as TypefaceSlug, `${tf.slug}-complete`));
	const canBuy = $derived(buyPackage !== undefined && isListed(tf));
	// The purchase opens on this typeface (/buy?font=<slug>).
	const buyHref = $derived(`${resolve('/buy')}?font=${tf.slug}`);
	// Same "from" price as the /fonts catalogue's own fromPrice() — the
	// first tier's (Duo) per-style rate, not the full-collection price — at the
	// stage the family is at (early access costs its stage's share).
	const fromPriceEur = $derived(
		buyPackage ? Math.round(buyPackage.baseEur * stageFactor(buyPackage)) : null
	);
	const stageNote = $derived<Translated | null>(
		buyPackage && stageFactor(buyPackage) < 1
			? {
					en: `${STAGE_LABELS[packageStage(buyPackage)]}${buyPackage.version ? ` v${buyPackage.version}` : ''} — the price rises as the family is completed; every update is yours for good.`,
					ja: `${STAGE_LABELS_JA[packageStage(buyPackage)]}${buyPackage.version ? ` v${buyPackage.version}` : ''} — ファミリーの完成に合わせて価格が上がります。今後のアップデートはすべて無償で受け取れます。`
				}
			: null
	);
	// The buy block's price line, in each language.
	const priceLine = $derived.by<Translated>(() => {
		const toppings = buyPackage?.licensing === 'toppings';
		if (fromPriceEur === null) {
			return {
				en: `Price on request${toppings ? ' a style · pay once, every update yours for good' : ' · pay once, every license included'}`,
				ja: `価格はお問い合わせください${toppings ? ' · 買い切りで、今後のアップデートも無償' : ' · 買い切り、すべてのライセンス込み'}`
			};
		}
		return toppings
			? {
					en: `From €${fromPriceEur} a style · pay once, every update yours for good`,
					ja: `1スタイル€${fromPriceEur}から · 買い切りで、今後のアップデートも無償`
				}
			: {
					en: `From €${fromPriceEur} · pay once, every license included`,
					ja: `€${fromPriceEur}から · 買い切り、すべてのライセンス込み`
				};
	});
	// Humorist (Ango) only has 52 letters and no OpenType features drawn yet —
	// Glyph set / Beyond A-Z / OpenType below are swapped for a plain
	// sample-text block on its page (see the {#if isHumorist} further down).
	const isHumorist = $derived(tf.slug === 'tf-humorist');

	// The big name at the top: the prefix dropped, set at the face's own
	// display weight (400 where it has none).
	const nameWeight = $derived(tf.specimenWeight ?? 400);
	// …as the home panel sets it (Humorist in capitals), unless the typeface
	// sets its page title apart.
	const titleText = $derived(tf.pageTitle ?? displayNameAsSet(tf));
	const titleWeight = $derived(tf.pageTitleWeight ?? nameWeight);
	// The name as outlines for the opening path animation, where the build
	// has them (scripts/build_title_paths.py); else the plain text below.
	const titlePath = $derived(tf.pageTitle ? undefined : TITLE_PATHS[tf.slug]);

	// The Type Tester's default size on a desktop screen (Humorist since
	// 2026-10-30; the placeholders follow it).
	const TESTER_SIZE_DESKTOP = 160;

	// What the Type Tester sets. A placeholder has no drawings of its own — it
	// borrows a face (see fontFamily in typefaces.ts) — so listing that face's
	// whole weight range would pass it off as the placeholder's. One row, at
	// the weight the name above is set in, and no more.
	const testerWeights = $derived(
		tf.placeholder && !tf.weightMenu
			? tf.weights.filter((w) => w.axisValue === nameWeight).slice(0, 1)
			: tf.weights
	);

	// A tester to each weight; ahead of them, for a face without a specimen of its
	// own below (TYPEFACE_PAGES), the lines set out for it in typefaces.ts.
	const testerRows = $derived([
		...(TYPEFACE_PAGES[tf.slug] ? [] : (tf.testerLines ?? [])).map((l) => ({
			text: l.text,
			wght: l.wght,
			sizeDesktop: l.sizeDesktop,
			sizeMobile: l.sizeMobile,
			lineHeight: l.lineHeight,
			tracking: l.letterSpacing ?? 0,
			columns: l.columns ?? 1,
			align: l.align ?? ('center' as const)
		})),
		...testerWeights.map((w, i) => ({
			text: tf.defaultTexts[i % tf.defaultTexts.length],
			wght: w.axisValue,
			sizeDesktop:
				tf.testerRowSizeDesktop ??
				(isHumorist || tf.placeholder
					? TESTER_SIZE_DESKTOP
					: tf.slug === 'norma'
						? 36
						: WEIGHT_ROW_SIZE_DEFAULT_DESKTOP),
			sizeMobile:
				tf.testerRowSizeMobile ?? (tf.slug === 'norma' ? 24 : WEIGHT_ROW_SIZE_DEFAULT_MOBILE),
			lineHeight: 1,
			tracking: 0,
			columns: 1,
			align: 'center' as const
		}))
	]);

	// The case studies that show this typeface (Works), linked under the spec
	// lines (2026-12-01, the PARADISE coinage).
	const works = $derived(worksFor(tf.slug));

	// The labels of the spec lines and the Information section, and the status
	// values, in each language.
	const L = {
		name: { en: 'Name', ja: '書体名' },
		classification: { en: 'Classification', ja: '分類' },
		collection: { en: 'Collection', ja: 'コレクション' },
		styles: { en: 'Styles', ja: 'スタイル' },
		status: { en: 'Status', ja: 'ステータス' },
		available: { en: 'Available', ja: '販売中' },
		inDevelopment: { en: 'In development', ja: '開発中' },
		release: { en: 'Release', ja: 'リリース' },
		formats: { en: 'Formats', ja: 'フォーマット' },
		glyphs: { en: 'Glyphs', ja: 'グリフ数' },
		languages: { en: 'Languages', ja: '対応言語数' },
		weights: { en: 'Weights', ja: 'ウェイト数' },
		design: { en: 'Design', ja: 'デザイン' }
	} satisfies Record<string, Translated>;
	/** Label, value (a name or number stays as it is), and a link where there is one. */
	type SpecLine = [Translated, string | Translated, string?];

	// The spec lines, in two columns. Only what the data holds: a line with
	// nothing behind it is left out, never filled in. Styles are upright only
	// (no italics are drawn).
	const specColumns = $derived.by(() => {
		// A third item, where there is one, links the value.
		const a: SpecLine[] = [[L.name, tf.name]];
		if (tf.category) a.push([L.classification, tf.category]);
		// The collection, linked to the page that compares its families (2026-12-11).
		if (tf.superFamily) a.push([L.collection, tf.superFamily.name, tf.superFamily.href]);
		// A placeholder with its own particulars (Gigi Sans) has real styles too.
		if (!tf.placeholder || tf.info)
			a.push([
				L.styles,
				{ en: `${tf.weights.length} upright`, ja: `${tf.weights.length}スタイル（正体）` }
			]);
		a.push([L.status, isAvailable ? L.available : L.inDevelopment]);
		const b: SpecLine[] = [];
		// No designer line up top (2026-12-11, at the user's request — "designer
		// takumi isobeはtopの詳細情報からは消してほしい。designerという項目ごと");
		// the Information section below still names the design.
		if (tf.info) {
			b.push([L.release, tf.info.release]);
			b.push([L.formats, tf.info.formats]);
			b.push([L.glyphs, tf.info.glyphs]);
			b.push([L.languages, tf.info.languages]);
		}
		return [a, b];
	});

	// Information section, first column: label over value. Only what the data
	// holds (the same facts as the spec lines up top).
	const informationDetails = $derived.by(() => {
		const d: [Translated, string][] = [];
		if (tf.category) d.push([L.classification, tf.category]);
		if (tf.superFamily) d.push([L.collection, tf.superFamily.name]);
		d.push([L.weights, String(tf.weights.length)]);
		if (tf.info) {
			d.push([L.glyphs, tf.info.glyphs]);
			d.push([L.formats, tf.info.formats]);
			d.push([L.release, tf.info.release]);
			// The designer last (2026-12-11, at the user's request — "Informationの
			// 方のDesignは優先度落として下の方に").
			d.push([L.design, tf.info.design]);
		}
		return d;
	});

	const palette = $derived(tf.palette ?? DEFAULT_PALETTE);
	// Whether the weights are the face's own to speak of. Not for a placeholder with
	// none to choose from: it borrows a face.
	const showWeights = $derived(!tf.placeholder || tf.weightMenu !== undefined);

	// The page's colours also go on <html>, for the Footer, which sits outside
	// <main>.
	$effect(() => {
		const root = document.documentElement;
		const vars = {
			'--tf-ink': palette.ink,
			'--tf-paper': palette.paper,
			'--tf-accent': palette.accent,
			'--tf-stone': palette.stone,
			'--tf-on-accent': palette.onAccent,
			'--tf-highlight': palette.highlight ?? palette.paper,
			'--tf-band': palette.band ?? palette.ink,
			'--tf-on-band': palette.onBand ?? palette.paper
		};
		for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value);
		root.dataset.tfPage = '';
		return () => {
			delete root.dataset.tfPage;
			for (const name of Object.keys(vars)) root.style.removeProperty(name);
		};
	});

	// The lower bands' own words and pictures, and the animated setting.
	const content = $derived(TYPEFACE_PAGES[tf.slug]);
	const setting = $derived(SPECIMEN_PATHS[tf.slug]);
	const weightCalled = (name: string, fallback: number) =>
		tf.weights.find((w) => new RegExp(`(^| )${name}$`).test(w.word ?? w.label))?.axisValue ?? fallback;
	// The three specimens' weights: Medium, Regular, Light, centred, on every face
	// unless the page says otherwise (2026-12-11, at the user's request — "全書体で
	// 大見出し、小見出し、本文をBold, Medium, Regularとしていた箇所だけど、Medium,
	// Regular, Lightとして、全てcenter表示で"; Bold, Medium, Regular, left until then).
	const SPECIMEN_WORDS = [
		['Medium', 500],
		['Regular', 400],
		['Light', 300]
	] as const;
	const specimenWeights = $derived(
		SPECIMEN_WORDS.map(([word, fallback], i) =>
			weightCalled(content?.specimens?.weights[i] ?? word, fallback)
		)
	);
	const specimenAlign = $derived(content?.specimens?.align ?? 'center');
	// The name that is animated, and the long text under it.
	const nameSetting = $derived(NAME_PATHS[tf.slug]);
	const notes = $derived(DESIGN_NOTES[tf.slug]);

	// Every visible typeface defines homeSection today; the fallback keeps a
	// typeface without one rendering sensibly rather than throwing.
	const hero = $derived(
		tf.homeSection ?? {
			panelBg: tf.theme.bg,
			panelFg: tf.theme.fg,
			blockBg: tf.theme.bg,
			blockFg: tf.theme.fg,
			galleryBg: undefined,
			galleryFg: undefined,
			glyph: 'a',
			headline: tf.classification,
			headlineWeight: 400
		}
	);
	const lightestWeight = $derived(tf.weights[0]?.axisValue ?? 300);
	// The page's own text (description, spec lines, the Type Tester's heading
	// and notes) is set in this typeface at its "Regular" — 400 on most scales,
	// 450 on Humorist's. The site's body weights (260/320) read thin in a
	// typeface with a real weight axis (2026-11-05, at the user's request).
	const regularWeight = $derived(tf.weights.find((w) => /(^| )Regular$/.test(w.word ?? w.label))?.axisValue ?? 400);

	// The gallery, left to right — the typeface's own list, else the default
	// three (glyphs, then the video or the tagline, then the specimen).
	const galleryItems = $derived<GalleryItem[]>(
		tf.gallery ?? [
			{ kind: 'glyphs' },
			tf.heroVideo ? { kind: 'video' } : { kind: 'tagline' },
			{ kind: 'specimen' }
		]
	);
	const firstImageIndex = $derived(galleryItems.findIndex((g) => g.kind === 'image'));
</script>

<svelte:head>
	<title>{tf.name} — Paradise Type</title>
	<meta
		name="description"
		content={t({
			en: `${tf.name} — ${tf.category} by Paradise Type. ${tf.tagline}`,
			ja: `${tf.name} — Paradise Typeの書体（${tf.category ?? ''}）。${isAvailable ? '' : '現在開発中です。'}`
		})}
	/>
	{#if tf.unlisted}
		<!-- Reachable at its address for review, kept out of search engines. -->
		<meta name="robots" content="noindex, nofollow" />
	{/if}
</svelte:head>

<main
	class="FontDetail"
	data-dark-lettering={palette.onBand ? '' : undefined}
	style:--description-weight={tf.descriptionWeight}
	style="--type-font: '{tf.fontFamily}'; --page-regular: {regularWeight}; --panel-bg: {hero.panelBg}; --panel-fg: {hero.panelFg}; --block-bg: {hero.blockBg}; --block-fg: {hero.blockFg}; --tile-bg: {hero.galleryBg ??
		hero.panelBg}; --tile-fg: {hero.galleryFg ?? hero.panelFg}; --tf-ink: {palette.ink}; --tf-paper: {palette.paper}; --tf-accent: {palette.accent}; --tf-stone: {palette.stone}; --tf-on-accent: {palette.onAccent}; --tf-highlight: {palette.highlight ??
		palette.paper}; --tf-band: {palette.band ?? palette.ink}; --tf-on-band: {palette.onBand ??
		palette.paper};"
>
	<!-- The name, prefix dropped, as wide as the page (see fitText). The h1
	     says the full name to a screen reader. -->
	{#if content?.top}
		<!-- The first screen is a film or a picture (the page's `top`), the whole
		     screen tall, with the name in it. The h1 stays for screen readers. -->
		{@const top = content.top}
		<section class="FontTop" aria-label={tf.name} data-tone="ink">
			<h1 class="sr-only">{tf.name}</h1>
			{#if top.kind === 'video'}
				<video
					class="FontTop__media"
					src={top.src}
					poster={top.poster}
					width={top.width}
					height={top.height}
					muted
					loop
					playsinline
					preload="none"
					disablepictureinpicture
					aria-label={t({ en: top.alt, ja: top.altJa })}
					use:playInView
					bind:this={filmEl}
				></video>
				{#if top.mark && filmEl}
					<!-- The film and the wordmark, drawn together frame by frame, so the
					     wordmark's colour changes on the very frame of each cut
					     (filmCanvas). The <video> beneath keeps playing. -->
					<canvas
						class="FontTop__canvas"
						aria-hidden="true"
						use:filmCanvas={{
							video: filmEl,
							colors: top.mark.colors,
							step: top.mark.step,
							d: CATHEDRAL_MARK.d,
							box: CATHEDRAL_MARK.box,
							widthRatio: top.mark.width,
							widthRatioPhone: top.mark.widthPhone,
							poster: top.poster
						}}
					></canvas>
				{/if}
			{:else}
				<img
					class="FontTop__media"
					src={top.src}
					width={top.width}
					height={top.height}
					alt={t({ en: top.alt, ja: top.altJa })}
					fetchpriority="high"
					decoding="async"
				/>
			{/if}
			<!-- Declares the band's colours so the Header takes white over the film
			     (over a bare video it blends, which reads poorly on a light cut);
			     a soft shade at the top keeps it legible. -->
			<div class="FontTop__veil" data-tone="ink" aria-hidden="true"></div>
		</section>
	{:else}
		<section class="FontTitle" aria-label={tf.name} data-tone="ink">
			<h1 class="FontTitle__name" class:FontTitle__name--outline={titlePath} aria-label={tf.name}>
				{#if titlePath}
					{#key tf.slug}
						<TitleOutline path={titlePath} />
					{/key}
				{:else}
					<span
						class="FontTitle__text"
						use:fitText={tf.slug}
						style="font-variation-settings: 'wght' {titleWeight}; font-weight: {titleWeight};"
						>{titleText}</span
					>
				{/if}
			</h1>
			<p class="FontTitle__meta">
				<T
					en="{tf.category ?? ''}{showWeights ? ` · ${tf.weights.length} weights` : ''}{isAvailable
						? ''
						: ' · In development'}"
					ja="{tf.category ?? ''}{showWeights ? ` · ${tf.weights.length}ウェイト` : ''}{isAvailable
						? ''
						: ' · 開発中'}"
				/>
			</p>
		</section>
	{/if}

	<!-- Styles, each set in itself at its own weight (Kontrapunkt Type's
	     "KP Duo Sans Light, Italic ..." list); upright only. -->
	{#snippet styles(under = false)}
		<ul
			class="FontStyles"
			class:FontStyles--under={under}
			aria-label={t({ en: 'Styles', ja: 'スタイル' })}
		>
			{#each tf.weights as w (w.id)}
				<li
					class="FontStyles__item"
					style="font-variation-settings: 'wght' {w.axisValue}; font-weight: {w.axisValue};"
				>
					{tf.name}
					{w.label}
				</li>
			{/each}
		</ul>
	{/snippet}

	<!-- The slides, the width of the screen, and the line under them. Straight
	     after the intro, on every page (2026-12-12, "それは全書体共通で"). -->
	{#snippet slideshow()}
		{#if content?.slides.length}
			<Slider
				slides={content.slides}
				label={t({ en: `${tf.name} in use`, ja: `${tf.name}の使用例` })}
			/>
		{/if}
		<!-- The line under the slides (`slidesNote`, "Concept work. ...") is not shown
		     (2026-12-12, "Concept work~~~などの文章は無くして"); the text stays in the data. -->
	{/snippet}

	<!-- Spec lines (two columns) and the description, under a rule -->
	<section
		class="FontIntro"
		aria-label={t({ en: `About ${tf.name}`, ja: `${tf.name}について` })}
		data-tone="paper"
	>
		<div class="FontIntro__cols">
			{#if !tf.placeholder || tf.styleList}
				<!-- Top left, across the first two columns -->
				{@render styles()}
			{/if}

			<div class="FontIntro__text">
				{#if !tf.placeholder}
					<p class="FontIntro__tagline">{tf.tagline}</p>
				{/if}
				<p
					class="FontIntro__description"
					class:en={tf.descriptionFr}
					class:has-ja={tf.descriptionJa}
				>{tf.description}</p>
				{#if tf.descriptionFr}
					<p class="FontIntro__description fr" lang="fr">{tf.descriptionFr}</p>
				{/if}
				{#if tf.descriptionJa}
					<p class="FontIntro__description ja" lang="ja">{tf.descriptionJa}</p>
				{/if}

				{#if tf.styleListUnder}
					{@render styles(true)}
				{/if}

				<!-- The spec lines, under the description -->
				<div class="FontSpecs">
					{#each specColumns as column, ci (ci)}
						<dl class="FontSpec" aria-label={t({ en: 'Information', ja: '書体情報' })}>
							{#each column as [label, value, href] (label.en)}
								<div class="FontSpec__line">
									<dt><T en="{label.en}:" ja="{label.ja}：" /></dt>
									<dd>
										{#if href}<a class="FontWorks__link" {href}>{value}</a>{:else if typeof value === 'string'}{value}{:else}<T
												{...value}
											/>{/if}
									</dd>
								</div>
							{/each}
							{#if ci === 1 && tf.info?.note}
								<p class="FontSpec__note">{tf.info.note}</p>
							{/if}
						</dl>
					{/each}
				</div>
				{#if works.length}
					<dl class="FontSpec FontWorks" aria-label={t({ en: 'Case studies', ja: '事例' })}>
						{#each works as w (w.slug)}
							<div class="FontSpec__line">
								<dt><T en="Case study:" ja="事例：" /></dt>
								<dd>
									<a class="FontWorks__link" href={resolve('/works/[slug]', { slug: w.slug })}
										>{w.title}</a
									>
								</dd>
							</div>
						{/each}
					</dl>
				{/if}
			</div>
		</div>

		{#if !tf.placeholder && !content}
			<!-- The gallery: one strip, scrolling sideways when its items don't fit
		     (Figma: three tiles, 306 / 489 / 489 wide, all 391 tall — that is
		     what an untouched typeface still gets). It has to be reachable from
		     the keyboard (focusable, then arrow keys scroll it), hence the
		     tabindex on a non-interactive group. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div
				class="FontGallery"
				role="group"
				aria-label={t({
					en: `${tf.name} — scroll sideways for more`,
					ja: `${tf.name}（横にスクロールして続きを表示）`
				})}
				tabindex="0"
				use:dragScroll
			>
				{#each galleryItems as item, i (i)}
					{#if item.kind === 'glyphs'}
						<div class="FontGallery__block FontGallery__block--glyphs">
							<!-- .FontDetail :global(*) already forces --type-font onto every
						     descendant (see this file's own font-family rule) — no need to
						     restate it here. -->
							<span class="FontGallery__glyph FontGallery__glyph--cycle"
								>{GLYPHS[galleryLetterIndex]}</span
							>
						</div>
					{:else if item.kind === 'image'}
						<!-- Only the first picture is lazy: one clipped by the sideways
					     scroller never counts as near the viewport, so a lazy later
					     one would stay blank until it was already swiped into view.
					     The rest load up front at low priority. -->
						<img
							class="FontGallery__image"
							src={item.src}
							alt={item.alt}
							width={item.width}
							height={item.height}
							draggable="false"
							loading={i === firstImageIndex ? 'lazy' : 'eager'}
							fetchpriority={i === firstImageIndex ? undefined : 'low'}
							decoding="async"
						/>
					{:else if item.kind === 'video' && tf.heroVideo}
						<div
							class="FontGallery__block FontGallery__block--wide FontGallery__block--b has-video"
						>
							<video
								class="FontGallery__video"
								src={tf.heroVideo}
								muted
								loop
								autoplay
								playsinline
								preload="auto"
								disablepictureinpicture
								aria-label={t({
									en: `${tf.name} variable weight axis specimen`,
									ja: `${tf.name}のウェイト軸の見本`
								})}
							></video>
						</div>
					{:else if item.kind === 'tagline'}
						<div class="FontGallery__block FontGallery__block--wide FontGallery__block--b">
							<p
								class="FontGallery__tagline"
								style="font-variation-settings: 'wght' {lightestWeight}; font-weight: {lightestWeight};"
							>
								{tf.tagline}
							</p>
						</div>
					{:else if item.kind === 'specimen'}
						<div class="FontGallery__block FontGallery__block--wide FontGallery__block--c">
							{#if tf.specimen}
								<p class="FontGallery__specimen">
									{#each tf.specimen as line (line)}
										<span class="FontGallery__specimen-line">{line}</span>
									{/each}
								</p>
							{:else}
								<span class="FontGallery__glyph">{tf.name}</span>
							{/if}
						</div>
					{/if}
				{/each}
			</div>
		{/if}
	</section>

	{#if content}
		{#key tf.slug}
			{@render slideshow()}
		{/key}
	{/if}

	<!-- On dark: the name, animated, then the long text in Regular. -->
	{#if notes}
		<div class="FontBand" id="notes" data-tone="ink">
			{#key tf.slug}
				{#if nameSetting}
					<NameMotion setting={nameSetting} />
				{/if}
				<div class="FontNotes">
					<SpecimenTester
						name={displayName(tf)}
						weights={tf.weights}
						wght={regularWeight}
						text={notes.en}
						textFr={notes.fr}
						textJa={notes.ja}
						sizeDesktop={19}
						sizeMobile={16}
						lineHeight={1.55}
						columns={2}
						features={content?.features}
						buyHref={canBuy ? buyHref : undefined}
					/>
				</div>
			{/key}
		</div>
	{/if}

	<!-- On paper: the animated setting. -->
	{#if setting}
		<div class="FontBand" data-tone="paper">
			{#key tf.slug}
				<SpecimenStage {setting} />
			{/key}
		</div>
	{/if}

	<!-- On dark: Medium, Regular, Light; then the slides, the width of the screen. -->
	{#if content}
		{#key tf.slug}
			<div class="FontBand" data-tone="ink">
				<SpecimenTester
					name={displayName(tf)}
					weights={tf.weights}
					wght={specimenWeights[0]}
					align={specimenAlign}
					text={content.headline}
					fit
					lineHeight={1}
					features={content.features}
					buyHref={canBuy ? buyHref : undefined}
				/>
				<SpecimenTester
					name={displayName(tf)}
					weights={tf.weights}
					wght={specimenWeights[1]}
					align={specimenAlign}
					text={content.subhead}
					sizeDesktop={64}
					sizeMobile={28}
					lineHeight={1.15}
					features={content.features}
					buyHref={canBuy ? buyHref : undefined}
				/>
				<SpecimenTester
					name={displayName(tf)}
					weights={tf.weights}
					wght={specimenWeights[2]}
					align={specimenAlign}
					text={content.body}
					sizeDesktop={16}
					sizeMobile={14}
					lineHeight={1.5}
					columns={2}
					features={content.features}
					buyHref={canBuy ? buyHref : undefined}
				/>
			</div>
		{/key}
	{/if}

	<!-- Type Tester: one for each weight, the same tester as above. Keyed by
	     typeface: navigating between two font pages reuses this page component,
	     and a tester reads its text and size once. -->
	<div class="FontBand FontBand--tester" id="tester" data-tone="paper">
		{#key tf.slug}
			<section class="TesterRows" aria-label="Type Tester — {tf.name}">
				<div class="TesterRows__header">
					<h2 class="TesterRows__title">Type Tester</h2>
					<p class="TesterRows__note">
						<T en="Click any line to edit" ja="各行をクリックすると編集できます" />
					</p>
					{#if !isAvailable}
						<p class="TesterRows__note">
							<T
								en={tf.testerNotice ??
									`${tf.name} is in development. Characters not drawn yet are set in another face.`}
								ja={tf.testerNoticeJa ??
									(tf.testerNotice
										? undefined
										: `${tf.name}は現在開発中です。まだデザインしていない文字は、別の書体で表示されます。`)}
							/>
						</p>
					{/if}
				</div>
				{#each testerRows as row, i (i)}
					<SpecimenTester
						name={tf.name}
						weights={tf.weightMenu ?? tf.weights}
						wght={row.wght}
						text={row.text}
						sizeDesktop={row.sizeDesktop}
						sizeMobile={row.sizeMobile}
						lineHeight={row.lineHeight}
						tracking={row.tracking}
						columns={row.columns}
						align={row.align}
						features={content?.features}
						buyHref={canBuy ? buyHref : undefined}
					/>
				{/each}
			</section>
		{/key}
	</div>

	<!-- OpenType: a tile to a feature, its sample shown off and on. -->
	{#if content?.tiles}
		<div class="FontBand" id="opentype" data-tone="stone">
			{#key tf.slug}
				<FeatureTiles tiles={content.tiles} />
			{/key}
		</div>
	{/if}

	{#if !tf.placeholder}
		<!-- The Weights list and Humorist's Sample text that stood here were
	     removed from every typeface page 2026-11-08, at the user's request
	     ("WeightsとSample Textセクションは全ての書体ページから削除。そのまま
	     Glyph Overviewで") — the Type Tester runs straight into Glyph Overview. -->

		{#if tf.inspiration}
			<!-- Inspiration — reference imagery + a short passage on a specific
		     design influence. Genuinely optional (see the field's own comment
		     in typefaces.ts) — skipped entirely rather than shown empty. -->
			<section class="FontInspiration" aria-label="Inspiration">
				<p class="FontDetail__spec-title">Inspiration</p>
				<div class="FontInspiration__row">
					{#each tf.inspiration.images as img, i (i)}
						<div class="FontInspiration__cell">
							{#if img.src}
								<img src={img.src} alt={img.alt} loading="lazy" />
							{:else}
								<span class="FontInspiration__placeholder">Reference photo</span>
							{/if}
						</div>
					{/each}
				</div>
				<p class="FontInspiration__text en">{tf.inspiration.paragraph}</p>
				{#if tf.inspiration.paragraphFr}
					<p class="FontInspiration__text fr" lang="fr">{tf.inspiration.paragraphFr}</p>
				{/if}
			</section>
		{/if}

		{#if !isHumorist}
			<!-- Glyph set: full A-Z inspector -->
			<GlyphSet fontFamily={tf.fontFamily} name={tf.name} title="Glyph set" weights={tf.weights} />

			<!-- Specimen: currency / punctuation / symbols / fractions, each set
		     large on its own row. -->
			<GlyphShowcase fontFamily={tf.fontFamily} />

			<!-- OpenType features (live OFF → ON demos) — hidden 2026-08-31 at the
		     user's request (temporary, "一旦"). Re-add
		     <OpenTypeFeatures fontFamily={tf.fontFamily} /> here when ready. -->
		{/if}
	{/if}

	<!-- Glyph Overview and Information sit outside that guard: they show wherever
	     the data is there, so a typeface still in development can state its own
	     particulars. -->

	<!-- The lower half after Kontrapunkt Type's typeface pages (2026-10-31, at
	     the user's request): Glyph Overview, then Information. (Its OpenType
	     Features cards are not here: the font has no substitution features to
	     toggle, only kerning and mark positioning.) -->
	{#if tf.overview}
		<div class="FontBand" id="glyphs" data-tone="ink">
			<GlyphOverview
				name={tf.name}
				weights={tf.weights}
				groups={tf.overview.groups}
				metrics={tf.overview.metrics}
			/>
		</div>
	{/if}

	{#if tf.information}
		<div class="FontBand" data-tone="paper">
			<FontInformation
				details={informationDetails}
				features={tf.information.features}
				languages={tf.information.languages}
			/>
		</div>
	{/if}

	<!-- On-page buy block -->
	<section
		class="FontBuy"
		id="buy"
		aria-label={t({ en: `Buy ${tf.name}`, ja: `${tf.name}を購入` })}
		data-tone="accent"
	>
		<div class="FontBuy__inner">
			{#if canBuy}
				<p class="FontBuy__eyebrow"><T en="License" ja="ライセンス" /></p>
				<h2 class="FontBuy__heading">{tf.name}</h2>
				<p class="FontBuy__price"><T {...priceLine} /></p>
				<a class="FontBuy__cta" href={buyHref}
					><T en="Purchase License →" ja="ライセンスを購入する →" /></a
				>
				<p class="FontBuy__note">
					{#if stageNote}<T {...stageNote} />{:else if buyPackage}<T
							en={buyPackage.detail}
							ja={buyPackage.detailJa}
						/>{/if}
				</p>
			{:else}
				<p class="FontBuy__eyebrow"><T en="Coming soon" ja="近日公開" /></p>
				<h2 class="FontBuy__heading">{tf.name}</h2>
				<p class="FontBuy__price">
					<T
						en="In development — released in due course."
						ja="現在開発中です。準備が整いしだいリリースします。"
					/>
				</p>
				<a class="FontBuy__cta" href="/contact"
					><T en="Stay tuned →" ja="続報をお待ちください →" /></a
				>
			{/if}
		</div>
	</section>

	<div class="FontBand" data-tone="paper">
		<RelatedTypefaces current={tf.slug} />
	</div>

	<!-- Fixed at the foot, until the Glyph Overview is behind: centred on SP, bottom right on PC.
	     It opens the purchase (a typeface still in development has none, so its
	     pill points to the "Coming soon" block above instead). -->
	<a
		class="FontPill"
		class:is-gone={pillGone}
		href={canBuy ? buyHref : '#buy'}
		aria-hidden={pillGone || undefined}
		tabindex={pillGone ? -1 : undefined}
	>
		{#if canBuy}<T en="Buy {tf.name}" ja="{tf.name}を購入" />{:else}<T
				en="Coming soon"
				ja="近日公開"
			/>{/if}
	</a>
</main>

<style>
	.FontDetail {
		/* The name starts at the top, under the fixed header. No space at the
		   foot: the black buy block (always last) runs straight into the footer
		   (40px until 2026-11-08, which left a white strip under it). */
		padding: 0;
		/* The bands' vertical room. */
		--band: clamp(72px, 9vw, 140px);
		background: var(--tf-paper);
		/* Ink on paper (black on white until 2026-12-08). It was: black text on this page (2026-10, at the user's request — "各書体の
		   ページ情報やタイプテスターなどは、ブラックテキストに"). The site
		   chrome (the wordmark) stays brand blue. (Since 2026-10-31 every page's
		   text is black, so this scope no longer differs from the theme.) These
		   are the tokens the page and its components read, so one scope
		   covers the intro, the Type Tester, the glyph set and the rest. */
		--color-bg: var(--tf-paper);
		--color-text: var(--tf-ink);
		--color-text-mute: color-mix(in srgb, var(--tf-ink) 62%, transparent);
		--color-line: color-mix(in srgb, var(--tf-ink) 18%, transparent);
	}

	/* ── The bands ──
	   Every element with a data-tone is a full-width band in one of the page's
	   colours; what is in it reads the same tokens as elsewhere. */
	.FontDetail :global([data-tone]) {
		background: var(--color-bg);
		color: var(--color-text);
	}

	.FontDetail :global([data-tone='paper']),
	.FontDetail :global([data-tone='stone']) {
		--color-bg: var(--tf-paper);
		--color-text: var(--tf-ink);
		/* 62% while the page was black on white. */
		--color-text-mute: color-mix(in srgb, var(--tf-ink) 74%, transparent);
		--color-line: color-mix(in srgb, var(--tf-ink) 18%, transparent);
	}

	.FontDetail :global([data-tone='stone']) {
		--color-bg: var(--tf-stone);
	}

	.FontDetail :global([data-tone='ink']) {
		--color-bg: var(--tf-band);
		--color-text: var(--tf-on-band);
		/* 62% while the ink was near-black; a coloured ground needs more. */
		--color-text-mute: color-mix(in srgb, var(--tf-on-band) 74%, transparent);
		/* 22% until 2026-12-08 ("hrの線はもっと薄くして"). */
		--color-line: color-mix(in srgb, var(--tf-on-band) 10%, transparent);
		--border-line: 1px solid var(--color-line);
		--select-arrow: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23ccc' stroke-width='1.2'/%3E%3C/svg%3E");
	}

	.FontDetail :global([data-tone='accent']) {
		--color-bg: var(--tf-accent);
		--color-text: var(--tf-on-accent);
		--color-text-mute: color-mix(in srgb, var(--tf-on-accent) 72%, transparent);
		--color-line: color-mix(in srgb, var(--tf-on-accent) 28%, transparent);
	}

	/* Bands lettered dark take the dark arrow (the select's own fallback). */
	.FontDetail[data-dark-lettering] :global([data-tone='ink']) {
		--select-arrow: initial;
	}

	/* flow-root: a margin inside must not open a strip of page colour above. */
	.FontBand {
		display: flow-root;
		padding-block: var(--band);
	}

	.FontDetail .FontBand > :global(*) {
		margin-top: 0;
		margin-bottom: 0;
	}

	/* The big lettering on ink takes the pair's second colour. */
	.FontTitle__name,
	.FontDetail :global(#notes .Name) {
		--color-text: var(--tf-highlight);
		color: var(--color-text);
	}

	/* The room between the animated name and the text's controls. */
	.FontNotes {
		padding-top: clamp(48px, 7vw, 112px);
	}

	/* The tester's band: 80px clear of the Stage above, little room inside, and
	   no line over the first tester's bar (2026-12-12, at the user's request —
	   "Stage下の背景色ありのテスターセクション … 一番上のborder-topなし、padding-top:
	   20px、padding-bottom: 40px、margin-top: 80px"). */
	.FontBand--tester {
		margin-top: 80px;
		padding-top: 20px;
		padding-bottom: 40px;
	}

	.FontBand--tester :global(.TesterRows__header + .Specimen .Specimen__bar) {
		border-top: 0;
	}

	.TesterRows__header {
		padding: 0 var(--padding) 32px;
	}

	.TesterRows__title,
	.TesterRows__note {
		margin: 0;
		font-weight: var(--page-regular, var(--fw-regular));
		color: var(--color-text-mute);
	}

	.TesterRows__title {
		font-size: var(--fs-h5);
		letter-spacing: 0;
	}

	.TesterRows__note {
		margin-top: 6px;
		font-size: var(--fs-h6);
	}

	/* The weight rows sit closer than the specimens above (2026-11-05, at the
	   user's request — "それぞれのテスター間の余白が広いので、もう少し詰めて"). */
	.TesterRows :global(.Specimen__fit) {
		padding-block: 4px 16px;
	}

	/* On a phone the specimen runs nearly edge to edge, 5px a side (2026-11-08,
	   at the user's request — "すぐ改行されないように"). */
	@media (max-width: 767.98px) {
		.TesterRows :global(.Specimen__text) {
			margin-inline: calc(5px - var(--padding));
		}

		/* The bars use the page's own 15px inset, not 30px (2026-12-09, at the
		   user's request — "spでは幅もっととって"). */
		.TesterRows {
			padding-inline: 0;
		}
	}

	/* The Footer, outside <main>, on the page's paper. */
	:global(html[data-tf-page] .Footer) {
		background: var(--tf-paper);
	}

	/* ── The name, as wide as the page (fitText) ──
	   Kontrapunkt Type's typeface pages open the same way: the name at the
	   full width, a rule, then the particulars. <main> already starts below
	   the masthead's wordmark; the side padding is the page's own inset (the
	   wordmark's margin, base.css --padding). */
	.FontTitle {
		/* The first view is the name alone, centred in what is left of the
		   screen under the bar (2026-11-20, at the user's request, after
		   nguyengobber.com/typefaces/sticks — "書体名を90vwで中央表示。詳細は
		   ファーストビューより下に"); the intro begins below the fold. */
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		place-items: center;
		/* The whole first screen, strictly: <main> starts under the Masthead
		   (the layout's spacer for the Header), so the section reaches back up
		   over it and the name centres on the screen, not on what is left under
		   the bar (2026-11-20, at the user's request — ".Mastheadの高さがある
		   から厳密に中央ではない"). The Header floats above it. */
		margin-top: calc(-1 * var(--masthead-h));
		min-height: 100vh;
		min-height: 100svh;
		padding: 0;
	}

	/* On a phone held upright the name is turned a quarter to the right and
	   runs down the screen (2026-11-21, at the user's request — "SPではパスアニメー
	   ションを90度右に回転させて、縦にして"): its length is 80% of the screen's
	   height (the Header above and the Buy pill below take the rest), and it is
	   turned about its own centre, which stays the centre of the screen. The
	   grid track is pinned to the screen's width so the long box overflows it
	   evenly, and the section clips what the turn leaves outside. */
	@media (max-width: 767.98px) and (orientation: portrait) {
		.FontTitle {
			overflow: clip;
		}

		.FontTitle .FontTitle__name--outline {
			width: 80vh;
			width: 80svh;
			transform: rotate(90deg);
		}
	}

	/* While the name draws itself (phone held upright) nothing else is on the
	   screen: the Header and the Buy pill are hidden until the fill is in, then
	   fade back over 0.4s (2026-11-22, at the user's request — "SP slugのパスア
	   ニメーション時は、他の要素非表示にしようかな" → plan A). 2.4s hidden + 0.4s
	   fade = 2.8s; the title's own timeline (TitleOutline.svelte) ends at
	   ~2.35s. `backwards` fill only: once it ends the element is back to its own
	   styles (a held opacity animation would take the Header's blend mode off
	   the page for good). */
	@media (max-width: 767.98px) and (orientation: portrait) and (prefers-reduced-motion: no-preference) {
		.FontPill,
		:global(body:has(.TitleOutline) .Header) {
			animation: title-intro-reveal 2.8s linear backwards;
		}

		:global(html.title-intro-skip) .FontPill,
		:global(html.title-intro-skip body:has(.TitleOutline) .Header) {
			animation: none;
		}
	}

	@keyframes title-intro-reveal {
		0%,
		85.6% {
			opacity: 0;
			visibility: hidden;
		}
		85.7% {
			opacity: 0;
			visibility: visible;
		}
		100% {
			opacity: 1;
			visibility: visible;
		}
	}

	/* font-size 0 so the heading's own strut adds no space around the line:
	   the word (an inline-block, which sets its own size) is all that is in it. */
	.FontTitle__name {
		/* 90% of the section, which is the page's full width: the same as
		   90vw, without a classic scrollbar pushing it out of line. fitText
		   sizes the word to this. */
		width: 90%;
		margin: 0;
		font-size: 0;
		line-height: 0;
	}

	.FontTitle__text {
		display: inline-block;
		white-space: nowrap;
		/* What shows until fitText has measured (and with no JS): about the
		   width of a short word at the page's width. */
		font-size: clamp(48px, 16vw, 360px);
		line-height: 0.8;
		letter-spacing: 0;
	}

	/* What it is, at the foot of the first screen. */
	.FontTitle__meta {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(28px + env(safe-area-inset-bottom, 0px));
		margin: 0;
		text-align: center;
		font-size: 12px;
		letter-spacing: 0.04em;
		color: var(--color-text-mute);
	}

	@media (max-width: 767.98px) and (orientation: portrait) {
		.FontTitle__meta {
			display: none;
		}
	}

	/* ── Intro: spec lines, description, gallery ── */
	/* The first screen when it is a film or a picture: the whole screen, as the
	   plain name is (it reaches back up over the Masthead's spacer; the Header
	   floats above). The media fills it; on a screen narrower than the media's
	   own 3:2 it is shown whole on the band instead of cropped at the sides,
	   because the name is in it (except on a phone, below). */
	.FontTop {
		position: relative;
		margin-top: calc(-1 * var(--masthead-h));
		height: 100vh;
		height: 100svh;
		padding: 0;
		background: var(--tf-ink);
	}

	.FontTop__media {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		background: var(--tf-ink);
	}

	/* The film and the wordmark are drawn together on this canvas (filmCanvas), over
	   the <video>; the wordmark is 75% of the screen's width on a phone and on a PC
	   alike (2026-12-12, "SP/PCでwidth: 75vw", `mark.width`; 90% on a phone since the same
	   day, `mark.widthPhone`), centred. */
	.FontTop__canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	.FontTop .FontTop__veil {
		position: absolute;
		inset: 0 0 auto 0;
		height: calc(var(--masthead-h) + 96px);
		background: linear-gradient(to bottom, rgb(0 0 0 / 0.32), transparent);
		pointer-events: auto;
	}

	@media (max-aspect-ratio: 3/2) {
		.FontTop__media {
			object-fit: contain;
		}
	}

	/* A phone: cropped to fill, and 80% of the screen rather than all of it
	   (2026-12-12, "スマホは切り抜きで全画面にして、けど100vhまでは不要かな。
	   80vh"). The sides of the film are lost on a narrow screen. */
	@media (max-width: 767.98px) {
		.FontTop {
			height: 80vh;
			height: 80svh;
		}

		.FontTop__media {
			object-fit: cover;
		}
	}

	.FontIntro {
		/* At least a screen tall, what is in it centred (2026-12-08, "FontIntro
		   セクション100vh以上になるようにして"). */
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-height: 100vh;
		min-height: 100svh;
		/* Top room since the name's band above is dark. */
		padding: clamp(40px, 5vw, 80px) var(--padding) clamp(56px, 8.4vh, 76px);
	}

	/* The styles (top left, across the first two columns) and the
	   description with the spec lines under it (right), at 1 : 1 : 2
	   (Kontrapunkt's own proportions). One column on a phone. */
	.FontIntro__cols {
		display: grid;
		gap: 28px;
		padding-top: 18px;
		/* No rule between the title and the text (2026-12-02, at the user's request). */
	}

	@media (min-width: 768px) {
		.FontIntro__cols {
			grid-template-columns: 1fr 1fr 2fr;
			gap: 10px 24px;
			align-items: start;
		}

		.FontStyles {
			grid-column: 1 / 3;
		}

		.FontIntro__text {
			grid-column: 3;
		}
	}

	/* Each style set in itself at its own weight, tight, as Kontrapunkt's list. */
	.FontStyles {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.FontStyles--under {
		margin-top: 40px;
	}

	.FontStyles__item {
		font-size: clamp(22px, 2.8vw, 40px);
		line-height: 1.15;
		letter-spacing: 0;
		color: var(--color-text);
	}

	/* The spec lines under the description: two columns from the tablet up. */
	.FontSpecs {
		display: grid;
		gap: 28px 24px;
		margin-top: 40px;
	}

	@media (min-width: 768px) {
		.FontSpecs {
			grid-template-columns: 1fr 1fr;
		}
	}

	.FontIntro__tagline {
		font-size: 12px;
		line-height: 1.3;
		letter-spacing: 0;
		font-weight: var(--page-regular, var(--fw-regular));
		color: var(--color-text);
		opacity: 0.5;
		margin: 0 0 12px;
	}

	.FontIntro__description {
		font-size: clamp(16px, 1.4vw, 20px);
		line-height: 1.4;
		letter-spacing: 0;
		font-weight: var(--description-weight, var(--page-regular, var(--fw-regular)));
		color: var(--color-text);
		max-width: none;
		margin: 0;
		/* A blank line in the data starts a new paragraph. */
		white-space: pre-line;
	}

	/* One language at a time — [data-lang] lives on <html>, set by the header
	   switch (see lib/state/lang.svelte.ts). Translations are hidden by
	   default and shown only on an exact match, so the DE/ES codes (no copy
	   of their own yet) fall through to the English. */
	:global([data-lang='fr']) .FontDetail .en {
		display: none;
	}

	.FontDetail .fr {
		display: none;
	}

	:global([data-lang='fr']) .FontDetail .fr {
		display: block;
	}

	/* Japanese the same way; the English hides only where it has a Japanese
	   version beside it. */
	.FontDetail .ja {
		display: none;
	}

	:global([data-lang='ja']) .FontDetail .ja {
		display: block;
	}

	:global([data-lang='ja']) .FontDetail .has-ja {
		display: none;
	}

	/* "Label: value", one line each. */
	.FontSpec {
		display: grid;
		gap: 3px;
		align-content: start;
		margin: 0;
	}

	.FontSpec__line {
		display: flex;
		gap: 0.45em;
		font-size: 15px;
		line-height: 1.4;
		letter-spacing: 0;
	}

	.FontSpec__line dt,
	.FontSpec__line dd {
		margin: 0;
		font-weight: var(--page-regular, var(--fw-regular));
		color: var(--color-text);
	}

	.FontSpec__line dt {
		flex: none;
		opacity: 0.5;
	}

	/* The case studies, under the spec lines. */
	.FontWorks {
		margin-top: 28px;
	}

	.FontWorks__link {
		text-decoration: underline;
		text-underline-offset: 0.15em;
		text-decoration-thickness: 1px;
	}

	/* Small caveat under the spec lines — a typeface still in development. */
	.FontSpec__note {
		font-weight: var(--page-regular, var(--fw-regular));
		font-size: 11px;
		line-height: 1.5;
		letter-spacing: 0;
		color: var(--color-text-mute);
		margin: 8px 0 0;
	}

	/* One language at a time — [data-lang] lives on <html>, set by the header
	   switch (see lib/state/lang.svelte.ts). Translations are hidden by
	   default and shown only on an exact match, so the DE/ES codes (no copy
	   of their own yet) fall through to the English. */
	:global([data-lang='fr']) .FontDetail .en {
		display: none;
	}

	.FontDetail .fr {
		display: none;
	}

	:global([data-lang='fr']) .FontDetail .fr {
		display: block;
	}

	/* ── The pill, fixed at the foot of the screen ── */
	.FontPill {
		position: fixed;
		left: 50%;
		bottom: calc(20px + env(safe-area-inset-bottom, 0px));
		transform: translateX(-50%);
		z-index: 1000;
		padding: 8px 16px;
		border-radius: var(--radius-button);
		background: var(--tf-ink);
		color: var(--tf-paper);
		/* A hairline in the page's own light, so the pill still reads on a black
		   panel (it is always on screen, over every ground the page has). */
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--tf-paper) 40%, transparent);
		font-size: 16px;
		line-height: 1.2;
		letter-spacing: 0;
		white-space: nowrap;
		text-decoration: none;
		transition: opacity 0.15s ease;
	}

	.FontPill:hover {
		opacity: 0.85;
	}

	.FontPill.is-gone {
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
		transition:
			opacity 0.2s ease,
			visibility 0s linear 0.2s;
	}

	/* The pill is always on screen, so at the very end of the page it would sit on
	   the footer's copyright line: the footer gets a clear strip below (the
	   pill's 20px offset + its ~36px height + a gap, on top of the footer's
	   own 24px). Keyed on the pill's presence, so no other page is touched. */
	:global(body:has(.FontPill) .Footer) {
		padding-bottom: calc(24px + 56px + env(safe-area-inset-bottom, 0px));
	}

	/* PC: bottom right, on the page's own side margin. */
	@media (min-width: 768px) {
		.FontPill {
			left: auto;
			right: var(--padding);
			transform: none;
		}
	}

	/* ── Gallery — one strip of tiles and pictures, scrolling sideways ── */
	/* 10px gaps and 80px above (2026-10, the user's own values).
	   The whole gallery is the scroller (2026-10-11, at the user's request —
	   "全体でスクロールできるように"): every item is --gallery-h tall, the tiles
	   keep their own proportions, a picture's width follows its own (never
	   cropped), and what doesn't fit scrolls sideways.
	   --gallery-h is the height the Figma three-tile row has at this width
	   (391 tall for 306.5 + 488.75 + 488.75 wide, less the two gaps), so a
	   typeface with just those three tiles fills the row exactly, as before.
	   It is a container-query length, resolved on the items against this
	   element (see container-type). */
	.FontGallery {
		--gallery-gap: 10px;
		--gallery-h: calc((100cqw - 2 * var(--gallery-gap)) * 391 / 1284);
		container-type: inline-size;
		display: flex;
		align-items: flex-start;
		gap: var(--gallery-gap);
		margin-top: 80px;
		/* Runs out to the screen's own edges (2026-10-11, at the user's request
		   — "画像の右端が切れちゃってるので、右端までしっかり表示して"): cut off
		   at the 40px page margin, a picture partway through the strip read as
		   chopped short. The margin comes back as padding, so the first item
		   still starts on it, and the last item stops short
		   of the edge by it. (cqw below is the container's content box, so the
		   padding does not change --gallery-h.) FontIntro's side padding is
		   the same --padding, which is what the negative margin undoes. */
		margin-inline: calc(-1 * var(--padding));
		padding-inline: var(--padding);
		scroll-padding-inline: var(--padding);
		overflow-x: auto;
		overflow-y: hidden;
		/* A trackpad swipe past either end stays in the strip rather than
		   turning into a browser back/forward. */
		overscroll-behavior-x: contain;
		/* No scroll-snap: it pulled a mouse drag back to the nearest item the
		   moment it was released, and the strip is free scrolling by design
		   (items of every width, dragged anywhere). */
		/* Thin and in the page's ink, so that a mouse user, who has no
		   sideways wheel, can see that there is more and drag it. */
		scrollbar-width: thin;
		scrollbar-color: var(--color-text) transparent;
	}

	/* On a phone one wide tile fills the width, and the glyph tile is a
	   square — so the next item always peeks in from the right. */
	@media (max-width: 767.98px) {
		.FontGallery {
			--gallery-h: calc(100cqw * 391 / 488.75);
		}
	}

	.FontGallery > * {
		flex: none;
		height: var(--gallery-h);
	}

	/* Dragging with the mouse (see dragScroll): a grab cursor while there is
	   something to pull, and no text selection or ghost image to get in the
	   way of it. The attribute and the class are set at runtime by the
	   action, which Svelte can't see — hence :global on those parts. */
	.FontGallery:global([data-scrollable]),
	.FontGallery:global([data-scrollable]) :global(*) {
		cursor: grab;
	}

	.FontGallery:global(.is-dragging),
	.FontGallery:global(.is-dragging) :global(*) {
		cursor: grabbing;
	}

	.FontGallery:global([data-scrollable]) {
		user-select: none;
		-webkit-user-select: none;
	}

	/* The typographic tiles. Colour rhythm: the glyph and specimen take the
	   tile pair (--tile-*; the panel's unless the typeface sets
	   galleryBg/galleryFg), the video/tagline tile the block pair (or the
	   video's own black) — Norma reads red / black / red, Ango white /
	   pictures / white. */
	.FontGallery__block {
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		background: var(--tile-bg);
		color: var(--tile-fg);
		aspect-ratio: 488.75 / 391;
	}

	.FontGallery__block--glyphs {
		aspect-ratio: 306.5 / 391;
	}

	@media (max-width: 767.98px) {
		.FontGallery__block--glyphs {
			aspect-ratio: 1 / 1;
		}
	}

	.FontGallery__block--b {
		background: var(--block-bg);
		color: var(--block-fg);
	}

	.FontGallery__block--b.has-video {
		background: #000;
	}

	.FontGallery__video {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* A picture: the strip's height, its own width, never cropped. */
	.FontGallery__image {
		display: block;
		/* base.css gives every img width:100% + cover — both undone here. */
		width: auto;
		max-width: none;
		object-fit: contain;
		-webkit-user-drag: none;
	}

	/* base.css sets color directly on span/p, which beats inheriting from the
	   block — assert it (same gotcha as the home page's typeface sections). */
	.FontGallery__glyph {
		font-size: clamp(120px, 16vw, 220px);
		line-height: 1;
		color: var(--tile-fg);
	}

	/* Block A cycles A-Z instead of one fixed glyph (2026-09, at the user's
	   request). The letter is swapped in place with no transition at all —
	   a hard cut, on purpose (see GALLERY_LETTER_INTERVAL). */
	.FontGallery__glyph--cycle {
		display: inline-block;
	}

	.FontGallery__tagline {
		font-size: clamp(28px, 3.4vw, 48px);
		line-height: 1.15;
		letter-spacing: 0;
		text-align: center;
		color: var(--block-fg);
		margin: 0;
		padding: 0 8%;
	}

	.FontGallery__specimen {
		text-align: center;
		margin: 0;
		padding: 0 6%;
	}

	.FontGallery__specimen-line {
		display: block;
		/* 2026-09, at the user's request — "3つ目のfsを64pxにして". */
		font-size: 64px;
		line-height: 1.3;
		letter-spacing: 0;
		color: var(--tile-fg);
	}

	/* ── Shared section title ── */
	.FontDetail__spec-title {
		font-family: 'Norma', sans-serif;
		font-size: 14px;
		line-height: 1.5;
		letter-spacing: 0;
		color: var(--color-text-mute);
		margin: 0 0 20px;
	}

	/* ── Inspiration — reference imagery + a short passage ── */
	.FontInspiration {
		padding: 40px var(--padding) 48px;
		border-top: var(--border-line);
	}

	.FontInspiration__row {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 12px;
		margin-bottom: 32px;
		max-width: 720px;
	}

	@media (min-width: 768px) {
		.FontInspiration__row {
			grid-template-columns: repeat(3, 1fr);
			gap: 16px;
		}
	}

	.FontInspiration__cell {
		aspect-ratio: 4 / 3;
		background: var(--color-bg-gray, #f3f3f3);
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}

	.FontInspiration__cell img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	/* Moved here from the removed In Use section (2026-09) — this was the
	   only other place it was used. */
	.FontInspiration__placeholder {
		font-family: 'Norma', sans-serif;
		font-size: 11px;
		letter-spacing: 0;
		color: var(--color-text-mute);
		opacity: 0.6;
		text-align: center;
		padding: 0 12px;
	}

	.FontInspiration__text {
		font-size: 16px;
		line-height: 1.6;
		letter-spacing: 0;
		color: var(--color-text);
		max-width: 64ch;
		margin: 0;
	}

	.FontInspiration .FontInspiration__text.fr {
		font-weight: var(--fw-regular);
		font-size: 15px;
	}

	/* ── On-page buy block ── */
	/* Full width on the accent (2026-12-08); on black before (2026-11-08, at the user's request — "Purchase
	   Licenseセクションのとこ、100vw黒背景にして"). The page's tokens are
	   inverted inside it, so the heading, notes and the button (ground-coloured
	   text on a text-coloured block) turn over with it. */
	.FontBuy {
		padding: 96px var(--padding) 120px;
	}

	.FontBuy__inner {
		max-width: 640px;
	}

	.FontBuy__eyebrow {
		font-family: 'Norma', sans-serif;
		font-size: 11px;
		font-weight: var(--fw-regular);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-text-mute);
		margin: 0 0 16px;
	}

	.FontBuy__heading {
		font-family: 'Norma', sans-serif;
		font-size: clamp(32px, 6vw, 56px);
		line-height: 1.05;
		letter-spacing: 0;
		margin: 0 0 12px;
	}

	.FontBuy__price {
		font-family: 'Norma', sans-serif;
		font-size: 16px;
		letter-spacing: 0;
		margin: 0 0 24px;
	}

	.FontBuy__cta {
		display: inline-block;
		font-family: 'Norma', sans-serif;
		font-size: 16px;
		font-weight: var(--fw-regular);
		letter-spacing: 0;
		text-decoration: none;
		color: var(--color-bg);
		background: var(--color-text);
		padding: 14px 28px;
		border: 0;
		cursor: pointer;
		transition: opacity 0.15s ease;
		border-radius: var(--radius-button);
	}

	.FontBuy__cta:hover {
		opacity: 0.85;
	}

	.FontBuy__note {
		font-family: 'Norma', sans-serif;
		font-size: 12px;
		line-height: 1.5;
		letter-spacing: 0;
		color: var(--color-text-mute);
		margin: 20px 0 0;
		max-width: 48ch;
	}

	/* All page content (not header/footer) uses the typeface's own font —
	   the page is its own specimen. `--type-font` is set on .FontDetail;
	   !important overrides the components' hardcoded 'Norma'. */
	.FontDetail :global(*) {
		font-family: var(--type-font, 'Norma'), 'Norma', sans-serif !important;
	}

	/* Japanese copy: the Latin in it still in the typeface, the kana and kanji
	   in the site's Japanese face (the typeface has none of its own). */
	.FontDetail :global(:lang(ja)) {
		font-family: var(--type-font, 'Norma'), var(--font-ja) !important;
	}
</style>
