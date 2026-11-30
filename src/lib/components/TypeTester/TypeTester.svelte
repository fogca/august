<script lang="ts">
	import { untrack } from 'svelte';
	import { browser } from '$app/environment';
	import WeightRow from './WeightRow.svelte';
	import { weightName } from './presets.js';
	import type { WeightDef, TesterLine } from './presets.js';
	import {
		MOBILE_BREAKPOINT_PX,
		PHONE_BASE_WIDTH_PX,
		PHONE_DISPLAY_MIN_PX,
		DESKTOP_BASE_TEXT_WIDTH_PX,
		DESKTOP_SIDE_PADDING_PX,
		DESKTOP_DISPLAY_MIN_PX,
		WEIGHT_ROW_SIZE_DEFAULT_DESKTOP,
		WEIGHT_ROW_SIZE_DEFAULT_MOBILE,
		WEIGHT_ROW_NOTE_DEFAULT_DESKTOP,
		WEIGHT_ROW_NOTE_DEFAULT_MOBILE,
		WEIGHT_ROW_ALIGN_DEFAULT_DESKTOP,
		WEIGHT_ROW_ALIGN_DEFAULT_MOBILE
	} from './presets.js';

	interface Props {
		weights: WeightDef[];
		fontFamily: string;
		/** The typeface's public name, for what the page says about it — the
		 *  CSS family (`fontFamily`) is an internal name and falls back here
		 *  only when none is given. */
		name?: string;
		/** Per-weight default word — row i uses defaultTexts[i % length]. One
		 *  word per row: at the default size a sentence would fill the row. */
		defaultTexts: string[];
		/** Body text set under each word, paired by the same index. */
		defaultNotes?: string[];
		/** The typeface's whole weight scale, to name a line's weight by. A
		 *  placeholder shows one weight row only (`weights`), which cannot. */
		weightScale?: WeightDef[];
		/** Lines with a text, weight and size of their own, from a single word
		 *  the width of the screen to running text. Shown above the weight
		 *  rows. */
		lines?: TesterLine[];
		/** When false, show an "in development" notice */
		available?: boolean;
		/** The notice's own wording, where the default ("Preview shown in
		 *  Norma.") would not be true — a placeholder's stand-in face. */
		notice?: string;
		/** Per-typeface override for the desktop default title size — falls
		 *  back to WEIGHT_ROW_SIZE_DEFAULT_DESKTOP when omitted. */
		defaultSizeDesktop?: number;
		/** Same, for the mobile default (2026-09, at the user's request —
		 *  "NormaのタイプテスターデフォfsをSpでは24pxにして") — falls back to
		 *  WEIGHT_ROW_SIZE_DEFAULT_MOBILE when omitted. */
		defaultSizeMobile?: number;
		/** Every row gets a weight menu over `weightScale` (2026-11-08,
		 *  Humorist — a real variable font, so any stop is drawn). */
		selectableWeights?: boolean;
	}

	let {
		weights,
		fontFamily,
		name,
		defaultTexts,
		defaultNotes,
		weightScale,
		lines,
		available = true,
		notice,
		defaultSizeDesktop,
		defaultSizeMobile,
		selectableWeights = false
	}: Props = $props();

	const weightOptions = $derived(selectableWeights ? (weightScale ?? weights) : undefined);

	// Viewport-dependent default size (evaluated once on mount). Only the
	// initial defaultSizeDesktop/defaultSizeMobile prop values are read — same
	// deliberate one-time-read pattern as GlyphSet.svelte's
	// DEFAULT_WEIGHT/DEFAULT_GLYPH, wrapped in untrack() to say so explicitly
	// rather than leave it as an unexplained lint warning.
	const isPhone = browser && window.innerWidth < MOBILE_BREAKPOINT_PX;
	// Desktop sizes are set for a 1440px window; display sizes shrink with a
	// narrower one (never grow) so a line set to fit stays on one line.
	const desktopScale = browser && !isPhone
		? Math.min(1, (window.innerWidth - 2 * DESKTOP_SIDE_PADDING_PX) / DESKTOP_BASE_TEXT_WIDTH_PX)
		: 1;
	const desktopSize = (px: number) => (px >= DESKTOP_DISPLAY_MIN_PX ? Math.floor(px * desktopScale) : px);
	const initialSize = isPhone
		? (untrack(() => defaultSizeMobile) ?? WEIGHT_ROW_SIZE_DEFAULT_MOBILE)
		: desktopSize(untrack(() => defaultSizeDesktop) ?? WEIGHT_ROW_SIZE_DEFAULT_DESKTOP);
	const initialNoteSize = isPhone
		? WEIGHT_ROW_NOTE_DEFAULT_MOBILE
		: WEIGHT_ROW_NOTE_DEFAULT_DESKTOP;
	const initialAlign = isPhone ? WEIGHT_ROW_ALIGN_DEFAULT_MOBILE : WEIGHT_ROW_ALIGN_DEFAULT_DESKTOP;

	// A line's starting size: the desktop one (set for a 1440px window, scaled
	// down on a narrower one if it is a display line), or on a phone its
	// sizeMobile (set for a 390px screen) scaled to this screen likewise.
	const phoneScale = isPhone ? window.innerWidth / PHONE_BASE_WIDTH_PX : 1;
	function lineSize(l: TesterLine): number {
		if (!isPhone) {
			return desktopSize(l.sizeDesktop);
		}
		return l.sizeMobile >= PHONE_DISPLAY_MIN_PX ? Math.floor(l.sizeMobile * phoneScale) : l.sizeMobile;
	}

	// Its starting text: a phone takes textMobile, where a line has one.
	const lineText = (l: TesterLine) => (isPhone ? (l.textMobile ?? l.text) : l.text);

	// A tester line is a weight row that sets its own size, weight and spacing.
	// Its label is the typeface's name and the weight's name ("Medium") —
	// nothing that pretends to be a style of its own.
	function lineWeight(l: TesterLine, i: number): WeightDef {
		return { id: i, name: name ?? fontFamily, label: weightName(weightScale ?? weights, l.wght), axisValue: l.wght };
	}
</script>

<section class="TypeTester" aria-label="Type Tester — {name ?? fontFamily}">
	<div class="TypeTester__header">
		<h2 class="TypeTester__title">Type Tester</h2>
		<p class="TypeTester__hint">Click any line to edit · drag A—A to resize</p>
		{#if !available}
			<p class="TypeTester__notice">
				{notice ?? `${name ?? fontFamily} is in development. Preview shown in Norma.`}
			</p>
		{/if}
	</div>

	<div class="TypeTester__rows" role="list" aria-label="Type specimens">
		{#each lines ?? [] as line, i (i)}
			<WeightRow
				weight={lineWeight(line, i)}
				title={name ?? fontFamily}
				defaultText={lineText(line)}
				{fontFamily}
				initialSize={lineSize(line)}
				{initialAlign}
				lineHeight={line.lineHeight}
				letterSpacing={line.letterSpacing}
				columns={line.columns}
				{weightOptions}
			/>
		{/each}
		{#each weights as weight, i (weight.id)}
			<!-- Titled with the typeface's name, like the lines above (2026-11-09):
			     the weight's own name is its scale number ("5"), never shown. -->
			<WeightRow
				{weight}
				title={name ?? fontFamily}
				defaultText={defaultTexts[i % defaultTexts.length]}
				defaultNote={defaultNotes?.[i % defaultNotes.length]}
				{fontFamily}
				{initialSize}
				{initialNoteSize}
				{initialAlign}
				{weightOptions}
			/>
		{/each}
	</div>
</section>

<style>
	/* padding-inline 0 so WeightRow border lines can span the full viewport */
	.TypeTester {
		display: flex;
		flex-direction: column;
		padding-top: 60px;
		padding-inline: 0;
	}

	/* Unlike .TypeTester itself (padding-inline:0 so WeightRow's border lines
	   can span full-bleed), the header text needs real inset at every size —
	   it was sitting flush against the screen edge on mobile. */
	.TypeTester__header {
		padding-bottom: 32px;
		padding-inline: var(--padding);
	}

	.TypeTester__title {
		font-family: var(--font-en), sans-serif;
		font-size: var(--fs-h5);
		font-weight: var(--page-regular, var(--fw-base));
		color: var(--color-text-mute);
		letter-spacing: 0;
	}

	.TypeTester__hint {
		font-family: var(--font-en), sans-serif;
		font-size: var(--fs-h6);
		font-weight: var(--page-regular, var(--fw-base));
		color: var(--color-text-mute);
		margin-top: 6px;
		opacity: 0.7;
	}

	.TypeTester__notice {
		font-family: var(--font-en), sans-serif;
		font-size: var(--fs-h6);
		font-weight: var(--page-regular, var(--fw-base));
		color: var(--color-text-mute);
		margin-top: 4px;
		opacity: 0.7;
	}

	/* No horizontal padding here — WeightRow pads its own content so its
	   border lines can run the full viewport width. */
	.TypeTester__rows {
		flex: 1;
	}
</style>
