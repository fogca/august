<!-- One picture or film of a work, and its caption in each language (the page
     shows one). Films play while they are on screen (playInView); pictures
     load as they come near. Neither is ever cropped: each keeps its own
     proportions at the width it is given. -->
<script lang="ts">
	import { playInView } from '$lib/actions/playInView';
	import Inscribed from './Inscribed.svelte';
	import { t } from '$lib/state/lang.svelte';
	import type { WorkFigure } from '$lib/data/works.js';

	let { figure, eager = false }: { figure: WorkFigure; eager?: boolean } = $props();
	const media = $derived(figure.media);
</script>

<figure class="WorkFigure" class:is-paper={media.paper}>
	{#if media.kind === 'film'}
		<video
			class="WorkFigure__media"
			src={media.src}
			poster={media.poster}
			width={media.width}
			height={media.height}
			muted
			loop
			playsinline
			preload="none"
			disablepictureinpicture
			aria-label={t(media.label)}
			use:playInView
		></video>
	{:else}
		<img
			class="WorkFigure__media"
			src={media.src}
			alt={t(media.alt)}
			width={media.width}
			height={media.height}
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
		/>
	{/if}
	{#if figure.caption}
		<figcaption class="WorkFigure__caption">
			<span class="en"><Inscribed text={figure.caption.en} /></span>
			<span class="fr" lang="fr"><Inscribed text={figure.caption.fr} /></span>
			<span class="ja" lang="ja"><Inscribed text={figure.caption.ja} /></span>
		</figcaption>
	{/if}
</figure>

<style>
	.WorkFigure {
		margin: 0;
		min-width: 0;
	}

	/* The ground a picture sits on until it is in: the renders' own black, or
	   the paper white of the interface film (the site's own grey). */
	.WorkFigure__media {
		display: block;
		width: 100%;
		height: auto;
		background: #050505;
	}

	.WorkFigure.is-paper .WorkFigure__media {
		background: var(--color-bg-gray);
	}

	.WorkFigure__caption {
		margin-top: 10px;
		font-size: 12px;
		line-height: 1.4;
		letter-spacing: 0;
		color: var(--color-text);
		opacity: 0.5;
	}

	.WorkFigure__caption .fr,
	.WorkFigure__caption .ja {
		display: none;
	}

	:global([data-lang='fr']) .WorkFigure__caption .en,
	:global([data-lang='ja']) .WorkFigure__caption .en {
		display: none;
	}

	:global([data-lang='fr']) .WorkFigure__caption .fr,
	:global([data-lang='ja']) .WorkFigure__caption .ja {
		display: inline;
	}
</style>
