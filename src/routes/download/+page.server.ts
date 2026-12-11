// /download — "send me my links again": the buyer gives the address they bought
// with, and every order of that address is emailed to it. The answer is the same
// whether or not there are orders, so the form can't be used to find out who has
// bought.
import { fail } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import { getStore, hashEmail } from '$lib/server/fulfilment/store';
import { sendLinksMail } from '$lib/server/fulfilment/mail';
import type { Actions } from './$types';

const MAX_EMAIL_LENGTH = 254;

export const actions: Actions = {
	default: async ({ request, platform, url }) => {
		const email = String((await request.formData()).get('email') ?? '')
			.trim()
			.slice(0, MAX_EMAIL_LENGTH);
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			return fail(400, {
				message: 'Please enter the email address you bought with.',
				messageJa: 'ご購入時のメールアドレスを入力してください。'
			});
		}
		const store = await getStore(platform, dev);
		if (store) {
			const tokens = await store.tokensForEmail(await hashEmail(email));
			const records = (await Promise.all(tokens.map((t) => store.getOrder(t)))).filter(
				(r): r is NonNullable<typeof r> => r !== null
			);
			if (records.length > 0) await sendLinksMail(email, records, url.origin, env, dev);
		}
		return { sent: true };
	}
};
