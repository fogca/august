// POST /api/stripe/webhook — Stripe calls this; see $lib/server/stripe-webhook.ts.
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import { handleStripeWebhook } from '$lib/server/stripe-webhook';
import { getStore } from '$lib/server/fulfilment/store';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, platform }) =>
	handleStripeWebhook(request, env, { dev, store: await getStore(platform, dev) });
