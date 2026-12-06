<!-- Anatomy: letters enlarged and marked, each mark with a note (2026-12-06, at
     the user's request, after the annotated glyphs of Grilli Type, Klim and
     Typotheque). What the notes say is measured from the font file by
     scripts/build_showcase_paths.py — the numbers are thousandths of the em —
     and loaded here on demand with the outlines (showcasePaths.ts). The
     markers are HTML, so they stay the same size when the figure is small; the
     figure keeps its shape (aspect-ratio) so nothing moves when it loads. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import SectionHeading from './SectionHeading.svelte';
	import type { Showcase } from '$lib/data/showcasePaths.js';

	let { slug }: { slug: string } = $props();

	let showcase = $state<Showcase | undefined>();

	onMount(async () => {
		const { SHOWCASE_PATHS } = await import('$lib/data/showcasePaths.js');
		showcase = SHOWCASE_PATHS[slug];
	});

	const pct = (v: number, origin: number, size: number) => `${((v - origin) / size) * 100}%`;
</script>

{#if showcase?.anatomy.length}
	<section class="Anatomy" aria-label="Anatomy">
		<SectionHeading title="Anatomy" />

		<div class="Anatomy__panels">
			{#each showcase.anatomy as p (p.id)}
				{@const [vx, vy, vw, vh] = p.viewBox}
				<article class="Anatomy__panel">
					<h3 class="Anatomy__title">{p.title}</h3>
					<p class="Anatomy__lead">{p.lead}</p>

					<div class="Anatomy__figure" style:aspect-ratio="{vw} / {vh}">
						<svg viewBox={p.viewBox.join(' ')} role="img" aria-label={p.title}>
							<line
								class="Anatomy__baseline"
								x1={vx}
								x2={vx + vw}
								y1={p.baseline}
								y2={p.baseline}
							/>
							{#each p.shapes as s, i (i)}
								<path class="Anatomy__shape Anatomy__shape--{s.role}" d={s.d} />
							{/each}
							{#each p.marks as m (m.n)}
								<line class="Anatomy__leader" x1={m.x} y1={m.y} x2={m.cx} y2={m.cy} />
								<circle class="Anatomy__dot" cx={m.x} cy={m.y} r="7" />
							{/each}
						</svg>
						{#each p.marks as m (m.n)}
							<span
								class="Anatomy__mark"
								style:left={pct(m.cx, vx, vw)}
								style:top={pct(m.cy, vy, vh)}
								aria-hidden="true">{m.n}</span
							>
						{/each}
					</div>

					<ol class="Anatomy__notes">
						{#each p.notes as n (n.n)}
							<li><span class="Anatomy__n" aria-hidden="true">{n.n}</span>{n.text}</li>
						{/each}
					</ol>
				</article>
			{/each}
		</div>

		<p class="Anatomy__foot">Measured from the font. Numbers are thousandths of the em.</p>
	</section>
{/if}

<style>
	.Anatomy {
		padding: 0 var(--padding);
		margin-top: 96px;
	}

	.Anatomy__panels {
		display: grid;
		gap: 48px;
		margin-top: 32px;
	}

	@media (min-width: 768px) {
		/* The Flare figure holds two letters and is wider than the Contrast one,
		   so the two come out about as tall. */
		.Anatomy__panels {
			grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
			gap: 32px;
		}
	}

	.Anatomy__title {
		margin: 0;
		font-size: 17px;
		line-height: 1.2;
		font-weight: 450;
		color: var(--color-text);
	}

	.Anatomy__lead {
		margin: 8px 0 0;
		font-size: 15px;
		line-height: 1.45;
		font-weight: var(--page-regular, var(--fw-base));
		color: var(--color-text-mute);
	}

	.Anatomy__figure {
		position: relative;
		margin-top: 20px;
		border: 1px solid var(--color-line);
	}

	.Anatomy__figure svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	.Anatomy__baseline {
		stroke: var(--color-line);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}

	.Anatomy__shape {
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}

	.Anatomy__shape--main {
		fill: rgba(0, 0, 0, 0.08);
		stroke: var(--color-text);
		stroke-width: 1.25;
	}

	.Anatomy__shape--ghost {
		fill: none;
		stroke: rgba(0, 0, 0, 0.35);
		stroke-width: 1.25;
	}

	.Anatomy__leader {
		stroke: var(--color-text);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}

	.Anatomy__dot {
		fill: var(--color-text);
	}

	/* A marker sits on the end of its leader, centred there. */
	.Anatomy__mark,
	.Anatomy__n {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 20px;
		height: 20px;
		border: 1px solid var(--color-text);
		border-radius: 50%;
		background: var(--color-bg, #fff);
		font-size: 11px;
		line-height: 1;
		color: var(--color-text);
	}

	.Anatomy__mark {
		position: absolute;
		transform: translate(-50%, -50%);
	}

	.Anatomy__notes {
		list-style: none;
		margin: 16px 0 0;
		padding: 0;
		display: grid;
		gap: 10px;
		font-size: 14px;
		line-height: 1.45;
		font-weight: var(--page-regular, var(--fw-base));
		color: var(--color-text);
	}

	.Anatomy__notes li {
		display: grid;
		grid-template-columns: 20px minmax(0, 1fr);
		gap: 10px;
		align-items: start;
	}

	.Anatomy__foot {
		margin: 24px 0 0;
		font-size: 12px;
		line-height: 1.5;
		font-weight: var(--page-regular, var(--fw-base));
		color: var(--color-text-mute);
	}
</style>
