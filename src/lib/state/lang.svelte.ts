// Global display language for trilingual content. A [data-lang] attribute on
// <html> (set in +layout.svelte, and pre-set by an inline script in app.html to
// avoid a flash) drives the show/hide CSS on pages that carry EN/FR copy.
// An explicit choice is persisted per browsing session (sessionStorage) — it
// carries across navigation and resets when the tab is closed. Absent that,
// restore() falls back to the browser's own language, the same detection
// app.html's pre-paint script uses, so the two agree and hydration doesn't flip
// it back.
//
// Ported from the OTIF site's lang store; extended from an EN/DA pair to
// EN/FR/DA 2026-09 (Header now shows all three as separate buttons rather
// than one cycling toggle, so `set()` is the only mutator now — the old
// binary toggle() doesn't generalise to three options and has been removed).
//
// Extended again 2026-09 to DE/ES/CH (buttons only, at the user's explicit
// choice — no site copy had been translated into these). DA and CH were
// both dropped again shortly after (2026-09, at the user's request,
// "言語DA CHは削除で") — DA had real translated copy behind it (now removed
// from every page that carried it), CH never did (it stood for
// Switzerland, not a language, and had always just fallen through to
// English). Header and Footer show the exact same four codes now — EN, FR,
// DE, ES — rather than Header showing a smaller subset of Footer's list;
// there's a single list (LANG_OPTIONS) for both to share, not two.
// Extended again 2026-09 to DE/ES/CH (buttons only, at the user's explicit
// choice — no site copy had been translated into these). DA and CH were
// both dropped again shortly after (2026-09, at the user's request,
// "言語DA CHは削除で"). 2026-10 (at the user's request, "言語はEN FR JAの3つに
// 絞っていい"): DE and ES dropped too, and JA added — a button only, like DE
// and ES were: no site copy is translated into Japanese yet, so choosing it
// shows the English. Header and Footer share the one list (LANG_OPTIONS).
export type Lang = 'en' | 'fr' | 'ja';
export type LangOption = { code: Lang; label: string; name: string };

/** Japanese is translated across the site (2026-12-11) but not offered: no JA
 *  button and no detection (the same day, at the user's choice — "jaなしでいい
 *  かもね"). Set true to bring it back; app.html's pre-paint script must then
 *  accept and detect 'ja' again too. The Legal Notice shows its Japanese
 *  regardless. */
export const JA_ENABLED = false;

const JA_OPTION: LangOption = { code: 'ja', label: 'JA', name: '日本語' };

// The set Header and Footer show.
export const LANG_OPTIONS: LangOption[] = [
	{ code: 'en', label: 'EN', name: 'English' },
	{ code: 'fr', label: 'FR', name: 'Français' },
	...(JA_ENABLED ? [JA_OPTION] : [])
];

const ALL_LANGS: readonly Lang[] = LANG_OPTIONS.map((l) => l.code);
const STORAGE_KEY = 'august-lang';

class LangState {
	current = $state<Lang>('en');

	/** Read the session's saved language, falling back to the browser's own
	 *  language when there's no explicit choice yet this session. Call once,
	 *  client-only. */
	restore() {
		if (typeof sessionStorage === 'undefined') return;
		const saved = sessionStorage.getItem(STORAGE_KEY);
		if ((ALL_LANGS as string[]).includes(saved ?? '')) {
			this.current = saved as Lang;
			return;
		}
		// Passive detection, not a user choice — deliberately not written to
		// sessionStorage, so a later change in the browser's own language still
		// takes effect. Only for codes with a real translation behind them.
		const browserLang = typeof navigator !== 'undefined' ? navigator.language?.toLowerCase() : '';
		if (browserLang?.startsWith('fr')) this.current = 'fr';
		// Japanese since the site was translated (2026-12-11).
		else if (JA_ENABLED && browserLang?.startsWith('ja')) this.current = 'ja';
	}

	set(next: Lang) {
		if (next === this.current) return;
		this.current = next;
		if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(STORAGE_KEY, next);
	}
}

export const lang = new LangState();

/** A string in each language the site has; English is the fallback. */
export interface Translated {
	en: string;
	fr?: string;
	ja?: string;
}

/** The current language's version of a string, for places the .i18n markup
 *  can't reach — attributes (alt, aria-label, placeholder) and <title>/meta.
 *  Reactive in templates (it reads lang.current). Markup should use the T
 *  component, which paints the right language before hydration. */
export function t(text: Translated): string {
	return text[lang.current] ?? text.en;
}
