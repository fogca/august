<!-- Licensing — plain-language guide to what a Paradise Type licence covers,
     meant to sit ahead of the binding EULA (/legal/eula). Prices are
     deliberately left off — they live on /buy, and pulling only the tier
     names/labels (TIER_DEFS) from pricing.ts keeps this page from drifting
     out of sync with it. Route is /licensing, not
     /license — that shorter URL is a redirect to /legal/eula baked into the
     shipped fonts' own OpenType nameID 13/14 metadata.

     2026-12-11: realigned to the /buy purchase flow, which is the source of
     truth for the licence model — one licence per company size (Duo through
     Firm, Custom above 500), desktop use included, every other use an add-on.
     The Individual and Project licences are gone.

     PageStack layout (2026-09: "左側のセクションは全て位置固定で本文が
     スクロールされていくイメージで", replacing the earlier design where
     each topic was its own 100vh PageSection). "Licensing" stays pinned on
     the left the whole time; the subtitle beneath it shuffles through each
     topic's own line as the reader scrolls past it. -->
<script lang="ts">
	import PageStack from '$lib/components/PageStack.svelte';
	import { TIER_DEFS } from '$lib/data/pricing.js';
	import { t } from '$lib/state/lang.svelte';

	// The self-serve tiers, worded as /buy words them ("2 people", "Up to 5
	// people"); Custom (no self-serve rate) is covered on its own below.
	const selfServeTiers = TIER_DEFS.filter((t) => t.perStyleEur !== null);
	const tierLine = selfServeTiers
		.map((t) => `${t.name} (${t.index === 1 ? t.label : `${t.label.toLowerCase()} people`})`)
		.join(' · ');
	// The same line in Japanese: "Duo（2名）、Team（5名まで）…".
	const tierLineJa = selfServeTiers
		.map((t) => `${t.name}（${t.index === 1 ? `${t.maxHeadcount}名` : `${t.maxHeadcount}名まで`}）`)
		.join('、');
	const largestTier = selfServeTiers[selfServeTiers.length - 1];
	const customTier = TIER_DEFS.find((t) => t.perStyleEur === null);
</script>

<svelte:head>
	<title>{'Licensing'} — Paradise Type</title>
	<meta
		name="description"
		content={t({
			en: 'What a Paradise Type licence covers — one licence per company size for desktop use, with logo, web, social, app, game, e-book and broadcast use added as you need them.',
			ja: 'Paradise Typeのライセンスの対象範囲。会社の規模ごとのライセンスにデスクトップでの使用が含まれ、ロゴ、ウェブ、SNS、アプリ、ゲーム、電子書籍、放送での使用は必要に応じて追加できます。'
		})}
	/>
</svelte:head>

<main class="Licensing">
	<PageStack
		title="Licensing"
		as="h1"
		items={[
			{
				subtitle: 'Per company size, plus what you use it for',
				body: introBody
			},
			{ subtitle: 'Desktop, and the add-ons', body: scopeBody },
			{ subtitle: 'Company size', body: tiersBody },
			{ subtitle: 'License', body: fullTermsBody }
		]}
	/>
</main>

{#snippet introBody()}
	<div class="i18n">
		<div lang="en">
			<p>
				Paradise Type licences are sold per company size. Every licence covers desktop use. Anything
				else you use the fonts for — your logo, websites, social media, YouTube, apps, games, e-books,
				broadcast — is an add-on you choose on the purchase page, priced on top of the licence. This
				page is a plain-language guide to that scope; the binding terms are in the
				<a href="/legal/eula">End User Licence Agreement</a>.
			</p>
		</div>
		<div lang="ja">
			<p>
				Paradise Typeのライセンスは、会社の規模ごとに販売しています。すべてのライセンスにデスクトップでの使用が含まれます。それ以外の用途（ロゴ、ウェブサイト、SNS、YouTube、アプリ、ゲーム、電子書籍、放送）は、購入ページで選ぶアドオンとして、ライセンスの料金に加算されます。このページは使用範囲をわかりやすく説明するためのもので、拘束力のある条件は<a
					href="/legal/eula">使用許諾契約（EULA）</a
				>に定めています。
			</p>
		</div>
	</div>
{/snippet}

{#snippet scopeBody()}
	<div class="i18n">
		<div lang="en">
			<h2>Scope</h2>
			<p>
				<strong>Desktop</strong> — included in every licence. Installing the fonts on your company's computers
				to design and produce ordinary design work — print, packaging, signage, presentations, PDFs, and
				exported images.
			</p>
			<p>Add-ons, each chosen and priced separately on the purchase page:</p>
			<p>
				<strong>Logo</strong> — your logo or wordmark, set in the font or drawn from it. One logo, or up
				to three.
			</p>
			<p>
				<strong>Web</strong> — your own websites, using the webfont files, registered by domain. Priced by
				monthly page views.
			</p>
			<p>
				<strong>Social</strong> — your social media posts and profiles, by number of accounts.
			</p>
			<p>
				<strong>YouTube</strong> — your YouTube channel: thumbnails, titles, and captions in your videos,
				by number of channels.
			</p>
			<p>
				<strong>App</strong> — embedding the fonts in an app, or in software that sets text on a server.
			</p>
			<p><strong>Game</strong> — embedding the fonts in a game.</p>
			<p>
				<strong>Book</strong> — embedding the fonts in an e-book. Printed books are ordinary print work, already
				covered by Desktop.
			</p>
			<p>
				<strong>Broadcast</strong> — film, television, streaming, and paid advertising.
			</p>
			<p>
				<strong>Subcontractors</strong> — a freelancer or a printer who uses the fonts to produce your work.
				Each one adds a share of the licence's price.
			</p>
		</div>
		<div lang="ja">
			<h2 lang="en">Scope</h2>
			<p>
				<strong>Desktop（デスクトップ）</strong>
				— すべてのライセンスに含まれます。会社のコンピューターにフォントをインストールして、印刷物、パッケージ、サイン、プレゼンテーション、PDF、書き出した画像など、通常のデザイン制作に使用できます。
			</p>
			<p>アドオン（購入ページでそれぞれ選択し、個別に料金がかかります）：</p>
			<p>
				<strong>Logo（ロゴ）</strong>
				— フォントで組んだ、またはフォントをもとに描いた自社のロゴやワードマーク。1点、または3点まで。
			</p>
			<p>
				<strong>Web（ウェブサイト）</strong>
				— ウェブフォントファイルを使った自社のウェブサイト。ドメインごとに登録し、料金は月間ページビュー数で決まります。
			</p>
			<p>
				<strong>Social（SNS）</strong> — 自社のSNSの投稿とプロフィール。料金はアカウント数で決まります。
			</p>
			<p>
				<strong>YouTube</strong>
				— 自社のYouTubeチャンネルのサムネイル、動画内のタイトルや字幕。料金はチャンネル数で決まります。
			</p>
			<p>
				<strong>App（アプリ）</strong>
				— アプリ、またはサーバー上で文字を組むソフトウェアへのフォントの組み込み。
			</p>
			<p><strong>Game（ゲーム）</strong> — ゲームへのフォントの組み込み。</p>
			<p>
				<strong>Book（電子書籍）</strong>
				— 電子書籍へのフォントの組み込み。紙の書籍は通常の印刷物として、Desktopの範囲に含まれます。
			</p>
			<p><strong>Broadcast（映像・放送）</strong> — 映画、テレビ、配信、有料広告。</p>
			<p>
				<strong>Subcontractors（外部委託先）</strong>
				— フォントを使って自社の制作物をつくるフリーランスや印刷会社。1件ごとに、ライセンスの料金の一定割合が加算されます。
			</p>
		</div>
	</div>
{/snippet}

{#snippet tiersBody()}
	<div class="i18n">
		<div lang="en">
			<h2>Tiers</h2>
			<p>
				One licence for your company, priced by its size — the whole company, not only the people who
				use the fonts. The tiers are {tierLine}.
			</p>
			<p>
				{customTier?.name ?? 'Custom'} (over {largestTier?.maxHeadcount ?? 500} people) is quoted
				individually rather than sold self-serve — get in touch via our
				<a href="/contact">contact form</a>.
			</p>
			<p>
				A licence covers your company's own work. A client who needs rights to the fonts for its own use
				needs its own licence.
			</p>
		</div>
		<div lang="ja">
			<h2 lang="en">Tiers</h2>
			<p>
				ライセンスは会社ごとに1つで、料金は会社の規模で決まります。フォントを使う人だけでなく、会社全体の人数で数えます。ティアは{tierLineJa}です。
			</p>
			<p>
				{customTier?.name ?? 'Custom'}（{largestTier?.maxHeadcount ?? 500}名超）は、購入ページでは販売せず、個別にお見積もりします。<a
					href="/contact">お問い合わせフォーム</a
				>からご連絡ください。
			</p>
			<p>
				ライセンスの対象は自社の制作物です。クライアントが自社でフォントを使う権利を必要とする場合は、クライアント自身のライセンスが必要です。
			</p>
		</div>
	</div>
{/snippet}

{#snippet fullTermsBody()}
	<div class="i18n">
		<div lang="en">
			<h2>Full Terms</h2>
			<p>
				This page is a summary, not the contract. The binding terms are in the
				<a href="/legal/eula">End User Licence Agreement</a>; current pricing is on
				<a href="/buy">Buy</a>.
			</p>
		</div>
		<div lang="ja">
			<h2 lang="en">Full Terms</h2>
			<p>
				このページは概要であり、契約書ではありません。拘束力のある条件は<a href="/legal/eula"
					>使用許諾契約（EULA）</a
				>に、最新の価格は<a href="/buy">購入ページ</a>に掲載しています。
			</p>
		</div>
	</div>
{/snippet}

<style>
	.Licensing {
		background: var(--color-bg);
	}

	.Licensing :global(strong) {
		font-weight: var(--fw-regular);
		font-variation-settings: 'wght' var(--fw-regular);
	}
</style>
