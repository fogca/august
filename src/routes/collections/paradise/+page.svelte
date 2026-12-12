<!-- PARADISE SUPER FAMILY, the PARADISE Collection until the name was set the same
     day (typefaces.ts PARADISE_SUPER_FAMILY) (2026-12-11, at the user's request — "パラダイスコレク
     ションの各書体を比較検討したいのでコレクションページ作って、同時に同じウェイトのも
     のを比較できるようにして"). The families that exist so far (Sans, Flare,
     Display; Serif and Humanist are still to come), one text at one weight in
     all of them: as running text in columns (2026-12-11 — "普通にテキストとして
     比較したい"), large, or laid over one another in their own colours. Large is
     one line in each, stacked tight and centred on grey at one size, after the
     user's own picture (2026-12-11 — "こういう感じでわかりやすく比較したい" /
     "Largeを修正して、対応して"; a row each, with a rule between, until then).
     Then each family's particulars, from the same data as its page. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { getTypeface, displayName, PARADISE_TESTER_TEXT } from '$lib/data/typefaces.js';
	import type { Typeface } from '$lib/data/typefaces.js';
	import T from '$lib/components/T.svelte';
	import { t, type Translated } from '$lib/state/lang.svelte';

	/** The collection's order (Serif, Sans, Flare, Display, Humanist), and each
	 *  family's colour when the lines are laid over one another: Sans's
	 *  yellow-orange (deepened, to read as a line on white), Flare's rust,
	 *  Display's periwinkle (palettes.ts). */
	const MEMBERS = [
		{ slug: 'paradise-sans', overlay: '#e09a00' },
		{ slug: 'paradise-flare', overlay: '#252221' },
		{ slug: 'paradise-display', overlay: '#8e9fe0' }
	];
	const families = MEMBERS.flatMap(({ slug, overlay }) => {
		const tf = getTypeface(slug);
		return tf ? [{ tf, overlay }] : [];
	});

	/** Every member shares one weight scale (PARADISE_WEIGHTS): Sans's. */
	const weights = families[0]?.tf.weights ?? [];
	const REGULAR = 400;

	/** Large's and Overlay's lines: the alphabet in halves, as in the user's
	 *  picture, then the figures, the name and a word. */
	const SAMPLES = [
		{ label: 'A–N', text: 'ABCDEFGHIJKLMN' },
		{ label: 'O–Z', text: 'OPQRSTUVWXYZ&' },
		{ label: 'a–m', text: 'abcdefghijklm' },
		{ label: 'n–z', text: 'nopqrstuvwxyz' },
		{ label: '0–9', text: '0123456789' },
		{ label: 'Name', labelJa: '名前', text: 'PARADISE' },
		{ label: 'Word', labelJa: '単語', text: 'Hamburgefonstiv' }
	];
	/** Large's lines fill this share of its width, the widest one does. */
	const STACK_FILL = 0.9;
	const STACK_SIZE_MAX = 260;
	/** The size the probe lines are set at, to measure from. */
	const PROBE_SIZE = 100;

	/** Running text: the PARADISE pages' own paragraph, then the alphabet. */
	const PARAGRAPHS = [
		{ label: 'Paragraph', labelJa: '文章', text: PARADISE_TESTER_TEXT },
		{
			label: 'Alphabet',
			labelJa: 'アルファベット',
			text: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ\nabcdefghijklmnopqrstuvwxyz\n0123456789 (&) [.,:;!?] €£¥$ @#%*'
		}
	];

	const SIZE_MIN = 16;
	const SIZE_MAX = 320;
	const SIZE_DESKTOP = 120;
	const SIZE_MOBILE = 40;
	const TEXT_SIZE_MIN = 10;
	const TEXT_SIZE_MAX = 48;
	const TEXT_SIZE_DESKTOP = 18;
	const TEXT_SIZE_MOBILE = 16;
	const LEADING_DEFAULT = 1.5;
	const MOBILE_MAX = 767.98;

	let text = $state(SAMPLES[0].text);
	let stackSize = $state(PROBE_SIZE);
	let stackEl: HTMLElement | undefined = $state();
	let probeEl: HTMLElement | undefined = $state();
	let paragraph = $state(PARAGRAPHS[0].text);
	let wght = $state(REGULAR);
	let size = $state(SIZE_DESKTOP);
	let textSize = $state(TEXT_SIZE_DESKTOP);
	let leading = $state(LEADING_DEFAULT);
	/** Running text first: what the collection is for, read at a reading size. */
	let view = $state<'text' | 'rows' | 'overlay'>('text');
	const VIEWS = [
		{ value: 'text', label: 'Text', labelJa: 'テキスト' },
		{ value: 'rows', label: 'Large', labelJa: '大きく' },
		{ value: 'overlay', label: 'Overlay', labelJa: '重ねる' }
	] as const;
	/** Which families the overlay shows (every one, to start with). */
	let shown = $state<Record<string, boolean>>(
		Object.fromEntries(families.map((f) => [f.tf.slug, true]))
	);

	onMount(() => {
		if (window.matchMedia(`(max-width: ${MOBILE_MAX}px)`).matches) {
			size = SIZE_MOBILE;
			textSize = TEXT_SIZE_MOBILE;
		}
	});

	/** One size for every line of Large, so they compare: the widest line
	 *  (measured on hidden copies set at PROBE_SIZE) fills STACK_FILL of the width. */
	function fitStack() {
		if (!stackEl || !probeEl) return;
		const widest = Math.max(
			...[...probeEl.children].map((c) => c.getBoundingClientRect().width)
		);
		const room = stackEl.clientWidth * STACK_FILL;
		if (widest > 0) stackSize = Math.min(STACK_SIZE_MAX, (PROBE_SIZE * room) / widest);
	}

	$effect(() => {
		// Again whenever the line or the weight changes, or the stage is resized.
		void text;
		void wght;
		if (!stackEl) return;
		const frame = requestAnimationFrame(fitStack);
		document.fonts?.ready.then(fitStack);
		const ro = new ResizeObserver(fitStack);
		ro.observe(stackEl);
		return () => {
			cancelAnimationFrame(frame);
			ro.disconnect();
		};
	});

	const weightName = $derived(weights.find((w) => w.axisValue === wght)?.label ?? String(wght));

	/** Label and value; a name or a number stays as it is in every language. */
	function specs(tf: Typeface): [Translated, string | Translated][] {
		const rows: [Translated, string | Translated][] = [];
		if (tf.category) rows.push([{ en: 'Classification', ja: '分類' }, tf.category]);
		rows.push([
			{ en: 'Styles', ja: 'スタイル' },
			{ en: `${tf.weights.length} upright`, ja: `${tf.weights.length}スタイル（正体）` }
		]);
		if (tf.info) {
			rows.push([{ en: 'Glyphs', ja: 'グリフ数' }, tf.info.glyphs]);
			rows.push([{ en: 'Languages', ja: '対応言語数' }, tf.info.languages]);
			rows.push([{ en: 'Release', ja: 'リリース' }, tf.info.release]);
		}
		rows.push([
			{ en: 'Status', ja: 'ステータス' },
			tf.status === 'available'
				? { en: 'Available', ja: '販売中' }
				: { en: 'In development', ja: '開発中' }
		]);
		return rows;
	}
</script>

<svelte:head>
	<title>PARADISE SUPER FAMILY — Paradise Type</title>
	<meta
		name="description"
		content={t({
			en: `PARADISE SUPER FAMILY: ${families
				.map((f) => f.tf.name)
				.join(', ')} — compared at one weight, as running text, large or laid over one another.`,
			ja: `PARADISE SUPER FAMILY（${families
				.map((f) => f.tf.name)
				.join('、')}）を、同じウェイトで本文、大きなサイズ、重ね合わせで比較できます。`
		})}
	/>
</svelte:head>

<main class="Collection">
	<header class="Collection__head">
		<h1 class="Collection__title">PARADISE SUPER FAMILY</h1>
		<div class="i18n">
			<p class="Collection__lead" lang="en">
				Letters cut in stone and metal, long before type, set the outlines the collection starts
				from.
				{families.length} families so far — compare them at one weight.
			</p>
			<p class="Collection__lead" lang="ja">
				活字が生まれるずっと前に石や金属に刻まれていた文字の形が、このコレクションの出発点です。現在は{families.length}ファミリー。同じウェイトで並べて比較できます。
			</p>
		</div>
	</header>

	<!-- The controls, held at the top of the screen while the lines scroll under. -->
	<div class="Controls">
		<div class="Controls__group" role="group" aria-label={t({ en: 'View', ja: '表示' })}>
			{#each VIEWS as v (v.value)}
				<button
					type="button"
					class="Chip"
					class:is-active={view === v.value}
					aria-pressed={view === v.value}
					onclick={() => (view = v.value)}><T en={v.label} ja={v.labelJa} /></button
				>
			{/each}
		</div>

		{#if view === 'text'}
			<label class="Controls__text">
				<span class="Controls__label"><T en="Text" ja="テキスト" /></span>
				<textarea
					rows="2"
					bind:value={paragraph}
					aria-label={t({ en: 'Running text', ja: '本文' })}
				></textarea>
			</label>

			<div class="Controls__group" role="group" aria-label={t({ en: 'Samples', ja: 'サンプル' })}>
				{#each PARAGRAPHS as s (s.label)}
					<button
						type="button"
						class="Chip"
						class:is-active={paragraph === s.text}
						aria-pressed={paragraph === s.text}
						onclick={() => (paragraph = s.text)}><T en={s.label} ja={s.labelJa} /></button
					>
				{/each}
			</div>
		{:else}
			<label class="Controls__text">
				<span class="Controls__label"><T en="Text" ja="テキスト" /></span>
				<input
					type="text"
					bind:value={text}
					aria-label={t({ en: 'Sample text', ja: 'サンプルテキスト' })}
				/>
			</label>

			<div class="Controls__group" role="group" aria-label={t({ en: 'Samples', ja: 'サンプル' })}>
				{#each SAMPLES as s (s.label)}
					<button
						type="button"
						class="Chip"
						class:is-active={text === s.text}
						aria-pressed={text === s.text}
						onclick={() => (text = s.text)}
						>{#if 'labelJa' in s}<T en={s.label} ja={s.labelJa} />{:else}{s.label}{/if}</button
					>
				{/each}
			</div>
		{/if}

		<div class="Controls__group" role="group" aria-label={t({ en: 'Weight', ja: 'ウェイト' })}>
			{#each weights as w (w.id)}
				<button
					type="button"
					class="Chip"
					class:is-active={wght === w.axisValue}
					aria-pressed={wght === w.axisValue}
					onclick={() => (wght = w.axisValue)}>{w.label}</button
				>
			{/each}
		</div>

		{#if view === 'text'}
			<label class="Controls__size">
				<span class="Controls__label"><T en="Size" ja="サイズ" /></span>
				<input
					type="range"
					min={TEXT_SIZE_MIN}
					max={TEXT_SIZE_MAX}
					bind:value={textSize}
					aria-label={t({ en: 'Size', ja: 'サイズ' })}
				/>
				<span class="Controls__value">{textSize}px</span>
			</label>
			<label class="Controls__size">
				<span class="Controls__label"><T en="Line height" ja="行間" /></span>
				<input
					type="range"
					min="1"
					max="2"
					step="0.05"
					bind:value={leading}
					aria-label={t({ en: 'Line height', ja: '行間' })}
				/>
				<span class="Controls__value">{leading.toFixed(2)}</span>
			</label>
		{:else if view === 'overlay'}
			<label class="Controls__size">
				<span class="Controls__label"><T en="Size" ja="サイズ" /></span>
				<input
					type="range"
					min={SIZE_MIN}
					max={SIZE_MAX}
					bind:value={size}
					aria-label={t({ en: 'Size', ja: 'サイズ' })}
				/>
				<span class="Controls__value">{size}px</span>
			</label>
		{/if}
	</div>

	{#if view === 'rows'}
		<!-- Large: one line in each family, stacked tight and centred, all at one size. -->
		<section
			class="Stack"
			aria-label={t({ en: `Large, ${weightName}`, ja: `大きく表示（${weightName}）` })}
		>
			<div class="Stack__stage" bind:this={stackEl}>
				{#each families as { tf } (tf.slug)}
					<div class="Stack__row" aria-label={tf.name}>
						<span
							class="Stack__text"
							style="font-family: '{tf.fontFamily}', sans-serif; font-variation-settings: 'wght' {wght}; font-weight: {wght}; font-size: {stackSize}px;"
							>{text || ' '}</span
						>
					</div>
				{/each}
				<div class="Stack__probe" bind:this={probeEl} aria-hidden="true">
					{#each families as { tf } (tf.slug)}
						<span
							style="font-family: '{tf.fontFamily}', sans-serif; font-variation-settings: 'wght' {wght}; font-weight: {wght}; font-size: {PROBE_SIZE}px;"
							>{text || ' '}</span
						>
					{/each}
				</div>
			</div>
			<!-- Which line is which, under the grey: the letters keep the stage to themselves. -->
			<ol class="Stack__legend">
				{#each families as { tf } (tf.slug)}
					<li>{tf.name}</li>
				{/each}
			</ol>
		</section>
	{:else if view === 'text'}
		<!-- The same running text in each family, a column each, at one weight. -->
		<section
			class="Columns"
			aria-label={t({ en: `Running text, ${weightName}`, ja: `本文（${weightName}）` })}
		>
			{#each families as { tf } (tf.slug)}
				<div class="Column">
					<p class="Row__meta">
						<a href="/fonts/{tf.slug}">{tf.name}</a>
						<span>{weightName} · {wght}</span>
					</p>
					<p
						class="Column__text"
						style="font-family: '{tf.fontFamily}', sans-serif; font-variation-settings: 'wght' {wght}; font-weight: {wght}; font-size: {textSize}px; line-height: {leading};"
					>
						{paragraph || ' '}
					</p>
				</div>
			{/each}
		</section>
	{:else}
		<section
			class="Overlay"
			aria-label={t({ en: `Overlay, ${weightName}`, ja: `重ね合わせ（${weightName}）` })}
		>
			<div
				class="Overlay__legend"
				role="group"
				aria-label={t({ en: 'Families shown', ja: '表示するファミリー' })}
			>
				{#each families as { tf, overlay } (tf.slug)}
					<label class="Overlay__key">
						<input type="checkbox" bind:checked={shown[tf.slug]} />
						<span class="Overlay__swatch" style:background={overlay}></span>
						{displayName(tf)}
					</label>
				{/each}
			</div>
			<div class="Overlay__stage" style:font-size="{size}px">
				{#each families as { tf, overlay } (tf.slug)}
					<p
						class="Overlay__line"
						class:is-hidden={!shown[tf.slug]}
						aria-hidden={!shown[tf.slug]}
						style="font-family: '{tf.fontFamily}', sans-serif; font-variation-settings: 'wght' {wght}; font-weight: {wght}; color: {overlay};"
					>
						{text || ' '}
					</p>
				{/each}
			</div>
		</section>
	{/if}

	<section class="Specs" aria-label={t({ en: 'The families', ja: 'ファミリー' })}>
		{#each families as { tf, overlay } (tf.slug)}
			<article class="Spec">
				<h2 class="Spec__name">
					<span class="Spec__swatch" style:background={overlay}></span>
					<a href="/fonts/{tf.slug}">{tf.name}</a>
				</h2>
				<dl class="Spec__list">
					{#each specs(tf) as [label, value] (label.en)}
						<div>
							<dt><T {...label} /></dt>
							<dd>{#if typeof value === 'string'}{value}{:else}<T {...value} />{/if}</dd>
						</div>
					{/each}
				</dl>
			</article>
		{/each}
	</section>
</main>

<style>
	.Collection {
		padding: 0 var(--padding) 120px;
		color: var(--color-text);
	}

	.Collection__head {
		padding: clamp(40px, 6vw, 96px) 0 clamp(32px, 4vw, 56px);
	}

	.Collection__title {
		margin: 0;
		font-size: clamp(40px, 7vw, 104px);
		line-height: 1.05;
		font-weight: var(--fw-regular);
		letter-spacing: 0;
	}

	.Collection__lead {
		max-width: 52ch;
		margin: 20px 0 0;
		font-size: 16px;
		line-height: 1.5;
		letter-spacing: 0;
	}

	/* ── Controls ── */
	.Controls {
		position: sticky;
		top: 0;
		z-index: 5;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 28px;
		padding: 14px 0;
		background: var(--color-bg);
		border-top: var(--border-line);
		border-bottom: var(--border-line);
		font-size: 13px;
		line-height: 1.3;
	}

	.Controls__label {
		opacity: 0.55;
	}

	.Controls__text {
		display: flex;
		flex: 1 1 260px;
		align-items: center;
		gap: 10px;
	}

	.Controls__text textarea {
		flex: 1;
		min-width: 0;
		padding: 6px 10px;
		border: var(--border-line);
		border-radius: var(--radius-button);
		font-size: 14px;
		line-height: 1.4;
		resize: vertical;
	}

	.Controls__text input {
		flex: 1;
		min-width: 0;
		padding: 6px 10px;
		border: var(--border-line);
		border-radius: var(--radius-button);
		font-size: 16px;
	}

	.Controls__group {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	.Chip {
		padding: 5px 10px;
		border: 1px solid var(--color-line, rgba(0, 0, 0, 0.15));
		border-radius: var(--radius-button);
		background: transparent;
		color: inherit;
		font: inherit;
		opacity: 0.6;
	}

	.Chip:hover {
		opacity: 1;
	}

	.Chip.is-active {
		border-color: currentColor;
		opacity: 1;
	}

	.Controls__size {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.Controls__size input {
		width: clamp(100px, 12vw, 180px);
		accent-color: var(--color-text);
	}

	.Controls__value {
		min-width: 4ch;
		font-variant-numeric: tabular-nums;
	}

	/* base.css pads every <section> with the page inset; <main> has it already. */
	.Stack,
	.Columns,
	.Overlay,
	.Specs {
		padding-inline: 0;
	}

	/* ── Large: white on grey, as the user's picture ── */
	.Stack {
		padding-top: 24px;
	}

	.Stack__stage {
		position: relative;
		overflow: hidden;
		padding: clamp(40px, 7vw, 120px) 0;
		background: #c6c6c6;
		color: #ffffff;
		border-radius: var(--radius-button);
	}

	.Stack__row {
		position: relative;
		display: flex;
		justify-content: center;
	}

	.Stack__text {
		line-height: 1.12;
		letter-spacing: 0;
		white-space: nowrap;
		color: #ffffff;
	}

	/* Top to bottom, the families' names. */
	.Stack__legend {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 24px;
		margin: 12px 0 0;
		padding: 0;
		font-size: 13px;
		line-height: 1.3;
		letter-spacing: 0;
		counter-reset: stack;
	}

	.Stack__legend li {
		counter-increment: stack;
	}

	.Stack__legend li::before {
		content: counter(stack) '  ';
		opacity: 0.55;
	}

	.Stack__probe {
		position: absolute;
		top: 0;
		left: 0;
		visibility: hidden;
		pointer-events: none;
	}

	.Stack__probe span {
		display: block;
		width: max-content;
		white-space: nowrap;
		letter-spacing: 0;
	}

	/* ── Running text: three columns from the tablet up, one under another on a phone ── */
	.Columns {
		display: grid;
		gap: 32px 40px;
		padding-top: 24px;
		padding-bottom: clamp(32px, 4vw, 56px);
		border-bottom: var(--border-line);
	}

	@media (min-width: 768px) {
		.Columns {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	.Column__text {
		margin: 0;
		letter-spacing: 0;
		overflow-wrap: break-word;
		white-space: pre-line;
		hyphens: manual;
	}

	/* The family and the weight over each column of running text. */
	.Row__meta {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		margin: 0 0 8px;
		font-size: 13px;
		line-height: 1.3;
		letter-spacing: 0;
	}

	.Row__meta span {
		opacity: 0.55;
	}

	.Row__meta a {
		text-decoration: none;
	}

	.Row__meta a:hover {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	/* ── Overlay: the lines in one box, each in its family's colour ── */
	.Overlay {
		padding-top: 20px;
	}

	.Overlay__legend {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 24px;
		font-size: 13px;
	}

	.Overlay__key {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		cursor: pointer;
	}

	.Overlay__key input {
		accent-color: var(--color-text);
	}

	.Overlay__swatch,
	.Spec__swatch {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-radius: 50%;
	}

	.Overlay__stage {
		display: grid;
		padding: clamp(24px, 4vw, 64px) 0;
		border-bottom: var(--border-line);
	}

	/* Every line in the same grid cell, so they lie on one another, drawn as
	   outlines so each shape stays readable through the others. */
	.Overlay__line {
		grid-area: 1 / 1;
		margin: 0;
		font-size: inherit;
		line-height: 1.15;
		letter-spacing: 0;
		overflow-wrap: break-word;
		white-space: pre-wrap;
		-webkit-text-fill-color: transparent;
		-webkit-text-stroke: max(1px, 0.01em) currentColor;
	}

	.Overlay__line.is-hidden {
		visibility: hidden;
	}

	/* ── The families' particulars ── */
	.Specs {
		display: grid;
		gap: 40px 24px;
		margin-top: clamp(56px, 7vw, 112px);
	}

	@media (min-width: 768px) {
		.Specs {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	.Spec__name {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0 0 16px;
		font-size: 20px;
		line-height: 1.2;
		font-weight: var(--fw-regular);
		letter-spacing: 0;
	}

	.Spec__name a {
		text-decoration: none;
	}

	.Spec__name a:hover {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.Spec__list {
		margin: 0;
	}

	.Spec__list div {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 6px 0;
		border-top: var(--border-line);
		font-size: 14px;
		line-height: 1.4;
	}

	.Spec__list dt {
		opacity: 0.55;
	}

	.Spec__list dd {
		margin: 0;
		text-align: right;
	}
</style>
