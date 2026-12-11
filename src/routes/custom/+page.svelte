<!-- Custom type — bespoke commissions. PageStack layout (2026-09: "左側の
     セクションは全て位置固定で本文がスクロールされていくイメージで",
     replacing the earlier design where each topic was its own 100vh
     PageSection). "Custom" stays pinned on the left the whole time; the
     subtitle beneath it shuffles through each topic's own line as the
     reader scrolls past it. Same EN/FR copy as before this layout change
     (DA's own copy here was removed 2026-09 when the language itself was
     dropped site-wide); the placeholder hero band is still gone — a real
     commission image can become its own section when there is one. -->
<script lang="ts">
	import PageStack from '$lib/components/PageStack.svelte';
	import T from '$lib/components/T.svelte';
	import { t } from '$lib/state/lang.svelte';
</script>

<svelte:head>
	<title>{'Custom type'} — Paradise Type</title>
	<meta
		name="description"
		content={t({
			en: 'Paradise Type draws bespoke typefaces for brands and institutions — a proprietary voice, from first sketch to a fully realised family.',
			ja: 'Paradise Typeは、企業や団体のためのオリジナル書体を、最初のスケッチからファミリーの完成まで制作しています。'
		})}
	/>
</svelte:head>

<main class="Custom">
	<PageStack
		title="Custom"
		as="h1"
		items={[
			{
				subtitle: 'Bespoke type for corporate identity',
				body: introBody
			},
			{
				subtitle: 'Reading first, drawing second',
				body: howBody
			},
			{
				subtitle: 'Owned outright, delivered complete',
				body: whatBody
			},
			{
				subtitle: 'A retail family, modified for you',
				body: shortBody
			},
			{ subtitle: 'Get in touch', body: enquireBody }
		]}
	/>
</main>

{#snippet introBody()}
	<p class="en" lang="en">
		Beyond our retail library, Paradise Type draws bespoke typefaces for brands and institutions — a
		proprietary voice, from the first sketch to a fully realised family. A custom typeface is the
		most enduring asset a brand can own: it travels across every screen, surface and language while
		remaining unmistakably yours, and it does not expire when a licence does.
	</p>
	<p class="fr" lang="fr">
		Au-delà de notre catalogue, Paradise Type dessine des caractères sur
		mesure pour des marques et des institutions — une voix qui vous est propre, du premier croquis
		jusqu'à une famille complète. Un caractère sur mesure est l'actif le plus durable qu'une marque
		puisse posséder : il traverse tous les écrans, tous les supports et toutes les langues tout en
		restant indéniablement le vôtre, et il n'expire pas quand une licence expire.
	</p>
	<p class="ja" lang="ja">
		Paradise Typeでは、販売している書体のほかに、企業や団体のためのオリジナル書体も制作しています。最初のスケッチからファミリーの完成まで、そのブランド専用の書体として設計します。カスタム書体は、ブランドが長く使い続けられる資産です。画面や印刷物、言語が変わってもそのブランドらしさを保ち、ライセンスのように期限が切れることもありません。
	</p>
{/snippet}

{#snippet howBody()}
	<h2><T en="How We Work" /></h2>
	<p class="en" lang="en">
		Every commission starts with reading: the brand, its languages, the sizes it is actually set at,
		the places it fails today.
	</p>
	<p class="fr" lang="fr">
		Chaque commande commence par une lecture : la marque, ses langues, les corps auxquels elle est
		réellement composée, les endroits où elle échoue aujourd'hui.
	</p>
	<p class="ja" lang="ja">
		どの案件も、まず現状を読み解くことから始めます。ブランドのこと、使われる言語、実際に使われている文字サイズ、そしていまうまくいっていない部分を確認します。
	</p>
	<p class="en" lang="en">
		From there we draw a small proof — a handful of characters that settle the argument — before a
		full character set is ever begun.
	</p>
	<p class="fr" lang="fr">
		À partir de là, nous dessinons une petite épreuve — une poignée de caractères qui tranche le
		débat — avant même de commencer un jeu de caractères complet.
	</p>
	<p class="ja" lang="ja">
		そのうえで、方向性を決めるための数文字の試作を描きます。すべての文字の制作に入るのはその後です。
	</p>
	<p class="en" lang="en">
		Weights, widths and a variable axis follow only when the skeleton is right.
	</p>
	<p class="fr" lang="fr">
		Les graisses, les chasses et un axe variable ne viennent qu'une fois le squelette juste.
	</p>
	<p class="ja" lang="ja">
		ウェイトや字幅、バリアブルの軸は、骨格が固まってから展開します。
	</p>
{/snippet}

{#snippet whatBody()}
	<h2><T en="What You Get" /></h2>
	<p class="en" lang="en">
		A typeface owned outright by your organisation, with no per-seat or per-view fees.
	</p>
	<p class="fr" lang="fr">
		Un caractère détenu en pleine propriété par votre organisation, sans frais par poste ni par vue.
	</p>
	<p class="ja" lang="ja">
		書体はお客様の組織が完全に所有します。利用人数や閲覧数に応じた料金はかかりません。
	</p>
	<p class="en" lang="en">
		Desktop, web and app formats, drawn as a variable font and delivered with statics.
	</p>
	<p class="fr" lang="fr">
		Formats bureautique, web et application, dessiné comme police variable et livré avec des
		instances statiques.
	</p>
	<p class="ja" lang="ja">
		デスクトップ、Web、アプリ用のフォーマットで納品します。バリアブルフォントとして制作し、スタティックフォントも同梱します。
	</p>
	<p class="en" lang="en">Latin as standard; extended language coverage on request.</p>
	<p class="fr" lang="fr">
		Le latin en standard ; une couverture linguistique étendue sur demande.
	</p>
	<p class="ja" lang="ja">
		ラテン文字には標準で対応します。その他の言語への対応もご相談ください。
	</p>
	<p class="en" lang="en">
		Documentation — metrics, OpenType features, and a specimen your team can work from.
	</p>
	<p class="fr" lang="fr">
		Documentation — métriques, fonctionnalités OpenType, et une planche de caractères sur laquelle
		votre équipe peut s'appuyer.
	</p>
	<p class="ja" lang="ja">
		メトリクスやOpenTypeフィーチャーをまとめたドキュメントと、チームで使える見本帳もお渡しします。
	</p>
{/snippet}

{#snippet shortBody()}
	<h2><T en="Short of a Full Commission" /></h2>
	<p class="en" lang="en">
		Not every identity needs a typeface drawn from nothing. A retail family can be modified — a
		redrawn letter, a custom ligature, an alternate figure set, a weight that sits between two of
		ours — and licensed exclusively to you.
	</p>
	<p class="fr" lang="fr">
		Toute identité n'a pas besoin d'un caractère dessiné à partir de rien. Une famille de vente peut
		être modifiée — une lettre redessinée, une ligature sur mesure, un jeu de chiffres alternatif,
		une graisse intermédiaire entre deux des nôtres — puis concédée sous licence exclusive pour vous.
	</p>
	<p class="ja" lang="ja">
		すべてのブランドに、ゼロから描いた書体が必要なわけではありません。販売中の書体ファミリーをもとに、特定の文字の描き直し、オリジナルの合字、別デザインの数字、既存の2つのウェイトの間にあたるウェイトなどを加え、お客様専用のライセンスとして提供することもできます。
	</p>
	<p class="en" lang="en">
		It costs a fraction of a bespoke family and reaches most of the distance.
	</p>
	<p class="fr" lang="fr">
		Cela coûte une fraction d'une famille sur mesure tout en parcourant l'essentiel du chemin.
	</p>
	<p class="ja" lang="ja">
		費用はフルオーダーよりも大幅に抑えられ、求める効果の大部分を得られます。
	</p>
{/snippet}

{#snippet enquireBody()}
	<h2><T en="Enquire" /></h2>
	<p class="en" lang="en">
		Tell us what the type has to do, and where it has to do it. Write to us through our
		<a href="/contact">contact form</a>.
	</p>
	<p class="fr" lang="fr">
		Dites-nous ce que le caractère doit accomplir, et où il doit l'accomplir. Écrivez-nous via notre
		<a href="/contact">formulaire de contact</a>.
	</p>
	<p class="ja" lang="ja">
		書体に求める役割と、それが使われる場面を教えてください。ご連絡は<a href="/contact"
			>お問い合わせフォーム</a
		>からお願いします。
	</p>
{/snippet}

<style>
	.Custom {
		background: var(--color-bg);
	}

	/* One language at a time — see About's own note on the selector shape. */
	:global([data-lang='fr']) .Custom .en,
	:global([data-lang='ja']) .Custom .en {
		display: none;
	}

	.Custom .fr,
	.Custom .ja {
		display: none;
	}

	:global([data-lang='fr']) .Custom .fr,
	:global([data-lang='ja']) .Custom .ja {
		display: block;
	}
</style>
