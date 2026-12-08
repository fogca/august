// Draws one piece of artwork: window.__draw(brand, name) resolves to a PNG data URL.
import { loadFonts, Sheet } from '../type';
import { ART, ART_FONTS } from './art';

declare global {
	interface Window {
		__draw: (brand: string, name: string) => string;
		__names: (brand: string) => string[];
		__ready: Promise<void>;
	}
}

window.__ready = loadFonts();
window.__names = (brand) => Object.keys(ART[brand]());
window.__draw = (brand, name) => {
	const p = ART[brand]()[name];
	const h = (100 * p.h) / p.w;
	const sheet = new Sheet(100, h, p.w / 100, p.bg, ART_FONTS[brand]);
	p.draw(sheet, h);
	return sheet.color.toDataURL('image/png');
};
