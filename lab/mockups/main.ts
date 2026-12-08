// One picture at a time, chosen by the URL: /?brand=sans&scene=desk
import { BRANDS, type BrandName } from './brands';
import { SCENES, type SceneName } from './scenes';
import { shoot } from './studio';
import { loadFonts } from './type';

declare global {
	interface Window {
		__shot: Promise<string>;
	}
}

const params = new URLSearchParams(location.search);
const number = (key: string, fallback: number) => Number(params.get(key)) || fallback;

window.__shot = (async () => {
	await loadFonts();
	const brand = BRANDS[(params.get('brand') ?? 'sans') as BrandName]();
	const set = SCENES[(params.get('scene') ?? 'desk') as SceneName](brand);
	return shoot(
		document.getElementById('gl') as HTMLCanvasElement,
		set,
		number('w', 1200),
		number('h', 675),
		number('n', 48)
	);
})();
