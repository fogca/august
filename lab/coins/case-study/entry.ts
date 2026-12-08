// The case study page's script: the font, then the coin to strike.
import { fontFromBytes } from '$lib/coins/svg.js';
import { mountStrike } from '$lib/coins/strike.js';

declare global {
	interface Window {
		PARADISE_FONT_B64: string;
	}
}

const root = document.getElementById('strike');
if (root) {
	const bin = atob(window.PARADISE_FONT_B64);
	const bytes = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
	fontFromBytes('PARADISE Sans Strike', bytes)
		.then((font) => mountStrike(root, { font }))
		.catch((e) => {
			root.textContent = `The coin could not be struck here: ${e?.message ?? e}`;
		});
}
