<!-- The face's OpenType features, a tile each (2026-12-08, "OT機能を見せるところを
     後半に"). Each tile shows the same sample twice, the feature off above and on
     below, so the difference is seen at once (2026-12-09, at the user's request —
     "OT機能は両者みせるようにして違いが分かるようにして欲しい"; until then a tap
     switched one sample on and off). The changed letters are at full strength,
     in the accent colour where the feature is on; the rest are dimmed. -->
<script lang="ts">
	import SectionHeading from './SectionHeading.svelte';
	import type { FeatureTile } from '$lib/data/typefacePages.js';

	let { tiles }: { tiles: FeatureTile[] } = $props();

	/** "O{ffi}cial" → O, ffi (marked), cial. A sample with no braces changes
	 *  throughout (figures), so all of it is marked. */
	const parts = (text: string) => {
		if (!text.includes('{')) return [{ text, hl: true }];
		return text
			.split(/(\{[^}]*\})/)
			.filter(Boolean)
			.map((s) =>
				s.startsWith('{') ? { text: s.slice(1, -1), hl: true } : { text: s, hl: false }
			);
	};

	const STATES = [
		{ on: false, label: 'off' },
		{ on: true, label: 'on' }
	] as const;
</script>

<section class="Features" aria-label="OpenType features">
	<SectionHeading title="OpenType features" />

	<div class="Features__grid">
		{#each tiles as tile, i (i)}
			<figure class="Tile">
				{#each STATES as state (state.label)}
					<div class="Tile__row" class:is-on={state.on}>
						<span class="Tile__label">{tile.tag} {state.label}</span>
						<span
							class="Tile__text"
							style:font-feature-settings={`"${tile.tag}" ${state.on ? 1 : 0}`}
							>{#each parts(tile.text) as part, n (n)}<span class:Tile__hl={part.hl}
									>{part.text}</span
								>{/each}</span
						>
					</div>
				{/each}
				<figcaption class="Tile__name">{tile.name}</figcaption>
			</figure>
		{/each}
	</div>
</section>

<style>
	.Features {
		padding: 0 var(--padding);
	}

	.Features__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: clamp(8px, 1.2vw, 16px);
		margin-top: 20px;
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
		--dim: color-mix(in srgb, var(--tf-paper) 32%, transparent);
		--rule: color-mix(in srgb, var(--tf-paper) 18%, transparent);
		--meta: color-mix(in srgb, var(--tf-paper) 66%, transparent);
		container-type: inline-size;
		display: grid;
		grid-template-rows: 1fr 1fr auto;
		aspect-ratio: 4 / 3;
		margin: 0;
		background: var(--tf-ink);
		color: var(--tf-paper);
	}

	.Tile__row {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 0;
	}

	.Tile__row.is-on {
		border-top: 1px solid var(--rule);
	}

	.Tile__label,
	.Tile__name {
		font-size: 10px;
		line-height: 1.4;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--meta);
	}

	.Tile__label {
		position: absolute;
		top: 10px;
		left: 14px;
	}

	.Tile__text {
		font-size: 10cqw;
		line-height: 1.05;
		font-weight: 400;
		white-space: pre;
		text-align: center;
		color: var(--dim);
	}

	.Tile__text span {
		font-feature-settings: inherit;
		color: var(--dim);
	}

	.Tile__text .Tile__hl {
		color: var(--tf-paper);
	}

	.is-on .Tile__text .Tile__hl {
		color: var(--tf-accent);
	}

	.Tile__name {
		margin: 0;
		padding: 0 14px 12px;
		text-align: center;
	}
</style>
