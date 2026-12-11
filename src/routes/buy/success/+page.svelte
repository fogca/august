<script lang="ts">
	// Order confirmation — only rendered for a verified, paid Stripe session
	// (see +page.server.ts). `order` is null only in the local dev stub.
	import type { PageData } from './$types';
	import T from '$lib/components/T.svelte';
	import { t } from '$lib/state/lang.svelte';

	let { data }: { data: PageData } = $props();
	const order = $derived(data.order);

	// EUR only — matches $lib/data/pricing's formatPrice locale choice.
	function formatAmount(amount: number): string {
		return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(amount);
	}
</script>

<svelte:head>
	<title>{'Order Received'} — Paradise Type</title>
	<meta
		name="description"
		content={t({
			en: 'Order confirmation — Paradise Type.',
			ja: 'ご注文の確認 — Paradise Type'
		})}
	/>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="Success">
	<div class="Success__inner">
		<h1 class="Success__heading"><T en="Order Received" /></h1>

		{#if order}
			<dl class="Success__facts">
				<div class="Success__fact">
					<dt><T en="Order reference" ja="注文番号" /></dt>
					<dd>{order.reference}</dd>
				</div>
				{#if order.licenses}
					<div class="Success__fact">
						<dt><T en="Licenses" ja="ライセンス" /></dt>
						<dd>
							{order.licenses}{#if order.educational}
								· <T en="Educational" ja="教育機関向け" />{/if}
						</dd>
					</div>
				{/if}
				{#if order.licenseeName}
					<div class="Success__fact">
						<dt><T en="Licensed to" ja="ライセンス名義" /></dt>
						<dd>
							{order.licenseeName}{#if order.clientName}<T
									en={` (for ${order.clientName})`}
									ja={`（${order.clientName}向け）`}
								/>{/if}
						</dd>
					</div>
				{/if}
				<div class="Success__fact">
					<dt><T en="Total" ja="合計" /></dt>
					<dd>{formatAmount(order.amount)}</dd>
				</div>
			</dl>
		{/if}

		{#if data.download}
			<p class="Success__body">
				<T
					en="Thank you. Your fonts, the license and the EULA are ready — we have also emailed the link to you."
					ja="ご購入ありがとうございます。フォント、ライセンス、EULAの準備ができました。ダウンロード用のリンクはメールでもお送りしています。"
				/>
			</p>
			<a class="Success__home" href={data.download}
				><T en="Go to your download →" ja="ダウンロードページへ →" /></a
			>
		{:else}
			<p class="Success__body">
				<span class="i18n"
					><span lang="en"
						>Thank you for your purchase.
						{#if order?.email}
							Your fonts, EULA, and license certificate will be delivered to
							<strong>{order.email}</strong> within 24 hours.
						{:else}
							Your fonts, EULA, and license certificate will be delivered by email within 24 hours.
						{/if}
						A Stripe receipt has been sent separately as immediate proof of purchase.</span
					><span lang="ja"
						>ご購入ありがとうございます。{#if order?.email}フォント、EULA、ライセンス証明書は、24時間以内に<strong
								>{order.email}</strong
							>宛てにお送りします。{:else}フォント、EULA、ライセンス証明書は、24時間以内にメールでお送りします。{/if}購入の証明として、Stripeの領収書を別途お送りしています。</span
					></span
				>
			</p>
		{/if}

		<p class="Success__support">
			<span class="i18n"
				><span lang="en"
					>Questions, or nothing arrived? <a href="/contact">Get in touch</a>{#if order}, quoting
						your order reference{/if}.</span
				><span lang="ja"
					>ご不明な点がある場合や、メールが届かない場合は{#if order}、注文番号を添えて{/if}<a
						href="/contact">お問い合わせ</a
					>ください。</span
				></span
			>
		</p>

		<a href="/" class="Success__home"
			><T en="← Back to Paradise Type" ja="← Paradise Typeのトップへ戻る" /></a
		>
	</div>
</main>

<style>
	/* The rest of the screen below the layout's masthead spacer (which
	   already clears the Header), content centred in it. */
	.Success {
		min-height: calc(100vh - var(--masthead-h));
		min-height: calc(100dvh - var(--masthead-h));
		display: flex;
		align-items: center;
		padding-block: 0 48px;
		padding-inline: var(--padding);
	}

	.Success__inner {
		max-width: 520px;
	}

	.Success__heading {
		font-family: 'Norma', sans-serif;
		font-size: clamp(28px, 5vw, 48px);
		letter-spacing: 0;
		line-height: 1.1;
		margin-bottom: 20px;
	}

	.Success__facts {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0 0 24px;
		padding: 16px 18px;
		background: var(--color-bg-gray);
	}

	.Success__fact {
		display: grid;
		grid-template-columns: 130px 1fr;
		gap: 12px;
		font-family: 'Norma', sans-serif;
		font-size: 13px;
		line-height: 1.5;
	}

	.Success__fact dt {
		color: var(--color-text-mute);
	}

	.Success__fact dd {
		margin: 0;
	}

	.Success__body {
		font-family: 'Norma', sans-serif;
		font-size: 14px;
		font-variation-settings: 'wght' var(--fw-regular);
		line-height: 1.65;
		margin-bottom: 16px;
	}

	.Success__support {
		font-family: 'Norma', sans-serif;
		font-size: 12px;
		line-height: 1.6;
		color: var(--color-text-mute);
		margin-bottom: 32px;
	}

	.Success__support a {
		color: var(--color-text);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.Success__home {
		font-family: 'Norma', sans-serif;
		font-size: 13px;
		font-weight: var(--fw-regular);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
