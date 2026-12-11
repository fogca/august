import { describe, it, expect } from 'vitest';
import { unzipSync } from 'fflate';
import type Stripe from 'stripe';
import { filesFor } from './files';
import { ensureOrder, encodeFulfilmentMeta, orderFiles } from './order';
import { memoryStore, hashEmail } from './store';
import { buildZip } from './zip';
import { licenseText } from './license-file';

const PARADISE = 'paradise-sans-complete';
const ALL = ['10', '20', '30', '40', '50', '70', '90'];

function session(styles: string[], web: boolean, extra: Partial<Stripe.Checkout.Session> = {}) {
	return {
		id: 'cs_test_1',
		customer_details: { email: 'Buyer@Example.com', name: 'Buyer' },
		metadata: {
			fulfilment: encodeFulfilmentMeta({ p: { [PARADISE]: styles }, web }),
			organisation_size: 'Up to 5',
			uses: 'Logo (1 logo)'
		},
		...extra
	} as unknown as Stripe.Checkout.Session;
}

describe('filesFor', () => {
	it('gives TTF per style, WOFF2 only with Web, the variable font only with the whole family', () => {
		const names = (web: boolean, complete: boolean, styles = ['40']) =>
			filesFor(PARADISE, styles, { web, complete }).map((f) => f.name);
		expect(names(false, false)).toEqual(['PARADISESans-Regular.ttf']);
		expect(names(true, false)).toEqual(['PARADISESans-Regular.ttf', 'PARADISESans-Regular.woff2']);
		expect(names(false, true, ALL)).toContain('PARADISESans-Variable.ttf');
		expect(names(false, true, ALL)).not.toContain('PARADISESans-Variable.woff2');
		expect(names(true, true, ALL)).toContain('PARADISESans-Variable.woff2');
		expect(names(true, false, ALL)).not.toContain('PARADISESans-Variable.ttf');
	});

	it('knows no files for a typeface without any', () => {
		expect(filesFor('tf-maxa-complete', ['45'], { web: true, complete: false })).toEqual([]);
	});
});

describe('ensureOrder', () => {
	it('makes one record per session, with the Complete Collection recognised', async () => {
		const store = memoryStore();
		const first = await ensureOrder(session(ALL, true), store);
		expect(first?.created).toBe(true);
		expect(first?.record.items[0]).toMatchObject({ complete: true, styles: ALL });
		expect(first?.record.licenseId).toMatch(/^PRDS-\d{6}-[A-Z2-9]{5}$/);
		const again = await ensureOrder(session(ALL, true), store);
		expect(again?.created).toBe(false);
		expect(again?.record.token).toBe(first?.record.token);
	});

	it('finds an order again by the buyer’s address, whatever its case', async () => {
		const store = memoryStore();
		const made = await ensureOrder(session(['40'], false), store);
		const tokens = await store.tokensForEmail(await hashEmail('buyer@example.COM'));
		expect(tokens).toEqual([made?.record.token]);
	});

	it('refuses to invent styles, and has nothing to make without the metadata', async () => {
		const store = memoryStore();
		expect(await ensureOrder(session(['99'], false), store)).toBeNull();
		const bare = { id: 'cs_x', metadata: {} } as unknown as Stripe.Checkout.Session;
		expect(await ensureOrder(bare, store)).toBeNull();
	});
});

describe('the zip', () => {
	it('holds the license and exactly the files of the order', async () => {
		const bytes = (s: string) => new TextEncoder().encode(s);
		const store = memoryStore({
			'fonts/paradise-sans/PARADISESans-Regular.ttf': bytes('ttf'),
			'fonts/paradise-sans/PARADISESans-Bold.ttf': bytes('bold')
		});
		const made = await ensureOrder(session(['40'], false), store);
		const record = made!.record;
		const zip = unzipSync(await buildZip(record, store, 'https://example.test'));
		expect(Object.keys(zip).sort()).toEqual(['LICENSE.txt', 'PARADISE Sans/PARADISESans-Regular.ttf']);
		expect(new TextDecoder().decode(zip['LICENSE.txt'])).toContain(record.licenseId);
		expect(orderFiles(record)[0].files).toHaveLength(1);
	});

	it('fails, rather than hand over half an order, when a file is missing', async () => {
		const store = memoryStore();
		const made = await ensureOrder(session(['40'], false), store);
		await expect(buildZip(made!.record, store, 'https://example.test')).rejects.toThrow('Missing');
	});
});

describe('licenseText', () => {
	it('names the license, the styles bought and the EULA', async () => {
		const made = await ensureOrder(session(['30', '40'], true), memoryStore());
		const text = licenseText(made!.record, 'https://example.test');
		expect(text).toContain('Licensed to');
		expect(text).toContain('30, 40');
		expect(text).toContain('https://example.test/legal/eula');
	});
});
