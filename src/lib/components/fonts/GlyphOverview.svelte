<!-- Glyph Overview, after Kontrapunkt Type's: a style switch and a "Show
     metrics" toggle, then — left — one glyph set huge with the font's vertical
     metrics ruled across it, and — right — the encoded characters in boxed
     grids, one per Unicode block (since 2026-11-30, after CAST's Franco Stone
     page) and then one per OpenType feature that swaps glyphs, shown with it
     on (a ligature feature shows the letters it joins, a pair or three to a
     square); each character sits in its own square of the grid and any can be
     picked. All groups show at once, and from
     tablet width up the big glyph stays on screen while they scroll past.
     Everything shown is the shipped font's own (see
     $lib/data/humoristOverview.ts).

     The big glyph's box is exactly the font's line box: line-height is
     (ascender - descender) / 1000, so the baseline sits `ascender` units below
     the top, and each metric line is placed from the top at
     (ascender - value) / 1000 em. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import type { TypefaceWeight } from '$lib/data/typefaces.js';
	import type { GlyphGroup, MetricLine } from '$lib/data/humoristOverview.js';
	import SectionHeading from './SectionHeading.svelte';
	import T from '$lib/components/T.svelte';
	import { t } from '$lib/state/lang.svelte';

	interface Props {
		/** Public name, for the style names ("PF Humorist Regular"). */
		name: string;
		weights: TypefaceWeight[];
		groups: GlyphGroup[];
		/** Ascender first, descender last (hhea), the lines in between. */
		metrics: MetricLine[];
	}

	let { name, weights, groups, metrics }: Props = $props();

	/** The glyph on the stage until one is picked (Basic Latin starts at the space). */
	const DEFAULT_CHAR = 'A';

	const defaultWeight = $derived(weights.find((w) => /(^| )Regular$/.test(w.word ?? w.label)) ?? weights[0]);
	let weightId = $state<number | null>(null);
	const weight = $derived(weights.find((w) => w.id === weightId) ?? defaultWeight);

	/** The cell picked: its character, and its group's OpenType feature if any
	 *  (the same character can sit in a block and in a feature's group). */
	let picked = $state<{ char: string; feature?: string } | null>(null);
	const selected = $derived(picked?.char ?? DEFAULT_CHAR);
	const selectedFeature = $derived(picked?.feature);

	let showMetrics = $state(true);

	const ascender = $derived(metrics[0]?.value ?? 1000);
	const descender = $derived(metrics[metrics.length - 1]?.value ?? -200);

	/** The code point, or a ligature's code points one after another. */
	const hex = (c: string) =>
		[...c].map((ch) => 'U+' + (ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')).join(' ');
	/** A group's squares: its characters, or a ligature feature's sequences
	 *  (since Gigi Sans VF22), each set whole in one square. */
	const cellsOf = (g: GlyphGroup) => g.sequences ?? [...g.chars];
	/** A cell's name for a screen reader: the character (the space has nothing
	 *  to read out), its code point and its feature group's title. */
	const label = (c: string, group?: string) =>
		`${c === ' ' ? t({ en: 'Space', ja: 'スペース' }) : c} ${hex(c)}${group ? `, ${group}` : ''}`;
	/** font-feature-settings with the feature on. It goes on the element that
	 *  holds the text: base.css sets the property on spans and buttons. */
	const featureOn = (tag?: string) => (tag ? `"${tag}" 1` : undefined);
	const selectedTitle = $derived(groups.find((g) => g.feature && g.feature === selectedFeature)?.title);

	// Where the baseline really is. The browser sets the text on a whole device
	// pixel, so the baseline the metrics predict (ascender / 1000 × size from
	// the top) can be a pixel off from where the letters stand: the line then
	// floats under them, or cuts into them (2026-11-21, at the user's request —
	// "baselineとグリフの間に隙間1pxくらいある"). A zero-size marker sitting on
	// the text's baseline is measured, and every line and the grid hang from
	// that.
	let frameEl = $state<HTMLElement>();
	let baseMarker = $state<HTMLElement>();
	let baseY = $state<number | null>(null);

	function measureBaseline() {
		if (!frameEl || !baseMarker) return;
		const dpr = window.devicePixelRatio || 1;
		// From the top of the frame's padding box (inside its border), which is
		// what the lines and the grid are positioned from.
		const y =
			baseMarker.getBoundingClientRect().top -
			(frameEl.getBoundingClientRect().top + frameEl.clientTop);
		baseY = Math.round(y * dpr) / dpr;
	}

	// A new glyph or weight changes the text; wait for it to be laid out.
	$effect(() => {
		void selected;
		void selectedFeature;
		void weight.axisValue;
		void showMetrics;
		requestAnimationFrame(measureBaseline);
	});

	onMount(() => {
		measureBaseline();
		const observer = frameEl ? new ResizeObserver(measureBaseline) : undefined;
		if (frameEl) observer?.observe(frameEl);
		document.fonts?.ready.then(measureBaseline);
		document.fonts?.addEventListener('loadingdone', measureBaseline);
		return () => {
			observer?.disconnect();
			document.fonts?.removeEventListener('loadingdone', measureBaseline);
		};
	});
</script>

<section class="GlyphOverview" aria-label="Glyph Overview">
	<SectionHeading title="Glyph Overview" />

	<div class="GlyphOverview__bar">
		<select
			class="GlyphOverview__select"
			aria-label={t({ en: 'Style', ja: 'スタイル' })}
			value={weight.id}
			onchange={(e) => (weightId = Number(e.currentTarget.value))}
		>
			{#each weights as w (w.id)}
				<option value={w.id}>{name} {w.label}</option>
			{/each}
		</select>

		<button
			type="button"
			class="GlyphOverview__switch"
			class:is-on={showMetrics}
			role="switch"
			aria-checked={showMetrics}
			onclick={() => (showMetrics = !showMetrics)}
		>
			<span class="GlyphOverview__track" aria-hidden="true"
				><span class="GlyphOverview__knob"></span></span
			>
			<T en="Show metrics" ja="メトリクスを表示" />
		</button>
	</div>

	<div class="GlyphOverview__grid">
		<div class="GlyphOverview__stage">
			<!-- Framed from the ascender to the descender, with nothing above or
			     below (2026-11-30, at the user's request; a square until then): the
			     frame is the font's line box, its top and bottom edges standing for
			     those two lines. The grid fills it and the other lines run across.
			     Nothing is clipped: a glyph drawn past either line shows past the
			     edge. -->
			<div
				class="GlyphOverview__frame"
				bind:this={frameEl}
				style="--asc: {ascender}; --desc: {descender};{baseY === null ? '' : ` --base: ${baseY}px;`}"
			>
				{#if showMetrics}
					<!-- The square grid: a cell is 20 units (40 until 2026-11-21, then "もっと
					     細かくしたい"), which every metric line (1000, 720, 480, 0, -200)
					     lands on. Paler than the lines. -->
					<div class="GlyphOverview__paper" aria-hidden="true"></div>
					{#each metrics as m, i (m.label)}
						<div
							class="GlyphOverview__line"
							class:is-top={i === 0}
							class:is-bottom={i === metrics.length - 1}
							style="--v: {m.value}"
						>
							<span class="GlyphOverview__lineText">
								<span>{m.label}</span><span>{m.value}</span>
							</span>
						</div>
					{/each}
				{/if}
				<div
					class="GlyphOverview__em"
					style="font-variation-settings: 'wght' {weight.axisValue}; font-weight: {weight.axisValue};"
				>
					<span class="GlyphOverview__glyph" aria-label={label(selected, selectedTitle)}
						><span class="GlyphOverview__text" style:font-feature-settings={featureOn(selectedFeature)}
							>{selected}<i class="GlyphOverview__base" bind:this={baseMarker}></i></span
						></span
					>
				</div>
			</div>
		</div>

		<div class="GlyphOverview__sets">
			{#each groups as g (g.title)}
				<div class="GlyphOverview__group">
					<p class="GlyphOverview__groupTitle">{g.title}</p>
					<div
						class="GlyphOverview__cells"
						role="group"
						aria-label={g.title}
						style="font-variation-settings: 'wght' {weight.axisValue}; font-weight: {weight.axisValue};"
					>
						{#each cellsOf(g) as c (c)}
							{@const isSelected = c === selected && g.feature === selectedFeature}
							<button
								type="button"
								class="GlyphOverview__cell"
								class:is-selected={isSelected}
								aria-pressed={isSelected}
								aria-label={label(c, g.feature ? g.title : undefined)}
								title={hex(c)}
								style:font-feature-settings={featureOn(g.feature)}
								onclick={() => (picked = { char: c, feature: g.feature })}>{c}</button
							>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.GlyphOverview {
		/* The lines of the big glyph's frame and of the characters' grid. */
		--line: color-mix(in srgb, var(--color-text) 30%, var(--color-bg));
		padding: 0 var(--padding);
		margin-top: 96px;
	}

	.GlyphOverview__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 24px;
		padding-top: 16px;
	}

	/* The style switch: an outlined pill with its own chevron. */
	.GlyphOverview__select {
		appearance: none;
		-webkit-appearance: none;
		border: 1px solid var(--color-text);
		border-radius: var(--radius-button);
		background-color: transparent;
		background-image: var(--select-arrow, url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23000' stroke-width='1.2'/%3E%3C/svg%3E"));
		background-repeat: no-repeat;
		background-position: right 12px center;
		color: var(--color-text);
		padding: 5px 32px 5px 14px;
		font-size: 14px;
		line-height: 1.3;
		cursor: pointer;
	}

	.GlyphOverview__switch {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--color-text);
		font-size: 14px;
		cursor: pointer;
	}

	.GlyphOverview__track {
		position: relative;
		width: 40px;
		height: 22px;
		border: 1px solid var(--color-text);
		border-radius: 999px;
	}

	.GlyphOverview__knob {
		position: absolute;
		top: 3px;
		left: 3px;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--color-text);
		transition: transform 0.2s ease;
	}

	.GlyphOverview__switch.is-on .GlyphOverview__knob {
		transform: translateX(18px);
	}

	.GlyphOverview__grid {
		display: grid;
		gap: 40px;
		margin-top: 32px;
	}

	@media (min-width: 768px) {
		.GlyphOverview__grid {
			grid-template-columns: 1fr 1fr;
			gap: 24px;
		}
	}

	/* ── The big glyph with its metrics ── */
	.GlyphOverview__stage {
		container-type: inline-size;
	}

	/* Beside the characters the stage pins below the Header while they scroll.
	   On a short window the glyph, and the frame with it, shrinks to fit. */
	@media (min-width: 768px) {
		.GlyphOverview__stage {
			--pin-top: calc(var(--header-bar-h) + 16px);
			position: sticky;
			top: var(--pin-top);
			align-self: start;
		}

		/* The screen below the pin, less 16px clear at the bottom and the
		   frame's 2px of border, as a font size. */
		.GlyphOverview__frame {
			--fit: calc((100vh - var(--pin-top) - 18px) * 1000 / (var(--asc) - var(--desc)));
		}
	}

	/* The frame: as wide as the stage and exactly as tall as the em box, the
	   font's line box (ascender - descender), which is all it holds in flow. The
	   grid and the metric lines are positioned from its top (--base is the
	   measured baseline, from there). cqw is the stage's width; --fit is the
	   largest size the screen's height allows (set where the stage pins). */
	.GlyphOverview__frame {
		--fs: min(62cqw, 520px, var(--fit, 520px));
		/* A whole number of 20-unit cells (50 to the em): whole pixels for the
		   grid and for every line. */
		--grid: color-mix(in srgb, var(--color-text) 6%, var(--color-bg));
		--em-h: calc(var(--fs) * (var(--asc) - var(--desc)) / 1000);
		/* Until the baseline is measured: where the metrics put it. */
		--base: calc(var(--asc) / 1000 * var(--fs));
		position: relative;
		border: 1px solid var(--line);
	}

	@supports (width: round(nearest, 1px, 1px)) {
		.GlyphOverview__frame {
			--fs: min(round(nearest, min(62cqw, 520px), 50px), round(down, var(--fit, 520px), 50px));
		}
	}

	.GlyphOverview__em {
		position: relative;
		height: var(--em-h);
	}

	/* The square grid, a cell 20 units wide and tall. Its rows hang from the
	   baseline and its columns from the middle of the box (where the glyph is
	   centred); the lines are the same 1px as the metric lines and paler. */
	.GlyphOverview__paper {
		position: absolute;
		inset: 0;
		pointer-events: none;
		background-image:
			linear-gradient(to right, var(--grid) 1px, transparent 1px),
			linear-gradient(to bottom, var(--grid) 1px, transparent 1px);
		background-size: calc(var(--fs) / 50) calc(var(--fs) / 50);
		background-position: round(down, calc(50cqw - 1px), 1px) var(--base);
	}

	.GlyphOverview__glyph {
		position: absolute;
		inset: 0;
		display: flex;
		justify-content: center;
		font-size: var(--fs);
		line-height: calc((var(--asc) - var(--desc)) / 1000);
		letter-spacing: 0;
		color: var(--color-text);
		user-select: none;
	}

	/* The marker the baseline is measured from: no size, on the text's baseline. */
	.GlyphOverview__text {
		display: inline;
	}

	.GlyphOverview__base {
		display: inline-block;
		width: 0;
		height: 0;
		vertical-align: baseline;
	}

	/* From the baseline up: the metric lines are solid (the grid under them is
	   paler, and must not add to them). */
	.GlyphOverview__line {
		position: absolute;
		left: 0;
		right: 0;
		height: 0;
		top: calc(var(--base) - var(--v) / 1000 * var(--fs));
		border-top: 1px solid var(--line);
		pointer-events: none;
	}

	/* The first and last lines are the frame's own edges: only their labels
	   show, the ascender's below its line so that it stays inside. */
	.GlyphOverview__line.is-top,
	.GlyphOverview__line.is-bottom {
		border-top: 0;
	}

	.GlyphOverview__line.is-top .GlyphOverview__lineText {
		top: 2px;
		bottom: auto;
	}

	.GlyphOverview__lineText {
		position: absolute;
		left: 8px;
		right: 8px;
		bottom: 2px;
		display: flex;
		justify-content: space-between;
		font-size: 12px;
		line-height: 1.3;
		letter-spacing: 0;
		color: var(--color-text);
		font-variation-settings: 'wght' var(--fw-regular);
	}

	/* ── The characters ── */
	.GlyphOverview__sets {
		display: grid;
		gap: 20px;
		align-content: start;
	}

	.GlyphOverview__groupTitle {
		margin: 0 0 6px;
		font-size: 12px;
		line-height: 1.3;
		letter-spacing: 0;
		color: var(--color-text);
		opacity: 0.6;
	}

	/* Each character in its own square of a ruled grid (2026-11-30, at the
	   user's request); the places a last row leaves empty are not ruled. */
	.GlyphOverview__cells {
		display: grid;
		grid-template-columns: repeat(8, minmax(0, 1fr));
	}

	/* 14 across once a column is wide enough for it (8 until then, so that the
	   squares never get too small to read). */
	@media (min-width: 1100px) {
		.GlyphOverview__cells {
			grid-template-columns: repeat(14, minmax(0, 1fr));
		}
	}

	.GlyphOverview__cell {
		aspect-ratio: 1;
		display: grid;
		place-items: center;
		padding: 0;
		/* A square rules its right and bottom edge; the first row and the first
		   column close the other two, so no line is drawn twice. */
		border: 0 solid var(--line);
		border-width: 0 1px 1px 0;
		background: transparent;
		color: var(--color-text);
		font-size: clamp(16px, 1.5vw, 22px);
		line-height: 1;
		letter-spacing: 0;
		cursor: pointer;
	}

	@media (max-width: 1099.98px) {
		.GlyphOverview__cell:nth-child(-n + 8) {
			border-top-width: 1px;
		}

		.GlyphOverview__cell:nth-child(8n + 1) {
			border-left-width: 1px;
		}
	}

	@media (min-width: 1100px) {
		.GlyphOverview__cell:nth-child(-n + 14) {
			border-top-width: 1px;
		}

		.GlyphOverview__cell:nth-child(14n + 1) {
			border-left-width: 1px;
		}
	}

	.GlyphOverview__cell:hover {
		background: color-mix(in srgb, var(--color-text) 7%, transparent);
	}

	.GlyphOverview__cell.is-selected {
		background: color-mix(in srgb, var(--color-text) 14%, transparent);
	}
</style>
