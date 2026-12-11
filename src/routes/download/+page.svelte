<script lang="ts">
	// "Send me my download links again" — see +page.server.ts.
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';
	import T from '$lib/components/T.svelte';
	import { t } from '$lib/state/lang.svelte';

	let { form }: { form: ActionData } = $props();
</script>

<svelte:head>
	<title>{'Your downloads'} — Paradise Type</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="Resend">
	<h1 class="Resend__title"><T en="Your downloads." /></h1>
	{#if form?.sent}
		<p class="Resend__text">
			<T
				en="If that address has bought from us, an email with your download links is on its way."
				ja="ご購入履歴のあるメールアドレスであれば、ダウンロード用のリンクをメールでお送りしました。"
			/>
		</p>
	{:else}
		<p class="Resend__text">
			<T
				en="Lost your link? Enter the email address you bought with."
				ja="リンクがわからなくなった場合は、ご購入時のメールアドレスを入力してください。"
			/>
		</p>
		<form method="POST" use:enhance class="Resend__form">
			<input
				type="email"
				name="email"
				placeholder={t({ en: 'Email', ja: 'メールアドレス' })}
				autocomplete="email"
				required
			/>
			<button type="submit"><T en="Send" ja="送信" /></button>
		</form>
		{#if form?.message}<p class="Resend__error" role="alert">
				<T en={form.message} ja={form.messageJa} />
			</p>{/if}
	{/if}
</main>

<style>
	.Resend {
		max-width: 520px;
		margin: 0 auto;
		padding: 0 var(--padding) 80px;
		font-family: 'Norma', sans-serif;
	}

	.Resend :global(:is(p, h1, button)) {
		color: inherit;
	}

	.Resend__title {
		margin: 0 0 16px;
		font-size: 32px;
		line-height: 1.1;
		font-weight: var(--fw-regular);
		font-variation-settings: 'wght' var(--fw-regular);
	}

	.Resend__text {
		margin: 0 0 20px;
		font-size: 15px;
		line-height: 1.5;
	}

	.Resend__form {
		display: flex;
		gap: 12px;
	}

	.Resend__form input {
		flex: 1;
		min-width: 0;
		border: 1px solid var(--color-text);
		border-radius: 0;
		padding: 10px 14px;
		font: inherit;
		font-size: 14px;
		background: var(--color-bg);
		color: var(--color-text);
	}

	.Resend__form button {
		background: var(--color-text);
		color: var(--color-bg) !important;
		border: 0;
		border-radius: var(--radius-button);
		padding: 10px 20px;
		font: inherit;
		font-size: 14px;
		cursor: pointer;
	}

	.Resend__error {
		margin: 10px 0 0;
		font-size: 13px;
		color: #c4361e !important;
	}
</style>
