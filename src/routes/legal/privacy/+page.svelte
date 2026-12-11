<!-- Privacy Policy — expanded 2026-08, structure/depth referenced from
     increments.cc/privacy (paraphrased, not copied). Processors in use:
     Stripe (payments), a transactional email provider, Cloudflare (hosting).
     Layout: Figma node 3:671 long-form (see PageSection.svelte `flow`) —
     title stays put on the left, the policy runs on down the right.
     2026-11-30: former names (Apres Guerre, august.tf, Norma on sale) taken
     out, and the browser storage and the email provider's transfers added.
     Not yet reviewed by a lawyer. -->
<script lang="ts">
	import PageSection from '$lib/components/PageSection.svelte';
	import { t } from '$lib/state/lang.svelte';
</script>

<svelte:head>
	<title>{'Privacy Policy'} — Paradise Type</title>
	<meta
		name="description"
		content={t({
			en: 'How Paradise Type collects and uses personal data.',
			ja: 'Paradise Typeによる個人情報の取得と利用について。'
		})}
	/>
</svelte:head>

<main class="Legal">
	<PageSection
		title="Privacy"
		as="h1"
		subtitle={t({
			en: 'Privacy Policy — last updated December 2026',
			ja: 'プライバシーポリシー — 最終更新：2026年12月'
		})}
		flow
	>
		<div class="i18n">
			<div lang="en">
				<p>
					This Privacy Policy describes how Mirai Service Co., Ltd., trading as Paradise Type
					("Paradise Type," "we," "us," or "our"), handles personal information collected through this
					website and through the purchase, delivery, and support of licences for the typefaces we
					release under the Paradise Type name. It applies whenever
					you browse the site, buy a licence, or write to us about an
					existing licence. It does not apply to the websites, apps, or publications you build using our
					fonts — those are covered by your own privacy practices, not ours.
				</p>

				<h3>Information We Collect</h3>
				<p>When you buy a licence or get in touch, we collect:</p>
				<p>
					Contact and billing details you give us at checkout — your name, email address, and billing
					address.
				</p>
				<p>
					Payment details, entered directly into Stripe's checkout rather than our own systems. We never
					see or store your full card number.
				</p>
				<p>
					Order details — your company-size tier, the typefaces and styles you chose, the add-ons you
					selected and their volumes (for example, monthly page views or number of accounts), the
					website domains you register for web use, and the number of subcontractors — which become
					your Sales Receipt.
				</p>
				<p>
					Correspondence — anything you send us through our <a href="/contact">contact form</a>,
					including support requests, licensing questions, and upgrade requests.
				</p>
				<p>
					Basic server logs — standard technical data (IP address, browser type, request timestamps)
					that our hosting provider collects automatically to keep the site running and secure.
				</p>

				<h3>How We Use Your Information</h3>
				<p>To process your order, take payment, and issue your Sales Receipt.</p>
				<p>To deliver the correct font files for the licence you bought.</p>
				<p>To answer support questions, handle licence upgrades, and reissue files if you lose them.</p>
				<p>To keep the records Japanese tax and accounting law requires us to keep.</p>
				<p>To confirm the scope of a licence if a compliance question ever comes up.</p>
				<p>
					We don't sell your information, run ad-retargeting on it, or track visitors of the sites and
					apps you license our fonts into. Our fonts don't phone home.
				</p>

				<h3>Payment Processing &amp; Other Service Providers</h3>
				<p>
					We rely on a small number of outside providers to run the store and the site, and each only
					sees what it needs to do its job:
				</p>
				<p>
					Stripe processes payment. Your card details go straight to Stripe and are covered by Stripe's
					own privacy policy, not ours.
				</p>
				<p>
					Our transactional email provider sends order confirmations and delivers your licensed font
					files.
				</p>
				<p>
					Cloudflare hosts this website and keeps basic security and traffic logs to protect the site
					from abuse.
				</p>
				<p>
					We don't share your contact or billing details with anyone beyond these providers, and never
					for their own marketing purposes.
				</p>

				<h3>Cookies &amp; Tracking</h3>
				<p>
					This website does not use advertising or analytics cookies, and we don't run first-party
					visitor tracking. It keeps your language choice in your browser's session storage, which is
					cleared when the tab is closed. The only cookie you're likely to encounter is a short-lived session cookie set by
					Stripe's own checkout page while you complete a purchase — that one belongs to Stripe, is
					governed by Stripe's privacy policy, and expires once checkout is done.
				</p>

				<h3>Data Retention</h3>
				<p>
					We keep order and billing records for as long as Japanese tax and accounting law requires, and
					no longer than that. Support correspondence is kept for as long as it's useful for resolving a
					licensing question, then deleted. If you ask us to delete something sooner, see "Your Rights
					&amp; Choices" below — we'll do it unless we're legally required to keep the record.
				</p>

				<h3>Your Rights &amp; Choices</h3>
				<p>
					You can ask us at any time to see what personal information we hold about you, correct
					anything that's wrong, or delete it — reach us through our <a href="/contact">contact form</a>
					and we'll handle it directly; there's no account or portal to log into. If the law where you live
					gives you additional rights — for example the EU/UK GDPR, or Japan's Act on the Protection of Personal
					Information — we'll honour those too on request. The one limit: if a request would mean losing a
					record we're legally required to keep, such as a Sales Receipt tied to an active licence, we'll
					tell you rather than deleting it outright.
				</p>

				<h3>Data Security</h3>
				<p>
					We keep the footprint small on purpose. Payment details never touch our own servers — they go
					directly to Stripe. The site is served over HTTPS, and access to order and billing records is
					limited to the people who need it to run Paradise Type. No system is unbreakable, but we take
					reasonable technical and organisational precautions to protect what we hold.
				</p>

				<h3>International Data Transfers</h3>
				<p>
					Mirai Service Co., Ltd. is based in Nagoya, Japan, but the providers we rely on — Stripe,
					Cloudflare and our email provider — operate globally, which means your information may be
					processed on servers outside Japan, including in the United States. Each maintains its own
					safeguards for handling
					data across borders; we choose providers with established security and privacy practices
					rather than running our own international infrastructure.
				</p>

				<h3>Children's Privacy</h3>
				<p>
					Paradise Type isn't directed at children, and we don't knowingly collect personal information
					from anyone under 16. If you believe a minor has given us personal information, contact us
					through our <a href="/contact">contact form</a> and we'll delete it.
				</p>

				<h3>Changes to This Policy</h3>
				<p>
					We may update this policy as the business or the law changes. When we do, we'll post the
					revised version here with a new "last updated" date. For any change that meaningfully affects
					how we handle your information, we'll also try to let existing customers know by email.
				</p>

				<h3>Contact Us</h3>
				<p>
					Questions about this policy, or about your own information, go to our
					<a href="/contact">contact form</a>. You can also write to us at Mirai Service Co., Ltd.
					(trading as Paradise Type), 1-16 Hinokuchi-cho, Nishi-ku, Nagoya, Aichi 451-0034, Japan. This
					policy is governed by the laws of Japan.
				</p>
			</div>

			<div lang="ja">
				<p>
					本プライバシーポリシーは、Mirai Service Co., Ltd.（屋号：Paradise Type。以下「Paradise Type」または「当社」といいます）が、本ウェブサイトの利用、ならびにParadise Typeの名称で当社がリリースする書体のライセンスの購入・納品・サポートを通じて取得する個人情報の取扱いについて定めるものです。本ポリシーは、お客様が本サイトを閲覧するとき、ライセンスを購入するとき、および既存のライセンスについて当社に連絡するときに適用されます。お客様が当社のフォントを使用して制作したウェブサイト、アプリ、出版物には適用されません。それらはお客様ご自身のプライバシー方針に従って取り扱われるものです。
				</p>

				<h3>取得する情報</h3>
				<p>ライセンスの購入時やお問い合わせの際に、当社は次の情報を取得します。</p>
				<p>連絡先・請求先情報：購入手続きの際にお客様が入力する氏名、メールアドレス、請求先住所。</p>
				<p>
					決済情報：当社のシステムではなく、Stripeの決済画面に直接入力されます。当社がカード番号の全桁を閲覧・保存することはありません。
				</p>
				<p>
					注文情報：会社規模のティア、選択した書体・スタイル、選択したアドオンとその数量（月間ページビュー数やアカウント数など）、ウェブ用に登録したドメイン、外部委託先の数。これらは購入証明書（Sales
					Receipt）に記載されます。
				</p>
				<p>
					お問い合わせの内容：<a href="/contact">お問い合わせフォーム</a>から送信された内容（サポートのご依頼、ライセンスに関するご質問、アップグレードのご依頼を含みます）。
				</p>
				<p>
					サーバーログ：サイトの運用と安全確保のために、ホスティング事業者が自動的に記録する一般的な技術情報（IPアドレス、ブラウザの種類、アクセス日時）。
				</p>

				<h3>利用目的</h3>
				<p>ご注文の処理、代金の決済、購入証明書の発行のため。</p>
				<p>ご購入いただいたライセンスに対応するフォントファイルをお届けするため。</p>
				<p>サポートへのご質問への回答、ライセンスのアップグレード、ファイルを紛失された場合の再送のため。</p>
				<p>日本の税法・会計関連法令で保存が義務付けられている記録を保管するため。</p>
				<p>ライセンスの遵守について確認が必要になった場合に、ライセンスの範囲を確認するため。</p>
				<p>
					当社は、お客様の情報を販売したり、広告のリターゲティングに利用したりすることはありません。また、お客様が当社のフォントを使用したサイトやアプリの訪問者を追跡することもありません。当社のフォントが外部に情報を送信することはありません。
				</p>

				<h3>決済処理とその他の委託先</h3>
				<p>
					当社は、ストアとサイトの運営に少数の外部事業者を利用しています。各事業者が受け取るのは、その業務に必要な情報のみです。
				</p>
				<p>
					Stripeは決済を処理します。カード情報はStripeに直接送信され、当社ではなくStripeのプライバシーポリシーに従って取り扱われます。
				</p>
				<p>メール配信事業者は、注文確認メールの送信と、ご購入いただいたフォントファイルのお届けを行います。</p>
				<p>
					Cloudflareは本ウェブサイトをホスティングし、不正利用からサイトを守るために、基本的なセキュリティログとアクセスログを保存します。
				</p>
				<p>
					当社は、これらの事業者以外にお客様の連絡先・請求先情報を提供することはなく、事業者自身のマーケティング目的で提供することもありません。
				</p>

				<h3>Cookieとトラッキング</h3>
				<p>
					本ウェブサイトは、広告用・分析用のCookieを使用しておらず、当社独自の訪問者トラッキングも行っていません。表示言語の選択はブラウザのセッションストレージに保存され、タブを閉じると消去されます。お客様が目にする可能性のあるCookieは、購入手続きの間にStripeの決済画面が設定する短期間のセッションCookieのみです。このCookieはStripeのもので、Stripeのプライバシーポリシーに従い、決済が完了すると失効します。
				</p>

				<h3>保存期間</h3>
				<p>
					注文・請求に関する記録は、日本の税法・会計関連法令で定められた期間保存し、それを超えて保存することはありません。サポートに関するやり取りは、ライセンスに関するご質問の解決に役立つ間だけ保存し、その後削除します。それより早い削除をご希望の場合は、下記「お客様の権利と選択」をご覧ください。法令上保存が必要な記録を除き、削除に応じます。
				</p>

				<h3>お客様の権利と選択</h3>
				<p>
					お客様はいつでも、当社が保有するお客様の個人情報の開示、誤りの訂正、削除を求めることができます。<a
						href="/contact">お問い合わせフォーム</a
					>からご連絡いただければ、当社が直接対応します。ログインが必要なアカウントやポータルはありません。お住まいの地域の法令（EU・英国のGDPRや、日本の個人情報保護法など）により、これ以外の権利が認められている場合も、ご請求に応じて対応します。ただし、ご請求に応じることで、有効なライセンスに紐づく購入証明書など、法令上保存が必要な記録が失われる場合は、削除せずにその旨をお知らせします。
				</p>

				<h3>安全管理</h3>
				<p>
					当社は、保有する情報を意図的に最小限にしています。決済情報は当社のサーバーを経由せず、Stripeに直接送信されます。本サイトはHTTPSで配信しており、注文・請求に関する記録へのアクセスは、Paradise Typeの運営に必要な者に限定しています。完全に安全なシステムはありませんが、保有する情報を守るために、合理的な技術的・組織的措置を講じています。
				</p>

				<h3>外国への個人データの移転</h3>
				<p>
					Mirai Service Co., Ltd.は日本の名古屋市に所在していますが、当社が利用する事業者（Stripe、Cloudflare、メール配信事業者）は世界各地で事業を行っているため、お客様の情報は米国を含む日本国外のサーバーで処理される場合があります。各事業者は、国境を越えたデータの取扱いについて独自の保護措置を講じています。当社は、独自の国際的なインフラを運用するのではなく、確立したセキュリティとプライバシーの体制を持つ事業者を選んでいます。
				</p>

				<h3>子どもの個人情報</h3>
				<p>
					Paradise Typeは子どもを対象としたサービスではなく、16歳未満の方の個人情報を故意に取得することはありません。未成年の方が当社に個人情報を提供したと思われる場合は、<a
						href="/contact">お問い合わせフォーム</a
					>からご連絡ください。該当する情報を削除します。
				</p>

				<h3>本ポリシーの変更</h3>
				<p>
					事業内容や法令の変更に応じて、本ポリシーを改定することがあります。改定した場合は、新しい「最終更新」日を付けてこのページに掲載します。お客様の情報の取扱いに大きく影響する変更については、既存のお客様にメールでもお知らせするよう努めます。
				</p>

				<!-- TODO(owner): check the Japanese address (樋の口町, read from "Hinokuchi-cho") against the registered one; same as /legal/tokusho. -->
				<h3>お問い合わせ</h3>
				<p>
					本ポリシーやお客様ご自身の情報に関するご質問は、<a href="/contact">お問い合わせフォーム</a>からご連絡ください。郵送の場合の宛先は、〒451-0034
					愛知県名古屋市西区樋の口町1-16 Mirai Service Co., Ltd.（屋号：Paradise Type）です。本ポリシーには日本法が適用されます。
				</p>
			</div>
		</div>
	</PageSection>
</main>

<style>
	.Legal {
		background: var(--color-bg);
	}
</style>
