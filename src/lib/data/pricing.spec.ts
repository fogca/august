import { describe, it, expect } from 'vitest';
import { getPrice, getTierDef, ladderRate, TIER_DEFS, type PackageDef } from './pricing';

const SOLO = 1; // €60 a style
const TEAM = 2; // S, €100 a style

// Three weights, each upright and italic; the Essentials are the first two.
const FAMILY: PackageDef = {
	id: 'f',
	label: 'F',
	detail: '',
	styles: ['10', '10i', '20', '20i', '30', '30i'],
	essentials: ['10', '10i', '20', '20i'],
	italic: true,
	baseEur: 30
};
// No italics, seven styles, Essentials of three.
const UPRIGHT: PackageDef = {
	id: 'u',
	label: 'U',
	detail: '',
	styles: ['10', '20', '30', '40', '50', '70', '90'],
	essentials: ['30', '40', '70'],
	baseEur: 30
};

describe('the ladder: the more styles, the lower each one', () => {
	it('starts at nothing (two styles pay in full), reaches 30% at the Essentials and 50% at the whole family', () => {
		expect(ladderRate(UPRIGHT, 1)).toBe(0);
		expect(ladderRate(UPRIGHT, 2)).toBe(0);
		expect(ladderRate(UPRIGHT, 3)).toBeCloseTo(0.3);
		expect(ladderRate(UPRIGHT, 5)).toBeCloseTo(0.4);
		expect(ladderRate(UPRIGHT, 7)).toBe(0.5);
	});

	it('never makes a style cost more to add: each unit price falls', () => {
		const unit = (n: number) => (getPrice(UPRIGHT, TEAM, n) ?? 0) / n;
		for (let n = 2; n <= 7; n++) expect(unit(n)).toBeLessThanOrEqual(unit(n - 1));
	});

	it('has no steps for a family with no Essentials', () => {
		const bare: PackageDef = { ...UPRIGHT, essentials: undefined };
		expect(ladderRate(bare, 4)).toBe(0);
		expect(ladderRate(bare, 7)).toBe(0.5);
	});
});

describe('a weight and its italic', () => {
	it('puts the second at half price, whichever comes first', () => {
		expect(getPrice(FAMILY, TEAM, ['10'])).toBe(100);
		expect(getPrice(FAMILY, TEAM, ['10', '10i'])).toBe(150);
		expect(getPrice(FAMILY, TEAM, ['10i', '10'])).toBe(150);
	});

	it('does not stack with the ladder: the steeper of the two applies', () => {
		// Two unrelated styles: no ladder yet (it starts at three) — €200.
		expect(getPrice(FAMILY, TEAM, ['10', '20'])).toBe(200);
		// The Essentials hold their 30% (two pairs would be 25%): €400 → €280.
		expect(getPrice(FAMILY, TEAM, ['10', '10i', '20', '20i'])).toBe(280);
		// The whole family stays at 50%: €600 → €300.
		expect(getPrice(FAMILY, TEAM, FAMILY.styles!)).toBe(300);
	});

	it('leaves a family without italics alone', () => {
		expect(getPrice(UPRIGHT, TEAM, ['10', '20'])).toBe(200);
	});

	it('still prices by count alone, as before (no pairs known)', () => {
		expect(getPrice(FAMILY, TEAM, 2)).toBe(200);
	});
});

describe('the tiers: SS, S, M, L, XL, then Custom above 100', () => {
	it('lists them with a quote, not a price, above 100 people', () => {
		expect(TIER_DEFS.map((t) => t.name)).toEqual(['SS', 'S', 'M', 'L', 'XL', 'Custom']);
		expect(TIER_DEFS.at(-1)).toMatchObject({ perStyleEur: null, maxHeadcount: null });
		expect(TIER_DEFS.at(-2)?.maxHeadcount).toBe(100);
	});
});

describe('the first tier is SS (Solo & Student)', () => {
	it('is for one person and costs €60 for one style, less than S', () => {
		expect(getTierDef(SOLO)).toMatchObject({ name: 'SS', label: 'Solo & Student', maxHeadcount: 1 });
		expect(getPrice(UPRIGHT, SOLO, 1)).toBe(60);
		expect(getPrice(UPRIGHT, SOLO, 1)).toBeLessThan(getPrice(UPRIGHT, TEAM, 1) ?? 0);
	});
});
