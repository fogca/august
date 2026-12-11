<!--
  End User Licence Agreement — one Article-numbered mini-agreement per
  licence sold on /buy (since 2026-12-11 a single licence: company-size
  tiers Duo through Firm, desktop use plus add-ons), matching the tiers and
  add-ons in $lib/data/pricing.ts. Content lives in
  $lib/data/eula.ts. Layout: Figma node 3:671 long-form (PageSection
  `flow`) — the title, version line and the scrollspy section nav stay put
  in the left column; the agreements run on down the right.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import PageSection from '$lib/components/PageSection.svelte';
	import T from '$lib/components/T.svelte';
	import { EULA_SECTIONS } from '$lib/data/eula.js';
	import { t } from '$lib/state/lang.svelte';

	let activeId = $state(EULA_SECTIONS[0].id);

	onMount(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						activeId = entry.target.id;
					}
				}
			},
			// Counts a section "active" once its heading has cleared the fixed
			// header, and before the next section's heading arrives.
			{ rootMargin: '-140px 0px -75% 0px', threshold: 0 }
		);

		const els = EULA_SECTIONS.map((s) => document.getElementById(s.id)).filter(
			(el): el is HTMLElement => !!el
		);
		els.forEach((el) => observer.observe(el));

		return () => observer.disconnect();
	});

	function jumpTo(id: string) {
		document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
</script>

<svelte:head>
	<title>{'Licence (EULA)'} — Paradise Type</title>
	<meta
		name="description"
		content={t({
			en: 'End User Licence Agreement for Paradise Type fonts — one licence per company size, with desktop use included and other uses as add-ons.',
			ja: 'Paradise Typeのフォントのエンドユーザー使用許諾契約。ライセンスは会社の規模ごとで、デスクトップでの使用が含まれ、その他の用途はアドオンとして追加します。'
		})}
	/>
</svelte:head>

<main class="Eula">
	<PageSection
		title="EULA"
		as="h1"
		subtitle={t({
			en: 'End User Licence Agreement — Version 2.2, December 2026',
			ja: 'エンドユーザー使用許諾契約 — 第2.2版（2026年12月）'
		})}
		flow
	>
		{#snippet head()}
			<nav
				class="Eula__nav"
				aria-label={t({ en: 'Licence sections', ja: 'ライセンスの項目' })}
			>
				<ul>
					{#each EULA_SECTIONS as section (section.id)}
						<li>
							<button
								type="button"
								class="Eula__nav-link"
								class:is-active={activeId === section.id}
								onclick={() => jumpTo(section.id)}
								aria-current={activeId === section.id ? 'true' : undefined}
							>
								<T en={section.navLabel} ja={section.ja.navLabel} />
							</button>
						</li>
					{/each}
				</ul>
			</nav>
		{/snippet}

		<div class="Eula__lead i18n">
			<div lang="en">
				<p>
					Paradise Type fonts are licensed, not sold. The agreement below covers every licence bought
					on our website; your Sales Receipt records your tier, your add-ons, and your
					subcontractors.
				</p>
			</div>
			<div lang="ja">
				<p>この日本語訳は参考訳です。英語版と内容が異なる場合は、英語版が優先します。</p>
				<p>
					Paradise Typeのフォントは、販売ではなく使用を許諾するものです。以下の契約は、当社ウェブサイトで購入されたすべてのライセンスに適用されます。ティア、アドオン、外部委託先の数は、購入証明書に記録されます。
				</p>
			</div>
		</div>

		{#each EULA_SECTIONS as section, i (section.id)}
			<section class="Eula__section" id={section.id}>
				<!-- One English child and one Japanese child (a reference translation;
				     the English governs) — base.css shows the one for <html data-lang>. -->
				<div class="i18n">
					<div lang="en">
						<h2 class="Eula__heading">{section.heading}</h2>
						<p class="Eula__intro">{section.intro}</p>

						{#each section.articles as article (article.number)}
							<div class="Eula__article">
								<h3>Article {article.number}: {article.title}</h3>
								<ol class="Eula__clauses">
									{#each article.clauses as clause}
										<li>{clause}</li>
									{/each}
								</ol>
							</div>
						{/each}
					</div>
					<div lang="ja">
						<h2 class="Eula__heading">{section.ja.heading}</h2>
						<p class="Eula__intro">{section.ja.intro}</p>

						{#each section.articles as article (article.number)}
							<div class="Eula__article">
								<h3>第{article.number}条（{article.ja.title}）</h3>
								<ol class="Eula__clauses">
									{#each article.ja.clauses as clause}
										<li>{clause}</li>
									{/each}
								</ol>
							</div>
						{/each}
					</div>
				</div>
			</section>
			{#if i < EULA_SECTIONS.length - 1}
				<div class="Eula__divider" aria-hidden="true"></div>
			{/if}
		{/each}
	</PageSection>
</main>

<style>
	.Eula {
		background: var(--color-bg);
	}

	/* Section nav — a wrapping pill row on phones, a plain stacked list in
	   the sticky left column on PC. Type (Ango, black) comes from
	   PageSection's head rules; only the geometry is set here. */
	.Eula__nav ul {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.Eula__nav-link {
		font: inherit;
		font-size: 12px;
		letter-spacing: 0;
		opacity: 0.55;
		background: transparent;
		border: var(--border-line);
		border-radius: var(--radius-button);
		padding: 6px 14px;
		cursor: pointer;
		transition:
			opacity 0.15s,
			border-color 0.15s;
	}

	.Eula__nav-link.is-active {
		opacity: 1;
		border-color: var(--color-text);
	}

	@media (min-width: 768px) {
		.Eula__nav ul {
			flex-direction: column;
			gap: 12px;
		}

		.Eula__nav-link {
			font-size: 14px;
			text-align: left;
			border: none;
			border-radius: var(--radius-button);
			padding: 0;
		}

		.Eula__nav-link.is-active {
			font-weight: var(--fw-regular);
			font-variation-settings: 'wght' var(--fw-regular);
		}
	}

	/* Spacing lives on wrappers, not the <p>s — PageSection's own paragraph
	   rule (0 0 1em) outranks a scoped class here. */
	.Eula__lead {
		margin-bottom: 48px;
		opacity: 0.7;
	}

	.Eula__section {
		padding-inline: 0;
		/* Section-nav jumps land below the Header's opaque compact bar. */
		scroll-margin-top: calc(var(--header-bar-h) + env(safe-area-inset-top, 0px) + 24px);
	}

	.Eula__heading {
		font-size: clamp(28px, 2.8vw, 40px);
		line-height: 1.2;
		font-weight: var(--fw-regular);
		font-variation-settings: 'wght' var(--fw-regular);
		letter-spacing: 0;
		margin: 0 0 20px;
	}

	.Eula__intro + .Eula__article {
		margin-top: 32px;
	}

	.Eula__article {
		margin-bottom: 28px;
	}

	.Eula__clauses {
		margin: 0;
		padding-left: 1.6em;
		font-size: 14px;
		line-height: 1.6;
		font-weight: var(--fw-regular);
		font-variation-settings: 'wght' var(--fw-regular);
	}

	@media (min-width: 768px) {
		.Eula__clauses {
			font-size: 16px;
			line-height: 1.5;
		}
	}

	.Eula__clauses li {
		margin-bottom: 0.4em;
	}

	.Eula__divider {
		border-top: var(--border-line);
		margin: 56px 0;
	}
</style>
