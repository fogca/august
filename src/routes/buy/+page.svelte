<script lang="ts">
	// /buy — the license purchase page (rebuilt 2026-11-06, at the user's request,
	// after Kontrapunkt Type's checkout and Rellence's cart; the license flow
	// reworked 2026-12-02).
	//
	// Entry point is a typeface's own page: /buy?font=<TypefaceSlug>. PC is two
	// columns: on the left, the license — the licensee's size, picked from a list
	// (nothing else is shown until it is), then the toppings as one compact list:
	// Logo, Web, Social, YouTube, Commercial and Third Party & Clients, each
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
	// left out. Third Party & Clients (2026-12-13, the old Sub row) is a topping like the
	// rest. Every price shown is the one the server will charge: it recomputes
	// the order from the same functions (see $lib/server/checkout-order).

	import { onMount, untrack } from 'svelte';
	import { fly } from 'svelte/transition';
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
		stageFactor,
		stagedPrice,
		type StyleSelection,
		STAGE_LABELS,
		STAGE_LABELS_JA,
		COMPLETE_EXTRA,
		COMPLETE_EXTRA_JA,
		TIER_DEFS,
		TOPPINGS,
		unavailableStyles,
		type FlatPackage,
		type ToppingDef,
		type Use
	} from '$lib/data/pricing';
	import {
		DEFAULT_PALETTE,
		TYPEFACES as CATALOGUE,
		LEGACY_SLUGS,
		displayNameAsSet,
		getTypeface,
		isListed
	} from '$lib/data/typefaces';
	import type { AppliedDiscount, CartItem } from '$lib/data/discounts';
	import { computeOrder } from '$lib/data/discounts';
	import PageSection from '$lib/components/PageSection.svelte';
	import T from '$lib/components/T.svelte';
	import { t as tr, type Translated } from '$lib/state/lang.svelte';
	import type { ActionData, PageData } from './$types';

	// Checkout action result — carries the error message when the action fails.
	// `data.checkoutOpen` is false until a Stripe key is configured (COMING SOON).
	let { form, data }: { form: ActionData; data: PageData } = $props();

	// ── Typefaces ─────────────────────────────────────────────
	// The first arrives from the URL; more can be added to the same order.

	// What can be bought: the packages of listed typefaces (a hidden or unlisted
	// one, such as Maxa or Humorist, isn't for sale; its link opens the first).
	const TYPEFACES: FlatPackage[] = getFlatPackages().filter((p) => {
		const tf = getTypeface(p.typefaceSlug);
		return tf !== undefined && isListed(tf);
	});
	// A link made before a rename (?font=apgr-humorist) still opens its typeface.
	const fontParam = $derived(page.url.searchParams.get('font'));
	const fontSlug = $derived(fontParam ? (LEGACY_SLUGS[fontParam] ?? fontParam) : null);
	// The order's typefaces, in the order they were picked. A link from a
	// typeface's page (?font=) starts with that one; the Buy link alone starts
	// with none, and the banners at the top add them (2026-12-12, at the user's
	// request — "Buyから商品を追加することができるように").
	const idsForSlug = (slug: string | null) => {
		const found = TYPEFACES.find((p) => p.typefaceSlug === slug);
		return found ? [found.id] : [];
	};
	let selectedIds = $state<string[]>(untrack(() => idsForSlug(fontSlug)));
	const orderPackages = $derived(
		selectedIds
			.map((id) => TYPEFACES.find((p) => p.id === id))
			.filter((p): p is FlatPackage => p !== undefined)
	);
	const selectedPackage = $derived(orderPackages[0] ?? null);
	// The banners: every listed typeface, on sale or still to come.
	const banners = $derived(
		CATALOGUE.filter(isListed)
			.slice()
			.sort((a, b) => a.order - b.order)
			.map((tf) => ({ tf, pkg: TYPEFACES.find((p) => p.typefaceSlug === tf.slug) ?? null }))
	);
	// Every typeface on sale is sold with toppings, so the whole list shows from the
	// start, before any typeface is in the cart (2026-12-12, at the user's request —
	// "ライセンスが2種しか表示されない。全て表示して").
	const hasToppings = $derived(
		orderPackages.length === 0 || orderPackages.some((p) => p.licensing === 'toppings')
	);

	// ── The license (left) — the size first, then the toppings ──────
	// `tier` is null until the licensee picks a size: nothing else is shown, and
	// nothing priced, before that.
	let tier = $state<number | null>(null);
	// SS (Solo & Student) is kept out of the list until asked for (2026-12-13, the
	// user's request): a faint line under Custom reveals it.
	let showSolo = $state(false);
	// The logo starts on (2026-12-12, at the user's request — "LOGOもデフォで選択させ
	// たい(一応Xで消せるけど、見にくい感じで)"); a faint × in its row takes it off.
	let uses = $state<Record<string, string>>({ logo: 'logo-1' });
	// Grouped rows (Industry) start folded; the open ones.
	let openGroups = $state<string[]>([]);
	// The toppings as rows: a grouped set becomes one heading with its members.
	const TOPPING_ROWS = (() => {
		type Row =
			| { kind: 'topping'; key: string; topping: ToppingDef }
			| {
					kind: 'group';
					key: string;
					label: string;
					labelJa: string;
					blurb: string;
					blurbJa: string;
					members: ToppingDef[];
			  };
		const rows: Row[] = [];
		for (const topping of TOPPINGS) {
			if (!topping.group) {
				rows.push({ kind: 'topping', key: topping.id, topping });
				continue;
			}
			const found = rows.find((r) => r.kind === 'group' && r.key === topping.group!.id);
			if (found && found.kind === 'group') found.members.push(topping);
			else rows.push({ kind: 'group', key: topping.group.id, ...topping.group, members: [topping] });
		}
		return rows;
	})();
	let domains = $state<string[]>([]);
	let domainDraft = $state('');
	let domainError = $state('');
	const DOMAIN_ERROR_JA = '有効なWebサイトのアドレスを入力してください。';
	let eula = $state(false);
	// From the tf_first30 cookie (also read by the server); the first-visit popup
	// that set it is gone, so this holds only for those who claimed it earlier.
	let firstPurchase = $state(false);
	onMount(() => (firstPurchase = document.cookie.includes('tf_first30=1')));

	const isCustomQuote = $derived(tier !== null && getTierDef(tier)?.perStyleEur === null);
	const usesList = $derived<Use[]>(
		Object.entries(uses).map(([topping, option]) => ({ topping, option }) as Use)
	);

	function toggleTopping(topping: ToppingDef) {
		if (uses[topping.id]) delete uses[topping.id];
		else uses[topping.id] = topping.options[0].id;
	}

	function addDomain() {
		const host = normalizeDomain(domainDraft);
		if (!host) {
			domainError = 'That isn’t a website address.'; // shown with its Japanese (DOMAIN_ERROR_JA)
			return;
		}
		if (!domains.includes(host) && domains.length < MAX_WEB_DOMAINS) domains = [...domains, host];
		domainDraft = '';
		domainError = '';
	}

	// ── Styles (right) — each typeface starts on its Complete Collection ──
	const allStyles = (pkg: FlatPackage) => pkg.styles ?? [];
	let selection = $state<Record<string, string[]>>(
		untrack(() =>
			Object.fromEntries(
				selectedIds.map((id) => [id, [...allStyles(TYPEFACES.find((p) => p.id === id)!)]])
			)
		)
	);

	const selectedOf = (pkg: FlatPackage) => selection[pkg.id] ?? [];
	const isComplete = (pkg: FlatPackage) =>
		allStyles(pkg).length > 0 && selectedOf(pkg).length === allStyles(pkg).length;

	/** The first typeface on sale in the boxes' order. */
	const firstOnSale = () => banners.find((b) => b.pkg)?.pkg?.id ?? null;

	// The typeface whose prices are showing, and the side its panel slides in from.
	let viewedId = $state<string | null>(
		untrack(() => selectedIds[0] ?? firstOnSale())
	);
	const viewedPkg = $derived(TYPEFACES.find((p) => p.id === viewedId) ?? null);
	let slide = $state<1 | -1>(1);

	function view(pkg: FlatPackage) {
		const at = (id: string | null) => banners.findIndex((b) => b.pkg?.id === id);
		slide = at(pkg.id) >= at(viewedId) ? 1 : -1;
		viewedId = pkg.id;
	}

	/** Picking a style of a typeface not yet in the cart puts it there, on that
	 *  style alone. */
	function ensureInCart(pkg: FlatPackage) {
		if (selectedIds.includes(pkg.id)) return;
		selectedIds = [...selectedIds, pkg.id];
		selection[pkg.id] = [];
	}

	// Each typeface starts on its Complete Collection.
	function addTypeface(pkg: FlatPackage) {
		if (selectedIds.includes(pkg.id)) return;
		selectedIds = [...selectedIds, pkg.id];
		selection[pkg.id] = [...allStyles(pkg)];
	}

	function removeTypeface(pkg: FlatPackage) {
		selectedIds = selectedIds.filter((id) => id !== pkg.id);
		delete selection[pkg.id];
	}

	function toggleTypeface(pkg: FlatPackage) {
		if (selectedIds.includes(pkg.id)) removeTypeface(pkg);
		else addTypeface(pkg);
	}

	// A link to another typeface (?font= changed while the page stays) starts the
	// order over on that one.
	let lastSlug = untrack(() => fontSlug);
	$effect(() => {
		if (fontSlug === lastSlug) return;
		lastSlug = fontSlug;
		selectedIds = idsForSlug(fontSlug);
		viewedId = selectedIds[0] ?? viewedId;
		selection = Object.fromEntries(
			selectedIds.map((id) => [id, [...allStyles(TYPEFACES.find((p) => p.id === id)!)]])
		);
	});

	// Complete toggles the whole family. A pair or a single style, picked while
	// the whole family is selected, becomes the selection on its own; otherwise
	// it is added or taken off.
	function chooseComplete(pkg: FlatPackage) {
		ensureInCart(pkg);
		selection[pkg.id] = isComplete(pkg) ? [] : [...allStyles(pkg)];
	}

	function choose(pkg: FlatPackage, ids: string[]) {
		ensureInCart(pkg);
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
		// A single style is always its full price here (2026-12-12, at the user's
		// request — "Single Stylesのところでは金額変えないで"): what picking several
		// takes off shows in the subtotal and the discount lines below.
		if (row && ids.length === 1) return { price: optionPrice(pkg, ids), was: null };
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

	/** The whole order, priced, for a given set of toppings —
	 *  the order itself, and what each row on the left adds to it. */
	function priceOrder(list: Use[]) {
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
			0
		);
	}

	const order = $derived(priceOrder(usesList));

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
	const sizeLabelJa = $derived(tier === null ? '' : (getTierDef(tier)?.labelJa ?? ''));

	/** A discount line's label in Japanese, from the English one computeTotal
	 *  writes ("50% Package Discount · PARADISE Sans"): its kind, its rate, and
	 *  whose it is when the order holds several typefaces. */
	function discountLabelJa(d: AppliedDiscount): string {
		const pct = Math.round(d.rate * 100);
		const at = d.label.indexOf(' · ');
		const whose = at >= 0 ? d.label.slice(at) : '';
		let kind = '割引';
		if (d.id === 'package') kind = 'パッケージ割引';
		else if (d.id === 'educational') kind = '学割';
		else if (d.id === 'early-bird') kind = '初回購入割引';
		else if (d.id === 'early-access') {
			const stage = (Object.keys(STAGE_LABELS) as (keyof typeof STAGE_LABELS)[]).find((key) =>
				d.label.includes(` ${STAGE_LABELS[key]} Discount`)
			);
			kind = stage ? `${STAGE_LABELS_JA[stage]}割引` : '割引';
		}
		return `${kind}（${pct}%）${whose}`;
	}

	// A typeface shown for review on a deployment whose Stripe key is live: the
	// whole flow is there to look at, the payment is not (the server says no too).
	const isPreview = $derived(orderPackages.some((pkg) => pkg.preview));
	const checkoutLocked = $derived((isPreview && data.previewLocked) || data.salesClosed);

	let submitting = $state(false);
	const missing = $derived(
		[
			!eula && { en: 'Accept the EULA', ja: 'EULAに同意してください' },
			orderPackages.length === 0 && { en: 'Choose a typeface', ja: '書体を選んでください' },
			orderPackages.length > 0 &&
				lines.length === 0 && {
				en: 'Choose at least one style',
				ja: 'スタイルを1つ以上選んでください'
			},
			isCustomQuote && {
				en: 'Above 100 people, contact us for a quote',
				ja: '100名を超える場合は、お問い合わせのうえお見積もりをご依頼ください'
			}
		].filter(Boolean) as Translated[]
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

	// The tab title is English in every language (2026-12-11 — "タイトルは英語共通").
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
			content={tr({
				en: `Buy a license for ${selectedPackage?.label ?? 'a typeface'}: one license per organisation size, with your logo, website and social media added as you need them.`,
				ja: `${selectedPackage?.label ?? '書体'}のライセンスを購入できます。組織の規模ごとに1つのライセンスで、ロゴ、Webサイト、SNSなどの用途は必要に応じて追加できます。`
			})}
		/>
	{:else}
		<!-- Generic while closed: the default package here is a typeface that isn't
		     shown on the site, so its name stays off the COMING SOON page. -->
		<title>Buy — Paradise Type</title>
		<meta
			name="description"
			content={tr({
				en: 'Licences go on sale soon.',
				ja: 'ライセンスはまもなく販売を開始します。'
			})}
		/>
	{/if}
</svelte:head>

{#snippet help(text: string)}
	<span class="Help">
		<button type="button" class="Help__btn" aria-label={tr({ en: 'What this covers', ja: '対象の説明' })}
			>?</button
		>
		<span class="Help__tip" role="tooltip">{text}</span>
	</span>
{/snippet}

{#snippet toppingRows(topping: ToppingDef, nested: boolean)}
			{@const on = uses[topping.id] !== undefined}
			<li class="Item" class:Item--nested={nested} class:is-off={!on}>
				<span class="Item__who">
					<button
						type="button"
						class="Item__lead"
						aria-pressed={on}
						onclick={() => toggleTopping(topping)}
					>
						<span class="Dot" class:is-on={on} aria-hidden="true"></span>
						<span class="Item__name"><T en={topping.label} ja={topping.labelJa} /></span>
					</button>
					{@render help(tr({ en: topping.blurb, ja: topping.blurbJa }))}
				</span>
				<span class="Item__volume">
					{#if on && topping.options.length > 1}
						<select
							class="Mini"
							aria-label={tr({
								en: `${topping.label} volume`,
								ja: `${topping.labelJa}の利用規模`
							})}
							bind:value={uses[topping.id]}
						>
							{#each topping.options as option (option.id)}
								<option value={option.id}
									>{tr({ en: option.label, ja: option.labelJa })}</option
								>
							{/each}
						</select>
					{:else}
						<T en={topping.options[0].label} ja={topping.options[0].labelJa} />
					{/if}
				</span>
				<span class="Item__price">
					{#if topping.id === 'logo' && on}
						<button
							type="button"
							class="Item__x"
							aria-label={tr({ en: 'Remove Logo', ja: 'ロゴを外す' })}
							onclick={() => toggleTopping(topping)}>×</button
						>
					{/if}
				</span>
			{#if on && topping.includes}
				<ul class="Item__includes">
					{#each topping.includes as inc (inc.label)}
						<li><T en={inc.label} ja={inc.labelJa} /></li>
					{/each}
				</ul>
			{/if}
			</li>
			{#if topping.id === 'web' && on}
				<!-- The Web license's domains -->
				<li class="Domains">
					<span class="Field__row">
						<input
							class="Field__input"
							type="text"
							inputmode="url"
							placeholder={tr({
								en: 'Register your website — https://',
								ja: 'Webサイトを登録 — https://'
							})}
							aria-label={tr({
								en: 'Register your website',
								ja: 'Webサイトを登録'
							})}
							bind:value={domainDraft}
							onkeydown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault();
									addDomain();
								}
							}}
						/>
						<button type="button" class="Field__add" onclick={addDomain}
							><T en="Add" ja="追加" /></button
						>
					</span>
					{#if domainError}<p class="Info Info--error">
							<T en={domainError} ja={DOMAIN_ERROR_JA} />
						</p>{/if}
					{#if domains.length > 0}
						<ul class="Domains__list">
							{#each domains as host (host)}
								<li>
									{host}
									<button
										type="button"
										aria-label={tr({ en: `Remove ${host}`, ja: `${host}を削除` })}
										onclick={() => (domains = domains.filter((d) => d !== host))}
										>×</button
									>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="Info">
							<T
								en="You can also register it later."
								ja="あとから登録することもできます。"
							/>
						</p>
					{/if}
				</li>
			{/if}
{/snippet}


{#snippet priceCell(pkg: FlatPackage, ids: string[], row: boolean)}
	{@const cell = cellFor(pkg, ids, row)}
	<span class="Option__price">
		{#if cell.was}<s class="Option__was">{cell.was.was}</s>{' '}{/if}{formatPrice(cell.price)}
		{#if cell.was}<span class="Option__off">−{cell.was.off}%</span>{/if}
	</span>
{/snippet}

<main class="Buy">
	{#if data.checkoutOpen}
		<h1 class="sr-only">Buy</h1>
		<div class="Buy__grid">
			<!-- ── Left: the license ── -->
			<div class="Buy__license">
				<!-- 1 — The size: picked from a list; nothing else shows until it is. -->
				<section class="Block" aria-label={tr({ en: 'Company size', ja: '会社の規模' })}>
					<h2 class="Block__title"><T en="Company Size" ja="会社の規模" /></h2>
					<ul
						class="List"
						role="radiogroup"
						aria-label={tr({ en: 'Company size', ja: '会社の規模' })}
					>
						{#each TIER_DEFS.filter((d) => d.index !== 1 || showSolo || tier === 1) as t (t.index)}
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
										><T
											en={t.index === 7
												? 'Over 100 people'
												: t.index === 1
													? t.label
													: `${t.label} people`}
											ja={t.labelJa}
										/></span
									>
								</button>
							</li>
						{/each}
					</ul>
					{#if !showSolo && tier !== 1}
						<button type="button" class="Solo" onclick={() => (showSolo = true)}
							><T en="Are you a student or freelance?" ja="学生・フリーランスの方はこちら" /></button
						>
					{/if}
				</section>

				{#if tier !== null && isCustomQuote}
					<p class="Buy__note">
						<span class="i18n"
							><span lang="en"
								>Let’s make a custom plan — please <a href={resolve('/contact')}>contact us</a
								>.</span
							><span lang="ja"
								>カスタムプランをご用意します。<a href={resolve('/contact')}>お問い合わせ</a
								>ください。</span
							></span
						>
					</p>
				{:else if tier !== null}
					<!-- 2 — The toppings, one compact list: name, volume at the right. -->
					<section
						class="Block"
						aria-label={tr({ en: 'Custom Your License', ja: 'ライセンスをカスタム' })}
					>
						<h2 class="Block__title">
							<T en="Custom Your License" ja="ライセンスをカスタム" />
						</h2>
						<ul class="List">
							<!-- Desktop is the license itself: always in, nothing added. -->
							<li class="Item">
								<span class="Item__who">
									<span class="Item__lead Item__lead--fixed">
										<span class="Dot is-on" aria-hidden="true"></span>
										<span class="Item__name"><T en="Desktop" ja="デスクトップ" /></span>
									</span>
									{@render help(
										tr({
											en: 'Ordinary design work on your own computers — print, packaging, signage, presentations, PDF. Always included.',
											ja: 'お使いのパソコンでの通常のデザイン制作（印刷物、パッケージ、サイン、プレゼン資料、PDF）。標準で含まれます。'
										})
									)}
								</span>
								<span class="Item__volume"><T en="Included" ja="標準で含む" /></span>
								<span class="Item__price"></span>
							</li>
							{#if hasToppings}
								{#each TOPPING_ROWS as row (row.key)}
									{#if row.kind === 'topping'}
										{@render toppingRows(row.topping, false)}
									{:else}
										{@const n = row.members.filter((m) => uses[m.id] !== undefined).length}
										{@const open = openGroups.includes(row.key)}
										<li class="Item" class:is-off={n === 0}>
											<span class="Item__who">
												<button
													type="button"
													class="Item__lead"
													aria-expanded={open}
													onclick={() =>
														(openGroups = open
															? openGroups.filter((k) => k !== row.key)
															: [...openGroups, row.key])}
												>
													<span class="Fold" aria-hidden="true">{open ? '−' : '+'}</span>
													<span class="Item__name"><T en={row.label} ja={row.labelJa} /></span>
												</button>
												{@render help(tr({ en: row.blurb, ja: row.blurbJa }))}
											</span>
											<span class="Item__volume">
												{#if n > 0}
													<T en={`${n} added`} ja={`${n}件を追加`} />
												{:else}
													{row.members.map((m) => m.label).join(', ')}
												{/if}
											</span>
											<span class="Item__price"></span>
										</li>
										{#if open}
											{#each row.members as member (member.id)}
												{@render toppingRows(member, true)}
											{/each}
										{/if}
									{/if}
								{/each}
							{/if}
						</ul>
					</section>
				{/if}
			</div>

			<!-- ── Right: the cart ── -->
			<aside
				class="Cart"
				aria-label={tr({ en: 'Cart', ja: 'カート' })}
				data-lenis-prevent={isWide ? '' : undefined}
			>
				<!-- Styles: the typefaces as boxes side by side — grey until added, one
				     viewed at a time, its prices sliding in from the side it sits on. -->
				<section
					class="Pricing"
					data-tone="paper"
					aria-label={tr({ en: 'Styles', ja: 'スタイル' })}
				>
					<ul class="Boxes" aria-label={tr({ en: 'Typefaces', ja: '書体' })}>
						{#each banners as { tf, pkg } (tf.slug)}
							{@const on = pkg !== null && selectedIds.includes(pkg.id)}
							{@const viewing = pkg !== null && viewedId === pkg.id}
							<li class="Box" class:is-on={on} class:is-viewed={viewing} class:is-soon={pkg === null}>
								<button
									type="button"
									class="Box__tile"
									disabled={pkg === null}
									aria-pressed={viewing}
									style="--type-font: '{tf.fontFamily}';"
									onclick={() => pkg && view(pkg)}
								>
									{displayNameAsSet(tf)}
									{#if pkg === null}<small><T en="Coming soon" ja="近日発売" /></small>{/if}
								</button>
								{#if on && pkg}
									<button
										type="button"
										class="Box__remove"
										aria-label={tr({ en: `Remove ${tf.name}`, ja: `${tf.name}を削除` })}
										onclick={() => removeTypeface(pkg)}>×</button
									>
								{/if}
							</li>
						{/each}
					</ul>

					{#if tier === null}
						<p class="Cart__hint">
							<T
								en="Choose your company size to see the prices."
								ja="会社の規模を選ぶと、価格が表示されます。"
							/>
						</p>
					{:else if isCustomQuote}
						<p class="Cart__hint">
							<T
								en="Let’s make a custom plan — please contact us."
								ja="カスタムプランをご用意します。お問い合わせください。"
							/>
						</p>
					{:else if viewedPkg}
						{#key viewedPkg.id}
							{@const pkg = viewedPkg}
							{@const toCome = unavailableStyles(pkg)}
							{@const pairs = pairsOf(pkg)}
							<div class="Face" in:fly={{ x: slide * 48, duration: 260 }}>
								<header class="Face__head">
									{#if selectedIds.includes(pkg.id)}
										<button type="button" class="Face__remove" onclick={() => removeTypeface(pkg)}
											><T en="Remove from cart" ja="カートから外す" /></button
										>
									{:else}
										<button type="button" class="Face__add" onclick={() => addTypeface(pkg)}
											><T en="Add to cart" ja="カートに追加" /></button
										>
									{/if}
								</header>
							{#if stageFactor(pkg) < 1}
								<p class="Face__stage">
									<T
										en={`${STAGE_LABELS[packageStage(pkg)]}${pkg.version ? ` v${pkg.version}` : ''} — not finished yet, so it costs less; the price rises as it is completed, and every update is yours.`}
										ja={`${STAGE_LABELS_JA[packageStage(pkg)]}${pkg.version ? ` v${pkg.version}` : ''} — 制作途中のため割安です。完成に近づくにつれて価格が上がります。アップデートはすべて受け取れます。`}
									/>
								</p>
							{/if}

							<h3 class="Face__group"><T en="Packages" /></h3>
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
										><T
											en={`${allStyles(pkg).length} styles${toCome.length > 0 ? `, ${toCome.length} still to come` : ''} · ${COMPLETE_EXTRA}`}
											ja={`${allStyles(pkg).length}スタイル${toCome.length > 0 ? `（うち${toCome.length}スタイルは今後追加）` : ''} · ${COMPLETE_EXTRA_JA}`}
										/></span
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
										>Essentials<span class="Option__sub"
											><T
												en={`${essentials.length} styles`}
												ja={`${essentials.length}スタイル`}
											/></span
										></span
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
								<h3 class="Face__group"><T en="Pairs" /></h3>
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

							<h3 class="Face__group"><T en="Single Styles" /></h3>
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
									{#if soon}<span class="Option__price"
											><T en="With Complete" ja="Complete Familyに含む" /></span
										>{:else}{@render priceCell(pkg, [id], true)}{/if}
								</button>
							{/each}
							</div>
						{/key}
					{/if}
				</section>

				<!-- Your cart: what is in it and what it costs. -->
				<section
					class="Yours"
					data-tone="ink"
					aria-label={tr({ en: 'Your Cart', ja: 'カート' })}
				>
					<h2 class="Yours__title"><T en="Your Cart" ja="カート" /></h2>

					{#if tier === null || isCustomQuote}
						<p class="Cart__hint">
							<T
								en={isCustomQuote
									? 'Let’s make a custom plan — please contact us.'
									: 'Choose your company size to see the prices.'}
								ja={isCustomQuote
									? 'カスタムプランをご用意します。お問い合わせください。'
									: '会社の規模を選ぶと、価格が表示されます。'}
							/>
						</p>
					{:else if orderPackages.length === 0}
						<p class="Cart__hint">
							<T en="Add a typeface to your cart." ja="書体をカートに追加してください。" />
						</p>
					{:else}
					<section class="Total" aria-live="polite">
						{#if order && order.items.length > 0}
							<div class="Total__row">
								<span><T en="Subtotal" ja="小計" /></span><span>{formatPrice(order.subtotal)}</span>
							</div>
							{#each order.discounts as d (d.id + d.label)}
								<div class="Total__row Total__row--mute">
									<span><T en={d.label} ja={discountLabelJa(d)} /></span><span
										>−{formatPrice(d.amount)}</span
									>
								</div>
							{/each}
						{/if}

						<ul class="Summary">
							<li><T en={sizeLabel} ja={sizeLabelJa} /></li>
							{#if hasToppings}
								{#each usesList as use (use.topping)}
									{@const topping = TOPPINGS.find((t) => t.id === use.topping)}
									{@const where =
										use.topping === 'web' && domains.length > 0 ? ` — ${domains.join(', ')}` : ''}
									<li>
										<T
											en={`${topping?.label ?? ''}${where}`}
											ja={`${topping?.labelJa ?? ''}${where}`}
										/>
									</li>
								{/each}
							{/if}
							{#each lines as line (line.pkg.id)}
								<li>
									<T
										en={`${line.pkg.label} (${
											isComplete(line.pkg)
												? 'Complete'
												: `${line.styles.length} style${line.styles.length === 1 ? '' : 's'}`
										})`}
										ja={`${line.pkg.label}（${
											isComplete(line.pkg) ? 'Complete' : `${line.styles.length}スタイル`
										}）`}
									/>
								</li>
							{/each}
						</ul>

						<label class="Eula">
							<input type="checkbox" bind:checked={eula} />
							<span class="i18n"
								><span lang="en"
									>By completing your purchase, you agree to the <a href={resolve('/legal/eula')}
										>EULA</a
									>.</span
								><span lang="ja"
									>購入を完了することで、<a href={resolve('/legal/eula')}>EULA（使用許諾契約）</a
									>に同意したものとします。</span
								></span
							>
						</label>

						<div class="Total__row Total__row--total">
							<span class="i18n"
								><span lang="en">Total <small>(incl. VAT)</small></span><span lang="ja"
									>合計<small>（税込）</small></span
								></span
							>
							<span>{order ? formatPrice(order.total) : '—'}</span>
						</div>

						{#if form?.message}<p class="Total__error" role="alert">
								<T en={form.message} ja={form.messageJa} />
							</p>{/if}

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
								{#if checkoutLocked}
									<T en="Checkout opens with the sale" ja="販売開始後に購入できます" />
								{:else if submitting}
									<T en="Redirecting…" ja="移動しています…" />
								{:else}
									<T en="Checkout" ja="購入手続きへ" />
								{/if}
							</button>
						</form>
						{#if missing.length > 0 && !checkoutLocked}
							<p class="Total__hint">
								<T
									en={missing.map((m) => m.en).join(' · ')}
									ja={missing.map((m) => m.ja ?? m.en).join(' · ')}
								/>
							</p>
						{/if}
					</section>
					{/if}
				</section>
			</aside>
		</div>
	{:else}
		<!-- Checkout closed (no Stripe key on this deployment yet): nothing to fill
		     in, nothing to submit — the checkout action stays refused server-side
		     too (it answers 503 without a key). -->
		<PageSection
			title="Buy"
			as="h1"
			subtitle={tr({ en: 'Coming soon.', ja: '近日発売' })}
			full
		>
			{#snippet intro()}
				<p>
					<T en="Licences go on sale soon." ja="ライセンスはまもなく販売を開始します。" />
				</p>
			{/snippet}
			<p class="i18n">
				<span lang="en">For licensing questions, <a href={resolve('/contact')}>contact us</a>.</span
				><span lang="ja"
					>ライセンスに関するご質問は、<a href={resolve('/contact')}>お問い合わせ</a
					>ください。</span
				>
			</p>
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

	/* ── The typefaces: white boxes side by side, grey until they are in the cart.
	   A click shows that typeface's prices; the × on one in the cart takes it out. ── */
	.Boxes {
		display: flex;
		gap: 8px;
		margin: 0 0 24px;
		padding: 0;
		list-style: none;
		overflow-x: auto;
		scrollbar-width: none;
	}

	.Boxes::-webkit-scrollbar {
		display: none;
	}

	.Box {
		position: relative;
		flex: 0 0 auto;
		padding: 0;
	}

	.Box__tile {
		display: flex;
		align-items: baseline;
		gap: 10px;
		padding: 10px 18px;
		border: 1px solid transparent;
		border-radius: var(--radius-button);
		background: #fff;
		font: inherit;
		font-family: var(--type-font), 'Norma', sans-serif !important;
		font-size: 20px;
		line-height: 1.1;
		white-space: nowrap;
		cursor: pointer;
		/* Not in the cart: greyed out. */
		color: rgba(0, 0, 0, 0.32) !important;
		transition: color 0.15s;
	}

	.Box__tile small {
		font-family: 'Norma', sans-serif !important;
		font-size: 11px;
	}

	.Box.is-on .Box__tile {
		color: #000 !important;
		/* Room for the ×. */
		padding-right: 40px;
	}

	.Box__tile:hover:not(:disabled) {
		color: rgba(0, 0, 0, 0.7) !important;
	}

	.Box.is-on .Box__tile:hover {
		color: #000 !important;
	}

	/* The one whose prices are showing. */
	.Box.is-viewed .Box__tile {
		border-color: #000;
	}

	.Box.is-soon .Box__tile {
		cursor: default;
	}

	.Box__remove {
		position: absolute;
		top: 50%;
		right: 10px;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 22px;
		height: 22px;
		margin-top: -11px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: #000;
		color: #fff !important;
		font: inherit;
		font-size: 15px;
		line-height: 1;
		cursor: pointer;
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
		margin-bottom: 28px;
	}

	.Block__title {
		margin: 0 0 6px;
		font-size: 18px;
		line-height: 1.3;
		font-weight: var(--fw-regular);
		font-variation-settings: 'wght' var(--fw-regular);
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
		padding: 5px 0;
		border-bottom: var(--border-line);
	}

	/* A size: the whole row is the radio. */
	/* What a grouped row covers, under it once it is on. */
	.Fold {
		display: inline-block;
		width: 14px;
		text-align: center;
		color: var(--color-text-mute);
	}

	.Item--nested .Item__lead {
		padding-left: 26px;
	}

	.Item__includes {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		gap: 2px 14px;
		margin: 0;
		padding: 2px 0 4px 26px;
		list-style: none;
		color: var(--color-text-mute);
		font-size: 13px;
	}

	/* The way to SS: there, but out of the way. */
	.Solo {
		display: block;
		margin-top: 8px;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: 13px;
		text-decoration: underline;
		text-underline-offset: 3px;
		opacity: 0.3;
		cursor: pointer;
	}

	.Solo:hover,
	.Solo:focus-visible {
		opacity: 0.7;
	}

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
		font-size: 14px;
		text-align: left;
		cursor: pointer;
	}

	.Item__lead--fixed {
		cursor: default;
	}

	/* The name and its small ? side by side. */
	.Item__who {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
	}

	/* A restrained ?: what the row covers shows on hover, focus or a tap. */
	.Help {
		position: relative;
		display: inline-flex;
	}

	.Help__btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 15px;
		height: 15px;
		padding: 0;
		border: 1px solid currentColor;
		border-radius: 50%;
		background: transparent;
		color: var(--color-text-mute) !important;
		font: inherit;
		font-size: 9px;
		line-height: 1;
		cursor: help;
		opacity: 0.7;
	}

	.Help__tip {
		position: absolute;
		z-index: 6;
		left: -8px;
		top: calc(100% + 6px);
		width: min(260px, 72vw);
		padding: 8px 10px;
		border-radius: 8px;
		background: #000;
		color: #fff !important;
		font-size: 12px;
		line-height: 1.45;
		pointer-events: none;
		visibility: hidden;
		opacity: 0;
		transition: opacity 0.12s;
	}

	.Help:hover .Help__tip,
	.Help:focus-within .Help__tip {
		visibility: visible;
		opacity: 1;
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

	/* The logo's way off: there, but easy to miss. */
	.Item__x {
		padding: 0 2px;
		border: 0;
		background: transparent;
		color: var(--color-text-mute) !important;
		font: inherit;
		font-size: 14px;
		line-height: 1;
		opacity: 0.35;
		cursor: pointer;
	}

	.Item__x:hover,
	.Item__x:focus-visible {
		opacity: 0.9;
	}

	.Item.is-off .Item__price {
		color: var(--color-text-mute) !important;
	}

	@media (max-width: 767.98px) {
		/* One line to a row, to keep the list short: the name, its volume (cut with
		   an ellipsis if it must be) and the price. */
		.Item:not(.Item--pick) {
			grid-template-columns: auto minmax(0, 1fr) 54px;
			gap: 4px 8px;
		}

		.Item:not(.Item--pick) .Item__volume {
			min-width: 0;
			overflow: hidden;
			font-size: 12px;
			white-space: nowrap;
			text-overflow: ellipsis;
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
	/* The right column: the prices on grey above, the cart on black below. */
	.Cart {
		margin: 0 var(--padding) var(--padding);
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.Pricing,
	.Yours {
		padding: 28px 20px 40px;
		border-radius: 30px;
	}

	/* The price tables' ground: orange (2026-12-12, at the user's request —
	   "上の価格表の背景色を、EF552B"). */
	.Pricing {
		background: #ef552b;
		color: #000;
		--mute: rgba(0, 0, 0, 0.6);
		--rule: rgba(0, 0, 0, 0.2);
		--dot-inner: #fff;
	}

	/* The violet of the home page's opening (--opening-ground, HomeTop.svelte), at
	   the user's request — "Cartの背景色、OPアニメーションの背景色にして". */
	.Yours {
		background: #4640a0;
		color: #fff;
		--mute: rgba(255, 255, 255, 0.55);
		--rule: rgba(255, 255, 255, 0.25);
	}

	@media (min-width: 1060px) {
		.Cart {
			position: sticky;
			top: 0;
			height: 100vh;
			/* Up under the header: no blank band above the grey. */
			margin: calc(-1 * var(--masthead-h)) 0 0;
			gap: 0;
			overflow-y: auto;
			overscroll-behavior: contain;
			box-sizing: border-box;
		}

		.Pricing,
		.Yours {
			border-radius: 0;
			padding-inline: 32px;
		}

		.Pricing {
			padding-top: 80px;
		}
	}

	.Cart__hint {
		margin: 0;
		font-size: 14px;
		line-height: 1.5;
		color: var(--mute) !important;
	}

	.Yours__title {
		margin: 0 0 20px;
		padding-bottom: 14px;
		border-bottom: 1px solid #fff;
		font-size: 18px;
		font-weight: var(--fw-regular);
		font-variation-settings: 'wght' var(--fw-regular);
	}

	/* base.css pads every <section> with the page inset; the cart has its own. */
	.Face {
		padding: 0;
	}

	.Face {
		margin-bottom: 28px;
	}

	.Face__head {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 12px;
		margin-bottom: 10px;
	}

	.Face__add {
		padding: 6px 16px;
		border: 0;
		border-radius: var(--radius-button);
		background: #000;
		color: #fff !important;
		font: inherit;
		font-size: 13px;
		cursor: pointer;
	}

	.Face__remove {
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
		font-weight: var(--fw-regular);
		font-variation-settings: 'wght' var(--fw-regular);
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
		background: rgba(0, 0, 0, 0.1);
	}

	.Option:not(.is-on):not(:disabled):hover {
		background: rgba(0, 0, 0, 0.05);
	}

	.Option:disabled {
		cursor: default;
	}

	.Option .Dot {
		margin-top: 3px;
	}

	/* On the grey: black, with a white dot inside when on. */
	.Pricing .Dot {
		border-color: #000;
		--dot-inner: #fff;
	}

	.Pricing .Dot.is-on {
		background: #000;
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

	.Total {
		margin: 0;
		padding: 0;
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
