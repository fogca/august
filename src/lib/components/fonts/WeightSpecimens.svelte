<!-- Specimen: one line, set at every weight, each as wide as the page (2026-12-06,
     at the user's request, after the research into how typeface sites show a
     face — Klim, Edito, Displaay set the specimen as the hero, one weight to a
     line, with a label). The line is the face's own (typefaces.ts: showcase),
     fitted to the width by fitText, so the lighter weights come out larger and
     the heavy ones smaller. The size is read back for the caption: what the line
     says is what it is set at. -->
<script lang="ts">
	import { fitText } from '$lib/actions/fitText';
	import SectionHeading from './SectionHeading.svelte';
	import type { WeightDef } from '$lib/components/TypeTester/presets.js';

	interface Props {
		name: string;
		weights: WeightDef[];
		text: string;
	}

	let { name, weights, text }: Props = $props();

	// The size each line was fitted to, by weight, for the caption.
	let sizes = $state<Record<number, number>>({});

	// fitText sets the line's font-size and re-sets it on a resize or when the
	// face arrives; this reads it back each time.
	function reportSize(node: HTMLElement, axisValue: number) {
		const read = () => {
			const px = parseFloat(node.style.fontSize);
			if (px > 0) sizes[axisValue] = Math.round(px);
		};
		const observer = new MutationObserver(read);
		observer.observe(node, { attributes: true, attributeFilter: ['style'] });
		read();
		return { destroy: () => observer.disconnect() };
	}
</script>

<section class="Specimens" aria-label="Specimen">
	<SectionHeading title="Specimen" />

	<ol class="Specimens__list">
		{#each weights as w (w.id)}
			<li class="Specimens__row">
				<p class="Specimens__caption">
					<span>{name} {w.label}</span>
					<span class="Specimens__spec"
						>wght {w.axisValue}{sizes[w.axisValue] ? ` · ${sizes[w.axisValue]} px` : ''}</span
					>
				</p>
				<p class="Specimens__line">
					<span
						class="Specimens__text"
						use:fitText={text}
						use:reportSize={w.axisValue}
						style="font-variation-settings: 'wght' {w.axisValue}; font-weight: {w.axisValue};"
						>{text}</span
					>
				</p>
			</li>
		{/each}
	</ol>
</section>

<style>
	.Specimens {
		padding: 0 var(--padding);
		margin-top: 96px;
	}

	.Specimens__list {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.Specimens__row {
		padding: 20px 0 8px;
		border-bottom: 1px solid var(--color-line);
	}

	.Specimens__row:last-child {
		border-bottom: 0;
	}

	.Specimens__caption {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		margin: 0 0 4px;
		font-size: 12px;
		line-height: 1.4;
		font-weight: var(--page-regular, var(--fw-base));
		letter-spacing: 0;
		color: var(--color-text-mute);
	}

	.Specimens__spec {
		white-space: nowrap;
	}

	/* The line fills the row's width; fitText sets its size (this is what shows
	   until the face is in, and with no script). Under the line's own height the
	   next row begins: the face's ascent and descent are 0.95 / 0.25, and this
	   line has no descenders to spare room for. */
	.Specimens__line {
		margin: 0;
		line-height: 1;
		white-space: nowrap;
		overflow: hidden;
	}

	.Specimens__text {
		display: inline-block;
		font-size: 11vw;
		line-height: 1.05;
		white-space: nowrap;
		color: var(--color-text);
	}
</style>
