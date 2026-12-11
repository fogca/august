<script lang="ts">
	// A buyer's download page (2026-12-02): their license, and every file of their
	// order. Reached from the link in their email or from the order confirmation.
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const KIND_NOTE: Record<string, string> = {
		desktop: 'Desktop and print',
		web: 'Web',
		variable: 'Variable font'
	};
</script>

<svelte:head>
	<title>Your download — Paradise Type</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="Download">
	<h1 class="Download__title">Your download.</h1>

	<dl class="Download__facts">
		<div>
			<dt>License ID</dt>
			<dd>{data.licenseId}</dd>
		</div>
		{#if data.licenseeName}<div>
				<dt>Licensed to</dt>
				<dd>{data.licenseeName}</dd>
			</div>{/if}
		{#if data.sizeLabel}<div>
				<dt>Size</dt>
				<dd>{data.sizeLabel}</dd>
			</div>{/if}
		{#if data.uses}<div>
				<dt>Uses</dt>
				<dd>{data.uses}</dd>
			</div>{/if}
		{#if data.domains.length > 0}<div>
				<dt>Websites</dt>
				<dd>{data.domains.join(', ')}</dd>
			</div>{/if}
	</dl>

	{#each data.groups as group (group.label)}
		<section class="Group" aria-label={group.label}>
			<h2 class="Group__title">
				{group.label}<span>{group.complete ? 'Complete Collection' : ''}</span>
			</h2>
			{#if group.ready}
				<ul class="Files">
					{#each group.files as file (file.name)}
						<li>
							<a href="/download/{data.token}/files/{file.name}" download>
								<span>{file.label}</span>
								<span class="Files__note">{KIND_NOTE[file.kind]}</span>
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="Download__info">
					These files are being prepared. We will email them to you within 24 hours.
				</p>
			{/if}
		</section>
	{/each}

	{#if data.groups.some((g) => g.ready)}
		<a class="Download__all" href="/download/{data.token}/all">Download everything (.zip)</a>
	{/if}

	<p class="Download__info">
		Keep this page’s link to yourself — it is your license. It stays valid, and every update to the
		family will be here. The EULA is <a href="/legal/eula">here</a>. Questions? Quote your license
		ID to <a href="/contact">contact</a>.
	</p>
</main>

<style>
	.Download {
		max-width: 720px;
		margin: 0 auto;
		padding: 0 var(--padding) 80px;
		font-family: 'Norma', sans-serif;
	}

	.Download :global(:is(div, span, p, a, li, dt, dd, h1, h2)) {
		color: inherit;
	}

	.Download__title {
		margin: 0 0 24px;
		font-size: 32px;
		line-height: 1.1;
		font-weight: 450;
		font-variation-settings: 'wght' 450;
	}

	.Download__facts {
		margin: 0 0 40px;
		font-size: 14px;
		line-height: 1.5;
	}

	.Download__facts div {
		display: grid;
		grid-template-columns: 9em 1fr;
		gap: 12px;
		padding: 6px 0;
		border-top: var(--border-line);
	}

	.Download__facts dt {
		color: var(--color-text-mute) !important;
	}

	.Download__facts dd {
		margin: 0;
	}

	.Group {
		padding: 0;
		margin-bottom: 32px;
	}

	.Group__title {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin: 0 0 8px;
		font-size: 18px;
		font-weight: 450;
		font-variation-settings: 'wght' 450;
	}

	.Group__title span {
		font-size: 13px;
		color: var(--color-text-mute) !important;
	}

	.Files {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: var(--border-line);
	}

	.Files a {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		padding: 10px 0;
		border-bottom: var(--border-line);
		font-size: 15px;
		text-decoration: none;
	}

	.Files a:hover span:first-child {
		text-decoration: underline;
	}

	.Files__note {
		font-size: 13px;
		color: var(--color-text-mute) !important;
	}

	.Download__all {
		display: block;
		margin: 8px 0 32px;
		padding: 12px;
		text-align: center;
		background: var(--color-text);
		color: var(--color-bg) !important;
		border-radius: var(--radius-button);
		text-decoration: none;
	}

	.Download__info {
		margin: 0;
		font-size: 12px;
		line-height: 1.6;
		color: var(--color-text-mute) !important;
	}

	.Download__info a {
		text-decoration: underline;
	}
</style>
