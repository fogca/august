<!-- The showcase: a run of full-width specimens, set in two parts — the lead above the
     Type Tester (2026-12-07) and the rest below it (2026-12-06, after Edito Type's
     Sirca page — see showcase.ts for what is in it and why). Each
     block is one thing at one scale: the styles listed in themselves on black, a word
     as wide as the page, a text at reading size in four weights side by side, posters,
     sheets of paper, the OpenType features. Nothing here explains; the letters are the
     content. -->
<script lang="ts">
	import { fitLines } from '$lib/actions/fitLines';
	import EditableType from './EditableType.svelte';
	import type { ShowcaseBlock } from '$lib/data/showcase.js';
	import type { WeightDef } from '$lib/components/TypeTester/presets.js';

	interface Props {
		/** The face's name as it is set in captions: "GODET Display". */
		name: string;
		weights: WeightDef[];
		/** The blocks to set: the page sets one run above the Type Tester and one below. */
		blocks: ShowcaseBlock[];
	}

	let { name, weights, blocks }: Props = $props();

	/** "Of{ffi}cial" → [{ text: 'Of' }, { text: 'ffi', hl: true }, { text: 'cial' }]. */
	function parts(text: string): { text: string; hl: boolean }[] {
		return text
			.split(/(\{[^}]*\})/)
			.filter(Boolean)
			.map((s) => (s.startsWith('{') ? { text: s.slice(1, -1), hl: true } : { text: s, hl: false }));
	}
</script>

<div class="Showcase">
	{#each blocks as block, i (i)}
		<div class="Showcase__block" data-tone={block.tone ?? 'paper'}>
			{#if block.kind === 'styles'}
				<section class="Styles" aria-label="Styles">
					<ul class="Styles__list">
						{#each weights as w (w.id)}
							<li
								class="Styles__item"
								style:font-variation-settings="'wght' {w.axisValue}"
								style:font-weight={w.axisValue}
							>
								{name}
								{w.label}
							</li>
						{/each}
					</ul>
				</section>
			{:else if block.kind === 'word'}
				<EditableType
					{name}
					{weights}
					text={block.text}
					weight={block.weight}
					fit={block.fit ?? true}
					size={block.size}
					leading={block.leading}
					tracking={block.tracking}
					align={block.align}
					features={block.features}
				/>
			{:else if block.kind === 'text'}
				<div class="Ladder" style:--cols={block.weights.length}>
					{#each block.weights as wght (wght)}
						<EditableType
							{name}
							{weights}
							text={block.text}
							weight={wght}
							fit={false}
							size={block.size}
							leading={block.leading}
							flush
						/>
					{/each}
				</div>
			{:else if block.kind === 'posters'}
				<div class="Posters">
					{#each block.items as p, pi (pi)}
						<div class="Poster" style:--bg={p.bg} style:--fg={p.fg}>
							<p
								class="Poster__text"
								use:fitLines={p.weight}
								style:font-variation-settings="'wght' {p.weight}"
								style:font-weight={p.weight}
							>
								{p.text}
							</p>
						</div>
					{/each}
				</div>
			{:else if block.kind === 'cards'}
				<div class="Cards">
					{#each block.items as c, ci (ci)}
						<div class="Card">
							<i class="Card__mark Card__mark--tl"></i>
							<i class="Card__mark Card__mark--tr"></i>
							<i class="Card__mark Card__mark--bl"></i>
							<i class="Card__mark Card__mark--br"></i>
							<p
								class="Card__text"
								use:fitLines={c.weight}
								style:font-variation-settings="'wght' {c.weight}"
								style:font-weight={c.weight}
							>
								{c.text}
							</p>
						</div>
					{/each}
				</div>
			{:else if block.kind === 'features'}
				<section class="Features" aria-label="OpenType features">
					<p class="Features__label">OpenType Features</p>
					<div class="Features__grid">
						{#each block.items as f (f.name)}
							<figure class="Tile">
								<p class="Tile__text" style:font-feature-settings={f.features}>
									{#each parts(f.text) as part, pi (pi)}<span class:Tile__hl={part.hl}>{part.text}</span
										>{/each}
								</p>
								<figcaption class="Tile__caption">{f.name}</figcaption>
							</figure>
						{/each}
					</div>
				</section>
			{/if}
		</div>
	{/each}
</div>

<style>
	/* Each block is a full-width band; its colours come from the page
	   ([data-tone] in the typeface page's styles). */
	.Showcase__block {
		padding-block: var(--band, clamp(72px, 9vw, 140px));
	}

	/* ---- Styles: the weights, each in itself, on black ---- */

	.Styles {
		padding: clamp(32px, 6vw, 88px) var(--padding);
		background: var(--black, #000);
		color: var(--brand-paper, #f1f0ef);
	}

	.Styles__list {
		list-style: none;
		margin: 0;
		padding: 0;
		columns: 2;
		column-gap: var(--padding);
		font-size: clamp(22px, 3.3vw, 50px);
		line-height: 1.3;
	}

	@media (max-width: 600px) {
		.Styles__list {
			columns: 1;
		}
	}

	/* base.css sets `color` (and font-feature-settings: "palt") on every div, p, li
	   and span itself, so none of it is inherited: it is said again where it counts. */
	.Styles__item {
		break-inside: avoid;
		color: inherit;
	}

	/* ---- Text ladder: one text, several weights, side by side ---- */

	.Ladder {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		gap: clamp(20px, 2.5vw, 40px);
		padding: 0 var(--padding);
	}

	@media (max-width: 900px) {
		.Ladder {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			row-gap: 40px;
		}
	}

	/* One column on a phone, and only two of the weights: the same text four times
	   over is a long way down a small screen. */
	@media (max-width: 520px) {
		.Ladder {
			grid-template-columns: minmax(0, 1fr);
		}

		.Ladder > :global(:nth-child(n + 3)) {
			display: none;
		}
	}

	/* ---- Posters: colour, with a list set on each ---- */

	.Posters {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(8px, 1.2vw, 16px);
		padding: 0 var(--padding);
	}

	@media (max-width: 700px) {
		.Posters {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.Poster {
		container-type: inline-size;
		aspect-ratio: 4 / 5;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 12%;
		overflow: hidden;
		background: var(--bg);
		color: var(--fg);
		border-radius: 2px;
	}

	.Poster__text {
		margin: 0;
		color: var(--fg);
		font-size: 12cqw;
		line-height: 1.02;
		letter-spacing: -0.01em;
		text-align: center;
		white-space: pre;
	}

	/* ---- Cards: a sheet of paper with crop marks, one word on it ---- */

	.Cards {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(16px, 3vw, 48px);
		padding: 0 var(--padding);
	}

	@media (max-width: 700px) {
		.Cards {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.Card {
		container-type: inline-size;
		position: relative;
		aspect-ratio: 5 / 4;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 16%;
		background: #f4f1ea;
		color: #1a1a1a;
		box-shadow:
			0 1px 1px rgba(0, 0, 0, 0.08),
			0 14px 18px -12px rgba(0, 0, 0, 0.35);
	}

	.Card__text {
		margin: 0;
		color: inherit;
		font-size: 30cqw;
		line-height: 1;
		letter-spacing: -0.01em;
		white-space: pre;
	}

	.Card__mark {
		position: absolute;
		width: 4cqw;
		height: 4cqw;
		border: 0 solid rgba(0, 0, 0, 0.3);
	}

	.Card__mark--tl {
		top: 5cqw;
		left: 5cqw;
		border-top-width: 1px;
		border-left-width: 1px;
	}

	.Card__mark--tr {
		top: 5cqw;
		right: 5cqw;
		border-top-width: 1px;
		border-right-width: 1px;
	}

	.Card__mark--bl {
		bottom: 5cqw;
		left: 5cqw;
		border-bottom-width: 1px;
		border-left-width: 1px;
	}

	.Card__mark--br {
		bottom: 5cqw;
		right: 5cqw;
		border-bottom-width: 1px;
		border-right-width: 1px;
	}

	/* ---- OpenType features: a tile each ---- */

	.Features {
		padding: 0 var(--padding);
	}

	.Features__label {
		margin: 0 0 clamp(8px, 1.4vw, 20px);
		font-size: 10px;
		line-height: 1.4;
		font-weight: var(--page-regular, var(--fw-base));
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-text);
	}

	.Features__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(8px, 1.2vw, 16px);
	}

	@media (min-width: 1100px) {
		.Features__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	@media (max-width: 700px) {
		.Features__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.Tile {
		container-type: inline-size;
		position: relative;
		aspect-ratio: 16 / 9;
		margin: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--tf-paper, #f4f2ee);
		color: var(--tf-ink, #111);
		border-radius: 2px;
	}

	.Tile__text {
		margin: 0;
		color: var(--tf-ink, #111);
		font-size: 12cqw;
		line-height: 1;
		font-weight: 400;
		white-space: nowrap;
	}

	.Tile__text span {
		color: inherit;
		font-feature-settings: inherit;
	}

	.Tile__text .Tile__hl {
		color: var(--tf-accent, #192899);
	}

	.Tile__caption {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 6cqw;
		text-align: center;
		font-size: 10px;
		line-height: 1.4;
		font-weight: var(--page-regular, var(--fw-base));
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: color-mix(in srgb, var(--tf-ink, #111) 55%, transparent);
	}
</style>
