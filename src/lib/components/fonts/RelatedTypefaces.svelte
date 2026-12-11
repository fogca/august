<!-- The other typefaces, at the foot of a typeface page (2026-12-08, "他の関連書体"):
     one tile each, in its own face and colours. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { fitLines } from '$lib/actions/fitLines';
	import { DEFAULT_PALETTE, TYPEFACES, displayNameAsSet, isListed } from '$lib/data/typefaces.js';
	import T from '$lib/components/T.svelte';
	import { t } from '$lib/state/lang.svelte';

	/** The typeface whose page this is, left out of the tiles. */
	let { current }: { current: string } = $props();

	const others = $derived(
		TYPEFACES.filter((t) => isListed(t) && t.slug !== current).sort((a, b) => a.order - b.order)
	);
</script>

<section class="Related" aria-label={t({ en: 'Other typefaces', ja: 'その他の書体' })}>
	<h2 class="Related__title"><T en="Other typefaces" /></h2>
	<ul class="Related__list">
		{#each others as t (t.slug)}
			{@const colours = t.palette ?? DEFAULT_PALETTE}
			{@const weight = t.specimenWeight ?? 400}
			<li>
				<a
					class="Related__tile"
					href={resolve('/fonts/[slug]', { slug: t.slug })}
					style="--type-font: '{t.fontFamily}'; background: {colours.band ?? colours.ink}; color: {colours.onBand ??
						colours.paper};"
				>
					<span class="Related__fit">
						<span
							class="Related__name"
							use:fitLines={t.slug}
							style:font-variation-settings="'wght' {weight}"
							style:font-weight={weight}
							style:color={colours.highlight}>{displayNameAsSet(t)}</span
						>
					</span>
					<span class="Related__meta">{t.category}</span>
				</a>
			</li>
		{/each}
	</ul>
</section>

<style>
	.Related {
		padding: 0 var(--padding);
	}

	.Related__title {
		margin: 0 0 20px;
		font-size: 14px;
		font-weight: var(--page-regular, var(--fw-regular));
		color: var(--color-text-mute);
	}

	.Related__list {
		display: grid;
		grid-template-columns: 1fr;
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	@media (min-width: 768px) {
		.Related__list {
			grid-template-columns: repeat(3, 1fr);
			gap: 20px;
		}
	}

	.Related__tile {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		aspect-ratio: 4 / 3;
		padding: 8%;
	}

	.Related__fit {
		display: block;
		width: 100%;
		container-type: inline-size;
		text-align: center;
		color: inherit;
	}

	.Related__name {
		display: inline-block;
		/* Until fitLines has measured. */
		font-size: 14cqw;
		line-height: 1;
		white-space: nowrap;
		color: inherit;
	}

	.Related__meta {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 14px;
		text-align: center;
		font-size: 12px;
		color: inherit;
		opacity: 0.7;
	}
</style>
