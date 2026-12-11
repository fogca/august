<script lang="ts">
	// /buy — the license purchase page (rebuilt 2026-11-06, at the user's request,
	// after Kontrapunkt Type's checkout and Rellence's cart; the license flow
	// reworked 2026-12-02).
	//
	// Entry point is a typeface's own page: /buy?font=<TypefaceSlug>. PC is two
	// columns: on the left, the license — the licensee's size, picked from a list
	// (nothing else is shown until it is), then the toppings as one compact list:
	// Logo, Web, Social, App, Game, Book, Broadcast and the subcontractors, each
	// with its volume in a small select at the right; on the right, the cart —
	// each typeface's packages, pairs and single styles with their prices, the
	// summary, the EULA and the checkout. SP stacks the two.
	//
	// The licensee's name is not asked for now (the user's request). The cart's
	// styles start on each typeface's Complete Collection, and every topping starts
	// off: a license for ordinary design work, to which each use is added.
	//
	// Toppings (logo, web …) exist for a typeface sold with them (`licensing:
	// 'toppings'`): each adds its ratio of the per-style rate to every style. A
	// typeface sold bundled (Norma) already covers web and app, so its rows are
	// left out. The subcontractors are a share of the license's price, each, for
	// either. Every price shown is the one the server will charge: it recomputes
	// the order from the same functions (see $lib/server/checkout-order).

	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import {
		encodeStyleField,
		formatPrice,
		getFlatPackages,
		getGrossPrice,
		getPrice,
		getTopping,
		getTierDef,
		isItalicStyle,
		ITALIC_SUFFIX,
		italicLabel,
		MAX_WEB_DOMAINS,
		normalizeDomain,
		packageStage,
		scopeBlurb,
		stageFactor,
		stagedPrice,
		type StyleSelection,
		STAGE_LABELS,
		COMPLETE_EXTRA,
		SUB_LICENSE_RATE,
		SUB_OPTIONS,
		TIER_DEFS,
		TOPPINGS,
		unavailableStyles,
		type FlatPackage,
		type ToppingDef,
		type Use
	} from '$lib/data/pricing';
	import { TYPEFACES as CATALOGUE, LEGACY_SLUGS, getTypeface, isListed } from '$lib/data/typefaces';
	import type { CartItem } from '$lib/data/discounts';
	import { computeOrder } from '$lib/data/discounts';
	import PageSection from '$lib/components/PageSection.svelte';
	import type { ActionData, PageData } from './$types';

	// Checkout action result — carries the error message when the action fails.
	// `data.checkoutOpen` is false until a Stripe key is configured (COMING SOON).
	let { form, data }: { form: ActionData; data: PageData } = $props();

	// ── Typefaces ─────────────────────────────────────────────
	// The first arrives from the URL; more can be added to the same order.

	const TYPEFACES: FlatPackage[] = getFlatPackages();
	// A link made before a rename (?font=apgr-humorist) still opens its typeface.
	const fontParam = $derived(page.url.searchParams.get('font'));
	const fontSlug = $derived(fontParam ? (LEGACY_SLUGS[fontParam] ?? fontParam) : null);
	const selectedPackage = $derived(
		TYPEFACES.find((p) => p.typefaceSlug === fontSlug) ?? TYPEFACES[0] ?? null
	);
	// Every other typeface on sale and listed (a hidden or unlisted one is unannounced) …
	const addablePackages = $derived(
		TYPEFACES.filter((p) => {
			const tf = getTypeface(p.typefaceSlug);
			return p.id !== selectedPackage?.id && (!tf || isListed(tf));
		})
	);
	// … and, listed but not selectable, the ones still in development.
	const upcomingTypefaces = $derived(
		CATALOGUE.filter(
			(tf) =>
				isListed(tf) &&
				tf.slug !== selectedPackage?.typefaceSlug &&
				!TYPEFACES.some((p) => p.typefaceSlug === tf.slug)
		)
	);
	let addedIds = $state<string[]>([]);
	const orderPackages = $derived(
		selectedPackage
			? [selectedPackage, ...addablePackages.filter((p) => addedIds.includes(p.id))]
			: []
	);
	const hasToppings = $derived(orderPackages.some((p) => p.licensing === 'toppings'));

	// ── The license (left) — the size first, then the toppings ──────
	// `tier` is null until the licensee picks a size: nothing else is shown, and
	// nothing priced, before that.
	let tier = $state<number | null>(null);
	let uses = $state<Record<string, string>>({});
	let subcontractors = $state(0);
	let domains = $state<string[]>([]);
	let domainDraft = $state('');
	let domainError = $state('');
	let eula = $state(false);
	// From the tf_first30 cookie (also read by the server); the first-visit popup
	// that set it is gone, so this holds only for those who claimed it earlier.
	let firstPurchase = $state(false);
	onMount(() => (firstPurchase = document.cookie.includes('tf_first30=1')));

	const isCustomQuote = $derived(tier !== null && getTierDef(tier)?.perStyleEur === null);
	const usesList = $derived<Use[]>(
		Object.entries(uses).map(([topping, option]) => ({ topping, option }) as Use)
	);
	const SUB_PERCENT = Math.round(SUB_LICENSE_RATE * 100);

	function toggleTopping(topping: ToppingDef) {
		if (uses[topping.id]) delete uses[topping.id];
		else uses[topping.id] = topping.options[0].id;
	}

	function addDomain() {
		const host = normalizeDomain(domainDraft);
		if (!host) {
			domainError = 'That isn’t a website address.';
			return;
		}
		if (!domains.includes(host) && domains.length < MAX_WEB_DOMAINS) domains = [...domains, host];
		domainDraft = '';
		domainError = '';
	}

	// ── Styles (right) — each typeface starts on its Complete Collection ──
	let selection = $state<Record<string, string[]>>({});

	const allStyles = (pkg: FlatPackage) => pkg.styles ?? [];
	const selectedOf = (pkg: FlatPackage) => selection[pkg.id] ?? [];
	const isComplete = (pkg: FlatPackage) =>
		allStyles(pkg).length > 0 && selectedOf(pkg).length === allStyles(pkg).length;

	// A new first typeface starts the order over, on the preset selection.
	$effect(() => {
		if (!selectedPackage) return;
		selection = { [selectedPackage.id]: [...allStyles(selectedPackage)] };
		addedIds = [];
	});

	function addTypeface(pkg: FlatPackage) {
		addedIds = [...addedIds, pkg.id];
		selection[pkg.id] = [...allStyles(pkg)];
	}

	function removeTypeface(pkg: FlatPackage) {
		addedIds = addedIds.filter((id) => id !== pkg.id);
		delete selection[pkg.id];
	}

	// Complete toggles the whole family. A pair or a single style, picked while
	// the whole family is selected, becomes the selection on its own; otherwise
	// it is added or taken off.
	function chooseComplete(pkg: FlatPackage) {
		selection[pkg.id] = isComplete(pkg) ? [] : [...allStyles(pkg)];
	}

	function choose(pkg: FlatPackage, ids: string[]) {
		const current = selectedOf(pkg);
		if (isComplete(pkg)) {
			selection[pkg.id] = [...ids];
			return;
		}
		const allIn = ids.every((id) => current.includes(id));
		const next = allIn
			? current.filter((id) => !ids.includes(id))
			: [...new Set([...current, ...ids])];
		// Kept in the family's own order.
		selection[pkg.id] = allStyles(pkg).filter((id) => next.includes(id));
	}

	const isChosen = (pkg: FlatPackage, ids: string[]) =>
		!isComplete(pkg) && ids.every((id) => selectedOf(pkg).includes(id));

	// ── Names on screen ────────────────────────────────────────
	function weightOf(pkg: FlatPackage, id: string) {
		const base = isItalicStyle(id) ? id.slice(0, -ITALIC_SUFFIX.length) : id;
		return getTypeface(pkg.typefaceSlug)?.weights.find((w) => w.name === base);
	}

	/** "Regular", "Regular Italic" — Norma keeps its numeric names. */
	function styleName(pkg: FlatPackage, id: string): string {
		const italic = isItalicStyle(id) && pkg.italic === true;
		const base = italic ? id.slice(0, -ITALIC_SUFFIX.length) : id;
		const label = pkg.licensing === 'toppings' ? (weightOf(pkg, id)?.label ?? base) : base;
		if (!italic) return label;
		const named = italicLabel(label, base);
		// A bare number ("40i") already says italic; a word needs it spelled out.
		return named === `${base}${ITALIC_SUFFIX}` ? named : `${named} Italic`;
	}

	/** The style's name set in the style itself. */
	function sampleStyle(pkg: FlatPackage, id: string): string {
		const face = getTypeface(pkg.typefaceSlug);
		const wght = weightOf(pkg, id)?.axisValue ?? 400;
		const italic = isItalicStyle(id) && pkg.italic === true;
		return `font-family: '${face?.fontFamily ?? 'Norma'}', 'Norma', sans-serif; font-variation-settings: 'wght' ${wght};${italic ? ' font-style: italic;' : ''}`;
	}

	/** Weight + its italic, where both are drawn. */
	function pairsOf(pkg: FlatPackage): string[][] {
		if (!pkg.italic) return [];
		const notDrawn = new Set(unavailableStyles(pkg));
		return allStyles(pkg)
			.filter((id) => !isItalicStyle(id))
			.map((id) => [id, id + ITALIC_SUFFIX])
			.filter(([u, i]) => allStyles(pkg).includes(i) && !notDrawn.has(u) && !notDrawn.has(i));
	}

	// ── Prices ─────────────────────────────────────────────────
	const usesFor = (pkg: FlatPackage, list: Use[]) => (pkg.licensing === 'toppings' ? list : []);
	/** The cart's rows are priced on the styles alone: a fixed topping (the logo)
	 *  is one line of the license, not part of any style's price. */
	const rowUsesFor = (pkg: FlatPackage) =>
		usesFor(pkg, usesList).filter((u) => !getTopping(u.topping)?.fixed);

	/** What these styles of `pkg` cost on their own, at the stage the family is at. */
	function optionPrice(pkg: FlatPackage, styles: StyleSelection): number | null {
		if (tier === null) return null;
		const price = getPrice(pkg, tier, styles, rowUsesFor(pkg));
		return price === null ? null : stagedPrice(pkg, price);
	}

	/** The price before any discount, and the percentage off it (to the nearest 5),
	 *  for a `price` of `count` styles — shown struck through beside the price. */
	function wasOf(
		pkg: FlatPackage,
		count: number,
		price: number | null
	): { was: string; off: number } | null {
		if (tier === null || price === null) return null;
		const gross = getGrossPrice(pkg, tier, count, rowUsesFor(pkg));
		if (gross === null) return null;
		const was = stagedPrice(pkg, gross);
		if (was <= price) return null;
		return { was: formatPrice(was), off: Math.round(((1 - price / was) * 100) / 5) * 5 };
	}

	/** The style's weight/italic partner is already picked. */
	function isPartnerPicked(pkg: FlatPackage, id: string, current: string[]): boolean {
		if (!pkg.italic) return false;
		const partner = isItalicStyle(id) ? id.slice(0, -ITALIC_SUFFIX.length) : id + ITALIC_SUFFIX;
		return current.includes(partner);
	}

	/** A package row (Complete, Essentials): what it costs on its own. A style or a
	 *  pair: what it costs once added — its weight/italic partner at half price, and
	 *  each style cheaper the more are picked — or, once picked, its share (the
	 *  average of what is picked). */
	function cellFor(pkg: FlatPackage, ids: string[], row: boolean) {
		const current = selectedOf(pkg);
		let price: number | null;
		if (!row || isComplete(pkg) || current.length === 0) {
			price = optionPrice(pkg, ids);
		} else if (ids.every((id) => current.includes(id))) {
			const total = optionPrice(pkg, current);
			price = total === null ? null : Math.round((total * ids.length) / current.length);
		} else {
			const union = [...new Set([...current, ...ids])];
			const after = optionPrice(pkg, union);
			const before = optionPrice(pkg, current);
			// The partner of a picked weight/italic costs its half; any other style,
			// its price once added (the unit price of the larger selection).
			const partner = ids.length === 1 && isPartnerPicked(pkg, ids[0], current);
			price =
				after === null || before === null
					? null
					: partner || ids.length > 1
						? after - before
						: Math.round(after / union.length);
		}
		return { price, was: wasOf(pkg, ids.length, price) };
	}

	/** The whole order, priced, for a given set of toppings and subcontractors —
	 *  the order itself, and what each row on the left adds to it. */
	function priceOrder(list: Use[], subs: number) {
		if (tier === null) return null;
		const items: CartItem[] = [];
		for (const pkg of orderPackages) {
			const styles = selectedOf(pkg);
			if (styles.length === 0) continue;
			const price = getPrice(pkg, tier, styles, usesFor(pkg, list));
			const gross = getGrossPrice(pkg, tier, styles, usesFor(pkg, list));
			if (price === null || gross === null) return null;
			items.push({
				kind: 'tier',
				tierIndex: tier,
				basePrice: price,
				grossPrice: gross,
				packageId: pkg.id
			});
		}
		const pkgs = orderPackages.filter((pkg) => selectedOf(pkg).length > 0);
		return computeOrder(
			{ items, isStudent: false, firstPurchase, packageDef: pkgs[0] ?? null, packageDefs: pkgs },
			subs
		);
	}

	const order = $derived(priceOrder(usesList, subcontractors));
	const subOn = $derived(subcontractors > 0);

	/** What a row adds to the total: with it on, against without it. */
	function rowDelta(id: string): number | null {
		if (!order) return null;
		if (id === 'sub') {
			const other = priceOrder(usesList, subcontractors > 0 ? 0 : 1);
			return other ? Math.abs(order.total - other.total) : null;
		}
		const topping = TOPPINGS.find((t) => t.id === id);
		if (!topping) return null;
		const without = usesList.filter((u) => u.topping !== id);
		const withIt = uses[id]
			? usesList
			: [...without, { topping: topping.id, option: topping.options[0].id }];
		const a = priceOrder(withIt, subcontractors);
		const b = priceOrder(without, subcontractors);
		return a && b ? a.total - b.total : null;
	}

	const subDelta = $derived(rowDelta('sub'));

	const lines = $derived(
		orderPackages
			.map((pkg) => ({ pkg, styles: selectedOf(pkg) }))
			.filter((line) => line.styles.length > 0)
	);
	const usesJson = $derived(JSON.stringify(hasToppings ? usesList : []));
	const sizeLabel = $derived(
		tier === null
			? ''
			: tier === 1
				? (getTierDef(1)?.label ?? '')
				: `${getTierDef(tier)?.label ?? ''} people`
	);

	// A typeface shown for review on a deployment whose Stripe key is live: the
	// whole flow is there to look at, the payment is not (the server says no too).
	const isPreview = $derived(orderPackages.some((pkg) => pkg.preview));
	const checkoutLocked = $derived(isPreview && data.previewLocked);

	let submitting = $state(false);
	const missing = $derived(
		[
			!eula && 'Accept the EULA',
			lines.length === 0 && 'Choose at least one style',
			isCustomQuote && 'Above 500 people, contact us for a quote'
		].filter(Boolean) as string[]
	);
	const canCheckout = $derived(missing.length === 0 && !checkoutLocked && !submitting);

	// PC: the cart is a column of its own beside the license, scrolling on its
	// own (so Lenis leaves its wheel alone); SP stacks them.
	let isWide = $state(false);
	onMount(() => {
		const mq = window.matchMedia('(min-width: 1060px)');
		const sync = () => (isWide = mq.matches);
		sync();
		mq.addEventListener('change', sync);
		return () => mq.removeEventListener('change', sync);
	});

	const pageTitle = $derived(selectedPackage ? `Buy ${selectedPackage.label}` : 'Buy');
</script>

<svelte:window
	onpageshow={(e) => {
		// Back from Stripe: the page comes out of the bfcache mid-submit.
		if (e.persisted) submitting = false;
	}}
/>

<svelte:head>
	{#if data.checkoutOpen}
		<title>{pageTitle} — Paradise Type</title>
		<meta
			name="description"
			content="Buy a license for {selectedPackage?.label ??
				'a typeface'}: one license per organisation size, with your logo, website and social media added as you need them."
		/>
	{:else}
		<!-- Generic while closed: the default package here is a typeface that isn't
		     shown on the site, so its name stays off the COMING SOON page. -->
		<title>Buy — Paradise Type</title>
		<meta name="description" content="Licences go on sale soon." />
	{/if}
</svelte:head>

{#snippet priceCell(pkg: FlatPackage, ids: string[], row: boolean)}
	{@const cell = cellFor(pkg, ids, row)}
	<span class="Option__price">
		{#if cell.was}<s class="Option__was">{cell.was.was}</s>{' '}{/if}{formatPrice(cell.price)}
		{#if cell.was}<span class="Option__off">−{cell.was.off}%</span>{/if}
	</span>
{/snippet}

<main class="Buy">
	{#if data.checkoutOpen && selectedPackage}
		<div class="Buy__grid">
			<!-- ── Left: the license ── -->
			<div class="Buy__license">
				<h1 class="Buy__title">Buy a license.</h1>
				<ul class="Buy__claims">
					<li>Pay once — yours to keep, with every update.</li>
					<li>One license for your company, at its size.</li>
				</ul>
				{#if isPreview}
					<p class="Buy__note" role="note">
						<strong>Preview</strong> — shown for review before the sale opens. Prices and wording
						are not final{data.previewLocked ? ', and checkout is closed' : ''}.
					</p>
				{/if}

				<!-- 1 — The size: picked from a list; nothing else shows until it is. -->
				<section class="Block" aria-label="Company size">
					<h2 class="Block__title">How many people work for your company?</h2>
					<p class="Block__info">
						The size of the whole licensing company, not only the people who use the fonts.
					</p>
					<ul class="List" role="radiogroup" aria-label="Company size">
						{#each TIER_DEFS as t (t.index)}
							{@const on = tier === t.index}
							<li>
								<button
									type="button"
									class="Item Item--pick"
									role="radio"
									aria-checked={on}
									onclick={() => (tier = t.index)}
								>
									<span class="Item__lead">
										<span class="Dot" class:is-on={on} aria-hidden="true"></span>
										<span class="Item__name">{t.name}</span>
									</span>
									<span class="Item__volume"
										>{t.index === 7
											? 'Over 500 people'
											: t.index === 1
												? t.label
												: `${t.label} people`}</span
									>
								</button>
							</li>
						{/each}
					</ul>
				</section>

				{#if tier !== null && isCustomQuote}
					<p class="Buy__note">
						Let’s make a custom plan — please <a href={resolve('/contact')}>contact us</a>.
					</p>
				{:else if tier !== null}
					<!-- 2 — The toppings, one compact list: name, volume at the right. -->
					<section class="Block" aria-label="Add to your license">
						<h2 class="Block__title">Add to your license</h2>
						<p class="Block__info">{scopeBlurb(tier, selectedPackage.licensing)}</p>
						<ul class="List">
							<!-- Desktop is the license itself: always in, nothing added. -->
							<li class="Item" title="Installed on your computers — print, PDF, design work.">
								<span class="Item__lead Item__lead--fixed">
									<span class="Dot is-on" aria-hidden="true"></span>
									<span class="Item__name">Desktop</span>
								</span>
								<span class="Item__volume">Included</span>
								<span class="Item__price"></span>
							</li>
							{#if hasToppings}
								{#each TOPPINGS as topping (topping.id)}
									{@const on = uses[topping.id] !== undefined}
									{@const delta = rowDelta(topping.id)}
									<li class="Item" class:is-off={!on} title={topping.blurb}>
										<button
											type="button"
											class="Item__lead"
											aria-pressed={on}
											onclick={() => toggleTopping(topping)}
										>
											<span class="Dot" class:is-on={on} aria-hidden="true"></span>
											<span class="Item__name">{topping.label}</span>
										</button>
										<span class="Item__volume">
											{#if on && topping.options.length > 1}
												<select
													class="Mini"
													aria-label="{topping.label} volume"
													bind:value={uses[topping.id]}
												>
													{#each topping.options as option (option.id)}
														<option value={option.id}>{option.label}</option>
													{/each}
												</select>
											{:else}
												{topping.options[0].label}
											{/if}
										</span>
										<span class="Item__price"
											>{delta !== null && delta > 0 ? `+${formatPrice(delta)}` : ''}</span
										>
									</li>
									{#if topping.id === 'web' && on}
										<!-- The Web license's domains -->
										<li class="Domains">
											<span class="Field__row">
												<input
													class="Field__input"
													type="text"
													inputmode="url"
													placeholder="Register your website — https://"
													aria-label="Register your website"
													bind:value={domainDraft}
													onkeydown={(e) => {
														if (e.key === 'Enter') {
															e.preventDefault();
															addDomain();
														}
													}}
												/>
												<button type="button" class="Field__add" onclick={addDomain}>Add</button>
											</span>
											{#if domainError}<p class="Info Info--error">{domainError}</p>{/if}
											{#if domains.length > 0}
												<ul class="Domains__list">
													{#each domains as host (host)}
														<li>
															{host}
															<button
																type="button"
																aria-label="Remove {host}"
																onclick={() => (domains = domains.filter((d) => d !== host))}
																>×</button
															>
														</li>
													{/each}
												</ul>
											{:else}
												<p class="Info">You can also register it later.</p>
											{/if}
										</li>
									{/if}
								{/each}
							{/if}

							<!-- Sub — each subcontractor is a share of the license's price. -->
							<li
								class="Item"
								class:is-off={!subOn}
								title="A freelancer or a printer who uses the fonts to produce your work."
							>
								<button
									type="button"
									class="Item__lead"
									aria-pressed={subOn}
									onclick={() => (subcontractors = subOn ? 0 : 1)}
								>
									<span class="Dot" class:is-on={subOn} aria-hidden="true"></span>
									<span class="Item__name">Sub</span>
								</button>
								<span class="Item__volume">
									{#if subOn}
										<select
											class="Mini"
											aria-label="Subcontractors"
											value={String(subcontractors)}
											onchange={(e) => (subcontractors = Number(e.currentTarget.value))}
										>
											{#each SUB_OPTIONS as n (n)}
												<option value={String(n)}
													>{n} subcontractor{n === 1 ? '' : 's'} · +{n * SUB_PERCENT}%</option
												>
											{/each}
										</select>
									{:else}
										+{SUB_PERCENT}% each
									{/if}
								</span>
								<span class="Item__price"
									>{subDelta !== null && subDelta > 0 ? `+${formatPrice(subDelta)}` : ''}</span
								>
							</li>
						</ul>
					</section>
				{/if}
			</div>

			<!-- ── Right: the cart ── -->
			<aside class="Cart" aria-label="Cart" data-lenis-prevent={isWide ? '' : undefined}>
				<h2 class="Cart__title">Cart</h2>

				{#if tier === null}
					<p class="Cart__hint">Choose your company size to see the prices.</p>
				{:else if isCustomQuote}
					<p class="Cart__hint">Let’s make a custom plan — please contact us.</p>
				{:else}
					{#each orderPackages as pkg (pkg.id)}
						{@const toCome = unavailableStyles(pkg)}
						{@const pairs = pairsOf(pkg)}
						<section class="Face" aria-label={pkg.label}>
							<header class="Face__head">
								<span class="Face__pill">{pkg.label}</span>
								{#if pkg.id !== selectedPackage.id}
									<button type="button" class="Face__remove" onclick={() => removeTypeface(pkg)}
										>Remove</button
									>
								{/if}
							</header>
							{#if stageFactor(pkg) < 1}
								<p class="Face__stage">
									{STAGE_LABELS[packageStage(pkg)]}{pkg.version ? ` v${pkg.version}` : ''} — not finished
									yet, so it costs less; the price rises as it is completed, and every update is yours.
								</p>
							{/if}

							<h3 class="Face__group">Packages</h3>
							<button
								type="button"
								class="Option"
								class:is-on={isComplete(pkg)}
								aria-pressed={isComplete(pkg)}
								onclick={() => chooseComplete(pkg)}
							>
								<span class="Dot" class:is-on={isComplete(pkg)} aria-hidden="true"></span>
								<span class="Option__name"
									>Complete Family<span class="Option__sub"
										>{allStyles(pkg).length} styles{toCome.length > 0
											? `, ${toCome.length} still to come`
											: ''} · {COMPLETE_EXTRA}</span
									></span
								>
								<span class="Option__samples">
									{#each allStyles(pkg) as id (id)}
										<span style={sampleStyle(pkg, id)} class:is-soon={toCome.includes(id)}
											>{pkg.label} {styleName(pkg, id)}</span
										>
									{/each}
								</span>
								{@render priceCell(pkg, allStyles(pkg), false)}
							</button>

							{#if pkg.essentials}
								{@const essentials = pkg.essentials}
								<button
									type="button"
									class="Option"
									class:is-on={isChosen(pkg, essentials)}
									aria-pressed={isChosen(pkg, essentials)}
									onclick={() => choose(pkg, essentials)}
								>
									<span class="Dot" class:is-on={isChosen(pkg, essentials)} aria-hidden="true"
									></span>
									<span class="Option__name"
										>Essentials<span class="Option__sub">{essentials.length} styles</span></span
									>
									<span class="Option__samples">
										{#each essentials as id (id)}
											<span style={sampleStyle(pkg, id)}>{pkg.label} {styleName(pkg, id)}</span>
										{/each}
									</span>
									{@render priceCell(pkg, essentials, false)}
								</button>
							{/if}

							{#if pairs.length > 0}
								<h3 class="Face__group">Pairs</h3>
								{#each pairs as pair (pair[0])}
									<button
										type="button"
										class="Option"
										class:is-on={isChosen(pkg, pair)}
										aria-pressed={isChosen(pkg, pair)}
										onclick={() => choose(pkg, pair)}
									>
										<span class="Dot" class:is-on={isChosen(pkg, pair)} aria-hidden="true"></span>
										<span class="Option__name">{styleName(pkg, pair[0])} + Italic</span>
										<span class="Option__samples">
											{#each pair as id (id)}
												<span style={sampleStyle(pkg, id)}>{pkg.label} {styleName(pkg, id)}</span>
											{/each}
										</span>
										{@render priceCell(pkg, pair, true)}
									</button>
								{/each}
							{/if}

							<h3 class="Face__group">Single Styles</h3>
							{#if !isComplete(pkg) && selectedOf(pkg).length > 0}
								{@const picked = selectedOf(pkg)}
								{@const total = optionPrice(pkg, picked)}
								{@const cut = wasOf(pkg, picked.length, total)}
								<p class="Face__stage">
									{picked.length} style{picked.length === 1 ? '' : 's'}{total !== null
										? ` — ${formatPrice(Math.round(total / picked.length))} each`
										: ''}{cut ? ` · −${cut.off}%` : ''}. Each style you add costs less.
								</p>
							{/if}
							{#each allStyles(pkg) as id (id)}
								{@const soon = toCome.includes(id)}
								<button
									type="button"
									class="Option"
									class:is-on={isChosen(pkg, [id])}
									class:is-soon={soon}
									aria-pressed={isChosen(pkg, [id])}
									disabled={soon}
									onclick={() => choose(pkg, [id])}
								>
									<span class="Dot" class:is-on={isChosen(pkg, [id])} aria-hidden="true"></span>
									<span class="Option__name">{styleName(pkg, id)}</span>
									<span class="Option__samples"
										><span style={sampleStyle(pkg, id)}>{pkg.label} {styleName(pkg, id)}</span
										></span
									>
									{#if soon}<span class="Option__price">With Complete</span
										>{:else}{@render priceCell(pkg, [id], true)}{/if}
								</button>
							{/each}
						</section>
					{/each}

					{#if addablePackages.some((p) => !addedIds.includes(p.id)) || upcomingTypefaces.length > 0}
						<section class="More" aria-label="Add another typeface">
							<h3 class="Face__group">Add another typeface</h3>
							<ul>
								{#each addablePackages.filter((p) => !addedIds.includes(p.id)) as pkg (pkg.id)}
									<li>
										<span>{pkg.label}</span>
										<button type="button" class="More__add" onclick={() => addTypeface(pkg)}
											>Add</button
										>
									</li>
								{/each}
								{#each upcomingTypefaces as tf (tf.slug)}
									<li class="is-soon"><span>{tf.name}</span><span>Coming soon</span></li>
								{/each}
							</ul>
						</section>
					{/if}

					<!-- Totals and checkout -->
					<section class="Total" aria-live="polite">
						{#if order && order.items.length > 0}
							<div class="Total__row">
								<span>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
							</div>
							{#each order.discounts as d (d.id + d.label)}
								<div class="Total__row Total__row--mute">
									<span>{d.label}</span><span>−{formatPrice(d.amount)}</span>
								</div>
							{/each}
						{/if}

						<ul class="Summary">
							<li>{sizeLabel}</li>
							{#if subcontractors > 0}
								<li>{subcontractors} subcontractor{subcontractors === 1 ? '' : 's'}</li>
							{/if}
							{#if hasToppings}
								{#each usesList as use (use.topping)}
									<li>
										{TOPPINGS.find((t) => t.id === use.topping)?.label}{use.topping === 'web' &&
										domains.length > 0
											? ` — ${domains.join(', ')}`
											: ''}
									</li>
								{/each}
							{/if}
							{#each lines as line (line.pkg.id)}
								<li>
									{line.pkg.label} ({isComplete(line.pkg)
										? 'Complete'
										: `${line.styles.length} style${line.styles.length === 1 ? '' : 's'}`})
								</li>
							{/each}
						</ul>

						<label class="Eula">
							<input type="checkbox" bind:checked={eula} />
							<span
								>By completing your purchase, you agree to the <a href={resolve('/legal/eula')}
									>EULA</a
								>.</span
							>
						</label>

						<div class="Total__row Total__row--total">
							<span>Total <small>(incl. VAT)</small></span>
							<span>{order ? formatPrice(order.total) : '—'}</span>
						</div>

						{#if form?.message}<p class="Total__error" role="alert">{form.message}</p>{/if}

						<form
							method="POST"
							action="?/checkout"
							use:enhance={() => {
								submitting = true;
								return async ({ update }) => {
									// On failure the `form` prop updates in place — the cart survives.
									// On success SvelteKit follows the redirect to Stripe.
									await update({ reset: false });
									submitting = false;
								};
							}}
						>
							<input type="hidden" name="eula" value={eula ? '1' : ''} />
							<input type="hidden" name="uses" value={usesJson} />
							<input type="hidden" name="subcontractors" value={subcontractors} />
							{#if uses.web}
								{#each domains as host (host)}
									<input type="hidden" name="web_domain" value={host} />
								{/each}
							{/if}
							{#each lines as line (line.pkg.id)}
								<input type="hidden" name="item_kind" value="tier" />
								<input type="hidden" name="item_tier" value={tier} />
								<input type="hidden" name="item_package" value={line.pkg.id} />
								{#each line.styles as style (style)}
									<input
										type="hidden"
										name="selected_style"
										value={encodeStyleField(line.pkg.id, style)}
									/>
								{/each}
							{/each}
							<button type="submit" class="Checkout" disabled={!canCheckout}>
								{checkoutLocked
									? 'Checkout opens with the sale'
									: submitting
										? 'Redirecting…'
										: 'Checkout'}
							</button>
						</form>
						{#if missing.length > 0 && !checkoutLocked}
							<p class="Total__hint">{missing.join(' · ')}</p>
						{/if}
					</section>
				{/if}
			</aside>
		</div>
	{:else}
		<!-- Checkout closed (no Stripe key on this deployment yet): nothing to fill
		     in, nothing to submit — the checkout action stays refused server-side
		     too (it answers 503 without a key). -->
		<PageSection title="Buy" as="h1" subtitle="Coming soon." full>
			{#snippet intro()}
				<p>Licences go on sale soon.</p>
			{/snippet}
			<p>For licensing questions, <a href={resolve('/contact')}>contact us</a>.</p>
		</PageSection>
	{/if}
</main>

<style>
	.Buy {
		background: var(--color-bg);
		font-family: 'Norma', sans-serif;
		color: var(--color-text);
	}

	/* base.css sets colour on tags directly; let them follow these scopes. */
	.Buy :global(:is(div, span, p, a, li, button, label, h1, h2, h3, small, strong)) {
		color: inherit;
	}

	/* ── Two columns from 1060px (the Header's PC width): the license on the
	   left, the cart on the right — as tall as the screen under the header and
	   scrolling on its own. Below that, they stack. ── */
	@media (min-width: 1060px) {
		.Buy__grid {
			display: grid;
			grid-template-columns: 1fr 1fr;
			align-items: start;
		}
	}

	.Buy__license {
		padding: 0 var(--padding) 80px;
		min-width: 0;
	}

	@media (min-width: 1060px) {
		.Buy__license {
			padding-right: 40px;
		}
	}

	.Buy__title {
		margin: 0 0 16px;
		font-size: 32px;
		line-height: 1.1;
		font-weight: 450;
		font-variation-settings: 'wght' 450;
		letter-spacing: 0;
	}

	.Buy__claims {
		list-style: none;
		margin: 0 0 24px;
		padding: 0;
		font-size: 15px;
		line-height: 1.5;
	}

	.Buy__claims li::before {
		content: '✓ ';
	}

	.Buy__note {
		margin: 0 0 24px;
		padding: 12px 16px;
		background: var(--color-bg-gray);
		font-size: 13px;
		line-height: 1.5;
	}

	/* ── A block of the license: a heading, a line of what it is, then a compact
	   list (2026-12-02) — each row a dot and a name at the left, its volume in
	   small type at the right, and what it adds to the price. ── */
	.Block {
		/* base.css pads every <section> with the page inset. */
		padding: 0;
		margin-bottom: 40px;
	}

	.Block__title {
		margin: 0 0 6px;
		font-size: 18px;
		line-height: 1.3;
		font-weight: 450;
		font-variation-settings: 'wght' 450;
	}

	.Block__info {
		margin: 0 0 14px;
		font-size: 12px;
		line-height: 1.5;
		color: var(--color-text-mute) !important;
	}

	.List {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: var(--border-line);
	}

	.Item {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto 76px;
		align-items: center;
		gap: 4px 16px;
		padding: 9px 0;
		border-bottom: var(--border-line);
	}

	/* A size: the whole row is the radio. */
	.Item--pick {
		grid-template-columns: minmax(0, 1fr) auto;
		width: 100%;
		background: transparent;
		border-top: 0;
		border-left: 0;
		border-right: 0;
		border-radius: 0;
		font: inherit;
		text-align: left;
		cursor: pointer;
		box-sizing: border-box;
	}

	.Item__lead {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
		background: transparent;
		border: 0;
		padding: 0;
		font: inherit;
		font-size: 15px;
		text-align: left;
		cursor: pointer;
	}

	.Item__lead--fixed {
		cursor: default;
	}

	.Item__volume {
		font-size: 13px;
		text-align: right;
		color: var(--color-text-mute) !important;
	}

	.Item__price {
		font-size: 13px;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	.Item.is-off .Item__price {
		color: var(--color-text-mute) !important;
	}

	@media (max-width: 767.98px) {
		/* The volume drops under the name, in line with it (past the dot). */
		.Item:not(.Item--pick) {
			grid-template-columns: minmax(0, 1fr) auto;
		}

		.Item:not(.Item--pick) .Item__volume {
			grid-column: 1;
			grid-row: 2;
			text-align: left;
			padding-left: 26px;
		}

		.Item:not(.Item--pick) .Item__price {
			grid-column: 2;
			grid-row: 1;
		}
	}

	.Info {
		margin: 0;
		font-size: 12px;
		line-height: 1.5;
		color: var(--color-text-mute) !important;
	}

	.Info--error {
		color: #c4361e !important;
	}

	.Buy__note a {
		text-decoration: underline;
	}

	/* The on/off dot — one radio for the whole page (2026-11-06, the user's
	   design): a ring when off; when on, the disc filled with a smaller dot of
	   the ground's colour inside it (black with a white dot on the license,
	   white with a black dot in the cart). */
	.Dot {
		position: relative;
		width: 16px;
		height: 16px;
		flex-shrink: 0;
		border: 1px solid currentColor;
		border-radius: 50%;
		background: transparent;
		box-sizing: border-box;
		--dot-inner: var(--color-bg);
	}

	.Dot.is-on {
		background: currentColor;
	}

	.Dot.is-on::after {
		content: '';
		position: absolute;
		inset: 0;
		margin: auto;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--dot-inner);
	}

	/* A volume's select, small: its arrow is drawn, with room to its right. */
	.Mini {
		appearance: none;
		-webkit-appearance: none;
		background-color: var(--color-bg);
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%23000' stroke-width='1.4'/%3E%3C/svg%3E");
		background-repeat: no-repeat;
		background-position: right 10px center;
		background-size: 10px 6px;
		border: 1px solid var(--color-text);
		border-radius: var(--radius-button);
		padding: 3px 30px 3px 10px;
		font: inherit;
		font-size: 13px;
		color: var(--color-text);
		cursor: pointer;
	}

	.Field__row {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.Field__input {
		flex: 1;
		min-width: 0;
		width: 100%;
		background: var(--color-bg);
		border: 1px solid var(--color-text);
		border-radius: 0;
		padding: 8px 14px;
		font: inherit;
		font-size: 14px;
		color: var(--color-text);
	}

	.Field__add {
		flex-shrink: 0;
		background: var(--color-text);
		color: var(--color-bg) !important;
		border: 0;
		border-radius: var(--radius-button);
		padding: 8px 18px;
		font: inherit;
		font-size: 14px;
		cursor: pointer;
	}

	/* The Web row's domains, under it and in line with its name. */
	.Domains {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 4px 0 14px 26px;
		border-bottom: var(--border-line);
	}

	.Domains__list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.Domains__list li {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		border: 1px solid var(--color-text);
		border-radius: 0;
		padding: 4px 6px 4px 12px;
		font-size: 13px;
	}

	.Domains__list button {
		background: transparent;
		border: 0;
		font: inherit;
		cursor: pointer;
	}

	/* ── The cart (after Kontrapunkt's): a black column. ── */
	.Cart {
		background: #000;
		color: #fff;
		border-radius: 30px;
		/* The page margin on its sides and below it, as a card. */
		margin: 0 var(--padding) var(--padding);
		padding: 28px 20px 40px;
		--mute: rgba(255, 255, 255, 0.55);
		--rule: rgba(255, 255, 255, 0.25);
	}

	@media (min-width: 1060px) {
		.Cart {
			position: sticky;
			top: 0;
			height: 100vh;
			border-radius: 0;
			margin: 0;
			overflow-y: auto;
			overscroll-behavior: contain;
			padding: 80px 32px 40px;
			box-sizing: border-box;
		}
	}

	.Cart__hint {
		margin: 0;
		font-size: 14px;
		line-height: 1.5;
		color: var(--mute) !important;
	}

	.Cart__title {
		margin: 0 0 20px;
		padding-bottom: 14px;
		border-bottom: 1px solid #fff;
		font-size: 18px;
		font-weight: 450;
		font-variation-settings: 'wght' 450;
	}

	/* base.css pads every <section> with the page inset; the cart has its own. */
	.Face,
	.More {
		padding: 0;
	}

	.Face {
		margin-bottom: 28px;
	}

	.Face__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 10px;
	}

	.Face__pill {
		display: inline-block;
		background: #fff;
		color: #000 !important;
		border-radius: var(--radius-button);
		padding: 6px 16px;
		font-size: 22px;
		line-height: 1.1;
	}

	.Face__remove,
	.More__add {
		background: transparent;
		border: 0;
		font: inherit;
		font-size: 13px;
		cursor: pointer;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.Face__stage {
		margin: 0 0 8px;
		font-size: 12px;
		line-height: 1.5;
		color: var(--mute) !important;
	}

	.Face__group {
		margin: 18px 0 6px;
		font-size: 15px;
		font-weight: 450;
		font-variation-settings: 'wght' 450;
	}

	/* An option: dot, name, the styles set in themselves, price. */
	.Option {
		display: grid;
		/* Fixed tracks, so every option's columns line up whatever its text. */
		grid-template-columns: 16px minmax(0, 0.9fr) minmax(0, 1.6fr) 110px;
		align-items: start;
		gap: 4px 14px;
		width: calc(100% + 20px);
		background: transparent;
		border: 0;
		border-radius: 0;
		padding: 8px 10px;
		margin: 0 -10px;
		font: inherit;
		text-align: left;
		cursor: pointer;
		box-sizing: border-box;
	}

	.Option.is-on {
		background: rgba(255, 255, 255, 0.18);
	}

	.Option:not(.is-on):not(:disabled):hover {
		background: rgba(255, 255, 255, 0.08);
	}

	.Option:disabled {
		cursor: default;
	}

	.Option .Dot {
		margin-top: 3px;
	}

	/* In the cart: white, with a black dot inside when on. */
	.Cart .Dot {
		border-color: #fff;
		--dot-inner: #000;
	}

	.Cart .Dot.is-on {
		background: #fff;
	}

	.Option__name {
		font-size: 15px;
		display: flex;
		flex-direction: column;
	}

	.Option__sub {
		font-size: 12px;
		color: var(--mute) !important;
	}

	.Option__samples {
		display: flex;
		flex-direction: column;
		font-size: 15px;
		line-height: 1.35;
		min-width: 0;
	}

	.Option__samples span {
		color: var(--mute) !important;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.Option__samples .is-soon,
	.Option.is-soon {
		opacity: 0.45;
	}

	.Option__was {
		color: var(--mute) !important;
		font-size: 13px;
	}

	.Option__off {
		display: block;
		font-size: 12px;
		color: var(--mute) !important;
	}

	.Option__price {
		font-size: 15px;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		text-align: right;
	}

	@media (max-width: 767.98px) {
		.Option {
			grid-template-columns: 16px minmax(0, 1fr) 110px;
		}

		.Option__samples {
			grid-column: 2 / 3;
			grid-row: 2;
		}
	}

	.More ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.More li {
		display: flex;
		justify-content: space-between;
		padding: 8px 0;
		border-top: 1px solid var(--rule);
		font-size: 15px;
	}

	.More li.is-soon span {
		color: var(--mute) !important;
	}

	.Total {
		margin-top: 28px;
		padding: 16px 0 0;
		border-top: 1px solid var(--rule);
	}

	.Total__row {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		font-size: 15px;
		padding: 3px 0;
		font-variant-numeric: tabular-nums;
	}

	.Total__row--mute span {
		color: var(--mute) !important;
	}

	.Total__row--total {
		margin-top: 18px;
		font-size: 26px;
	}

	.Total__row--total small {
		font-size: 12px;
		vertical-align: super;
		color: var(--mute) !important;
	}

	.Summary {
		list-style: none;
		margin: 16px 0;
		padding: 16px 0 0;
		border-top: 1px solid var(--rule);
		font-size: 14px;
		line-height: 1.55;
	}

	.Summary li::before {
		content: '· ';
	}

	.Eula {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		font-size: 14px;
		line-height: 1.4;
		cursor: pointer;
	}

	.Eula input {
		width: 18px;
		height: 18px;
		margin: 0;
		accent-color: #fff;
		flex-shrink: 0;
	}

	.Eula a {
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.Checkout {
		width: 100%;
		margin-top: 18px;
		padding: 12px;
		border: 1px solid #fff;
		border-radius: var(--radius-button);
		background: #fff;
		color: #000 !important;
		font: inherit;
		font-size: 16px;
		cursor: pointer;
	}

	.Checkout:disabled {
		background: transparent;
		color: var(--mute) !important;
		border-color: var(--rule);
		cursor: default;
	}

	.Total__hint,
	.Total__error {
		margin: 10px 0 0;
		font-size: 12px;
		line-height: 1.5;
		color: var(--mute) !important;
	}

	.Total__error {
		color: #ff8a73 !important;
	}
</style>
