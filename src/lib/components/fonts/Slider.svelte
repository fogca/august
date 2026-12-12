<!-- A strip of pictures at one fixed height, side by side with a 10px gap, each at
     its own proportion (2026-12-12, at the user's request — "画像スライダーは1枚ず
     つ表示するというよりかは、それぞれ高さだけ固定して、gap10pxで横に並んでるって
     感じにして。spでは50vh、pcでは60vh"). It was one 16:9 slide at a time, full width.
     A finger or trackpad scrolls it natively, the mouse drags it (dragScroll) or
     uses the arrows. -->
<script lang="ts">
	import { t } from '$lib/state/lang.svelte';
	import { dragScroll } from '$lib/actions/dragScroll';
	import type { Slide } from '$lib/data/typefacePages.js';

	let { slides, label }: { slides: Slide[]; label: string } = $props();

	/** The arrows and the "1 / 9" count are not shown for now (2026-12-12, "<6/7>など
	 *  は一旦非表示で"); the strip is dragged or swiped. */
	const SHOW_CONTROLS = false;
	/** How close (px) to the end counts as being at it. */
	const END_SLACK = 4;

	let track = $state<HTMLElement>();
	let index = $state(0);

	/** The first picture not yet scrolled out of sight at the left. */
	function current(): number {
		if (!track) return 0;
		const items = Array.from(track.children) as HTMLElement[];
		const at = items.findIndex((el) => el.offsetLeft + el.offsetWidth > track!.scrollLeft + 2);
		return at < 0 ? 0 : at;
	}

	function onScroll() {
		index = current();
	}

	/** One picture on, or back; past the last it comes round to the first. */
	function step(delta: 1 | -1) {
		if (!track) return;
		const items = Array.from(track.children) as HTMLElement[];
		const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - END_SLACK;
		let to = current() + delta;
		if (delta > 0 && atEnd) to = 0;
		if (delta < 0 && current() === 0 && track.scrollLeft <= END_SLACK) to = items.length - 1;
		to = Math.min(Math.max(to, 0), items.length - 1);
		track.scrollTo({ left: items[to].offsetLeft, behavior: 'smooth' });
	}
</script>

<div class="Slider" role="group" aria-roledescription="carousel" aria-label={label}>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div bind:this={track} class="Slider__track" tabindex="0" onscroll={onScroll} use:dragScroll>
		{#each slides as slide, i (i)}
			<div class="Slider__slide" class:is-image={slide.kind === 'image'}>
				{#if slide.kind === 'image'}
					<img
						src={slide.src}
						alt={t({ en: slide.alt, ja: slide.altJa })}
						fetchpriority={i === 0 ? undefined : 'low'}
						decoding="async"
						draggable="false"
						style:object-fit={slide.fit ?? 'cover'}
						style:background={slide.bg}
					/>
				{:else if slide.kind === 'posters'}
					<div class="Slider__posters" data-header-tone>
						{#each slide.items as poster, n (n)}
							<div class="Slider__sheet tone-{poster.tone}">
								<p
									class="Slider__list"
									style:font-variation-settings="'wght' {poster.weight}"
									style:font-weight={poster.weight}
								>{poster.text}</p>
							</div>
						{/each}
					</div>
				{:else}
					<div class="Slider__word tone-{slide.tone}" data-header-tone>
						<span
							style:font-size="{slide.size}cqw"
							style:font-variation-settings="'wght' {slide.weight}"
							style:font-weight={slide.weight}>{slide.text}</span
						>
					</div>
				{/if}
			</div>
		{/each}
	</div>

	{#if SHOW_CONTROLS && slides.length > 1}
		<div class="Slider__controls">
			<button
				type="button"
				aria-label={t({ en: 'Previous picture', ja: '前の画像' })}
				onclick={() => step(-1)}>←</button>
			<span aria-live="polite">{index + 1} / {slides.length}</span>
			<button
				type="button"
				aria-label={t({ en: 'Next picture', ja: '次の画像' })}
				onclick={() => step(1)}>→</button>
		</div>
	{/if}
</div>

<style>
	.Slider {
		/* One height for every picture: 60vh on a PC, 50vh on a phone. */
		--slider-h: 60vh;
		--slider-gap: 10px;
		position: relative;
		/* Room below the strip (2026-12-12, "下側も余白は120pxは欲しい"). */
		padding-bottom: 120px;
	}

	@media (max-width: 767.98px) {
		.Slider {
			--slider-h: 50vh;
		}
	}

	.Slider__track {
		position: relative;
		display: flex;
		gap: var(--slider-gap);
		height: var(--slider-h);
		/* The first picture starts where the page's other content does, and scrolls
		   away to the edge with the rest (2026-12-12, "1枚目の左に余白を入れて、他の
		   コンテンツと左側が最初alignするように"). */
		padding-inline-start: var(--padding);
		overflow-x: auto;
		overflow-y: hidden;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
		cursor: grab;
		user-select: none;
	}

	.Slider__track:global(.is-dragging) {
		cursor: grabbing;
	}

	.Slider__track::-webkit-scrollbar {
		display: none;
	}

	/* A picture keeps its own proportion at the strip's height (16:9 until it has
	   loaded); anything else is a 16:9 box. */
	.Slider__slide {
		flex: 0 0 auto;
		height: 100%;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		container-type: inline-size;
	}

	.Slider__slide.is-image {
		aspect-ratio: auto;
		container-type: normal;
	}

	img {
		display: block;
		width: auto;
		height: 100%;
		aspect-ratio: auto 16 / 9;
	}

	.Slider__posters,
	.Slider__word {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
	}

	.Slider__posters {
		gap: 4cqw;
		background: var(--tf-paper);
		color: var(--tf-ink);
	}

	/* Three sheets of 3:4, as tall as about three quarters of the slide. */
	.Slider__sheet {
		width: 24cqw;
		aspect-ratio: 3 / 4;
		padding: 2cqw;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}

	/* The white sheet on the white ground is drawn by its edge. */
	.Slider__sheet.tone-paper {
		box-shadow: inset 0 0 0 1px var(--tf-ink);
	}

	.Slider__list {
		margin: 0;
		/* Seven lines in the sheet's height, the longest name in its width. */
		font-size: 3.2cqw;
		line-height: 1.12;
		text-align: center;
		white-space: pre-line;
		color: inherit;
	}

	.Slider__word span {
		line-height: 1;
		letter-spacing: -0.02em;
		color: inherit;
	}

	/* base.css colours every element from --color-text, so the token is what is set. */
	.tone-ink {
		--color-text: var(--tf-paper);
		background: var(--tf-ink);
		color: var(--color-text);
	}

	.tone-paper {
		--color-text: var(--tf-ink);
		background: var(--tf-paper);
		color: var(--color-text);
	}

	.tone-accent {
		--color-text: var(--tf-on-accent);
		background: var(--tf-accent);
		color: var(--color-text);
	}

	/* On a plate of the page's paper: legible on any photograph. On the left: the
	   Buy pill is fixed at the right. */
	.Slider__controls {
		--color-text: var(--tf-ink);
		position: absolute;
		left: var(--padding);
		bottom: clamp(8px, 1.6vw, 24px);
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 1px 4px;
		font-size: 12px;
		background: var(--tf-paper);
		color: var(--color-text);
	}

	.Slider__controls span,
	.Slider__controls button {
		color: var(--color-text);
	}

	.Slider__controls button {
		padding: 4px 6px;
		cursor: pointer;
	}
</style>
