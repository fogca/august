<script lang="ts">
	// First-visit popup (2026-12-02, the user's request): 30% off the first
	// purchase. Claiming it sets the tf_first30 cookie, which /buy and its
	// checkout action read; closing it without claiming is remembered too, so it
	// shows once.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	const SEEN_KEY = 'tf_first30_seen';
	const COOKIE_DAYS = 30;
	let open = $state(false);

	onMount(() => {
		try {
			if (!localStorage.getItem(SEEN_KEY) && !document.cookie.includes('tf_first30=1')) {
				open = true;
			}
		} catch {
			// storage blocked: no popup rather than one on every page
		}
	});

	function remember() {
		try {
			localStorage.setItem(SEEN_KEY, '1');
		} catch {
			// ignore
		}
	}

	function close() {
		remember();
		open = false;
	}

	function claim() {
		document.cookie = `tf_first30=1; max-age=${COOKIE_DAYS * 86400}; path=/; samesite=lax`;
		close();
	}
</script>

{#if open && !page.url.pathname.startsWith('/buy') && !page.url.pathname.startsWith('/download')}
	<div class="Pop" role="dialog" aria-modal="true" aria-label="First purchase offer">
		<div class="Pop__card">
			<p class="Pop__big">30% off</p>
			<p class="Pop__text">your first purchase.</p>
			<a class="Pop__claim" href={resolve('/fonts')} onclick={claim}>Claim the offer</a>
			<button type="button" class="Pop__close" onclick={close}>No thanks</button>
		</div>
	</div>
{/if}

<style>
	.Pop {
		position: fixed;
		inset: 0;
		z-index: 1000;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(0, 0, 0, 0.4);
		padding: var(--padding);
	}

	.Pop__card {
		background: var(--color-bg);
		color: var(--color-text);
		padding: 32px;
		width: 100%;
		max-width: 360px;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.Pop__card :global(p),
	.Pop__card :global(a),
	.Pop__card :global(button) {
		color: inherit;
	}

	.Pop__big {
		margin: 0;
		font-size: 40px;
		line-height: 1.1;
	}

	.Pop__text {
		margin: 0 0 20px;
		font-size: 16px;
	}

	.Pop__claim {
		display: block;
		text-align: center;
		padding: 12px;
		background: var(--color-text);
		color: var(--color-bg) !important;
		border-radius: 0;
	}

	.Pop__close {
		margin-top: 10px;
		background: transparent;
		border: 0;
		font: inherit;
		font-size: 13px;
		text-decoration: underline;
		cursor: pointer;
	}
</style>
