<!-- The face's OpenType features, a tile each (2026-12-08, "OT機能を見せるところを
     後半に"). A tile starts with its feature on, the changed letters in the accent
     colour; a tap turns it off and on again, to compare. -->
<script lang="ts">
	import SectionHeading from './SectionHeading.svelte';
	import type { FeatureTile } from '$lib/data/typefacePages.js';

	let { tiles }: { tiles: FeatureTile[] } = $props();

	let off = $state<Record<number, boolean>>({});

	/** "O{ffi}cial" → O, ffi (marked), cial. */
	const parts = (text: string) =>
		text
			.split(/(\{[^}]*\})/)
			.filter(Boolean)
			.map((s) => (s.startsWith('{') ? { text: s.slice(1, -1), hl: true } : { text: s, hl: false }));
</script>

<section class="Features" aria-label="OpenType features">
	<SectionHeading title="OpenType features" />
	<p class="Features__hint">Tap a tile to compare on and off.</p>

	<div class="Features__grid">
		{#each tiles as tile, i (i)}
			{@const on = !off[i]}
			<button
				type="button"
				class="Tile"
				class:is-off={!on}
				aria-pressed={on}
				onclick={() => (off[i] = on)}
			>
				<span class="Tile__text" style:font-feature-settings={`"${tile.tag}" ${on ? 1 : 0}`}
					>{#each parts(tile.text) as part, n (n)}<span class:Tile__hl={part.hl}>{part.text}</span
						>{/each}</span
				>
				<span class="Tile__state">{on ? 'On' : 'Off'}</span>
				<span class="Tile__name">{tile.name}</span>
			</button>
		{/each}
	</div>
</section>

<style>
	.Features {
		padding: 0 var(--padding);
	}

	.Features__hint {
		margin: 12px 0 20px;
		font-size: 12px;
		color: var(--color-text-mute);
	}

	.Features__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: clamp(8px, 1.2vw, 16px);
	}

	@media (min-width: 701px) {
		.Features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (min-width: 1100px) {
		.Features__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	/* base.css colours every element from --color-text and sets its own features,
	   so both are said again on the spans. */
	.Tile {
		--color-text: var(--tf-paper);
		container-type: inline-size;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		aspect-ratio: 16 / 9;
		padding: 0;
		background: var(--tf-ink);
		color: var(--tf-paper);
		cursor: pointer;
	}

	.Tile__text {
		font-size: 12cqw;
		line-height: 1.05;
		font-weight: 400;
		white-space: pre;
		text-align: center;
	}

	.Tile__text span {
		font-feature-settings: inherit;
	}

	.Tile__text .Tile__hl {
		color: var(--tf-accent);
	}

	.is-off .Tile__text .Tile__hl {
		color: var(--tf-paper);
	}

	.Tile__state,
	.Tile__name {
		position: absolute;
		font-size: 10px;
		line-height: 1.4;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: color-mix(in srgb, var(--tf-paper) 66%, transparent);
	}

	.Tile__state {
		top: 12px;
		right: 14px;
	}

	.Tile__name {
		left: 0;
		right: 0;
		bottom: 12px;
		text-align: center;
	}
</style>
