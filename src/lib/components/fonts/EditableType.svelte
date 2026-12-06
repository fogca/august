<!-- Large type that can be edited, with a menu above it to change its style — one block
     of the showcase (2026-12-06, after Edito Type's Sirca page: every specimen there is
     live, a small "style" label over it that opens a menu). The caption is the menu's
     label; the real <select> lies over it, invisible. The text is plain: no markup
     goes in, and a line break is a line break. -->
<script lang="ts">
	import { fitLines } from '$lib/actions/fitLines';
	import type { WeightDef } from '$lib/components/TypeTester/presets.js';

	interface Props {
		/** The face's name, for the caption. */
		name: string;
		weights: WeightDef[];
		text: string;
		/** The wght it starts at. */
		weight: number;
		/** Size the longest line to the width of the block. */
		fit?: boolean;
		/** The font size when it is not fitted; any CSS length. */
		size?: string;
		leading?: number;
		/** Letter-spacing, in em. */
		tracking?: number;
		align?: 'left' | 'center';
		features?: string;
		/** No side padding, and the caption at the left: for a block that sits in a
		 *  grid of its own. */
		flush?: boolean;
	}

	let {
		name,
		weights,
		text,
		weight,
		fit = true,
		size = '12cqw',
		leading = 1.1,
		tracking = 0,
		align = 'left',
		features,
		flush = false
	}: Props = $props();

	let picked = $state<number | null>(null);
	const current = $derived(picked ?? weight);
	const label = $derived(weights.find((w) => w.axisValue === current)?.label ?? String(current));
</script>

<div
	class="Editable"
	class:Editable--center={align === 'center'}
	class:Editable--flush={flush}
>
	<label class="Editable__style">
		<span class="Editable__caption" aria-hidden="true">{name} {label}</span>
		<select
			class="Editable__select"
			aria-label="Style"
			value={current}
			onchange={(e) => (picked = Number(e.currentTarget.value))}
		>
			{#each weights as w (w.id)}
				<option value={w.axisValue}>{w.label}</option>
			{/each}
		</select>
	</label>

	<!-- The size is set by fitLines, and only by it, as the weight changes: the
	     style directives below set their own properties and leave font-size alone. -->
	<div
		class="Editable__text"
		contenteditable="plaintext-only"
		spellcheck="false"
		autocapitalize="off"
		role="textbox"
		tabindex="0"
		aria-multiline="true"
		aria-label="Specimen text — click to edit"
		use:fitLines={fit ? current : false}
		style:font-variation-settings="'wght' {current}"
		style:font-weight={current}
		style:font-feature-settings={features}
		style:line-height={leading}
		style:letter-spacing="{tracking}em"
		style:--size={size}>{text}</div>
</div>

<style>
	.Editable {
		container-type: inline-size;
		padding: 0 var(--padding);
	}

	.Editable--flush {
		padding: 0;
	}

	.Editable--flush .Editable__style {
		justify-content: flex-start;
	}

	.Editable__style {
		position: relative;
		display: flex;
		justify-content: center;
		margin: 0 0 clamp(8px, 1.4vw, 20px);
	}

	.Editable__caption {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 10px;
		line-height: 1.4;
		font-weight: var(--page-regular, var(--fw-base));
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-text);
	}

	/* The ▾: drawn, since the face has no such character. */
	.Editable__caption::before {
		content: '';
		width: 0;
		height: 0;
		border-left: 3px solid transparent;
		border-right: 3px solid transparent;
		border-top: 4px solid currentColor;
	}

	.Editable__select {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
		font-size: 16px;
	}

	.Editable__text {
		font-size: var(--size);
		white-space: pre-wrap;
		overflow-wrap: break-word;
		outline: none;
		cursor: text;
		color: var(--color-text);
		caret-color: currentColor;
	}

	.Editable--center .Editable__text {
		text-align: center;
	}

	.Editable__text:focus-visible {
		outline: 1px dashed var(--color-line);
		outline-offset: 8px;
	}
</style>
