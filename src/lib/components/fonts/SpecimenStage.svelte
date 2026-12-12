<!-- The typeface set at its best, drawn in front of the visitor: two columns of
     words (2026-12-08, at the user's request, after Peregrin Studio's Ashcroft
     page). The words are there from the first: as they come on screen each glyph's
     advance-width frame is ruled round them. They hold, then now and again dim
     while their outlines are traced and fill back — never gone, so a visitor
     scrolling past always reads them (they opened empty, ruled first and filled
     after some three seconds, until "全然テキスト見えないままそのまま通り過ぎて
     しまいそう", 2026-12-08). The outlines come from $lib/data/specimenPaths.ts.
     With reduced motion, or with no script, the words are simply there. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import type { SpecimenSetting, SpecimenLine } from '$lib/data/specimenPaths';

	let { setting }: { setting: SpecimenSetting } = $props();

	/** Seconds between one letter starting and the next. */
	const STAGGER = 0.025;
	/** How far the ruled lines run past a word, in font units. */
	const OVERSHOOT = 90;
	const LINE_PX = 1;

	let el = $state<HTMLElement>();
	let armed = $state(false);
	let playing = $state(false);
	/** One screen pixel, in font units. */
	let unit = $state(5);

	/** Each column with the running number of its first letter in each line. */
	const columns = $derived.by(() => {
		let n = 0;
		return setting.columns.map((lines) =>
			lines.map((line) => {
				const from = n;
				n += line.letters.length;
				return { ...line, from };
			})
		);
	});

	const ends = (line: SpecimenLine) => {
		const first = line.letters[0];
		const last = line.letters[line.letters.length - 1];
		return [first.x - OVERSHOOT, last.x + last.w + OVERSHOOT];
	};
	/** The x of every frame edge in a line, each once. */
	const edges = (line: SpecimenLine) => [
		...new Set(line.letters.flatMap((l) => [l.x, l.x + l.w]))
	];

	onMount(() => {
		if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		armed = true;
		const seen = new IntersectionObserver(([entry]) => (playing = entry.isIntersecting), {
			threshold: 0.2
		});
		seen.observe(el);
		return () => seen.disconnect();
	});

	onMount(() => {
		const svg = el?.querySelector('svg');
		if (!svg) return;
		const measure = () => {
			if (svg.clientWidth > 0) unit = (LINE_PX * setting.width) / svg.clientWidth;
		};
		measure();
		const sized = new ResizeObserver(measure);
		sized.observe(svg);
		return () => sized.disconnect();
	});
</script>

<div
	bind:this={el}
	class="Stage"
	class:is-armed={armed}
	class:is-playing={playing}
	role="img"
	aria-label={setting.words.flat().join(', ')}
	style="--sw: {unit}px"
>
	{#each columns as lines, c (c)}
		<svg viewBox="0 0 {setting.width} {setting.height}" aria-hidden="true">
			<g class="Stage__guides">
				{#each lines as line, i (i)}
					{@const [from, to] = ends(line)}
					{@const top = line.baseline - setting.capHeight}
					{#each [top, line.baseline - setting.xHeight, line.baseline] as y (y)}
						<line x1={from} y1={y} x2={to} y2={y} pathLength="1" />
					{/each}
					{#each edges(line) as x (x)}
						<line x1={x} y1={top} x2={x} y2={line.baseline} pathLength="1" />
					{/each}
				{/each}
			</g>
			{#each lines as line, i (i)}
				{#each line.letters as letter, k (k)}
					<g style="--at: {(line.from + k) * STAGGER}s">
						<path class="Stage__fill" d={letter.d} />
						{#each letter.d.split(/(?=M)/) as contour, n (n)}
							<path class="Stage__line" d={contour} pathLength="1" />
						{/each}
					</g>
				{/each}
			{/each}
		</svg>
	{/each}
</div>

<style>
	.Stage {
		--cycle: 10s;

		display: grid;
		grid-template-columns: 1fr;
		/* 1360px until 2026-12-12 ("FontBand Stageのセクションはもう少しコンパクト
		   に"): the box is as tall as it is wide, so a narrower one is a shorter band. */
		max-width: 1080px;
		margin-inline: auto;
		padding-inline: var(--padding);
	}

	/* The band round it takes less room above and below, too. */
	:global(.FontDetail .FontBand:has(> .Stage)) {
		padding-block: clamp(40px, 5.5vw, 80px);
	}

	/* A phone: more room above and below, so the dark band does not meet the
	   sections either side at the words (2026-12-12, at the user's request —
	   "SPのStageの上下余白をもう少し取って"). */
	@media (max-width: 767.98px) {
		:global(.FontDetail .FontBand:has(> .Stage)) {
			padding-block: 88px;
		}
	}

	/* One column on a phone, and narrower than the screen: its box is as tall as
	   it is wide, so the setting was a screen tall (2026-12-12, "SPでもっと小さくして"). */
	@media (max-width: 599.98px) {
		.Stage {
			max-width: 56vw;
		}
	}

	@media (min-width: 600px) {
		.Stage {
			grid-template-columns: 1fr 1fr;
		}
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.Stage__guides line {
		stroke: var(--color-text);
		stroke-opacity: 0.16;
		stroke-width: var(--sw);
		stroke-dasharray: 1;
	}

	.Stage__fill {
		fill: var(--color-text);
	}

	.Stage__line {
		display: none;
		fill: none;
		stroke: var(--color-text);
		stroke-width: var(--sw);
		stroke-dasharray: 1;
		stroke-opacity: 0;
	}

	/* Waiting to be seen: the words, not yet ruled. */
	.is-armed .Stage__guides line {
		stroke-dashoffset: 1;
	}

	/* Ruled once, round the words. */
	.is-playing .Stage__guides line {
		animation: stage-rule 0.9s ease-in-out forwards;
	}

	/* Each cycle begins with the words filled; the redrawing comes at its end,
	   letter after letter. */
	.is-playing .Stage__line {
		display: inline;
		animation: stage-trace var(--cycle) ease-in-out var(--at) infinite backwards;
	}

	.is-playing .Stage__fill {
		animation: stage-fill var(--cycle) linear var(--at) infinite backwards;
	}

	@keyframes stage-rule {
		to {
			stroke-dashoffset: 0;
		}
	}

	@keyframes stage-trace {
		0%,
		60% {
			stroke-dashoffset: 1;
			stroke-opacity: 0;
		}
		65% {
			stroke-dashoffset: 1;
			stroke-opacity: 0.7;
		}
		84%,
		90% {
			stroke-dashoffset: 0;
			stroke-opacity: 0.7;
		}
		97%,
		100% {
			stroke-dashoffset: 0;
			stroke-opacity: 0;
		}
	}

	@keyframes stage-fill {
		0%,
		58% {
			opacity: 1;
		}
		66%,
		82% {
			opacity: 0.14;
		}
		96%,
		100% {
			opacity: 1;
		}
	}
</style>
