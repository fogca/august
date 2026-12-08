<!-- One specimen the visitor can work on: a thin bar of controls (style, size,
     line height, OpenType features, buy) over editable type (2026-12-08, at the
     user's request, after Peregrin Studio's Ashcroft page). With `fit`, a single
     word spans the page until the size slider is touched. -->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { fitLines } from '$lib/actions/fitLines';
	import type { WeightDef } from '$lib/components/TypeTester/presets.js';
	import type { OtFeature } from '$lib/data/typefacePages.js';

	interface Props {
		/** The face's name, as set in the bar. */
		name: string;
		weights: WeightDef[];
		/** The wght it starts at. */
		wght: number;
		text: string;
		/** Shown in its place when the site is in French. */
		textFr?: string;
		fit?: boolean;
		/** Starting size in px: on a 1440px screen, and on a phone. */
		sizeDesktop?: number;
		sizeMobile?: number;
		lineHeight: number;
		/** Letter-spacing in em. */
		tracking?: number;
		/** Columns on a wide screen. */
		columns?: number;
		features?: OtFeature[];
		/** Where "Buy" goes; none for a face that is not on sale. */
		buyHref?: string;
	}

	let {
		name,
		weights,
		wght,
		text,
		textFr,
		fit = false,
		sizeDesktop = 24,
		sizeMobile = 16,
		lineHeight,
		tracking = 0,
		columns = 1,
		features,
		buyHref
	}: Props = $props();

	const PHONE_MAX_PX = 767.98;
	const DESKTOP_BASE_PX = 1440;
	/** Sizes from here up shrink with a window narrower than the base. */
	const DISPLAY_FROM_PX = 40;
	const SIZE_MIN = 12;
	const SIZE_MAX_TEXT = 160;
	const SIZE_MAX_FIT = 480;

	let current = $state(untrack(() => wght));
	let leading = $state(untrack(() => lineHeight));
	/** Set once the starting size is known, or the slider moved. */
	let size = $state<number | null>(null);
	let fitting = $state(untrack(() => fit));
	/** What the slider shows while the word is fitted to the page. */
	let fitted = $state(SIZE_MIN);
	let off = $state<Record<string, boolean>>({});
	let menu = $state<HTMLDetailsElement>();
	let block = $state<HTMLElement>();

	const label = $derived(weights.find((w) => w.axisValue === current)?.label ?? '');
	const isOn = (f: OtFeature) => (off[f.tag] === undefined ? Boolean(f.on) : !off[f.tag]);
	const featureSettings = $derived(
		features?.map((f) => `"${f.tag}" ${isOn(f) ? 1 : 0}`).join(', ')
	);

	onMount(() => {
		const width = window.innerWidth;
		if (!fit) {
			size =
				width <= PHONE_MAX_PX
					? sizeMobile
					: sizeDesktop < DISPLAY_FROM_PX
						? sizeDesktop
						: Math.round(sizeDesktop * Math.min(1, width / DESKTOP_BASE_PX));
		}

		const observer = new ResizeObserver(() => {
			if (fitting && block) fitted = Math.round(parseFloat(getComputedStyle(block).fontSize));
		});
		if (block) observer.observe(block);

		const closeMenu = (e: PointerEvent) => {
			if (menu?.open && !menu.contains(e.target as Node)) menu.open = false;
		};
		window.addEventListener('pointerdown', closeMenu);
		return () => {
			observer.disconnect();
			window.removeEventListener('pointerdown', closeMenu);
		};
	});
</script>

<div class="Specimen">
	<div class="Specimen__bar">
		<span>{name}</span>
		<label class="Specimen__style">
			<span class="Specimen__caption" aria-hidden="true">{label}</span>
			<select
				class="Specimen__select"
				aria-label="{name} style"
				value={current}
				onchange={(e) => (current = Number(e.currentTarget.value))}
			>
				{#each weights as o (o.id)}
					<option value={o.axisValue}>{o.label}</option>
				{/each}
			</select>
		</label>

		<label class="Specimen__slider">
			Size
			<input
				type="range"
				min={SIZE_MIN}
				max={fit ? SIZE_MAX_FIT : SIZE_MAX_TEXT}
				value={fitting ? fitted : (size ?? sizeDesktop)}
				oninput={(e) => {
					fitting = false;
					size = Number(e.currentTarget.value);
				}}
			/>
		</label>
		<label class="Specimen__slider">
			Line height
			<input type="range" min="0.8" max="2" step="0.05" bind:value={leading} />
		</label>

		<div class="Specimen__end">
			{#if features?.length}
				<details class="Specimen__features" bind:this={menu}>
					<summary class="Specimen__caption">OT Features</summary>
					<div class="Specimen__menu">
						{#each features as f (f.tag)}
							<label>
								<input
									type="checkbox"
									checked={isOn(f)}
									onchange={(e) => (off[f.tag] = !e.currentTarget.checked)}
								/>
								{f.label}
							</label>
						{/each}
					</div>
				</details>
			{/if}
			{#if buyHref}
				<a class="Specimen__buy" href={buyHref}>Buy</a>
			{/if}
		</div>
	</div>

	<div
		class="Specimen__fit"
		style:font-variation-settings="'wght' {current}"
		style:font-weight={current}
	>
		<div
			bind:this={block}
			class="Specimen__text"
			class:Specimen__text--fit={fit}
			class:en={textFr}
			contenteditable="plaintext-only"
			spellcheck="false"
			autocapitalize="off"
			role="textbox"
			tabindex="0"
			aria-multiline="true"
			aria-label="{name} {label} specimen — click to edit"
			use:fitLines={fitting ? current : false}
			style:font-size={size === null ? null : `${size}px`}
			style:line-height={leading}
			style:letter-spacing="{tracking}em"
			style:font-feature-settings={featureSettings}
			style:--cols={columns}
		>{text}</div>
		{#if textFr}
			<div
				class="Specimen__text fr"
				lang="fr"
				contenteditable="plaintext-only"
				spellcheck="false"
				role="textbox"
				tabindex="0"
				aria-multiline="true"
				aria-label="{name} {label} specimen, French — click to edit"
				style:font-size={size === null ? null : `${size}px`}
				style:line-height={leading}
				style:letter-spacing="{tracking}em"
				style:font-feature-settings={featureSettings}
				style:--cols={columns}
			>{textFr}</div>
		{/if}
	</div>
</div>

<style>
	.Specimen {
		padding: 0 var(--padding);
	}

	.Specimen__bar {
		display: flex;
		align-items: center;
		gap: 8px 24px;
		padding-block: 12px;
		border-top: 1px solid var(--color-line);
		font-size: 12px;
		line-height: 1.4;
	}

	.Specimen__style {
		position: relative;
		display: inline-flex;
		cursor: pointer;
	}

	/* The ▾: drawn, since the faces have no such character. */
	.Specimen__caption {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}

	.Specimen__caption::before {
		content: '';
		width: 0;
		height: 0;
		border-left: 3px solid transparent;
		border-right: 3px solid transparent;
		border-top: 4px solid currentColor;
	}

	.Specimen__select {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
		font-size: 16px;
	}

	.Specimen__slider {
		display: none;
		align-items: center;
		gap: 12px;
		white-space: nowrap;
	}

	@media (min-width: 768px) {
		.Specimen__slider {
			display: inline-flex;
		}
	}

	.Specimen__slider input {
		width: clamp(80px, 14vw, 240px);
		height: 20px;
		appearance: none;
		-webkit-appearance: none;
		background: transparent;
		cursor: pointer;
	}

	.Specimen__slider input::-webkit-slider-runnable-track {
		height: 1px;
		background: currentColor;
	}

	.Specimen__slider input::-moz-range-track {
		height: 1px;
		background: currentColor;
	}

	.Specimen__slider input::-webkit-slider-thumb {
		-webkit-appearance: none;
		width: 13px;
		height: 13px;
		margin-top: -6px;
		border: 1px solid currentColor;
		border-radius: 50%;
		background: var(--color-bg);
	}

	.Specimen__slider input::-moz-range-thumb {
		width: 11px;
		height: 11px;
		border: 1px solid currentColor;
		border-radius: 50%;
		background: var(--color-bg);
	}

	.Specimen__end {
		display: flex;
		align-items: center;
		gap: 24px;
		margin-left: auto;
	}

	.Specimen__features {
		position: relative;
	}

	.Specimen__features summary {
		list-style: none;
		cursor: pointer;
	}

	.Specimen__features summary::-webkit-details-marker {
		display: none;
	}

	.Specimen__menu {
		position: absolute;
		right: 0;
		top: calc(100% + 8px);
		z-index: 5;
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 14px 16px;
		white-space: nowrap;
		background: var(--color-bg);
		border: 1px solid var(--color-line);
	}

	.Specimen__menu label {
		display: flex;
		align-items: center;
		gap: 10px;
		cursor: pointer;
	}

	.Specimen__menu input {
		accent-color: var(--color-text);
	}

	.Specimen__buy:hover {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.Specimen__fit {
		container-type: inline-size;
		padding-block: clamp(16px, 2.5vw, 36px) clamp(28px, 4vw, 56px);
	}

	.Specimen__text {
		/* Until the size is set on mount. */
		font-size: 16px;
		white-space: pre-wrap;
		overflow-wrap: break-word;
		color: var(--color-text);
		caret-color: currentColor;
		outline: none;
		cursor: text;
	}

	/* Until fitLines has measured. */
	.Specimen__text--fit {
		font-size: 15cqw;
	}

	@media (min-width: 768px) {
		.Specimen__text {
			column-count: var(--cols, 1);
			column-gap: 40px;
		}
	}

	.Specimen__text:focus-visible {
		outline: 1px dashed var(--color-line);
		outline-offset: 4px;
	}

	/* One language at a time, as on the rest of the page. */
	.fr {
		display: none;
	}

	:global([data-lang='fr']) .fr {
		display: block;
	}

	:global([data-lang='fr']) .en {
		display: none;
	}
</style>
