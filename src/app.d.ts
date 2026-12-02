/// <reference types="vite-plugin-pwa/client" />
/// <reference types="vite-plugin-pwa/info" />

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// The one Cloudflare binding: the delivery bucket (R2) — the buyers' orders
		// and the paid font files. Absent until it is created and bound (see
		// docs/DELIVERY.md); the shop then delivers by hand, as before.
		interface Platform {
			env?: { DELIVERY?: import('$lib/server/fulfilment/store').R2Like };
		}
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
	}
}

export {};
