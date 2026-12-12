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

const TEAM = 2; // S, €100 a style
const STUDIO = 3; // M, €150 a style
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
		// 2 of 4 styles = its Essentials: 30% off €200.
		expect(half.ok && half.order.total).toBe(140);
		const full = buildOrder(form([{ pkg: ALPHA.id, tier: TEAM, styles: ALL_GAMMA }]), CATALOGUE);
		// every style: 50% off €400.
		expect(full.ok && full.order.total).toBe(200);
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
		expect(result.ok && result.order.total).toBe(140);
	});

	it('counts a repeated style once', () => {
		const result = buildOrder(
			form([{ pkg: ALPHA.id, tier: TEAM, styles: ['10', '10', '10', '10'] }]),
			CATALOGUE
		);
		expect(result.ok && result.order.total).toBe(100);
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
		// Alpha: its Essentials → 30% off €300 = €210. Beta: every style → 50% off €300 = €150.
		expect(result.ok && result.order.total).toBe(360);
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
		// Complete (4 of 4): 50% off €400 = €200 → early ×0.4 = €80.
		expect(buildOrder(gamma(ALL_GAMMA), CATALOGUE)).toMatchObject({
			ok: true,
			order: { total: 80 }
		});
	});

	it('sells a style not drawn yet only as part of the Complete Collection', () => {
		expect(buildOrder(gamma(['10', '30']), CATALOGUE)).toMatchObject({ ok: false });
		// The drawn styles alone: 2 of 4 = its Essentials, 30% off €200 = €140 → ×0.4 = €56.
		expect(buildOrder(gamma(['10', '20']), CATALOGUE)).toMatchObject({
			ok: true,
			order: { total: 56 }
		});
	});
});

describe('buildOrder — toppings', () => {
	it('adds each topping’s ratio to every style, under the package and early discounts', () => {
		// €100 × (1 + 1 + 0.5 + 0.5) × 4 = €1200 → Complete 50% = €600 → early-access fixture ×0.4 = €240.
		const result = buildOrder(gamma(ALL_GAMMA, withUses(PRESET_USES)), CATALOGUE);
		expect(result).toMatchObject({ ok: true, order: { total: 240 } });
		if (result.ok) expect(result.order.descriptions.join(' | ')).toContain('Logo (1 logo)');
	});

	it('takes a topping off and the price drops', () => {
		// €100 × 2 × 4 = €800 → €400 → ×0.4 = €160.
		expect(buildOrder(gamma(ALL_GAMMA, withUses(PRESET_USES.slice(1))), CATALOGUE)).toMatchObject({
			ok: true,
			order: { total: 160 }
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
		// Alpha €140 + Gamma €240.
		expect(result).toMatchObject({ ok: true, order: { total: 380 } });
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

describe('buildOrder — the logo is priced on every style, at the heavier step', () => {
	it('adds a whole rate to each style, inside the package discount', () => {
		const logo = withUses([{ topping: 'logo', option: 'logo-1' }]);
		const total = (styles: string[], extra: Record<string, string> = {}) => {
			const r = buildOrder(gamma(styles, extra), CATALOGUE);
			return r.ok ? r.order.total : NaN;
		};
		// One style: €100 → €200 with the logo, ×0.4 → €40 → €80. The whole family:
		// €400 → €800, half off → €200 → €400, ×0.4 → €80 → €160.
		expect(total(['10'], logo) - total(['10'])).toBe(40);
		expect(total(ALL_GAMMA, logo) - total(ALL_GAMMA)).toBe(80);
	});

	it('knows one volume each for Web, Social and YouTube; a larger one is a quote', () => {
		const uses = [
			{ topping: 'web', option: 'web-100k' },
			{ topping: 'social', option: 'social' },
			{ topping: 'youtube', option: 'youtube' }
		];
		expect(buildOrder(gamma(['10'], withUses(uses)), CATALOGUE)).toMatchObject({ ok: true });
		for (const bad of ['web-1m', 'social-10', 'youtube-3', 'logo-3']) {
			const [topping] = bad.split('-');
			expect(
				buildOrder(gamma(['10'], withUses([{ topping, option: bad }])), CATALOGUE)
			).toMatchObject({ ok: false });
		}
	});
});

describe('buildOrder — Third Party & Clients and Naming', () => {
	const total = (uses: unknown, styles = ALL_GAMMA, tier = TEAM) => {
		const r = buildOrder(form([{ pkg: GAMMA.id, tier, styles }], withUses(uses)), CATALOGUE);
		return r.ok ? r.order.total : NaN;
	};
	const bare = total([]);

	it('prices Third Party & Clients like the other light uses: half the rate on every style', () => {
		expect(total([{ topping: 'thirdparty', option: 'thirdparty' }]) - bare).toBe(
			total([{ topping: 'web', option: 'web-100k' }]) - bare
		);
	});

	it('charges Naming a flat €500 for the typeface, whatever the size and the styles', () => {
		const naming = [{ topping: 'naming', option: 'naming' }];
		// The early-access fixture takes ×0.4 off the lot: €500 → €200.
		expect(total(naming) - bare).toBe(200);
		expect(total(naming, ['10'], TEAM) - total([], ['10'], TEAM)).toBe(200);
		expect(total(naming, ALL_GAMMA, STUDIO) - total([], ALL_GAMMA, STUDIO)).toBe(200);
	});
});

describe('buildOrder — Commercial is one row at the heavier step', () => {
	it('prices app, game, e-book and broadcast use as one, a whole rate on every style', () => {
		// €100 × (1 + 1) × 4 = €800 → half off €400 → ×0.4 = €160.
		expect(
			buildOrder(
				gamma(ALL_GAMMA, withUses([{ topping: 'commercial', option: 'commercial' }])),
				CATALOGUE
			)
		).toMatchObject({ ok: true, order: { total: 160 } });
	});

	it('no longer sells them one by one', () => {
		for (const id of ['app', 'game', 'book', 'broadcast']) {
			expect(
				buildOrder(gamma(ALL_GAMMA, withUses([{ topping: id, option: id }])), CATALOGUE)
			).toMatchObject({ ok: false });
		}
	});
});

describe('buildOrder — Industry: Cinema, Corporate and Server, each its own', () => {
	const total = (uses: unknown) => {
		const r = buildOrder(gamma(['10'], withUses(uses)), CATALOGUE);
		return r.ok ? r.order.total : NaN;
	};
	const use = (id: string) => ({ topping: id, option: id });

	it('adds three rates to every style for each: €300 a style at S', () => {
		// One style at S: €100 → €400 with one, ×0.4 (early-access fixture) → €160.
		expect(total([use('cinema')]) - total([])).toBe(120);
		expect(total([use('corporate')]) - total([])).toBe(120);
		expect(total([use('server')]) - total([])).toBe(120);
	});

	it('adds up when more than one is chosen', () => {
		// €100 → €700 with two, ×0.4 → €280.
		expect(total([use('cinema'), use('server')]) - total([])).toBe(240);
	});
});

describe('buildOrder — first purchase', () => {
	it('takes 30% off when claimed', () => {
		// €400 → €200 → ×0.4 = €80 → −30% (€24, to the ten €20) = €60.
		expect(buildOrder(gamma(ALL_GAMMA), CATALOGUE, true)).toMatchObject({
			ok: true,
			order: { total: 60 }
		});
	});
});

describe('buildOrder — subcontractors', () => {
	it('adds a share (20%) of the licence each, after its discounts', () => {
		// Licence €400 → half off €200 → early-access fixture ×0.4 = €80; 2 × 20% of it is €32 → €30.
		expect(buildOrder(gamma(ALL_GAMMA, { subcontractors: '2' }), CATALOGUE)).toMatchObject({
			ok: true,
			order: { total: 110 }
		});
	});

	it('follows the licence: the same two cost more on a bigger one', () => {
		const studio = form([{ pkg: GAMMA.id, tier: STUDIO, styles: ALL_GAMMA }], {
			subcontractors: '2'
		});
		// €600 → €300 → ×0.4 = €120; plus 2 × 20% = €48 → €50.
		expect(buildOrder(studio, CATALOGUE)).toMatchObject({ ok: true, order: { total: 170 } });
	});

	it('refuses a negative, fractional or absurd count', () => {
		for (const n of ['-1', '1.5', '6', 'many']) {
			expect(buildOrder(gamma(ALL_GAMMA, { subcontractors: n }), CATALOGUE)).toMatchObject({
				ok: false
			});
		}
	});
});
