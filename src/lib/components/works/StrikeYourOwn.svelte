<!-- Strike your own (the PARADISE coinage's Works page): the coin struck again in
     the visitor's browser whenever they change it ($lib/coins/strike.ts, the
     same striker as the case study's). three.js and the coin code are a few
     hundred kilobytes, so nothing loads until the section comes near the
     screen; the font is the PARADISE Sans the site already serves, found through
     its own @font-face, so it follows each new build without an edit here. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '$lib/state/lang.svelte';

	let root: HTMLDivElement;
	let failed = $state('');

	/** The woff2 the site's @font-face for `family` points at. */
	function fontUrl(family: string): string | null {
		for (const sheet of Array.from(document.styleSheets)) {
			let rules: CSSRuleList;
			try {
				rules = sheet.cssRules;
			} catch {
				continue;
			}
			for (const rule of Array.from(rules)) {
				if (!(rule instanceof CSSFontFaceRule)) continue;
				const name = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
				if (name !== family) continue;
				const m = /url\(\s*["']?([^"')]+?\.woff2[^"')]*)["']?\s*\)/.exec(
					rule.style.getPropertyValue('src')
				);
				if (m) return m[1];
			}
		}
		return null;
	}

	onMount(() => {
		let dispose: (() => void) | undefined;
		let gone = false;
		const start = async () => {
			try {
				const url = fontUrl('PARADISE Sans');
				if (!url) throw new Error('PARADISE Sans is not on this page');
				const [{ mountStrike }, { fontFromBytes }, bytes] = await Promise.all([
					import('$lib/coins/strike.js'),
					import('$lib/coins/svg.js'),
					fetch(url).then((r) => {
						if (!r.ok) throw new Error(`the font did not load (${r.status})`);
						return r.arrayBuffer();
					})
				]);
				// Its own family name, so the page's PARADISE Sans is left as it is.
				const font = await fontFromBytes('PARADISE Sans Strike', new Uint8Array(bytes));
				if (!gone) dispose = mountStrike(root, { font });
			} catch (e) {
				// The reason itself (e.message) stays in English.
				const reason = e instanceof Error ? e.message : String(e);
				failed = t({
					en: `The coin could not be struck here: ${reason}`,
					ja: `この環境ではコインを打刻できませんでした：${reason}`
				});
			}
		};
		const near = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					near.disconnect();
					start();
				}
			},
			{ rootMargin: '50% 0px' }
		);
		near.observe(root);
		return () => {
			gone = true;
			near.disconnect();
			dispose?.();
		};
	});
</script>

<div class="StrikeYourOwn" bind:this={root}>
	{#if failed}
		<p class="StrikeYourOwn__failed">{failed}</p>
	{/if}
</div>

<style>
	/* Until it loads: the stage's own dark square, so the page does not jump. */
	.StrikeYourOwn:empty {
		aspect-ratio: 1 / 1;
		max-width: min(100%, 720px);
		background: radial-gradient(circle at 50% 45%, #15120f 0%, #070606 70%);
	}

	.StrikeYourOwn__failed {
		font-size: 15px;
		line-height: 1.4;
		color: var(--color-text-mute);
	}

	/* The striker builds its own markup (strike.ts) inside this element, which
	   it gives the class .strike; its parts are styled here.
	   The stage is dark, as the metal reads best; the controls are the site's:
	   black on white, pills in the text colour. */
	.StrikeYourOwn:global(.strike) {
		display: grid;
		gap: 24px;
		grid-template-columns: minmax(0, 1fr);
	}

	@media (min-width: 900px) {
		.StrikeYourOwn:global(.strike) {
			grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
			align-items: start;
		}
	}

	.StrikeYourOwn :global(.strike-stage) {
		position: relative;
		aspect-ratio: 1 / 1;
		max-width: 100%;
		background: radial-gradient(circle at 50% 45%, #15120f 0%, #070606 70%);
		overflow: hidden;
		touch-action: pan-y;
	}

	.StrikeYourOwn :global(.strike-stage canvas) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		cursor: grab;
	}

	.StrikeYourOwn :global(.strike-stage canvas:active) {
		cursor: grabbing;
	}

	.StrikeYourOwn :global(.strike-status) {
		position: absolute;
		left: 16px;
		bottom: 14px;
		margin: 0;
		font-size: 12px;
		color: rgb(255 255 255 / 0.6);
		font-variant-numeric: tabular-nums;
		pointer-events: none;
	}

	.StrikeYourOwn :global(.strike-stage .strike-turn) {
		position: absolute;
		right: 12px;
		bottom: 10px;
		color: #fff;
		border-color: rgb(255 255 255 / 0.5);
	}

	.StrikeYourOwn :global(.strike-panel) {
		display: grid;
		gap: 20px;
		align-content: start;
	}

	.StrikeYourOwn :global(.strike-row) {
		display: grid;
		gap: 8px;
	}

	.StrikeYourOwn :global(.strike-label) {
		font-size: 12px;
		line-height: 1.3;
		color: var(--color-text);
		opacity: 0.5;
	}

	.StrikeYourOwn :global(input[type='text']) {
		width: 100%;
		min-width: 0;
		padding: 6px 0;
		font-size: 20px;
		letter-spacing: 0.05em;
		font-feature-settings:
			'kern' 1,
			'liga' 1,
			'dlig' 1,
			'case' 1;
		color: var(--color-text);
		border-bottom: 1px solid var(--color-line);
	}

	.StrikeYourOwn :global(input[type='text']:focus) {
		border-bottom-color: var(--color-text);
	}

	.StrikeYourOwn :global(.strike-weight) {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 14px;
		align-items: center;
	}

	.StrikeYourOwn :global(.strike-weight output) {
		min-width: 9.5em;
		text-align: right;
		font-size: 15px;
		font-variant-numeric: tabular-nums;
	}

	.StrikeYourOwn :global(input[type='range']) {
		width: 100%;
		accent-color: var(--color-text);
	}

	.StrikeYourOwn :global(.strike-seg) {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.StrikeYourOwn :global(button) {
		font-size: 13px;
		line-height: 1;
		color: var(--color-text);
		border: 1px solid var(--color-text);
		border-radius: var(--radius-button);
		padding: 8px 14px;
	}

	.StrikeYourOwn :global(button[aria-checked='true']) {
		background: var(--color-text);
		color: var(--color-bg);
	}

	.StrikeYourOwn :global(button:focus-visible),
	.StrikeYourOwn :global(input:focus-visible) {
		outline: 2px solid var(--brand-blue);
		outline-offset: 2px;
	}

	.StrikeYourOwn :global(.strike-hint) {
		margin: 0;
		font-size: 12px;
		line-height: 1.4;
		color: var(--color-text-mute);
	}
</style>
