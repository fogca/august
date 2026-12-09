<!-- The typeface's name above its design notes (2026-12-08, at the user's request —
     "書体名のsvgアニメーションを作って"). When it comes on screen it is traced as a
     line and filled, then the weight moves: Regular, Black, Hair, Regular, round
     again, all the letters together. The outlines come from
     $lib/data/namePaths.ts. With reduced motion, or with no script, the name is
     simply there in Regular. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import type { NameSetting } from '$lib/data/namePaths';

	let { setting }: { setting: NameSetting } = $props();

	/** Seconds from being seen to the weight starting to move (trace, then fill). */
	const WEIGHT_AFTER_S = 2.6;
	const LOOP_S = 8;
	const LINE_PX = 1;

	// Regular → Black (hold) → Hair (hold) → Regular.
	const values = $derived(
		[
			setting.regular,
			setting.black,
			setting.black,
			setting.hair,
			setting.hair,
			setting.regular
		].join(';')
	);
	const KEY_TIMES = '0;0.28;0.4;0.68;0.8;1';
	const EASE = '0.65 0 0.35 1';
	const KEY_SPLINES = Array(5).fill(EASE).join(';');

	let svg = $state<SVGSVGElement>();
	let weight = $state<SVGAnimationElement>();
	let armed = $state(false);
	let playing = $state(false);
	/** One screen pixel, in font units. */
	let unit = $state(8);

	onMount(() => {
		const el = svg;
		if (!el) return;

		const sized = new ResizeObserver(() => {
			if (el.clientWidth > 0) unit = (LINE_PX * setting.width) / el.clientWidth;
		});
		sized.observe(el);

		let seen: IntersectionObserver | undefined;
		if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			armed = true;
			seen = new IntersectionObserver(
				([entry]) => {
					if (!entry.isIntersecting) return el.pauseAnimations();
					el.unpauseAnimations();
					if (playing) return;
					playing = true;
					weight?.beginElementAt(WEIGHT_AFTER_S);
				},
				{ threshold: 0.6 }
			);
			seen.observe(el);
		}

		return () => {
			sized.disconnect();
			seen?.disconnect();
		};
	});
</script>

<h2 class="Name" aria-label={setting.text}>
	<svg
		bind:this={svg}
		class:is-armed={armed}
		class:is-playing={playing}
		viewBox="0 0 {setting.width} {setting.height}"
		aria-hidden="true"
		style="--units: {setting.width / 1000}; --sw: {unit}px"
	>
		<path class="Name__fill" d={setting.regular}>
			<animate
				bind:this={weight}
				attributeName="d"
				begin="indefinite"
				dur="{LOOP_S}s"
				repeatCount="indefinite"
				calcMode="spline"
				keyTimes={KEY_TIMES}
				keySplines={KEY_SPLINES}
				{values}
			/>
		</path>
		{#each setting.lines as contour, i (i)}
			<path class="Name__line" d={contour} pathLength="1" />
		{/each}
	</svg>
</h2>

<style>
	.Name {
		--em: clamp(96px, 9.5vw, 150px);
		/* The traced line against one screen pixel (--sw). */
		--line-scale: 1;
		margin: 0;
		padding-inline: var(--padding);
		font-size: 0;
		line-height: 0;
	}

	/* Half as thick on a phone (2026-12-09, at the user's request — "スマホでsvgアニ
	   メする時はアウトラインの線細くして"). */
	@media (max-width: 767.98px) {
		.Name {
			--line-scale: 0.5;
		}
	}

	/* One size of letter for every face, shrunk only where a name is too long. */
	svg {
		display: block;
		width: min(100%, calc(var(--em) * var(--units)));
		height: auto;
		margin-inline: auto;
		overflow: visible;
	}

	.Name__fill {
		fill: var(--color-text);
	}

	.Name__line {
		display: none;
		fill: none;
		stroke: var(--color-text);
		stroke-width: calc(var(--sw) * var(--line-scale));
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
	}

	/* Waiting to be seen. */
	.is-armed .Name__fill {
		opacity: 0;
	}

	.is-armed .Name__line {
		display: inline;
	}

	.is-playing .Name__fill {
		animation: name-fill 0.45s ease-out 1.7s forwards;
	}

	.is-playing .Name__line {
		animation:
			name-trace 1.4s cubic-bezier(0.65, 0, 0.35, 1) forwards,
			name-line-out 0.4s ease-out 1.95s forwards;
	}

	@keyframes name-fill {
		to {
			opacity: 1;
		}
	}

	@keyframes name-trace {
		to {
			stroke-dashoffset: 0;
		}
	}

	@keyframes name-line-out {
		to {
			stroke-opacity: 0;
		}
	}
</style>
