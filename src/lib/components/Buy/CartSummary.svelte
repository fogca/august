<script lang="ts">
	// Cart summary — read-only receipt of what Step 1 (About you) resolved,
	// plus the typeface(s) in the order, each with its styles and price. There is nothing to pick here
	// any more: the licence is a consequence of the intake step's answers,
	// not a free choice, so no tier dropdown — only an "Edit" link back to
	// Step 1 for changing the answers themselves.
	import { enhance } from '$app/forms';
	import {
		encodeStyleField,
		formatPrice,
		getTierName,
		scopeBlurb,
		SUB_LICENSE_RATE
	} from '$lib/data/pricing';
	import type { PackageDef } from '$lib/data/pricing';
	import type { CartItem, AppliedDiscount } from '$lib/data/discounts';
	import type { IntakeMeta } from '$lib/components/Buy/LicenseIntake.svelte';

	interface Props {
		items: CartItem[];
		/** Step 1's resolved answers — shown here for confirmation and sent to checkout. */
		intakeMeta: IntakeMeta;
		subtotal: number;
		discounts: AppliedDiscount[];
		total: number;
		/** The typefaces in the order, each with the style names picked for it —
		 *  sent to checkout so the server prices and fulfils exactly what was
		 *  picked, not just a tier. Same order as `items`. */
		lines: { pkg: PackageDef; styles: string[] }[];
		/** The brands in the order — what they use, how many styles, what it costs. */
		brands: { name: string; size: string; uses: string[]; styleCount: number; price: number }[];
		/** The brands as the checkout reads them (JSON). */
		brandsJson: string;
		subcontractors: number;
		/** The order holds a typeface shown for review, and checkout is live-keyed:
		 *  everything is shown, but the button stays shut. */
		checkoutLocked?: boolean;
		mobileExpanded?: boolean;
		onMobileToggle?: () => void;
		/** Render as an always-open in-flow block (no collapsing sticky bar). */
		inline?: boolean;
		/** Educational discount active — forwarded to checkout. */
		isStudent?: boolean;
		/** Checkout action failure message (from the page's `form` prop). */
		errorMessage?: string | null;
	}

	let {
		items,
		intakeMeta,
		subtotal,
		discounts,
		total,
		lines,
		brands,
		brandsJson,
		subcontractors,
		checkoutLocked = false,
		mobileExpanded = false,
		onMobileToggle,
		inline = false,
		isStudent = false,
		errorMessage = null
	}: Props = $props();

	const hasItems = $derived(items.length > 0);

	// True while the checkout POST is in flight (until Stripe redirect unloads the page)
	let submitting = $state(false);

	// Only one selection is ever active — every package shares the same
	// kind/tier, so the first item represents the selection.
	const activeItem = $derived<CartItem | null>(items[0] ?? null);

	function licenseName(item: CartItem): string {
		return getTierName(item.tierIndex ?? 1);
	}

	// What the licence bundles — shown for a tier item only (Project
	// License's own blurb already covers its scope elsewhere).
	function licenseScope(item: CartItem): string | null {
		if (item.kind !== 'tier' || item.tierIndex === null) return null;
		return scopeBlurb(item.tierIndex, lines[0]?.pkg.licensing);
	}

	/** One typeface's charged (post-package) price. */
	function linePrice(packageId: string): number {
		return items.find((i) => i.packageId === packageId && i.kind === 'tier')?.basePrice ?? 0;
	}

	function editStep1() {
		document.getElementById('step-1')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
</script>

<!-- bfcache: coming Back from Stripe restores the page with submitting=true —
     reset it so the Checkout button is usable again -->
<svelte:window
	onpageshow={(e) => {
		if (e.persisted) submitting = false;
	}}
/>

<aside
	class="CartSummary"
	class:is-expanded={mobileExpanded}
	class:is-inline={inline}
	role="region"
	aria-label="Cart summary"
>
	<!-- Mobile sticky bar header -->
	<button
		type="button"
		class="CartSummary__mobile-bar"
		onclick={onMobileToggle}
		aria-expanded={mobileExpanded}
		aria-controls="cart-details"
	>
		<span class="CartSummary__mobile-label">
			{hasItems ? 'License selected' : 'No license selected'}
		</span>
		<span class="CartSummary__mobile-total" aria-live="polite" role="status">
			{hasItems ? formatPrice(total) : '—'}
		</span>
		<span class="CartSummary__mobile-chevron" aria-hidden="true">
			{mobileExpanded ? '▾' : '▴'}
		</span>
	</button>

	<!-- Cart details panel -->
	<div class="CartSummary__details" id="cart-details" aria-live="polite" role="status">
		{#if !hasItems}
			<h3 class="CartSummary__heading">Your order</h3>
			<!-- Covers both empty-cart causes at once (Step 1 unresolved, or
			     resolved but no styles picked yet — the latter is now the more
			     common one, since Select styles no longer starts pre-filled)
			     rather than naming just one, since this component has no way
			     to tell which is currently true. -->
			<p class="CartSummary__empty">Answer Step 1, then choose your styles, to see your order.</p>
		{:else}
			<!-- License section -->
			{#if activeItem}
				<section class="CartSummary__section">
					<h3 class="CartSummary__heading">License</h3>
					<ul class="CartSummary__licences">
						<li class="CartSummary__licence">
							<div class="CartSummary__licence-main">
								<span class="CartSummary__licence-type">{licenseName(activeItem)}</span>
								<button type="button" class="CartSummary__edit" onclick={editStep1}>Edit</button>
							</div>
							{#if intakeMeta.licenseeName}
								<p class="CartSummary__licensee">
									{intakeMeta.licenseeName}
									{#if intakeMeta.usageBand}· {intakeMeta.usageBand} people{/if}
								</p>
							{/if}
							{#if licenseScope(activeItem)}
								<p class="CartSummary__scope">{licenseScope(activeItem)}</p>
							{/if}
						</li>
					</ul>
				</section>
			{/if}

			<!-- Fonts section — each typeface with its styles and its own price -->
			{#if lines.length > 0}
				<section class="CartSummary__section">
					<h3 class="CartSummary__heading">Fonts</h3>
					<ul class="CartSummary__packages">
						{#each lines as line (line.pkg.id)}
							<li class="CartSummary__package-row">
								<span class="CartSummary__package-name">{line.pkg.label}</span>
								<span class="CartSummary__package-detail"
									>{line.styles.length} {line.styles.length === 1 ? 'style' : 'styles'}</span
								>
								<span class="CartSummary__licence-price">{formatPrice(linePrice(line.pkg.id))}</span
								>
							</li>
						{/each}
					</ul>
				</section>
			{/if}

			<!-- Brands that use the fonts beyond everyday design work, and subcontractors -->
			{#if brands.length > 0 || subcontractors > 0}
				<section class="CartSummary__section">
					<h3 class="CartSummary__heading">Brands</h3>
					<ul class="CartSummary__packages">
						{#each brands as brand, i (i)}
							<li class="CartSummary__package-row CartSummary__package-row--brand">
								<span class="CartSummary__package-name">{brand.name}</span>
								<span class="CartSummary__package-detail"
									>{brand.uses.join(', ')} · {brand.styleCount}
									{brand.styleCount === 1 ? 'style' : 'styles'} · {brand.size}</span
								>
								<span class="CartSummary__licence-price">{formatPrice(brand.price)}</span>
							</li>
						{/each}
						{#if subcontractors > 0}
							<li class="CartSummary__package-row">
								<span class="CartSummary__package-name">Subcontractors</span>
								<span class="CartSummary__package-detail"
									>{subcontractors} × {Math.round(SUB_LICENSE_RATE * 100)}%</span
								>
								<span class="CartSummary__licence-price"
									>{formatPrice(items.find((i) => i.kind === 'sub')?.basePrice ?? 0)}</span
								>
							</li>
						{/if}
					</ul>
				</section>
			{/if}

			<!-- Totals — "Full price" is the gross (pre-discount) anchor; the per-line
			     license price above is the launch (post-package) price -->
			<section class="CartSummary__totals">
				<div class="CartSummary__row">
					<span>Full price</span>
					<span class="CartSummary__row-amount">{formatPrice(subtotal)}</span>
				</div>

				{#each discounts as discount (discount.id + discount.label)}
					<div class="CartSummary__row CartSummary__row--discount">
						<span>{discount.label}</span>
						<span class="CartSummary__row-amount">−{formatPrice(discount.amount)}</span>
					</div>
				{/each}

				<div class="CartSummary__row CartSummary__row--total">
					<span>Total</span>
					<span class="CartSummary__row-amount">{formatPrice(total)}</span>
				</div>
			</section>

			<!-- Checkout -->
			{#if errorMessage}
				<p class="CartSummary__error" role="alert">{errorMessage}</p>
			{/if}
			<form
				method="POST"
				action="?/checkout"
				class="CartSummary__form"
				use:enhance={() => {
					submitting = true;
					return async ({ update }) => {
						// On failure the `form` prop updates in place — cart state survives.
						// On success SvelteKit follows the external redirect to Stripe.
						await update({ reset: false });
						submitting = false;
					};
				}}
			>
				<input type="hidden" name="educational" value={isStudent ? '1' : '0'} />
				<input type="hidden" name="licensee_name" value={intakeMeta.licenseeName} />
				<input type="hidden" name="brands" value={brandsJson} />
				<input type="hidden" name="subcontractors" value={subcontractors} />
				<!-- Only the licence lines are posted as items: a brand's toppings and the
					     subcontractors are priced again by the server from `brands` and
					     `subcontractors`, never taken from here. -->
				{#each items.filter((i) => i.kind === 'tier') as item}
					<input type="hidden" name="item_kind" value={item.kind} />
					<input type="hidden" name="item_tier" value={item.tierIndex ?? ''} />
					<input type="hidden" name="item_price" value={item.basePrice} />
					<input type="hidden" name="item_package" value={item.packageId} />
				{/each}
				{#each lines as line (line.pkg.id)}
					{#each line.styles as style (style)}
						<input
							type="hidden"
							name="selected_style"
							value={encodeStyleField(line.pkg.id, style)}
						/>
					{/each}
				{/each}
				<button
					type="submit"
					class="CartSummary__checkout-btn"
					disabled={submitting || checkoutLocked}
				>
					{checkoutLocked
						? 'Checkout opens with the sale'
						: submitting
							? 'Redirecting…'
							: 'Checkout'}
				</button>
			</form>
		{/if}
	</div>
</aside>

<style>
	.CartSummary {
		font-family: 'Norma', sans-serif;
	}

	/* Inline mode: always-open in-flow block, no collapsing sticky bar */
	.CartSummary.is-inline .CartSummary__mobile-bar {
		display: none;
	}

	.CartSummary.is-inline,
	.CartSummary.is-inline .CartSummary__details {
		display: block;
		max-height: none;
		overflow: visible;
		padding: 0;
		background: transparent;
	}

	/* No white tiles inside the grey order-details box */
	.CartSummary.is-inline .CartSummary__licence,
	.CartSummary.is-inline .CartSummary__package-row {
		background: transparent;
	}

	.CartSummary.is-inline .CartSummary__licence-main,
	.CartSummary.is-inline .CartSummary__package-row,
	.CartSummary.is-inline .CartSummary__licensee,
	.CartSummary.is-inline .CartSummary__scope {
		padding-left: 0;
		padding-right: 0;
	}

	/* ── Mobile sticky bar ── */
	.CartSummary__mobile-bar {
		display: flex;
		align-items: center;
		gap: 8px;
		width: 100%;
		padding: 14px 20px;
		background: var(--color-text);
		color: var(--color-bg);
		border: 0;
		cursor: pointer;
		font-family: 'Norma', sans-serif;
	}

	.CartSummary__mobile-label {
		font-size: 13px;
		font-variation-settings: 'wght' var(--fw-regular);
		flex: 1;
		text-align: left;
	}

	.CartSummary__mobile-total {
		font-size: 15px;
		font-weight: var(--fw-regular);
	}

	.CartSummary__mobile-chevron {
		font-size: 10px;
		opacity: 0.7;
	}

	/* ── Details panel ── */
	.CartSummary__details {
		display: none;
		padding: 24px 20px;
		background: var(--color-bg-gray);
	}

	/* Mobile expanded */
	.CartSummary.is-expanded .CartSummary__details {
		display: block;
		max-height: calc(100vh - 120px);
		max-height: calc(100dvh - 120px);
		overflow-y: auto;
		-webkit-overflow-scrolling: touch;
		overscroll-behavior: contain;
	}

	@media (min-width: 768px) {
		.CartSummary__mobile-bar {
			display: none;
		}

		/* .CartSummary__details' position:sticky needs its own parent (this
		   <aside>) to be taller than its own content, or there's no room to
		   stick in — .CartSummary has no other visible child at this width
		   (the mobile bar above is display:none), so without this it just
		   shrink-wraps to match .CartSummary__details exactly and the sticky
		   child immediately runs out of room the instant the page scrolls.
		   100% fills whatever height the parent grid/flex container gives
		   .CartSummary (e.g. buy/+page.svelte's .BuyPage__cart, itself
		   stretched to match the left column) — verified live: without this,
		   .CartSummary__details' top went to -161px on scroll instead of
		   holding at its offset. */
		.CartSummary {
			height: 100%;
			/* Single source for the gap the panel keeps above (below the
			   Header's compact bar, base.css --header-bar-h) and below
			   it, so top and bottom read as a matching pair. */
			--cart-gap: 20px;
			--cart-top-offset: calc(var(--header-bar-h) + var(--cart-gap));
		}

		/* Fixed height, not content-hugging: 100% of the viewport minus the
		   sticky offset on both ends, so the panel reads as one set piece —
		   Checkout always sits at a consistent height rather than drifting
		   with however much (or little) is in the order — with room to
		   scroll internally (overflow-y) if content ever does exceed it. */
		.CartSummary__details {
			display: block;
			position: sticky;
			top: var(--cart-top-offset);
			height: calc(100vh - var(--cart-top-offset) - var(--cart-gap));
			height: calc(100dvh - var(--cart-top-offset) - var(--cart-gap));
			overflow-y: auto;
		}
	}

	.CartSummary__section {
		margin-bottom: 28px;
	}

	.CartSummary__heading {
		font-size: 12px;
		font-weight: var(--fw-regular);
		letter-spacing: 0;
		color: var(--color-text-mute);
		margin: 0 0 10px;
	}

	.CartSummary__empty {
		font-size: 14px;
		color: var(--color-text-mute);
		line-height: 1.5;
	}

	/* ── Licences ── */
	.CartSummary__licences {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.CartSummary__licence {
		font-size: 14px;
	}

	.CartSummary__licence-main {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 10px 14px;
	}

	.CartSummary__licence-type {
		font-weight: var(--fw-regular);
		flex-shrink: 0;
	}

	.CartSummary__licence-price {
		flex-shrink: 0;
		margin-left: auto;
		font-size: 13px;
		font-variation-settings: 'wght' var(--fw-regular);
		white-space: nowrap;
	}

	/* Who the licence names — company/purchaser (+ client for Project License),
	   and the declared headcount for context. */
	.CartSummary__licensee {
		margin: 0;
		padding: 0 14px 2px;
		font-size: 12px;
		line-height: 1.5;
		color: var(--color-text-mute);
	}

	/* What the licence bundles (Desktop/Web/App/Book License) — closes off
	   the card, same treatment as .CartSummary__licensee above it. */
	.CartSummary__scope {
		margin: 0;
		padding: 0 14px 10px;
		font-size: 12px;
		line-height: 1.5;
		color: var(--color-text-mute);
	}

	.CartSummary__edit {
		flex-shrink: 0;
		margin-left: auto;
		background: transparent;
		border: 0;
		font: inherit;
		font-size: 12px;
		color: var(--color-text-mute);
		cursor: pointer;
		padding: 0 4px;
		text-decoration: underline;
		text-underline-offset: 2px;
		transition: color 120ms;
	}

	.CartSummary__edit:hover {
		color: var(--color-text);
	}

	/* ── Packages list (Fonts section) ── */
	.CartSummary__packages {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.CartSummary__package-row {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 10px 14px;
		font-size: 14px;
	}

	/* A brand's detail is a sentence (uses · styles · size): it wraps under the
	   name rather than squeezing the price. */
	.CartSummary__package-row--brand {
		flex-wrap: wrap;
	}

	.CartSummary__package-name {
		font-weight: var(--fw-regular);
	}

	.CartSummary__package-detail {
		color: var(--color-text-mute);
		font-size: 13px;
	}

	/* ── Totals ── */
	.CartSummary__totals {
		padding-top: 20px;
		border-top: var(--border-line);
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin-bottom: 20px;
	}

	.CartSummary__row {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 12px;
		align-items: baseline;
		font-size: 14px;
	}

	.CartSummary__row-amount {
		font-weight: var(--fw-regular);
		min-width: 80px;
		text-align: right;
	}

	.CartSummary__row--discount {
		color: #2e7d32;
	}

	.CartSummary__row--total {
		padding-top: 10px;
		border-top: var(--border-line);
		font-size: 18px;
		font-weight: var(--fw-regular);
	}

	.CartSummary__row--total .CartSummary__row-amount {
		font-size: 18px;
		font-weight: var(--fw-regular);
	}

	/* ── Checkout ── */
	.CartSummary__checkout-btn {
		display: block;
		width: 100%;
		padding: 16px 16px;
		background: var(--color-text);
		color: var(--color-bg);
		font-family: 'Norma', sans-serif;
		font-size: 15px;
		font-weight: var(--fw-regular);
		letter-spacing: 0;
		border: 0;
		cursor: pointer;
		text-align: center;
		transition: opacity 150ms;
		border-radius: var(--radius-button);
	}

	.CartSummary__checkout-btn:hover {
		opacity: 0.86;
	}

	.CartSummary__checkout-btn:disabled {
		opacity: 0.55;
		cursor: default;
	}

	.CartSummary__form {
		margin: 0;
	}

	/* Checkout failure message — announced (role=alert) above the button */
	.CartSummary__error {
		margin: 0 0 10px;
		padding: 10px 12px;
		border: 1px solid var(--color-accent, #b33030);
		color: var(--color-accent, #b33030);
		font-size: 13px;
		line-height: 1.5;
	}
</style>
