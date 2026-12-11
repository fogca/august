<!-- A work: a case study that puts one of the foundry's typefaces to use
     (2026-12-01, at the user's request — "ポートフォリオとしてサイトで掲載できる
     ようにして"). Laid out as a typeface page is: the title as wide as the page,
     a rule, the spec lines and the summary at 1 : 1 : 2; then the film, and
     the pieces one after another, each under its own rule with its title and
     text, then its films and stills. The whole page is set in the typeface the
     work shows. Files: static/works/<slug>/, one folder a piece (works.ts). -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { fitText } from '$lib/actions/fitText';
	import WorkFigure from '$lib/components/works/WorkFigure.svelte';
	import StrikeYourOwn from '$lib/components/works/StrikeYourOwn.svelte';
	import Inscribed from '$lib/components/works/Inscribed.svelte';
	import T from '$lib/components/T.svelte';
	import { getTypeface } from '$lib/data/typefaces.js';
	import { WORKS } from '$lib/data/works.js';
	import { t } from '$lib/state/lang.svelte';
	import type { PageData } from './$types.js';

	let { data }: { data: PageData } = $props();
	const work = $derived(data.work);
	const typeface = $derived(getTypeface(work.typeface));
	const others = $derived(WORKS.filter((w) => w.slug !== work.slug));
	const description = $derived(
		t({ en: work.summary.en.split('\n')[0], ja: work.summary.ja.split('\n')[0] })
	);
</script>

<svelte:head>
	<title>{work.title} — Paradise Type</title>
	<meta name="description" content={description} />
	<meta property="og:title" content="{work.title} — Paradise Type" />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={new URL(work.cover.src, page.url.origin).href} />
</svelte:head>

<main class="Work" style="--work-font: '{work.fontFamily}'">
	<!-- The title, as wide as the page (fitText), in the typeface itself. -->
	<section class="WorkTitle" aria-label={work.title}>
		<h1 class="WorkTitle__name">
			<span class="WorkTitle__text" use:fitText={work.slug}>{work.title}</span>
		</h1>
	</section>

	<section
		class="WorkIntro"
		aria-label={t({ en: `About ${work.title}`, ja: `${work.title}について` })}
	>
		<div class="WorkCols">
			<dl class="WorkSpecs">
				{#each work.specs as [label, value] (label.en)}
					<div class="WorkSpecs__line">
						<dt><T {...label} />:</dt>
						<dd>
							{#if label.en === 'Typeface' && typeface && typeof value === 'string'}
								<a href={resolve('/fonts/[slug]', { slug: typeface.slug })}>{value}</a>
							{:else if typeof value === 'string'}
								{value}
							{:else}
								<T {...value} />
							{/if}
						</dd>
					</div>
				{/each}
			</dl>
			<div class="WorkCols__text">
				<p class="WorkIntro__summary en">{work.summary.en}</p>
				<p class="WorkIntro__summary fr" lang="fr">{work.summary.fr}</p>
				<p class="WorkIntro__summary ja" lang="ja">{work.summary.ja}</p>
			</div>
		</div>
	</section>

	<div class="WorkHero">
		<WorkFigure figure={work.hero} eager />
	</div>

	{#each work.pieces as piece (piece.id)}
		<section class="WorkPiece" id={piece.id} aria-labelledby="{piece.id}-title">
			<div class="WorkCols">
				<h2 class="WorkPiece__title" id="{piece.id}-title">
					<span class="en">{piece.title.en}</span>
					<span class="fr" lang="fr">{piece.title.fr}</span>
					<span class="ja" lang="ja">{piece.title.ja}</span>
				</h2>
				<div class="WorkCols__text">
					<p class="WorkPiece__text en"><Inscribed text={piece.text.en} /></p>
					<p class="WorkPiece__text fr" lang="fr"><Inscribed text={piece.text.fr} /></p>
					<p class="WorkPiece__text ja" lang="ja"><Inscribed text={piece.text.ja} /></p>
				</div>
			</div>

			{#each piece.rows as row, ri (ri)}
				<div
					class="WorkRow"
					class:is-narrow={piece.narrow && row.length === 1}
					style:--cols={row.length}
				>
					{#each row as figure (figure.media.src)}
						<WorkFigure {figure} />
					{/each}
				</div>
			{/each}

			{#if piece.table}
				<div
					class="WorkTable"
					role="region"
					aria-label={t({ en: 'Particulars', ja: '仕様' })}
					tabindex="-1"
				>
					<table>
						<thead>
							<tr>
								{#each piece.table.head as h (h.en)}
									<th scope="col"
										><span class="en">{h.en}</span><span class="fr" lang="fr">{h.fr}</span><span
											class="ja"
											lang="ja">{h.ja}</span
										></th
									>
								{/each}
							</tr>
						</thead>
						<tbody>
							{#each piece.table.rows as row, i (i)}
								<tr>
									{#each row.cells as cell, ci (ci)}
										<td
											class:WorkTable__value={ci === 0}
											style={ci < 3 && row.weight
												? `font-variation-settings: 'wght' ${row.weight}; font-weight: ${row.weight};`
												: undefined}
										>
											{#if typeof cell === 'string'}
												{cell}
											{:else}
												<span class="en">{cell.en}</span><span class="fr" lang="fr">{cell.fr}</span
												><span class="ja" lang="ja">{cell.ja}</span>
											{/if}
										</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</section>
	{/each}

	{#if work.strike}
		<section class="WorkPiece" id="strike" aria-labelledby="strike-title">
			<div class="WorkCols">
				<h2 class="WorkPiece__title" id="strike-title">
					<span class="en">{work.strike.title.en}</span>
					<span class="fr" lang="fr">{work.strike.title.fr}</span>
					<span class="ja" lang="ja">{work.strike.title.ja}</span>
				</h2>
				<div class="WorkCols__text">
					<p class="WorkPiece__text en">{work.strike.text.en}</p>
					<p class="WorkPiece__text fr" lang="fr">{work.strike.text.fr}</p>
					<p class="WorkPiece__text ja" lang="ja">{work.strike.text.ja}</p>
				</div>
			</div>
			<StrikeYourOwn />
		</section>
	{/if}

	<section class="WorkPiece WorkColophon" aria-labelledby="colophon-title">
		<div class="WorkCols">
			<h2 class="WorkPiece__title" id="colophon-title">
				<span class="en">{work.colophon.title.en}</span>
				<span class="fr" lang="fr">{work.colophon.title.fr}</span>
				<span class="ja" lang="ja">{work.colophon.title.ja}</span>
			</h2>
			<div class="WorkCols__text">
				<p class="WorkPiece__text en">{work.colophon.text.en}</p>
				<p class="WorkPiece__text fr" lang="fr">{work.colophon.text.fr}</p>
				<p class="WorkPiece__text ja" lang="ja">{work.colophon.text.ja}</p>
			</div>
		</div>
	</section>

	<nav class="WorkMore" aria-label={t({ en: 'More works', ja: 'ほかの制作事例' })}>
		<a class="WorkMore__link" href={resolve('/works')}>
			<span class="en">All works</span><span class="fr" lang="fr">Tous les travaux</span><span
				class="ja"
				lang="ja">制作事例一覧</span
			>
		</a>
		{#each others as other (other.slug)}
			<a class="WorkMore__link" href={resolve('/works/[slug]', { slug: other.slug })}
				>{other.title}</a
			>
		{/each}
		{#if typeface}
			<a class="WorkMore__link" href={resolve('/fonts/[slug]', { slug: typeface.slug })}
				>{typeface.name}</a
			>
		{/if}
	</nav>
</main>

<style>
	/* The page is set in the typeface it shows; a character it does not have
	   yet falls through to the site's own face. */
	.Work {
		background: var(--color-bg);
		color: var(--color-text);
		font-family: var(--work-font), var(--font-en);
		padding-bottom: clamp(80px, 12vw, 160px);
	}

	/* ── Title: as wide as the page ── */
	.WorkTitle {
		padding: 0 var(--padding) clamp(16px, 2vw, 28px);
	}

	/* font-size 0, so the heading adds no line of its own around the word
	   (fitText sizes the inline-block inside it). */
	.WorkTitle__name {
		width: 100%;
		margin: 0;
		font-size: 0;
		line-height: 0;
		font-weight: var(--fw-regular);
	}

	.WorkTitle__text {
		display: inline-block;
		white-space: nowrap;
		/* Until fitText has measured (and with no JS). */
		font-size: clamp(40px, 9vw, 220px);
		line-height: 0.9;
		letter-spacing: 0;
		font-variation-settings: 'wght' var(--fw-regular);
	}

	/* ── The rule, then 1 : 1 : 2 (the typeface pages' proportions) ── */
	.WorkCols {
		display: grid;
		gap: 20px;
		padding-top: 18px;
		border-top: var(--border-line);
	}

	@media (min-width: 768px) {
		.WorkCols {
			grid-template-columns: 1fr 1fr 2fr;
			gap: 10px 24px;
			align-items: start;
		}

		.WorkCols > :first-child {
			grid-column: 1 / 3;
		}

		.WorkCols__text {
			grid-column: 3;
		}
	}

	.WorkIntro {
		padding: 0 var(--padding) clamp(40px, 6vw, 80px);
	}

	/* "Label: value", one line each. */
	.WorkSpecs {
		display: grid;
		gap: 3px;
		align-content: start;
		margin: 0;
	}

	.WorkSpecs__line {
		display: flex;
		gap: 0.45em;
		font-size: 15px;
		line-height: 1.4;
	}

	.WorkSpecs__line dt,
	.WorkSpecs__line dd {
		margin: 0;
	}

	.WorkSpecs__line dt {
		flex: none;
		opacity: 0.5;
	}

	.WorkSpecs__line a {
		text-decoration: underline;
		text-underline-offset: 0.15em;
		text-decoration-thickness: 1px;
	}

	.WorkIntro__summary,
	.WorkPiece__text {
		margin: 0;
		font-size: clamp(16px, 1.4vw, 20px);
		line-height: 1.4;
		letter-spacing: 0;
		/* A blank line in the data starts a new paragraph. */
		white-space: pre-line;
		max-width: 46em;
	}

	/* ── The film at the top, full width ── */
	.WorkHero {
		padding: 0 var(--padding);
	}

	/* ── The pieces ── */
	.WorkPiece {
		display: grid;
		gap: 10px;
		padding: 0 var(--padding);
		margin-top: clamp(80px, 10vw, 150px);
	}

	.WorkPiece > .WorkCols {
		margin-bottom: clamp(20px, 3vw, 40px);
	}

	.WorkPiece__title {
		margin: 0;
		font-size: clamp(22px, 2.8vw, 40px);
		line-height: 1.15;
		font-weight: var(--fw-regular);
		letter-spacing: 0;
		text-wrap: balance;
	}

	/* A row of figures side by side, their tops level; one column on a phone. */
	.WorkRow {
		display: grid;
		gap: 10px;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
	}

	@media (min-width: 768px) {
		.WorkRow {
			grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		}

		/* A single square film is not blown up to the page's width: it takes
		   the text column, under the text. */
		.WorkRow.is-narrow {
			width: calc((100% - 24px) / 2);
			margin-left: auto;
		}
	}

	/* ── The particulars ── */
	.WorkTable {
		margin-top: 30px;
		overflow-x: auto;
	}

	.WorkTable table {
		width: 100%;
		min-width: 640px;
		border-collapse: collapse;
		font-size: 15px;
		line-height: 1.3;
		font-variant-numeric: tabular-nums;
	}

	.WorkTable th {
		font-weight: var(--fw-regular);
		text-align: left;
		opacity: 0.5;
		font-size: 12px;
		padding: 0 16px 10px 0;
	}

	.WorkTable td {
		padding: 10px 16px 10px 0;
		border-top: var(--border-line);
		vertical-align: baseline;
	}

	.WorkTable__value {
		font-size: clamp(20px, 2vw, 28px);
		line-height: 1;
	}

	/* ── The colophon and the way on ── */
	.WorkColophon .WorkPiece__text {
		opacity: 0.6;
		font-size: 15px;
	}

	.WorkMore {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		padding: 0 var(--padding);
		margin-top: clamp(60px, 8vw, 120px);
	}

	.WorkMore__link {
		font-size: 13px;
		line-height: 1;
		padding: 9px 16px;
		border: 1px solid var(--color-text);
		border-radius: var(--radius-button);
	}

	.WorkMore__link:hover,
	.WorkMore__link:focus-visible {
		background: var(--color-text);
		color: var(--color-bg);
	}

	/* One language at a time — [data-lang] lives on <html> (see the typeface
	   page). French and Japanese each show only on an exact match. */
	.Work .fr,
	.Work .ja {
		display: none;
	}

	:global([data-lang='fr']) .Work .en,
	:global([data-lang='ja']) .Work .en {
		display: none;
	}

	:global([data-lang='fr']) .Work p.fr,
	:global([data-lang='ja']) .Work p.ja {
		display: block;
	}

	:global([data-lang='fr']) .Work span.fr,
	:global([data-lang='ja']) .Work span.ja {
		display: inline;
	}
</style>
