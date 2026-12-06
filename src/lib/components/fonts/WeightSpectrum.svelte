<!-- Weight axis: a few letters, each drawn at all seven weights, Hair to Black, one
     over another from the same origin and baseline (2026-12-06, at the user's
     request, after Sharp Type's Ogg page, which lays its weights over one
     another to show what the axis does to a shape). The outlines are the font's
     own, drawn by scripts/build_showcase_paths.py into showcasePaths.ts, which
     loads here on demand — no other typeface page carries it. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import SectionHeading from './SectionHeading.svelte';
	import type { Showcase } from '$lib/data/showcasePaths.js';

	let { slug }: { slug: string } = $props();

	// undefined until the outlines are in; null if there are none for this face.
	let showcase = $state<Showcase | null | undefined>();

	onMount(async () => {
		const { SHOWCASE_PATHS } = await import('$lib/data/showcasePaths.js');
		showcase = SHOWCASE_PATHS[slug] ?? null;
	});

	// The weights at the two ends are drawn in black, the ones between in grey.
	const LAST = $derived((showcase?.weights.length ?? 1) - 1);
	const grey = $derived(
		showcase
			? showcase.weights
					.slice(1, LAST)
					.map((w) => w.label)
					.join(', ')
			: ''
	);
</script>

{#if showcase !== null}
	<section class="Spectrum" aria-label="Weight axis">
		<SectionHeading title="Weight axis" />

		<p class="Spectrum__lead">
			The seven weights, Hair to Black, laid over one another from the same origin and baseline.
		</p>

		<div class="Spectrum__grid">
			{#if showcase}
				{@const s = showcase.spectrum}
				{#each s.glyphs as g (g.char)}
					<figure class="Spectrum__cell">
						<svg
							viewBox={s.viewBox.join(' ')}
							role="img"
							aria-label="{g.char} at seven weights, Hair to Black, one over another"
						>
							{#each [s.baseline, s.capHeight, s.xHeightFrom, s.xHeightTo] as y, i (i)}
								<line class="Spectrum__metric" x1="0" x2={s.viewBox[2]} y1={y} y2={y} />
							{/each}
							{#each g.outlines as o, i (o.wght)}
								<path
									class="Spectrum__outline"
									class:Spectrum__outline--end={i === 0 || i === LAST}
									d={o.d}
								/>
							{/each}
						</svg>
					</figure>
				{/each}
			{/if}
		</div>

		{#if showcase}
			<p class="Spectrum__legend">
				Black lines: {showcase.weights[0].label} and {showcase.weights[LAST].label}. Grey: {grey}.
				The thin rules are the baseline, the cap height and the x-height, which rises with the
				weight, from {showcase.spectrum.xHeightValues[0]} at {showcase.weights[0].label} to {showcase
					.spectrum.xHeightValues[1]}
				at {showcase.weights[LAST].label}.
			</p>
		{/if}
	</section>
{/if}

<style>
	.Spectrum {
		padding: 0 var(--padding);
		margin-top: 96px;
	}

	.Spectrum__lead {
		margin: 20px 0 0;
		max-width: 44em;
		font-size: 15px;
		line-height: 1.45;
		font-weight: var(--page-regular, var(--fw-base));
		color: var(--color-text-mute);
	}

	.Spectrum__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px 16px;
		margin-top: 32px;
		/* Holds the place until the outlines load; the rows keep their own height
		   (no stretching to fill it). */
		min-height: 360px;
		align-content: start;
	}

	@media (min-width: 768px) {
		.Spectrum__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: 24px;
			min-height: 520px;
		}
	}

	.Spectrum__cell {
		margin: 0;
	}

	.Spectrum__cell svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.Spectrum__metric {
		stroke: var(--color-line);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}

	.Spectrum__outline {
		fill: none;
		stroke: rgba(0, 0, 0, 0.32);
		stroke-width: 1;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}

	.Spectrum__outline--end {
		stroke: var(--color-text);
	}

	.Spectrum__legend {
		margin: 24px 0 0;
		font-size: 12px;
		line-height: 1.5;
		font-weight: var(--page-regular, var(--fw-base));
		color: var(--color-text-mute);
	}
</style>
