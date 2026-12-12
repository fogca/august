import { describe, it, expect } from 'vitest';
import type { PackageDef } from '$lib/data/pricing';
import { buildOrder, orderProductName, orderStylesSummary } from './checkout-order';

const ALPHA: PackageDef = {
	id: 'alpha-complete',
	label: 'Alpha',
	detail: '4 weights',
	styles: ['10', '20', '30', '40'],
	essentials: ['10', '20'],
	baseEur: 30
};
const BETA: PackageDef = {
	id: 'beta-complete',
	label: 'Beta',
	detail: '2 weights',
	styles: ['40', '90'],
	baseEur: 30
};
// Sold with toppings, in early access, two of its four styles drawn.
const GAMMA: PackageDef = {
	id: 'gamma-complete',
	label: 'Gamma',
	detail: '4 styles',
	styles: ['10', '20', '30', '40'],
	availableStyles: ['10', '20'],
	defaultStyle: '10',
	essentials: ['10', '20'],
	stage: 'early',
	version: '0.3',
	licensing: 'toppings',
	baseEur: 30
};
const CATALOGUE = [ALPHA, BETA, GAMMA];

const TEAM = 2; // €80 a style
const STUDIO = 3; // €120 a style
const PRESET_USES = [
	{ topping: 'logo', option: 'logo-1' },
	{ topping: 'web', option: 'web-100k' },
	{ topping: 'social', option: 'social' }
];
const ALL_GAMMA = ['10', '20', '30', '40'];

interface Line {
	pkg: string;
	tier: number;
	styles: string[];
	kind?: string;
}

function form(lines: Line[], extra: Record<string, string> = {}): FormData {
	const data = new FormData();
	data.set('licensee_name', 'Acme Studio');
	data.set('eula', '1');
	for (const [k, v] of Object.entries(extra)) data.set(k, v);
	for (const line of lines) {
		data.append('item_kind', line.kind ?? 'tier');
		data.append('item_tier', String(line.tier));
		data.append('item_package', line.pkg);
		for (const s of line.styles) data.append('selected_style', `${line.pkg}:${s}`);
	}
	return data;
}

const gamma = (styles: string[], extra: Record<string, string> = {}) =>
	form([{ pkg: GAMMA.id, tier: TEAM, styles }], extra);
const withUses = (uses: unknown, extra: Record<string, string> = {}) => ({
	uses: JSON.stringify(uses),
	...extra
});

describe('buildOrder — one typeface', () => {
	it('prices tier × styles, with the full-set discount at every style', () => {
		const half = buildOrder(form([{ pkg: ALPHA.id, tier: TEAM, styles: ['10', '20'] }]), CATALOGUE);
		// 2 of 4 styles = its Essentials: 30% off €160, to the ten.
		expect(half.ok && half.order.total).toBe(110);
		const full = buildOrder(form([{ pkg: ALPHA.id, tier: TEAM, styles: ALL_GAMMA }]), CATALOGUE);
		// every style: 50% off €320.
		expect(full.ok && full.order.total).toBe(160);
	});

	it('names the product and the styles the way a single typeface always was', () => {
		const result = buildOrder(
			form([{ pkg: ALPHA.id, tier: TEAM, styles: ['10', '30'] }]),
			CATALOGUE
		);
		if (!result.ok) throw new Error(result.message);
		expect(orderProductName(result.order)).toBe('Alpha — 4 weights');
		expect(orderStylesSummary(result.order)).toBe('10,30');
		expect(result.order.descriptions).toEqual(['S (Up to 5) — 2 styles — Acme Studio']);
	});

	it('reads the form as it was before orders could hold several typefaces', () => {
		const data = form([]);
		data.append('item_kind', 'tier');
		data.append('item_tier', String(TEAM));
		data.append('item_package', ALPHA.id);
		data.append('selected_style', '10'); // no "<package>:" prefix
		data.append('selected_style', '20');
		const result = buildOrder(data, CATALOGUE);
		expect(result.ok && result.order.total).toBe(110);
	});

	it('counts a repeated style once', () => {
		const result = buildOrder(
			form([{ pkg: ALPHA.id, tier: TEAM, styles: ['10', '10', '10', '10'] }]),
			CATALOGUE
		);
		expect(result.ok && result.order.total).toBe(80);
	});
});

describe('buildOrder — several typefaces', () => {
	it('sums each typeface priced at the order’s one tier', () => {
		const result = buildOrder(
			form([
				{ pkg: ALPHA.id, tier: STUDIO, styles: ['10', '20'] },
				{ pkg: BETA.id, tier: STUDIO, styles: ['40', '90'] }
			]),
			CATALOGUE
		);
		// Alpha: its Essentials → 30% off €160 = €112. Beta: every style → 50% off €160 = €80.
		expect(result.ok && result.order.total).toBe(290);
	});

	it('keeps each typeface’s styles apart (the same style name may be in both)', () => {
		const result = buildOrder(
			form([
				{ pkg: ALPHA.id, tier: TEAM, styles: ['40'] },
				{ pkg: BETA.id, tier: TEAM, styles: ['40'] }
			]),
			CATALOGUE
		);
		if (!result.ok) throw new Error(result.message);
		expect(orderStylesSummary(result.order)).toBe('Alpha: 40 / Beta: 40');
		expect(orderProductName(result.order)).toBe('Alpha + Beta');
	});

	it('refuses a typeface with no styles, two tiers, or the same typeface twice', () => {
		const bad = (lines: Line[]) => buildOrder(form(lines), CATALOGUE);
		expect(
			bad([
				{ pkg: ALPHA.id, tier: TEAM, styles: ['10'] },
				{ pkg: BETA.id, tier: TEAM, styles: [] }
			])
		).toMatchObject({ ok: false });
		expect(
			bad([
				{ pkg: ALPHA.id, tier: TEAM, styles: ['10'] },
				{ pkg: BETA.id, tier: STUDIO, styles: ['40'] }
			])
		).toMatchObject({ ok: false });
		expect(
			bad([
				{ pkg: ALPHA.id, tier: TEAM, styles: ['10'] },
				{ pkg: ALPHA.id, tier: TEAM, styles: ['20'] }
			])
		).toMatchObject({ ok: false });
	});
});

describe('buildOrder — a tampered or incomplete form', () => {
	it('refuses a typeface not for sale, a style it lacks, or styles for a typeface not in the order', () => {
		expect(
			buildOrder(form([{ pkg: 'zeta-complete', tier: TEAM, styles: ['10'] }]), CATALOGUE)
		).toMatchObject({ ok: false });
		expect(
			buildOrder(form([{ pkg: ALPHA.id, tier: TEAM, styles: ['90'] }]), CATALOGUE)
		).toMatchObject({ ok: false, message: 'Invalid style selection.' });
		const data = form([{ pkg: ALPHA.id, tier: TEAM, styles: ['10'] }]);
		data.append('selected_style', `${BETA.id}:40`);
		expect(buildOrder(data, CATALOGUE)).toMatchObject({
			ok: false,
			message: 'Invalid style selection.'
		});
	});

	it('refuses an empty order, an unknown kind and no EULA', () => {
		expect(buildOrder(form([]), CATALOGUE)).toMatchObject({ ok: false });
		expect(
			buildOrder(form([{ pkg: ALPHA.id, tier: TEAM, styles: ['10'], kind: 'free' }]), CATALOGUE)
		).toMatchObject({ ok: false });
		expect(
			buildOrder(form([{ pkg: ALPHA.id, tier: TEAM, styles: ['10'] }], { eula: '' }), CATALOGUE)
		).toMatchObject({ ok: false, message: expect.stringContaining('EULA') });
	});

	it('takes an order with no licensee: the page does not ask for one (2026-12-02)', () => {
		const data = form([{ pkg: ALPHA.id, tier: TEAM, styles: ['10'] }], { licensee_name: ' ' });
		expect(buildOrder(data, CATALOGUE)).toMatchObject({
			ok: true,
			order: { licenseeName: '', descriptions: [expect.not.stringContaining(' — Acme')] }
		});
	});

	it('sends the Global tier to a custom quote, never to a price', () => {
		expect(buildOrder(form([{ pkg: ALPHA.id, tier: 7, styles: ['10'] }]), CATALOGUE)).toMatchObject(
			{ ok: false, message: expect.stringContaining('custom quote') }
		);
	});
});

describe('buildOrder — early access', () => {
	it('multiplies the licence by the stage’s share', () => {
		// Complete (4 of 4): 50% off €200 = €100 → early ×0.4 = €40.
		expect(buildOrder(gamma(ALL_GAMMA), CATALOGUE)).toMatchObject({
			ok: true,
			order: { total: 64 }
		});
	});

	it('sells a style not drawn yet only as part of the Complete Collection', () => {
		expect(buildOrder(gamma(['10', '30']), CATALOGUE)).toMatchObject({ ok: false });
		// The drawn styles alone: 2 of 4 = its Essentials, 30% off €100 = €70 → ×0.4 = €28.
		expect(buildOrder(gamma(['10', '20']), CATALOGUE)).toMatchObject({
			ok: true,
			order: { total: 44 }
		});
	});
});

describe('buildOrder — toppings', () => {
	it('adds each topping’s ratio to every style, the logo once, under the package and early discounts', () => {
		// Styles: €80 × (1 + 0.3 + 0.2) × 4 = €480 → Complete 50% = €240; the logo is €160 on its own
		// (2 × €80, whatever the styles) → €400 → early-access fixture ×0.4 = €160.
		const result = buildOrder(gamma(ALL_GAMMA, withUses(PRESET_USES)), CATALOGUE);
		expect(result).toMatchObject({ ok: true, order: { total: 160 } });
		if (result.ok) expect(result.order.descriptions.join(' | ')).toContain('Logo (1 logo)');
	});

	it('takes a topping off and the price drops', () => {
		// €50 × 1.5 × 4 = €300 → €150 → ×0.4 = €60.
		expect(buildOrder(gamma(ALL_GAMMA, withUses(PRESET_USES.slice(1))), CATALOGUE)).toMatchObject({
			ok: true,
			order: { total: 96 }
		});
	});

	it('leaves a typeface sold bundled at its own price in the same order', () => {
		const result = buildOrder(
			form(
				[
					{ pkg: ALPHA.id, tier: TEAM, styles: ['10', '20'] },
					{ pkg: GAMMA.id, tier: TEAM, styles: ALL_GAMMA }
				],
				withUses(PRESET_USES)
			),
			CATALOGUE
		);
		// Alpha €70 + Gamma €140.
		expect(result).toMatchObject({ ok: true, order: { total: 270 } });
	});

	it('refuses toppings on an order with nothing sold with them', () => {
		expect(
			buildOrder(
				form([{ pkg: ALPHA.id, tier: TEAM, styles: ['10'] }], withUses(PRESET_USES)),
				CATALOGUE
			)
		).toMatchObject({ ok: false });
	});

	it('refuses an unknown or repeated topping and bad JSON', () => {
		expect(
			buildOrder(gamma(ALL_GAMMA, withUses([{ topping: 'logo', option: 'logo-99' }])), CATALOGUE)
		).toMatchObject({ ok: false });
		expect(
			buildOrder(gamma(ALL_GAMMA, withUses([PRESET_USES[0], PRESET_USES[0]])), CATALOGUE)
		).toMatchObject({ ok: false });
		expect(buildOrder(gamma(ALL_GAMMA, { uses: '{oops' }), CATALOGUE)).toMatchObject({ ok: false });
		expect(buildOrder(gamma(ALL_GAMMA, { uses: '"logo"' }), CATALOGUE)).toMatchObject({
			ok: false
		});
	});

	it('registers website domains for the Web topping, as bare hosts', () => {
		const data = gamma(ALL_GAMMA, withUses(PRESET_USES));
		data.append('web_domain', 'https://WWW.Acme.com/shop');
		data.append('web_domain', 'acme.com');
		const result = buildOrder(data, CATALOGUE);
		expect(result.ok && result.order.webDomains).toEqual(['www.acme.com', 'acme.com']);
	});

	it('refuses a domain that isn’t one, and ignores domains without the Web topping', () => {
		const bad = gamma(ALL_GAMMA, withUses(PRESET_USES));
		bad.append('web_domain', 'not a domain');
		expect(buildOrder(bad, CATALOGUE)).toMatchObject({ ok: false });
		const noWeb = gamma(ALL_GAMMA, withUses([PRESET_USES[0]]));
		noWeb.append('web_domain', 'acme.com');
		expect(buildOrder(noWeb, CATALOGUE)).toMatchObject({ ok: true, order: { webDomains: [] } });
	});
});

describe('buildOrder — the logo is priced once, not on every style', () => {
	it('costs the same on one style as on the whole family, outside the package discount', () => {
		const logo = (option: string) => withUses([{ topping: 'logo', option }]);
		const bare = (styles: string[]) => {
			const r = buildOrder(gamma(styles), CATALOGUE);
			return r.ok ? r.order.total : NaN;
		};
		const withLogo = (styles: string[], option = 'logo-1') => {
			const r = buildOrder(gamma(styles, logo(option)), CATALOGUE);
			return r.ok ? r.order.total : NaN;
		};
		// S (was Team): 2 × €80 = €160 for one logo, 4 × €80 = €320 for up to three — the
		// early-access fixture takes its ×0.4 off the lot.
		expect(withLogo(['10']) - bare(['10'])).toBe(64);
		expect(withLogo(ALL_GAMMA) - bare(ALL_GAMMA)).toBe(64);
		expect(withLogo(ALL_GAMMA, 'logo-3') - bare(ALL_GAMMA)).toBe(128);
	});

	it('knows the volumes of Web, Social and YouTube', () => {
		const uses = [
			{ topping: 'web', option: 'web-1m' },
			{ topping: 'social', option: 'social-10' },
			{ topping: 'youtube', option: 'youtube-3' }
		];
		expect(buildOrder(gamma(['10'], withUses(uses)), CATALOGUE)).toMatchObject({ ok: true });
		expect(
			buildOrder(gamma(['10'], withUses([{ topping: 'web', option: 'web-9z' }])), CATALOGUE)
		).toMatchObject({ ok: false });
	});
});

describe('buildOrder — app, game and book are toppings of their own', () => {
	it('prices each on its own ratio, not as one add-on', () => {
		const all = [
			{ topping: 'app', option: 'app' },
			{ topping: 'game', option: 'game' },
			{ topping: 'book', option: 'book' }
		];
		// €50 × (1 + 1 + 1 + 0.5) × 4 = €700 → half off €350 → ×0.4 = €140.
		expect(buildOrder(gamma(ALL_GAMMA, withUses(all)), CATALOGUE)).toMatchObject({
			ok: true,
			order: { total: 224 }
		});
		// The book alone: €50 × 1.5 × 4 = €300 → €150 → €60.
		expect(
			buildOrder(gamma(ALL_GAMMA, withUses([{ topping: 'book', option: 'book' }])), CATALOGUE)
		).toMatchObject({ ok: true, order: { total: 96 } });
	});
});

describe('buildOrder — first purchase', () => {
	it('takes 30% off when claimed', () => {
		// €320 → €160 → ×0.4 = €64 → −30% (€19, to the ten €20) = €44.
		expect(buildOrder(gamma(ALL_GAMMA), CATALOGUE, true)).toMatchObject({
			ok: true,
			order: { total: 44 }
		});
	});
});

describe('buildOrder — subcontractors', () => {
	it('adds a share (20%) of the licence each, after its discounts', () => {
		// Licence €320 → half off €160 → early-access fixture ×0.4 = €64; 2 × 20% of it is €26 → €30.
		expect(buildOrder(gamma(ALL_GAMMA, { subcontractors: '2' }), CATALOGUE)).toMatchObject({
			ok: true,
			order: { total: 94 }
		});
	});

	it('follows the licence: the same two cost more on a bigger one', () => {
		const studio = form([{ pkg: GAMMA.id, tier: STUDIO, styles: ALL_GAMMA }], {
			subcontractors: '2'
		});
		// €480 → €240 → ×0.4 = €96; plus 2 × 20% = €38 → €40.
		expect(buildOrder(studio, CATALOGUE)).toMatchObject({ ok: true, order: { total: 136 } });
	});

	it('refuses a negative, fractional or absurd count', () => {
		for (const n of ['-1', '1.5', '6', 'many']) {
			expect(buildOrder(gamma(ALL_GAMMA, { subcontractors: n }), CATALOGUE)).toMatchObject({
				ok: false
			});
		}
	});
});
