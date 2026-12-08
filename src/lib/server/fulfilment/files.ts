// What a buyer downloads (2026-12-02): the pre-built files of each typeface
// (scripts/build_deliverables.py), picked by their order. Nothing is built at
// purchase time — an order only chooses among files that already exist.
//
// A typeface with no entry here has no files yet: its buyers are told the files
// are being prepared and get them by hand (the owner's notice says so).

export type FileKind = 'desktop' | 'web' | 'variable';

export interface DeliveryFile {
	/** The file's name, as stored and as downloaded. */
	name: string;
	/** The bucket key. */
	key: string;
	/** What to call it on the page: "Regular — TTF". */
	label: string;
	kind: FileKind;
}

interface Face {
	/** The folder under fonts/ (fulfilment/<slug>/ on disk). */
	slug: string;
	/** The file-name stem: PARADISESans-Regular.ttf. */
	stem: string;
	/** Style id → style name, as scripts/build_deliverables.py writes them. */
	styles: Record<string, string>;
}

const FACES: Record<string, Face> = {
	'paradise-sans-complete': {
		slug: 'paradise-sans',
		stem: 'PARADISESans',
		styles: {
			'10': 'Thin',
			'20': 'ExtraLight',
			'30': 'Light',
			'40': 'Regular',
			'50': 'Medium',
			'70': 'Bold',
			'90': 'Black'
		}
	}
};

export function hasFiles(packageId: string): boolean {
	return packageId in FACES;
}

/** The files of one package's order: each style as TTF for desktop work, as WOFF2
 *  too when the order has the Web topping; the variable font only with the whole
 *  family (the Complete Collection). */
export function filesFor(
	packageId: string,
	styles: string[],
	options: { web: boolean; complete: boolean }
): DeliveryFile[] {
	const face = FACES[packageId];
	if (!face) return [];
	const files: DeliveryFile[] = [];
	const add = (name: string, label: string, kind: FileKind) =>
		files.push({ name, key: `fonts/${face.slug}/${name}`, label, kind });

	for (const id of styles) {
		const style = face.styles[id];
		if (!style) continue;
		add(`${face.stem}-${style}.ttf`, `${style} — TTF`, 'desktop');
		if (options.web) add(`${face.stem}-${style}.woff2`, `${style} — WOFF2`, 'web');
	}
	if (options.complete) {
		add(`${face.stem}-Variable.ttf`, 'Variable — TTF', 'variable');
		if (options.web) add(`${face.stem}-Variable.woff2`, 'Variable — WOFF2', 'variable');
	}
	return files;
}
