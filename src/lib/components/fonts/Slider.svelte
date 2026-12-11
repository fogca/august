<!-- A full-width slider at 16:9 (2026-12-08, at the user's request —
     "pc/sp width100vwで画像を表示…16:9などで高さを固定して、画像をスライダーで").
     A finger swipes it natively (scroll-snap); the mouse swipes or uses the
     arrows. It moves on by itself while on screen and left alone. -->
<script lang="ts">
	import { t } from '$lib/state/lang.svelte';
	import { onMount } from 'svelte';
	import type { Slide } from '$lib/data/typefacePages.js';

	let { slides, label }: { slides: Slide[]; label: string } = $props();

	const INTERVAL_MS = 4500;
	/** A mouse drag of this much turns the slide. */
	const SWIPE_PX = 40;

	let track = $state<HTMLElement>();
	let root = $state<HTMLElement>();
	let index = $state(0);
	let held = false;
	let seen = false;
	let pressedAt: number | null = null;

	function go(to: number) {
		if (!track) return;
		const next = (to + slides.length) % slides.length;
		track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
	}

	function onScroll() {
		if (track && track.clientWidth) index = Math.round(track.scrollLeft / track.clientWidth);
	}

	function release(e: PointerEvent) {
		if (pressedAt === null) return;
		const dx = e.clientX - pressedAt;
		pressedAt = null;
		if (Math.abs(dx) >= SWIPE_PX) go(index + (dx < 0 ? 1 : -1));
	}

	onMount(() => {
		if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const watch = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting), {
			threshold: 0.5
		});
		watch.observe(root);
		const timer = setInterval(() => {
			if (seen && !held) go(index + 1);
		}, INTERVAL_MS);
		return () => {
			watch.disconnect();
			clearInterval(timer);
		};
	});
</script>

<div
	bind:this={root}
	class="Slider"
	role="group"
	aria-roledescription="carousel"
	aria-label={label}
	onpointerenter={() => (held = true)}
	onpointerleave={() => (held = false)}
	onfocusin={() => (held = true)}
	onfocusout={() => (held = false)}
>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		bind:this={track}
		class="Slider__track"
		tabindex="0"
		onscroll={onScroll}
		onpointerdown={(e) => {
			if (e.pointerType === 'mouse') pressedAt = e.clientX;
		}}
		onpointerup={release}
		onpointercancel={() => (pressedAt = null)}
		ondragstart={(e) => e.preventDefault()}
	>
		{#each slides as slide, i (i)}
			<div class="Slider__slide">
				{#if slide.kind === 'image'}
					<img
						src={slide.src}
						alt={t({ en: slide.alt, ja: slide.altJa })}
						loading={i === 0 ? 'lazy' : 'eager'}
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

	{#if slides.length > 1}
		<div class="Slider__controls">
			<button
				type="button"
				aria-label={t({ en: 'Previous slide', ja: '前のスライド' })}
				onclick={() => go(index - 1)}>←</button>
			<span aria-live="polite">{index + 1} / {slides.length}</span>
			<button
				type="button"
				aria-label={t({ en: 'Next slide', ja: '次のスライド' })}
				onclick={() => go(index + 1)}>→</button>
		</div>
	{/if}
</div>

<style>
	.Slider {
		position: relative;
	}

	.Slider__track {
		display: flex;
		overflow-x: auto;
		overflow-y: hidden;
		scroll-snap-type: x mandatory;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
		aspect-ratio: 16 / 9;
		cursor: grab;
		user-select: none;
	}

	.Slider__track::-webkit-scrollbar {
		display: none;
	}

	.Slider__slide {
		flex: 0 0 100%;
		min-width: 0;
		height: 100%;
		overflow: hidden;
		scroll-snap-align: start;
		container-type: inline-size;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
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
