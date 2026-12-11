<!-- Legal Notice — disclosure required under Japan's Act on Specified Commercial
     Transactions (特定商取引法). Facts must stay accurate; only the
     presentation changed (2026-08 English; 2026-09 Figma 3:671 long-form
     layout via PageSection `flow`, brand macron). -->
<script lang="ts">
	import PageSection from '$lib/components/PageSection.svelte';
	import T from '$lib/components/T.svelte';
	import { CONTACT_EMAIL } from '$lib/data/site';
	import { t } from '$lib/state/lang.svelte';
</script>

<svelte:head>
	<title>{'Legal Notice'} — Paradise Type</title>
	<meta
		name="description"
		content={t({
			en: 'Specified Commercial Transactions Act disclosure for Paradise Type.',
			ja: 'Paradise Typeの特定商取引法に基づく表記です。'
		})}
	/>
</svelte:head>

<main class="Legal">
	<PageSection
		title="Legal Notice"
		as="h1"
		subtitle={t({
			en: 'Specified Commercial Transactions Act — last updated December 2026',
			ja: '特定商取引法に基づく表記 — 最終更新：2026年12月'
		})}
		flow
	>
		<div class="i18n">
			<p lang="en">
				This notice discloses information about Paradise Type's font sales as required under Japan's
				Act on Specified Commercial Transactions (特定商取引法).
			</p>
			<p lang="ja">
				特定商取引法に基づき、Paradise Typeのフォント販売に関する事項を以下のとおり表示します。
			</p>
		</div>

		<dl class="Legal__facts">
			<div class="Legal__fact">
				<dt><T en="Seller" ja="販売業者" /></dt>
				<!-- TODO(owner): add the company's registered Japanese trade name (商号) if it has one; only the English name is known here. -->
				<dd>
					<T
						en="Mirai Service Co., Ltd. (trading as Paradise Type)"
						ja="Mirai Service Co., Ltd.（屋号：Paradise Type）"
					/>
				</dd>
			</div>
			<div class="Legal__fact">
				<dt><T en="Person in charge of operations" ja="運営統括責任者" /></dt>
				<!-- TODO(owner): give the name in kanji for the Japanese version if wanted; kept in Latin because the kanji aren't known here. -->
				<dd>Takumi Isobe</dd>
			</div>
			<div class="Legal__fact">
				<dt><T en="Address" ja="所在地" /></dt>
				<!-- TODO(owner): check the Japanese address against the registered one (town name read as 樋の口町 from "Hinokuchi-cho"). -->
				<dd>
					<T
						en="1-16 Hinokuchi-cho, Nishi-ku, Nagoya, Aichi 451-0034, Japan"
						ja="〒451-0034 愛知県名古屋市西区樋の口町1-16"
					/>
				</dd>
			</div>
			<div class="Legal__fact">
				<dt><T en="Phone number" ja="電話番号" /></dt>
				<dd>
					<T
						en="Disclosed by email without delay upon customer request."
						ja="ご請求があった場合は、遅滞なくメールにて開示します。"
					/>
				</dd>
			</div>
			<div class="Legal__fact">
				<dt><T en="Email address" ja="メールアドレス" /></dt>
				<dd><a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a></dd>
			</div>
			<div class="Legal__fact">
				<dt><T en="Selling price" ja="販売価格" /></dt>
				<dd class="i18n">
					<span lang="en">
						The price of each licence is shown on the purchase page (tax included). It is determined
						by the size of the licensing company and the typefaces and styles chosen, plus any add-ons
						selected (such as logo, web, app, or broadcast use, and subcontractors).
					</span>
					<span lang="ja">
						各ライセンスの価格は、購入ページに表示しています（税込）。価格は、ライセンスを購入する会社の規模と、選択した書体・スタイルによって決まり、選択したアドオン（ロゴ、ウェブ、アプリ、放送での使用、外部委託先の追加など）の料金が加算されます。
					</span>
				</dd>
			</div>
			<div class="Legal__fact">
				<dt><T en="Charges other than the product price" ja="商品代金以外の必要料金" /></dt>
				<!-- TODO(owner): if prices are charged in euros, state that the card issuer's foreign-currency / conversion fees may apply (an expected item for this field). -->
				<dd class="i18n">
					<span lang="en">
						As these are digital downloads, no shipping charge applies. Internet connection charges
						and similar costs are the customer's responsibility.
					</span>
					<span lang="ja">
						ダウンロード販売のため、送料はかかりません。インターネット接続料金・通信料金などは、お客様のご負担となります。
					</span>
				</dd>
			</div>
			<div class="Legal__fact">
				<dt><T en="Payment method" ja="支払方法" /></dt>
				<dd><T en="Credit card (Stripe)" ja="クレジットカード（Stripe）" /></dd>
			</div>
			<div class="Legal__fact">
				<dt><T en="Payment timing" ja="支払時期" /></dt>
				<dd>
					<T
						en="Payment is finalised when your order is confirmed."
						ja="ご注文の確定時にお支払いが確定します。"
					/>
				</dd>
			</div>
			<div class="Legal__fact">
				<dt><T en="Delivery timing" ja="引渡時期" /></dt>
				<dd>
					<T
						en="A download link is delivered by email within 24 hours of payment completion."
						ja="お支払いの完了後24時間以内に、ダウンロードリンクをメールでお送りします。"
					/>
				</dd>
			</div>
			<div class="Legal__fact">
				<dt><T en="Returns & cancellations" ja="返品・キャンセル" /></dt>
				<dd class="i18n">
					<span lang="en">
						Due to the nature of digital goods, we cannot accept returns or refunds once the files
						have been provided (downloaded). If there is a defect in the delivered files, we will
						address it promptly.
					</span>
					<span lang="ja">
						デジタル商品の性質上、ファイルの提供（ダウンロード）後の返品・返金はお受けできません。納品したファイルに不具合がある場合は、速やかに対応します。
					</span>
				</dd>
			</div>
			<div class="Legal__fact">
				<dt><T en="System requirements" ja="動作環境" /></dt>
				<dd>
					<T
						en="Applications that support OpenType (.otf / .ttf), and web browsers that support WOFF2."
						ja="OpenType（.otf / .ttf）に対応したアプリケーション、およびWOFF2に対応したウェブブラウザ。"
					/>
				</dd>
			</div>
		</dl>
	</PageSection>
</main>

<style>
	.Legal {
		background: var(--color-bg);
	}

	.Legal__facts {
		display: flex;
		flex-direction: column;
		gap: 18px;
		margin: 2.5em 0 0;
	}

	.Legal__fact {
		display: grid;
		grid-template-columns: 220px 1fr;
		gap: 16px;
	}

	.Legal__fact dt {
		opacity: 0.5;
	}

	.Legal__fact dd {
		margin: 0;
		line-height: 1.5;
	}

	/* The Japanese stands under the English in every language (2026-12-11): the
	   site offers no JA, but this disclosure is for buyers in Japan. */
	.Legal :global(.i18n > [lang='en']),
	.Legal :global(.i18n > [lang='ja']) {
		display: block;
	}

	.Legal :global(.i18n > [lang='ja']) {
		margin-top: 0.3em;
	}

	@media (max-width: 640px) {
		.Legal__fact {
			grid-template-columns: 1fr;
			gap: 2px;
		}
	}
</style>
