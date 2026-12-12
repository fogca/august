// /buy server actions — Stripe Checkout
//
// The client form only declares WHAT is being bought (license kind + tier +
// educational flag). All prices are recomputed server-side from
// $lib/data/pricing so a tampered form cannot change the charge.
//
// Env: STRIPE_SECRET_KEY (see .env.example). Without it the action falls back
// to the pre-Stripe stub redirect so local dev keeps working.
import { redirect, fail } from '@sveltejs/kit';
import Stripe from 'stripe';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import type { Actions, PageServerLoad } from './$types';
import {
	buildOrder,
	describeUses,
	orderProductName,
	orderStylesSummary
} from '$lib/server/checkout-order';
import { encodeFulfilmentMeta } from '$lib/server/fulfilment/order';
import { getFlatPackages, getPackage, getTierLabel, type TypefaceSlug } from '$lib/data/pricing';
import { getTypeface, isListed } from '$lib/data/typefaces';
import {
	checkoutFeatureParams,
	isCheckoutOpen,
	isLiveStripeKey,
	priceTaxBehavior
} from '$lib/server/stripe-options';

// EUR only — Stripe expects minor units (cents).
function toStripeAmount(amount: number): number {
	return Math.round(amount * 100);
}

// Closed until a Stripe key is configured (see isCheckoutOpen): the page then
// shows COMING SOON rather than a flow that could only end in a 503 at checkout.
// previewLocked: the key would take real money, so a typeface shown for review
// (PackageDef.preview) can't be checked out here — see PREVIEW_MESSAGE.
// A typeface shown for review (PackageDef.preview) opens the page even with no
// key (2026-12-02, at the user's request — "一旦購入ページにアクセスできるように"): it
// can be looked at, never paid for — with no key the action refuses (503), and
// previewLocked says so on the page.
export const load: PageServerLoad = ({ url }) => {
	const font = url.searchParams.get('font') ?? '';
	const pkg = getPackage(font as TypefaceSlug, `${font}-complete`);
	const preview = pkg?.preview === true;
	const open = isCheckoutOpen(env, dev);
	// A listed typeface opens the licence page even with no Stripe key
	// (2026-12-12, at the user's request — "買おうとすると、これまでのライセンス
	// とかのページに行かない"): it can be looked at, and `salesClosed` turns the
	// button into "Checkout opens with the sale". The action still refuses
	// without a key (503), so nothing can be paid.
	const face = getTypeface(font);
	// The Buy link alone (no ?font=) opens it too: the banners add the typefaces.
	const listed = font === '' || (Boolean(pkg) && face !== undefined && isListed(face));
	return {
		checkoutOpen: open || preview || listed,
		previewLocked: isLiveStripeKey(env) || !open,
		salesClosed: !open
	};
};

const PREVIEW_MESSAGE = 'This typeface is shown for review — checkout opens when the sale does.';
const PREVIEW_MESSAGE_JA =
	'この書体は確認用に公開しています。購入は販売開始後にできるようになります。';

// The order check's refusals (see $lib/server/checkout-order), in Japanese for
// the page (messageJa beside message). An unknown one stays English.
const ORDER_MESSAGES_JA: Record<string, string> = {
	'Invalid license selection.': 'ライセンスの選択内容が正しくありません。',
	'Invalid style selection.': 'スタイルの選択内容が正しくありません。',
	'This scale requires a custom quote — please contact us.':
		'この規模ではお見積もりが必要です。お問い合わせください。',
	'Please accept the EULA to complete your purchase.':
		'購入を完了するには、EULAに同意してください。',
	'No license selected.': 'ライセンスが選択されていません。',
	'A style that is not drawn yet comes with the Complete Collection.':
		'まだ制作中のスタイルは、Complete Collectionに含まれます。',
	'Please select at least one style for each typeface.':
		'書体ごとに1つ以上のスタイルを選んでください。',
	'Please select at least one style.': 'スタイルを1つ以上選んでください。',
	'Please check the website domains.': 'Webサイトのドメインを確認してください。',
	'Invalid order total.': '注文金額が正しくありません。'
};

export const actions: Actions = {
	checkout: async ({ request, url, cookies }) => {
		// ── Parse, validate and price the order (server-side) ──
		// Only listed typefaces are for sale: a hidden or unlisted one's package
		// (Maxa, Humorist) can't be sent in by a hand-made form either.
		const saleable = getFlatPackages().filter((p) => {
			const tf = getTypeface(p.typefaceSlug);
			return tf !== undefined && isListed(tf);
		});
		const built = buildOrder(await request.formData(), saleable, cookies.get('tf_first30') === '1');
		if (!built.ok) {
			return fail(built.status, {
				message: built.message,
				messageJa: ORDER_MESSAGES_JA[built.message]
			});
		}
		const { order } = built;

		// A typeface shown for review can't be paid for with a live key.
		if (order.lines.some((line) => line.pkg.preview) && isLiveStripeKey(env)) {
			return fail(403, { message: PREVIEW_MESSAGE, messageJa: PREVIEW_MESSAGE_JA });
		}

		// ── Stripe Checkout Session ────────────────────────────
		const secretKey = env.STRIPE_SECRET_KEY;
		if (!secretKey) {
			// In production a missing key must NEVER fall through to a free
			// "success" — that would mark orders paid without charging. Only the
			// local dev stub is allowed to skip Stripe.
			if (!dev) {
				console.error('STRIPE_SECRET_KEY missing in production — refusing checkout.');
				return fail(503, {
					message: 'Checkout is temporarily unavailable. Please try again later.',
					messageJa:
						'現在、購入手続きを一時的にご利用いただけません。しばらくしてからもう一度お試しください。'
				});
			}
			console.warn('STRIPE_SECRET_KEY not set — dev stub, redirecting to success.');
			throw redirect(303, '/buy/success');
		}

		// createFetchHttpClient keeps the SDK compatible with Cloudflare Workers
		const stripe = new Stripe(secretKey, {
			httpClient: Stripe.createFetchHttpClient()
		});

		// Stripe caps metadata values at 500 chars — truncate defensively.
		const licensesSummary = order.descriptions.join(' / ').slice(0, 490);

		let session: Stripe.Checkout.Session;
		try {
			session = await stripe.checkout.sessions.create({
				mode: 'payment',
				line_items: [
					{
						quantity: 1,
						price_data: {
							currency: 'eur',
							unit_amount: toStripeAmount(order.total),
							...priceTaxBehavior(env),
							product_data: {
								name: orderProductName(order),
								description:
									`Licenses: ${licensesSummary}${order.isStudent ? ' · Educational' : ''}`.slice(
										0,
										900
									)
							}
						}
					}
				],
				metadata: {
					package: order.lines.map((l) => l.pkg.id).join(','),
					licenses: licensesSummary,
					educational: order.isStudent ? 'yes' : 'no',
					licensee_name: order.licenseeName,
					organisation_size:
						order.tierIndex && order.tierIndex > 1 ? getTierLabel(order.tierIndex) : '',
					// What to actually deliver — the Sales Receipt's fulfilment record,
					// not just a headcount tier, now that style count drives price.
					selected_styles: orderStylesSummary(order).slice(0, 490),
					// What to deliver, machine-readable: the download page is made from it.
					fulfilment: encodeFulfilmentMeta({
						p: Object.fromEntries(order.lines.map((l) => [l.pkg.id, l.styles])),
						web: order.uses.some((u) => u.topping === 'web')
					}),
					// The licence's toppings, the domains its Web topping is registered for and
					// the subcontractors the fonts are shared with — all part of the licence.
					uses: describeUses(order.uses).slice(0, 490),
					web_domains: order.webDomains.join(',').slice(0, 490),
					subcontractors: String(order.subcontractors)
				},
				success_url: `${url.origin}/buy/success?session_id={CHECKOUT_SESSION_ID}`,
				cancel_url: `${url.origin}/buy`,
				// A promotion-code field on Stripe's page (2026-12-02, the user's request);
				// the codes themselves are made in the Stripe dashboard.
				allow_promotion_codes: true,
				// Stripe Tax / invoices — each behind an env flag, see stripe-options.ts
				...checkoutFeatureParams(env)
			});
		} catch (err) {
			// Fails safe: no session, no charge. Keep the buyer on /buy with a message
			// instead of an unhandled 500.
			console.error('Stripe checkout session creation failed:', err);
			return fail(502, {
				message: 'Could not start checkout. Please try again in a moment — your selection is kept.',
				messageJa:
					'購入手続きを開始できませんでした。少し時間をおいてもう一度お試しください。選択内容はそのまま残っています。'
			});
		}

		if (!session.url) {
			return fail(500, {
				message: 'Could not start checkout. Please try again.',
				messageJa: '購入手続きを開始できませんでした。もう一度お試しください。'
			});
		}
		throw redirect(303, session.url);
	}
};
