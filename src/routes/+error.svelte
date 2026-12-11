<script lang="ts">
	// Site-wide error boundary — replaces SvelteKit's bare fallback page.
	import { page } from '$app/state';
	import T from '$lib/components/T.svelte';
</script>

<svelte:head>
	<title>{page.status} — Paradise Type</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="ErrorPage">
	<div class="ErrorPage__inner">
		<p class="ErrorPage__status">{page.status}</p>
		<h1 class="ErrorPage__heading">
			{#if page.status === 404}
				<T en="Page not found" />
			{:else}
				<T en="Something went wrong" />
			{/if}
		</h1>
		<p class="ErrorPage__body">
			{#if page.status === 404}
				<T
					en="The page you are looking for doesn't exist or has moved."
					ja="お探しのページは存在しないか、移動した可能性があります。"
				/>
			{:else if page.url.pathname.startsWith('/buy')}
				<T
					en="An unexpected error occurred. Nothing was charged. Please try again in a moment, or write to us if it keeps happening."
					ja="予期しないエラーが発生しました。料金は請求されていません。しばらくしてからもう一度お試しください。解決しない場合はお問い合わせください。"
				/>
			{:else}
				<T
					en="An unexpected error occurred. Please try again in a moment, or write to us if it keeps happening."
					ja="予期しないエラーが発生しました。しばらくしてからもう一度お試しください。解決しない場合はお問い合わせください。"
				/>
			{/if}
		</p>
		<div class="ErrorPage__links">
			<a href="/">← Paradise Type</a>
			<a href="/contact"><T en="Contact" ja="お問い合わせ" /></a>
		</div>
	</div>
</main>

<style>
	/* The rest of the screen below the layout's masthead spacer (which
	   already clears the Header), content centred in it. */
	.ErrorPage {
		min-height: calc(100vh - var(--masthead-h));
		min-height: calc(100dvh - var(--masthead-h));
		display: flex;
		align-items: center;
		padding-block: 0 48px;
		padding-inline: var(--padding);
	}

	/* The language spans (T) keep each element's own face — base.css sets
	   one on every span. The Japanese keeps base.css's Japanese face. */
	.ErrorPage :global(.i18n),
	.ErrorPage :global(.i18n > [lang='en']) {
		font-family: inherit;
	}

	.ErrorPage__inner {
		max-width: 480px;
	}

	.ErrorPage__status {
		font-family: 'Norma', sans-serif;
		font-size: 12px;
		color: var(--color-text-mute);
		margin-bottom: 12px;
	}

	.ErrorPage__heading {
		font-family: 'Norma', sans-serif;
		font-size: clamp(28px, 5vw, 48px);
		letter-spacing: 0;
		line-height: 1.1;
		margin-bottom: 20px;
	}

	.ErrorPage__body {
		font-family: 'Norma', sans-serif;
		font-size: 14px;
		font-variation-settings: 'wght' var(--fw-regular);
		line-height: 1.65;
		margin-bottom: 32px;
	}

	.ErrorPage__links {
		display: flex;
		gap: 24px;
		flex-wrap: wrap;
	}

	.ErrorPage__links a {
		font-family: 'Norma', sans-serif;
		font-size: 13px;
		font-weight: var(--fw-regular);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
