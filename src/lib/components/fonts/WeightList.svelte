<!-- The styles of a typeface, one line each: a thin bar with the style's name (a menu
     to change it) and, where it is on sale, a way to buy; under it one word as wide
     as the page, which the visitor can retype (2026-12-08, after Peregrin Studio's
     Ashcroft page). It takes the place of the list of style names and of the Type
     Tester's weight rows, which said the same thing twice. -->
<script lang="ts">
	import { fitLines } from '$lib/actions/fitLines';
	import type { WeightDef } from '$lib/components/TypeTester/presets.js';

	interface Props {
		/** The face's name, as set in the bars. */
		name: string;
		weights: WeightDef[];
		/** Row i is set to words[i % words.length]. */
		words: string[];
		/** Where "Buy" goes; none for a face that is not on sale. */
		buyHref?: string;
	}

	let { name, weights, words, buyHref }: Props = $props();

	/** The wght picked from a row's menu, by row. */
	let picked = $state<Record<number, number>>({});

	const labelOf = (wght: number) => weights.find((w) => w.axisValue === wght)?.label ?? '';
</script>

<ul class="WeightList" aria-label="Styles">
	{#each weights as w, i (w.id)}
		{@const current = picked[i] ?? w.axisValue}
		<li class="WeightList__row">
			<div class="WeightList__bar">
				<label class="WeightList__style">
					<span class="WeightList__caption" aria-hidden="true">{name} {labelOf(current)}</span>
					<select
						class="WeightList__select"
						aria-label="Style"
						value={current}
						onchange={(e) => (picked[i] = Number(e.currentTarget.value))}
					>
						{#each weights as o (o.id)}
							<option value={o.axisValue}>{o.label}</option>
						{/each}
					</select>
				</label>
				{#if buyHref}
					<a class="WeightList__buy" href={buyHref}>Buy</a>
				{/if}
			</div>
			<div class="WeightList__fit">
				<div
					class="WeightList__word"
					contenteditable="plaintext-only"
					spellcheck="false"
					autocapitalize="off"
					role="textbox"
					tabindex="0"
					aria-label="{labelOf(current)} specimen — click to edit"
					use:fitLines={current}
					style:font-variation-settings="'wght' {current}"
					style:font-weight={current}
				>{words[i % words.length]}</div>
			</div>
		</li>
	{/each}
</ul>

<style>
	.WeightList {
		list-style: none;
		margin: 0;
		padding: 0 var(--padding);
	}

	.WeightList__row {
		border-top: 1px solid var(--color-line);
		padding-bottom: clamp(12px, 2vw, 28px);
	}

	.WeightList__bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-block: 12px;
		font-size: 12px;
		line-height: 1.4;
	}

	.WeightList__style {
		position: relative;
		display: inline-flex;
	}

	.WeightList__caption {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		color: var(--color-text);
	}

	/* The ▾: drawn, since the faces have no such character. */
	.WeightList__caption::before {
		content: '';
		width: 0;
		height: 0;
		border-left: 3px solid transparent;
		border-right: 3px solid transparent;
		border-top: 4px solid currentColor;
	}

	.WeightList__select {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
		font-size: 16px;
	}

	.WeightList__buy {
		color: var(--color-text);
	}

	.WeightList__buy:hover {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.WeightList__fit {
		container-type: inline-size;
	}

	.WeightList__word {
		/* What shows until fitLines has measured. */
		font-size: 14cqw;
		line-height: 1.2;
		letter-spacing: -0.01em;
		white-space: pre-wrap;
		overflow-wrap: break-word;
		color: var(--color-text);
		caret-color: currentColor;
		outline: none;
		cursor: text;
	}

	.WeightList__word:focus-visible {
		outline: 1px dashed var(--color-line);
		outline-offset: 4px;
	}
</style>
