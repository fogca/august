<!-- Works: the foundry's case studies, each a typeface put to use (2026-12-01,
     at the user's request — "ポートフォリオとしてサイトで掲載できるようにして").
     The title as wide as the page, as on the other pages with a big name; then
     one row a work, under a rule: its picture across two thirds, its title,
     particulars and first lines beside it. Newest first (works.ts). -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { fitText } from '$lib/actions/fitText';
	import T from '$lib/components/T.svelte';
	import { WORKS } from '$lib/data/works.js';
	import { t } from '$lib/state/lang.svelte';
</script>

<svelte:head>
	<title>{'Works'} — Paradise Type</title>
	<meta
		name="description"
		content={t({
			en: "Case studies from Paradise Type: the foundry's typefaces put to use, from a fictional coinage struck in PARADISE Sans onwards.",
			ja: 'Paradise Typeの制作事例。PARADISE Sansで打刻した架空の通貨をはじめ、ファウンドリーの書体を実際に使った事例を紹介します。'
		})}
	/>
</svelte:head>

<main class="Works">
	<section class="WorksTitle" aria-label="Works">
		<h1 class="WorksTitle__name">
			<span class="WorksTitle__text" use:fitText={'works'}>Works</span>
		</h1>
	</section>

	<ul class="WorksList">
		{#each WORKS as work, i (work.slug)}
			<li class="WorksList__item">
				<a
					class="WorkCard"
					href={resolve('/works/[slug]', { slug: work.slug })}
					style="--work-font: '{work.fontFamily}'"
				>
					<img
						class="WorkCard__cover"
						src={work.cover.src}
						alt={t(work.cover.alt)}
						width={work.cover.width}
						height={work.cover.height}
						loading={i === 0 ? 'eager' : 'lazy'}
						decoding="async"
					/>
					<div class="WorkCard__text">
						<h2 class="WorkCard__title">{work.title}</h2>
						<dl class="WorkCard__specs">
							{#each work.specs as [label, value] (label.en)}
								<div class="WorkCard__spec">
									<dt><T {...label} />:</dt>
									<dd>
										{#if typeof value === 'string'}{value}{:else}<T {...value} />{/if}
									</dd>
								</div>
							{/each}
						</dl>
						<p class="WorkCard__summary en">{work.summary.en.split('\n')[0]}</p>
						<p class="WorkCard__summary fr" lang="fr">{work.summary.fr.split('\n')[0]}</p>
						<p class="WorkCard__summary ja" lang="ja">{work.summary.ja.split('\n')[0]}</p>
					</div>
				</a>
			</li>
		{/each}
	</ul>
</main>

<style>
	.Works {
		background: var(--color-bg);
		color: var(--color-text);
		padding-bottom: clamp(80px, 12vw, 160px);
	}

	.WorksTitle {
		padding: 0 var(--padding) clamp(16px, 2vw, 28px);
	}

	.WorksTitle__name {
		width: 100%;
		margin: 0;
		font-size: 0;
		line-height: 0;
		font-weight: var(--fw-regular);
	}

	.WorksTitle__text {
		display: inline-block;
		white-space: nowrap;
		font-size: clamp(48px, 16vw, 360px);
		line-height: 0.8;
		letter-spacing: 0;
	}

	.WorksList {
		display: grid;
		padding: 0 var(--padding);
		margin: 0;
		list-style: none;
	}

	.WorksList__item {
		padding: 18px 0 clamp(40px, 6vw, 80px);
		border-top: var(--border-line);
	}

	/* Picture, then the words; side by side from the tablet up (2 : 1). */
	.WorkCard {
		display: grid;
		gap: 16px;
		grid-template-columns: minmax(0, 1fr);
		color: inherit;
	}

	@media (min-width: 768px) {
		.WorkCard {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
			gap: 24px;
			align-items: start;
		}
	}

	.WorkCard__cover {
		display: block;
		width: 100%;
		height: auto;
		background: #050505;
		transition: opacity var(--duration-fast) var(--ease-default);
	}

	.WorkCard:hover .WorkCard__cover,
	.WorkCard:focus-visible .WorkCard__cover {
		opacity: 0.85;
	}

	.WorkCard__text {
		display: grid;
		gap: 16px;
		min-width: 0;
	}

	.WorkCard__title {
		margin: 0;
		font-family: var(--work-font), var(--font-en);
		font-size: clamp(28px, 3.4vw, 52px);
		line-height: 1.05;
		font-weight: var(--fw-regular);
		letter-spacing: 0;
		text-wrap: balance;
	}

	.WorkCard__specs {
		display: grid;
		gap: 3px;
		margin: 0;
	}

	.WorkCard__spec {
		display: flex;
		gap: 0.45em;
		font-size: 13px;
		line-height: 1.4;
	}

	.WorkCard__spec dt,
	.WorkCard__spec dd {
		margin: 0;
	}

	.WorkCard__spec dt {
		opacity: 0.5;
	}

	.WorkCard__summary {
		margin: 0;
		font-size: 15px;
		line-height: 1.4;
		max-width: 34em;
	}

	.Works .fr,
	.Works .ja {
		display: none;
	}

	:global([data-lang='fr']) .Works .en,
	:global([data-lang='ja']) .Works .en {
		display: none;
	}

	:global([data-lang='fr']) .Works .fr,
	:global([data-lang='ja']) .Works .ja {
		display: block;
	}
</style>
