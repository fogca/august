<!-- One specimen the visitor can work on: a thin bar of controls (style, size,
     line height, letter-spacing, alignment, OpenType features, buy) over editable
     type (2026-12-08, at the user's request, after Peregrin Studio's Ashcroft
     page). The site's only type tester: the weight rows are these too, since
     "2種類のタイプテスターがあるので統一してほしい" the same day. With `fit`, a
     single word spans the page until the size slider is touched.

     On a phone the bar is only a plus, "OT Features" and "Buy"; the style,
     alignment and sliders open under it on a tap of "Adjust" (2026-12-09, at the
     user's request — "特にSpでテスターがゴチャゴチャ過ぎるので整理して。サイズなど
     の調整系は何かクリックででてくるけど、デフォではひょうじしない", then "Adjust
     OT Features Buy の3つにして", then "Adjustの文言不要").

     Case: AA, Aa and aa set the text in capitals, capitalised or lowercase
     (2026-12-09, at the user's request — "テスターの機能にuppercaseやcapitalize、
     lowercaseなど指定できるように、AA, Aa, aaみたいにしておいて"). Display only: what
     is typed stays as typed, and a second tap on the chosen one turns it off. -->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { fitLines } from '$lib/actions/fitLines';
	import { rangeDrag } from '$lib/actions/rangeDrag';
	import {
		LETTER_SPACING_MAX,
		LETTER_SPACING_MIN,
		LETTER_SPACING_STEP,
		type AlignValue,
		type WeightDef
	} from '$lib/components/TypeTester/presets.js';
	import type { OtFeature } from '$lib/data/typefacePages.js';
	import T from '$lib/components/T.svelte';
	import { t } from '$lib/state/lang.svelte';

	interface Props {
		/** The face's name, as set in the bar. */
		name: string;
		weights: WeightDef[];
		/** The wght it starts at. */
		wght: number;
		text: string;
		/** Shown in its place when the site is in French. */
		textFr?: string;
		/** Shown in its place when the site is in Japanese. */
		textJa?: string;
		fit?: boolean;
		/** Starting size in px: on a 1440px screen, and on a phone. */
		sizeDesktop?: number;
		sizeMobile?: number;
		lineHeight: number;
		/** Letter-spacing in em, to start with. */
		tracking?: number;
		/** Text alignment, to start with. */
		align?: AlignValue;
		/** Columns on a wide screen. */
		columns?: number;
		features?: OtFeature[];
		/** Not used now that the tester shows no Buy link; callers may still pass it. */
		buyHref?: string;
	}

	let {
		name,
		weights,
		wght,
		text,
		textFr,
		textJa,
		fit = false,
		sizeDesktop = 24,
		sizeMobile = 16,
		lineHeight,
		tracking = 0,
		align = 'left',
		columns = 1,
		features
	}: Props = $props();

	const PHONE_MAX_PX = 767.98;
	const DESKTOP_BASE_PX = 1440;
	/** Sizes from here up shrink with a window narrower than the base. */
	const DISPLAY_FROM_PX = 40;
	const SIZE_MIN = 12;
	const SIZE_MAX_TEXT = 320;
	const SIZE_MAX_FIT = 480;
	const ALIGNS = ['left', 'center', 'right'] as const;
	/** The case buttons: how each reads, and the CSS text-transform it sets. */
	const CASES = [
		{ label: 'AA', value: 'uppercase', name: { en: 'Uppercase', ja: 'すべて大文字' } },
		{ label: 'Aa', value: 'capitalize', name: { en: 'Capitalize', ja: '語頭を大文字' } },
		{ label: 'aa', value: 'lowercase', name: { en: 'Lowercase', ja: 'すべて小文字' } }
	] as const;
	type CaseValue = (typeof CASES)[number]['value'];
	/** The three strokes of each alignment's icon: where each starts and ends. */
	/** The alignment buttons' names, for a screen reader. */
	const ALIGN_NAMES = {
		left: { en: 'Align left', ja: '左揃え' },
		center: { en: 'Align center', ja: '中央揃え' },
		right: { en: 'Align right', ja: '右揃え' }
	};
	const ALIGN_STROKES = {
		left: [[0, 14], [0, 9], [0, 14]],
		center: [[0, 14], [2.5, 11.5], [0, 14]],
		right: [[0, 14], [5, 14], [0, 14]]
	};

	let current = $state(untrack(() => wght));
	let leading = $state(untrack(() => lineHeight));
	let spacing = $state(untrack(() => tracking));
	/** What the visitor picked; null until then (a phone starts centred). */
	let pickedAlign = $state<AlignValue | null>(null);
	let phone = $state(false);
	const alignment = $derived<AlignValue>(pickedAlign ?? (phone ? 'center' : align));
	/** Display case; null leaves the text as typed. */
	let casing = $state<CaseValue | null>(null);
	/** Set once the starting size is known, or the slider moved. */
	let size = $state<number | null>(null);
	let fitting = $state(untrack(() => fit));
	/** What the slider shows while the word is fitted to the page. */
	let fitted = $state(SIZE_MIN);
	let off = $state<Record<string, boolean>>({});
	/** On a phone: whether the adjustments are open (they always show on a wider screen). */
	let adjusting = $state(false);
	let menu = $state<HTMLDetailsElement>();
	let block = $state<HTMLElement>();

	// A weight between two named stops is set as asked, and named by the nearer.
	const named = $derived(
		weights.reduce((best, w) =>
			Math.abs(w.axisValue - current) < Math.abs(best.axisValue - current) ? w : best
		)
	);
	const label = $derived(named.label);
	const isOn = (f: OtFeature) => (off[f.tag] === undefined ? Boolean(f.on) : !off[f.tag]);
	const featureSettings = $derived(
		features?.map((f) => `"${f.tag}" ${isOn(f) ? 1 : 0}`).join(', ')
	);

	onMount(() => {
		const width = window.innerWidth;
		phone = width <= PHONE_MAX_PX;
		if (!fit) {
			size =
				width <= PHONE_MAX_PX
					? sizeMobile
					: sizeDesktop < DISPLAY_FROM_PX
						? sizeDesktop
						: Math.round(sizeDesktop * Math.min(1, width / DESKTOP_BASE_PX));
		}

		const observer = new ResizeObserver(() => {
			if (fitting && block) fitted = Math.round(parseFloat(getComputedStyle(block).fontSize));
		});
		if (block) observer.observe(block);

		const closeMenu = (e: PointerEvent) => {
			if (menu?.open && !menu.contains(e.target as Node)) menu.open = false;
		};
		window.addEventListener('pointerdown', closeMenu);
		return () => {
			observer.disconnect();
			window.removeEventListener('pointerdown', closeMenu);
		};
	});
</script>

<div class="Specimen">
	<div class="Specimen__bar" class:is-open={adjusting}>
		<span class="Specimen__name">{name}</span>
		<label class="Specimen__style">
			<span class="Specimen__caption" aria-hidden="true">{label}</span>
			<select
				class="Specimen__select"
				aria-label={t({ en: `${name} style`, ja: `${name}のスタイル` })}
				value={named.axisValue}
				onchange={(e) => (current = Number(e.currentTarget.value))}
			>
				{#each weights as o (o.id)}
					<option value={o.axisValue}>{o.label}</option>
				{/each}
			</select>
		</label>

		<button
			type="button"
			class="Specimen__toggle"
			aria-expanded={adjusting}
			aria-label={t({ en: 'Adjust', ja: '調整' })}
			onclick={() => (adjusting = !adjusting)}
		>
			<span class="Specimen__plus" aria-hidden="true"></span>
		</button>

		<div class="Specimen__sliders">
			<label class="Specimen__slider">
				<T en="Size" ja="サイズ" />
				<input
					type="range"
					use:rangeDrag
					min={SIZE_MIN}
					max={fit ? SIZE_MAX_FIT : SIZE_MAX_TEXT}
					value={fitting ? fitted : (size ?? sizeDesktop)}
					oninput={(e) => {
						fitting = false;
						size = Number(e.currentTarget.value);
					}}
				/>
			</label>
			<label class="Specimen__slider">
				<T en="Line height" ja="行間" />
				<input type="range" use:rangeDrag min="0.8" max="2" step="0.05" bind:value={leading} />
			</label>
			<label class="Specimen__slider">
				<T en="Spacing" ja="字間" />
				<input
					type="range"
					use:rangeDrag
					min={LETTER_SPACING_MIN}
					max={LETTER_SPACING_MAX}
					step={LETTER_SPACING_STEP}
					bind:value={spacing}
					aria-label={t({ en: 'Letter spacing', ja: '字間' })}
				/>
			</label>
		</div>

		<div class="Specimen__end">
			<div class="Specimen__case" role="group" aria-label={t({ en: 'Letter case', ja: '大文字・小文字' })}>
				{#each CASES as c (c.value)}
					<button
						type="button"
						class:is-active={casing === c.value}
						aria-pressed={casing === c.value}
						aria-label={t(c.name)}
						onclick={() => (casing = casing === c.value ? null : c.value)}
					>
						{c.label}
					</button>
				{/each}
			</div>
			<div class="Specimen__align" role="group" aria-label={t({ en: 'Text alignment', ja: '揃え' })}>
				{#each ALIGNS as option (option)}
					<button
						type="button"
						class:is-active={alignment === option}
						aria-pressed={alignment === option}
						aria-label={t(ALIGN_NAMES[option])}
						onclick={() => (pickedAlign = option)}
					>
						<svg viewBox="0 0 14 10" aria-hidden="true">
							{#each ALIGN_STROKES[option] as [from, to], line (line)}
								<line x1={from} y1={line * 4 + 1} x2={to} y2={line * 4 + 1} />
							{/each}
						</svg>
					</button>
				{/each}
			</div>
			{#if features?.length}
				<details class="Specimen__features" bind:this={menu}>
					<summary class="Specimen__caption">OT Features</summary>
					<div class="Specimen__menu">
						{#each features as f (f.tag)}
							<label>
								<input
									type="checkbox"
									checked={isOn(f)}
									onchange={(e) => (off[f.tag] = !e.currentTarget.checked)}
								/>
								{f.label}
							</label>
						{/each}
					</div>
				</details>
			{/if}
			<!-- The "Buy" link here is gone (2026-12-12, "Buy表記も全て消してOK"). -->
		</div>
	</div>

	<div
		class="Specimen__fit"
		style:font-variation-settings="'wght' {current}"
		style:font-weight={current}
	>
		<div
			bind:this={block}
			class="Specimen__text"
			class:Specimen__text--fit={fit}
			class:en={textFr}
			class:has-ja={textJa}
			contenteditable="plaintext-only"
			spellcheck="false"
			autocapitalize="off"
			role="textbox"
			tabindex="0"
			aria-multiline="true"
			aria-label={t({
				en: `${name} ${label} specimen — click to edit`,
				ja: `${name} ${label}の見本（クリックして編集）`
			})}
			use:fitLines={fitting ? `${current} ${spacing}` : false}
			style:font-size={size === null ? null : `${size}px`}
			style:line-height={leading}
			style:letter-spacing="{spacing}em"
			style:text-align={pickedAlign}
			style:text-transform={casing}
			style:font-feature-settings={featureSettings}
			style:--cols={columns}
			style:--default-align={align}
		>{text}</div>
		{#if textFr}
			<div
				class="Specimen__text fr"
				lang="fr"
				contenteditable="plaintext-only"
				spellcheck="false"
				role="textbox"
				tabindex="0"
				aria-multiline="true"
				aria-label="{name} {label} specimen, French — click to edit"
				style:font-size={size === null ? null : `${size}px`}
				style:line-height={leading}
				style:letter-spacing="{spacing}em"
				style:text-align={pickedAlign}
				style:text-transform={casing}
				style:font-feature-settings={featureSettings}
				style:--cols={columns}
			style:--default-align={align}
			>{textFr}</div>
		{/if}
		{#if textJa}
			<div
				class="Specimen__text ja"
				lang="ja"
				contenteditable="plaintext-only"
				spellcheck="false"
				role="textbox"
				tabindex="0"
				aria-multiline="true"
				aria-label="{name} {label}の見本（クリックして編集）"
				style:font-size={size === null ? null : `${size}px`}
				style:line-height={leading}
				style:letter-spacing="{spacing}em"
				style:text-align={pickedAlign}
				style:text-transform={casing}
				style:font-feature-settings={featureSettings}
				style:--cols={columns}
			style:--default-align={align}
			>{textJa}</div>
		{/if}
	</div>
</div>

<style>
	.Specimen {
		padding: 0 var(--padding);
	}

	.Specimen__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 24px;
		padding-block: 12px;
		border-top: 1px solid var(--color-line);
		font-size: 12px;
		line-height: 1.4;
	}

	/* The weight's name and "OT Features" are always in Humorist (Ango) at the
	   site's regular weight, whatever the face being tried (2026-12-12, at the
	   user's request — "Weight名とかOT Featuresとかは、書体はHUMORIST fw-regularで固定
	   しようか"; it first followed the tester's weight). The page forces the face on
	   every element with !important, so this is as specific as it takes to win. */
	.Specimen__bar .Specimen__style,
	.Specimen__bar .Specimen__style :global(*),
	.Specimen__bar .Specimen__features,
	.Specimen__bar .Specimen__features :global(*) {
		font-family: 'Ango', 'Norma', sans-serif !important;
		font-weight: var(--fw-regular);
		font-variation-settings: normal;
	}

	.Specimen__style {
		position: relative;
		display: inline-flex;
		cursor: pointer;
	}

	/* The ▾: drawn, since the faces have no such character. */
	.Specimen__caption {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}

	.Specimen__caption::before {
		content: '';
		width: 0;
		height: 0;
		border-left: 3px solid transparent;
		border-right: 3px solid transparent;
		border-top: 4px solid currentColor;
	}

	.Specimen__select {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
		font-size: 16px;
	}

	/* On a phone the name goes (the page is the face's own) and the sliders take a
	   line of their own under the rest. */
	.Specimen__name {
		display: none;
	}

	.Specimen__sliders {
		order: 1;
		display: flex;
		flex-basis: 100%;
		min-width: 0;
		gap: 16px;
	}

	.Specimen__slider {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: stretch;
		min-width: 0;
		white-space: nowrap;
	}

	/* On a phone, the adjustments but the weight wait behind a plus (no wording).
	   The button is larger than the mark, for a thumb. */
	.Specimen__toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 24px;
		margin-left: -8px;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	/* A plus that turns into a minus: drawn, like the ▾. */
	.Specimen__plus {
		position: relative;
		width: 11px;
		height: 11px;
	}

	.Specimen__plus::before,
	.Specimen__plus::after {
		content: '';
		position: absolute;
		left: 0;
		top: 5px;
		width: 11px;
		height: 1px;
		background: currentColor;
	}

	.Specimen__plus::after {
		transform: rotate(90deg);
	}

	.is-open .Specimen__plus::after {
		display: none;
	}

	/* The phone's bar (2026-12-10, at the user's request — "テスターのウェイト変更は
	   詳細+に隠さず、表に出しておいて。Weightが左、中心に+、右にOTで"): the weight on
	   the left, then OT Features, Buy and, at the right end, Adjust (2026-12-11 —
	   "テスターの+は右端に寄せて、OTはその左に少し間を空けて配置"; in the middle
	   until then). Open, the
	   case and alignment take a second line and the sliders a third. The end group
	   lets its children into the bar's own order (display: contents); the bar's
	   ::before is the break before the second line. */
	@media (max-width: 767.98px) {
		/* The phone's tester runs to the edges, its bar a little inset (2026-12-12,
		   at the user's request — "SP Tester .Specimen {padding: 0 / .Specimen__bar
		   {padding: 3px 10px 5px; / .Specimen__caption {gap: 3px"). */
		.Specimen {
			padding: 0;
		}

		.Specimen__bar {
			padding: 3px 10px 5px;
			font-size: 10.5px;
		}

		.Specimen__caption {
			gap: 3px;
		}

		/* More specific than the base .Specimen__end rule further down. */
		.Specimen__bar .Specimen__end {
			display: contents;
		}

		/* Whatever follows the weight (OT Features) goes right. */
		.Specimen__style {
			margin-right: auto;
		}

		/* The right end: the mark on the bar's edge, 16px clear of what stands
		   before it (the bar's 24px gap, -21px, then the button's 13px of room
		   left of the mark), the button clear of OT Features. */
		.Specimen__toggle {
			order: 3;
			justify-content: flex-end;
			width: 24px;
			margin-left: -21px;
		}

		.Specimen__features {
			order: 1;
		}

		/* The first line is full (weight, OT Features, Buy, Adjust); this breaks to the second. */
		.Specimen__bar.is-open::before {
			content: '';
			order: 4;
			flex-basis: 100%;
			height: 0;
			margin: -8px 0;
		}

		.Specimen__case,
		.Specimen__align {
			order: 5;
		}

		.Specimen__case {
			margin-right: auto;
		}

		.Specimen__sliders {
			order: 6;
		}

		.Specimen__bar:not(.is-open) .Specimen__case,
		.Specimen__bar:not(.is-open) .Specimen__align,
		.Specimen__bar:not(.is-open) .Specimen__sliders {
			display: none;
		}
	}

	@media (min-width: 768px) {
		.Specimen__name {
			display: inline;
		}

		.Specimen__toggle {
			display: none;
		}

		.Specimen__sliders {
			order: 0;
			flex-basis: auto;
			gap: 24px;
		}

		.Specimen__slider {
			flex: none;
			flex-direction: row;
			align-items: center;
			gap: 12px;
		}
	}

	.Specimen__slider input {
		/* No shadow or tap glow on the control (2026-12-09, "シャドウ…不要"). */
		box-shadow: none;
		filter: none;
		-webkit-tap-highlight-color: transparent;
		/* Its own 129px would hold three of them wider than a phone. */
		width: 100%;
		min-width: 0;
		margin: 0;
		touch-action: none;
		height: 20px;
		appearance: none;
		-webkit-appearance: none;
		background: transparent;
		cursor: pointer;
	}

	@media (min-width: 768px) {
		.Specimen__slider input {
			width: clamp(64px, 8vw, 160px);
		}
	}

	.Specimen__slider input::-webkit-slider-runnable-track {
		height: 1px;
		background: currentColor;
	}

	.Specimen__slider input::-moz-range-track {
		height: 1px;
		background: currentColor;
	}

	.Specimen__slider input::-webkit-slider-thumb {
		-webkit-appearance: none;
		width: 13px;
		height: 13px;
		margin-top: -6px;
		border: 1px solid currentColor;
		border-radius: 50%;
		background: var(--color-bg);
		box-shadow: none;
		filter: none;
	}

	.Specimen__slider input::-moz-range-thumb {
		width: 11px;
		height: 11px;
		border: 1px solid currentColor;
		border-radius: 50%;
		background: var(--color-bg);
	}

	.Specimen__end {
		display: flex;
		align-items: center;
		gap: 24px;
		margin-left: auto;
	}

	.Specimen__align,
	.Specimen__case {
		display: flex;
		gap: 2px;
	}

	.Specimen__align button,
	.Specimen__case button {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		padding: 0;
		border: 1px solid transparent;
		background: transparent;
		cursor: pointer;
		opacity: 0.5;
		border-radius: var(--radius-button);
	}

	.Specimen__align button.is-active,
	.Specimen__case button.is-active {
		border-color: var(--color-line);
		opacity: 1;
	}

	/* The case buttons are words, not icons: wider than the 24px square. */
	.Specimen__case button {
		width: auto;
		min-width: 28px;
		padding: 0 4px;
		color: inherit;
		font: inherit;
		white-space: nowrap;
	}

	.Specimen__align svg {
		width: 14px;
		height: 10px;
		stroke: currentColor;
		stroke-width: 1;
		fill: none;
	}

	.Specimen__features {
		position: relative;
	}

	.Specimen__features summary {
		list-style: none;
		cursor: pointer;
	}

	.Specimen__features summary::-webkit-details-marker {
		display: none;
	}

	.Specimen__menu {
		position: absolute;
		right: 0;
		top: calc(100% + 8px);
		z-index: 5;
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 14px 16px;
		white-space: nowrap;
		background: var(--color-bg);
		border: 1px solid var(--color-line);
	}

	.Specimen__menu label {
		display: flex;
		align-items: center;
		gap: 10px;
		cursor: pointer;
	}

	.Specimen__menu input {
		accent-color: var(--color-text);
	}

	.Specimen__fit {
		container-type: inline-size;
		padding-block: clamp(16px, 2.5vw, 36px) clamp(28px, 4vw, 56px);
	}

	/* Phones: a fitted headline a little smaller (2026-12-11, at the user's request —
	   "SPは少し大見出しのサイズさげて"). The fit is to the container's width, so
	   narrowing it by FIT_INSET_SP either side sets the longest line at 84%. */
	@media (max-width: 767.98px) {
		.Specimen__fit:has(.Specimen__text--fit) {
			--fit-inset-sp: 8%;
			padding-inline: var(--fit-inset-sp);
		}
	}

	.Specimen__text {
		/* Until the size is set on mount. */
		font-size: 16px;
		white-space: pre-wrap;
		overflow-wrap: break-word;
		color: var(--color-text);
		text-align: var(--default-align, left);
		caret-color: currentColor;
		outline: none;
		cursor: text;
	}

	/* A phone's text starts centred, whatever the face's own default is, until
	   the alignment buttons are used (2026-12-12, at the user's request — "SPのテス
	   ター文章、全てcenterにして"). An inline text-align (a pick) wins over this. */
	@media (max-width: 767.98px) {
		.Specimen__text {
			--default-align: center !important;
		}
	}

	/* Until fitLines has measured. */
	.Specimen__text--fit {
		font-size: 15cqw;
	}

	@media (min-width: 768px) {
		.Specimen__text {
			column-count: var(--cols, 1);
			column-gap: 40px;
		}
	}

	/* One language at a time, as on the rest of the page. */
	.fr {
		display: none;
	}

	:global([data-lang='fr']) .fr {
		display: block;
	}

	:global([data-lang='fr']) .en {
		display: none;
	}

	.ja {
		display: none;
	}

	:global([data-lang='ja']) .ja {
		display: block;
	}

	/* The English hides only where there is Japanese to take its place. */
	:global([data-lang='ja']) .has-ja {
		display: none;
	}
</style>
