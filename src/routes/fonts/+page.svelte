<!-- Catalogue: the list and nothing else — no page title or sub-heading
     (2026-10-31, at the user's request — "Fontsページはタイトルとか不要"). The
     list was redone 2026-10-30, at the user's request, after Kontrapunkt
     Type's shop (type.kontrapunkt.com/en/shop): one row to a typeface, the
     name set huge in its own face (the "PF" prefix dropped there), the full
     name and "1 family, N styles" bottom-left, a pill bottom-right, a rule
     between rows. It was a two-column card grid under a PageSection title.
     Each name is set in that typeface's own face (inline font-family below).
     The chrome (names, counts, pills) is in Ango (--font-en). The h1 is there
     for screen readers and search only. -->
<script lang="ts">
	import { TYPEFACES, displayName, displayNameAsSet, isListed } from '$lib/data/typefaces.js';
	import type { Typeface } from '$lib/data/typefaces.js';
	import { getPackage, type TypefaceSlug } from '$lib/data/pricing.js';
	import T from '$lib/components/T.svelte';
	import { t, type Translated } from '$lib/state/lang.svelte';

	// Sort by order (ascending) to guarantee display sequence
	const typefaces = TYPEFACES.filter(isListed).sort((a, b) => a.order - b.order);
	// "PF Humorist and upcoming releases" — the first of the visible ones
	// (Norma is hidden; it leads again when it is shown).
	const lead = typefaces[0]?.name ?? 'Typefaces';

	// "1 family, 9 styles" — upright styles, as on the typeface page. A name
	// with no drawings yet has no count to give, so it says what it is.
	function caption(tf: Typeface): Translated {
		return tf.placeholder
			? { en: 'In development', ja: '開発中' }
			: { en: `1 family, ${tf.weights.length} styles`, ja: `1ファミリー・${tf.weights.length}スタイル` };
	}
</script>

<svelte:head>
	<title>{'Fonts'} — Paradise Type</title>
	<meta
		name="description"
		content={t({
			en: `Paradise Type typeface catalogue — ${lead} and upcoming releases.`,
			ja: `Paradise Typeの書体一覧。${lead}ほか、今後リリース予定の書体を掲載しています。`
		})}
	/>
</svelte:head>

<main class="Fonts">
	<h1 class="Fonts__sr"><T en="Fonts" /></h1>

	<div class="Fonts__list" aria-label={t({ en: 'Typeface catalogue', ja: '書体カタログ' })}>
		{#each typefaces as tf (tf.slug)}
			<a
				href="/fonts/{tf.slug}"
				class="FontRow"
				aria-label={t({ en: `View ${tf.name}`, ja: `${tf.name}を見る` })}
			>
				<!-- font-family inline on the element itself: base.css puts its own
				     on every tag, which beats anything inherited. -->
				<p
					class="FontRow__name"
					class:FontRow__name--caps={displayNameAsSet(tf) !== displayName(tf)}
					style="font-family: '{tf.fontFamily}', sans-serif; font-variation-settings: 'wght' {tf.specimenWeight ??
						400}; font-weight: {tf.specimenWeight ?? 400};"
				>
					{displayNameAsSet(tf)}
				</p>

				<div class="FontRow__foot">
					<div class="FontRow__caption">
						<span class="FontRow__title">{tf.name}</span>
						<span class="FontRow__count"><T {...caption(tf)} /></span>
					</div>
					<span class="FontRow__pill"
						>{#if getPackage(tf.slug as TypefaceSlug, `${tf.slug}-complete`)}<T
								en="Buy"
								ja="購入"
							/>{:else}<T en="Coming soon" ja="近日公開" />{/if}</span
					>
				</div>
			</a>
		{/each}
	</div>
</main>

<style>
	.Fonts {
		background: var(--color-bg);
	}

	.Fonts__sr {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	/* A rule above the first row and under every one, the whole width of the
	   screen (2026-10-31, at the user's request — "線は100vw"), the site's one
	   border (base.css --border-line). The rows are as wide as the page, with
	   the page's own margin as their padding, so the copy sits on it. The last
	   row has no rule of its own: the footer's top rule closes the list. */
	.Fonts__list {
		border-top: var(--border-line);
	}

	.FontRow {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 24px;
		/* Kontrapunkt's rows are about a third of the page's width tall. */
		min-height: clamp(300px, 33vw, 480px);
		padding: 20px var(--padding);
		text-decoration: none;
		color: var(--color-text);
		border-bottom: var(--border-line);
	}

	.FontRow:last-child {
		border-bottom: 0;
	}

	/* The name: huge, centred in the space above the caption. 300px on a wide
	   screen (2026-10-31, at the user's request); it scales with the width
	   below that, so the longest name still fits (Humorist runs ≈ 3.9em). */
	.FontRow__name {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		margin: 0;
		font-size: clamp(64px, 20.84vw, 300px);
		line-height: 1;
		letter-spacing: 0;
		text-align: center;
		color: var(--color-text);
	}

	/* A name set in capitals (HUMORIST, ≈5.1em) is wider than any in lower
	   case, so it is scaled to the same width: 300px × 3.9 / 5.1. */
	.FontRow__name--caps {
		font-size: clamp(49px, 15.9vw, 229px);
	}

	.FontRow__foot {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
	}

	.FontRow__caption {
		display: grid;
		gap: 2px;
	}

	/* base.css puts its own font-family straight on every span; the brand
	   face has to be asserted per element, not inherited. */
	.FontRow__title,
	.FontRow__count,
	.FontRow__pill {
		font-family: var(--font-en), sans-serif;
		font-variation-settings: 'wght' var(--fw-regular);
		letter-spacing: 0;
		color: var(--color-text);
	}

	.FontRow__title {
		font-size: 15px;
		line-height: 1.3;
	}

	.FontRow__count {
		font-size: 15px;
		line-height: 1.3;
		opacity: 0.6;
	}

	/* A filled pill, as Kontrapunkt's "Buy". The ink and the page colour swap,
	   so it follows the page's theme. */
	.FontRow__pill {
		flex: none;
		font-size: 16px;
		line-height: 1.2;
		color: var(--color-bg);
		background: var(--color-text);
		border-radius: var(--radius-button);
		padding: 8px 16px;
		white-space: nowrap;
	}
</style>
