// One entry per picture: a photographic mockup (a PSD outside this repository),
// the artwork that goes into each replaceable area, the colours to set, and how
// the picture is cropped to 16:9.
//
// `art`   content id (first 8 characters) → artwork name in art.ts. Areas that
//         share one content are all changed at once. 'outer>inner' reaches a
//         smart object inside another.
// `fill`  [path of layer names, colour] for the mockup's own colour layers.
// `within` per outer content id: `show`, `hide`, `fill`, `blend` applied inside it.
// `add`   a colour layer of our own, placed above the layer at `above`.
// `hide`  paths of the mockup's own layers to switch off (notes, grey filters).
// `crop`  where the 16:9 window sits (0–1 from left and top) and how much of the
//         width it takes.
// `pad`   widen a canvas that is too tall for 16:9 with white, instead of cropping.

const Y = '#ffb100';
const K = '#17130d';
const O = '#3a0f17';
const P = '#b3bfe6';
// Maxa: a deep blue and white. Humorist: cobalt and coral (palettes.ts).
const C = '#172364';
const R = '#ffffff';
const M = '#23317a';
const L = '#f29c80';
const WHITE = '#ffffff';
// Flare: rust and white (palettes.ts).
const F = '#952400';

export const JOBS = [
	// ── PARADISE Running Club London ──
	{
		brand: 'sans',
		name: 'sans-bus',
		psd: 'Signage/Transit/11332_bus_stop_screen_mockup.psd',
		// The screen and its two reflections share one content.
		art: { '559918e1': 'busStop' }
	},
	{
		brand: 'sans',
		name: 'sans-posters',
		psd: 'Print/Poster/9933_street_advertising_poster_mockup.psd',
		art: {
			'1f655c7c': 'posterPace',
			'1261df92': 'posterTime',
			e7f2177b: 'posterClub',
			'8ee392a6': 'posterPace',
			76999659: 'posterTime',
			'116e578d': 'posterClubSmall',
			b5ae8afb: 'posterTimeSmall'
		},
		crop: { zoom: 0.92, x: 0.5, y: 0.5 }
	},
	{
		brand: 'sans',
		name: 'sans-cards',
		psd: 'Branding/GREY/GREY_04.psd',
		art: { '8589bc68': 'cardFront', e67e7697: 'cardBack' },
		fill: [
			[['Your Design Here', 'Front', 'Base Color'], Y],
			[['Your Design Here', 'Back', 'Base Color のコピー'], WHITE]
		]
	},
	{
		brand: 'sans',
		name: 'sans-tee',
		psd: 'Apparel/T-Shirt/8999_oversize_shirt_on_hanger_mockup.psd',
		art: { '8118333f': 'tee' },
		fill: [[['Mockup', 'T-Shirt Color'], Y]]
	},
	{
		brand: 'sans',
		name: 'sans-cups',
		psd: 'Other/6614_paper_cup_mockup.psd',
		art: { '9197db3a': 'cupWhite', '7e379f1b': 'cupInk' },
		fill: [
			[['FX Layers', 'FX Design', 'Color Peper Cup', 'Color Base 2'], K],
			[['Background', 'Color Background'], Y]
		]
	},
	{
		brand: 'sans',
		name: 'sans-stationery',
		psd: 'Branding/Identity/click-brand-identity-mockup-vol-3-free-download.psd',
		art: {
			'4f906d3e': 'letter',
			'4c89ea63': 'envelope',
			fc984592: 'card',
			'0ba75168': 'cardName'
		}
	},

	// ── PARADISE Modern Art Museum ──
	{
		brand: 'display',
		name: 'display-wall',
		psd: 'Signage/Banner/3806_concrete_building_banner_mockup.psd',
		// The sign and the copy under it share one content.
		art: { ad0c54de: 'wall' }
	},
	{
		brand: 'display',
		name: 'display-catalogue',
		psd: 'Print/Book/3319_floating_hardcover_book_mockup.psd',
		art: { '5a755554': 'coverFront', '8ccf50a6': 'coverSpine' },
		// A portrait book on white: the canvas grows sideways to 16:9.
		pad: true,
		crop: { zoom: 0.92 }
	},
	{
		brand: 'display',
		name: 'display-banner',
		psd: 'Signage/Banner/6773_outdoor_wall_banner_mockup.psd',
		art: { '41cc976f': 'banner' }
	},
	{
		brand: 'display',
		name: 'display-poster',
		psd: 'Print/Poster/5505_minimal_poster_mockups__2.psd',
		art: { c1fa7a60: 'poster' }
	},
	{
		brand: 'display',
		name: 'display-letter',
		psd: 'Print/Stationery/7822_letterhead_in_envelope_mockup.psd',
		art: { '367c4495': 'letter', d3000516: 'envelope' },
		fill: [[['Design', 'Parts of Envelope / Edit color'], P]]
	},
	{
		brand: 'display',
		name: 'display-cards',
		psd: 'Print/Business Card/4532_business_card_mockup.psd',
		art: { '37b6a729': 'deck', '6b076bf5': 'card' },
		fill: [[['Deck Color'], P]]
	},

	// ── St. Paradise & Anne Cathedral (PARADISE Flare) ──
	// Flare's fictional project (2026-12-11, at the user's request — "Flareは
	// St. Paradise & Anne Cathedral…ケーススタディもそっち系で"): rust and white.
	{
		brand: 'flare',
		name: 'flare-carved',
		psd: 'Print/Emboss & Deboss/9234_debossed_paper_logo_mockup.psd',
		// The pressed shape and its shading share one content.
		art: { '43787902': 'carved' }
	},
	{
		brand: 'flare',
		name: 'flare-banners',
		psd: 'Signage/Banner/11749_vertical_fabric_banners_mockup.psd',
		art: { d47a5c9f: 'bannerName', d2681f79: 'bannerFeast', bbae4295: 'bannerEvensong' },
		fill: [
			[['Color Control', 'Individual Color', 'Left Banner copy'], F],
			[['Color Control', 'Individual Color', 'Mid Banner'], WHITE],
			[['Color Control', 'Individual Color', 'Right Banner copy'], F]
		]
	},
	{
		brand: 'flare',
		name: 'flare-hymns',
		psd: 'Print/Book/5536_paperback_book_mockup.psd',
		art: { ad721b22: 'hymnCover', c51017b6: 'hymnSpine' }
	},
	{
		brand: 'flare',
		name: 'flare-recitals',
		psd: 'Print/Poster/6776_wall_poster_mockup.psd',
		art: { f6098f25: 'recitals' }
	},
	{
		brand: 'flare',
		name: 'flare-candle',
		psd: 'Packaging/Box/3707_minimalist_perfume_box_mockup.psd',
		// The box sits inside the scene's own smart object; its face is a mask
		// printed flat white and pressed in.
		art: { '73a2a7a3>98794532': 'candle' },
		within: { '73a2a7a3': { fill: [[['COLOR BOX', 'COLOR BOX'], F]] } }
	},
	{
		brand: 'flare',
		name: 'flare-letter',
		psd: 'Print/Stationery/7821_letterhead_envelope_mockup_on_desk.psd',
		art: { df5038ce: 'letter', a571d5d4: 'envelope' },
		fill: [[['Mockup', 'Envelope', 'Flap / Change color'], F]]
	},

	// ── PARADISE Hall ──
	{
		brand: 'maxa',
		name: 'maxa-banners',
		psd: 'Signage/Banner/11749_vertical_fabric_banners_mockup.psd',
		art: { d47a5c9f: 'bannerA', d2681f79: 'bannerB', bbae4295: 'bannerC' }
	},
	{
		brand: 'maxa',
		name: 'maxa-hall',
		psd: 'Signage/Banner/10055_industrial_interior_hanging_banner_mockup.psd',
		art: { 73572838: 'hall' }
	},
	{
		brand: 'maxa',
		name: 'maxa-billboard',
		psd: 'Signage/Billboard/11754_hoarding_billboard_mockup.psd',
		art: { '94f8fbe6': 'billboard' }
	},
	{
		brand: 'maxa',
		name: 'maxa-shirt',
		psd: 'Apparel/T-Shirt/9000_floating_t_shirt_mockup_on_sky_background.psd',
		art: { 39054063: 'shirt' },
		fill: [[['Mockup', 'T-Shirt Color'], R]]
	},
	{
		brand: 'maxa',
		name: 'maxa-print',
		psd: 'Branding/Identity/1496-scarlet-brand-identity-mockup-vol-1.psd',
		art: {
			'73e3cde1': 'posterA4',
			e1948817: 'letter',
			d83d9a20: 'cardFace',
			'5f808546': 'cardName',
			'4578bf50': 'cardName',
			'20284c1a': 'cardFace',
			c1ab16cb: 'envelopeLabel',
			'4cf26797': 'envelope',
			'0b649c6c': 'envelopeBack'
		},
		fill: [[['BACKGROUND'], C]],
		hide: [['Delete This First']],
		crop: { y: 0.65 }
	},
	{
		brand: 'maxa',
		name: 'maxa-pass',
		psd: 'Print/ID Card/3418_hanging_id_card_mockup.psd',
		art: { '3a7ea00e': 'pass', faf296f5: 'strap' },
		fill: [
			[['Strap', 'COLOR'], R],
			[['Background Color'], '#e9e5dd']
		]
	},

	// ── PARADISE Line ──
	{
		brand: 'humorist',
		name: 'humorist-platform',
		psd: 'Signage/Transit/11507_subway_advertising_mockup_pack_3.psd',
		art: { '50cf0f20': 'platform' }
	},
	{
		brand: 'humorist',
		name: 'humorist-truck',
		psd: 'Other/7664_truck_mockup.psd',
		art: { a43b3c9e: 'trailer', '4ab5be29': 'cabDoor' }
	},
	{
		brand: 'humorist',
		name: 'humorist-stationery',
		psd: 'Branding/GREY/GREY_01.psd',
		art: {
			'0c6bd8e4': 'tube',
			bfb41d86: 'folderSmall',
			a3feae04: 'envelopeC4',
			'4d16f63a': 'folder',
			cdc450de: 'letter',
			d3eabb73: 'invite',
			'04f58ae8': 'card',
			'02229e54': 'envelope'
		},
		fill: [
			[['Your Design Here', 'Tube', 'Base color'], WHITE],
			[['Your Design Here', 'Small Folder', 'Base color'], WHITE],
			[['Your Design Here', 'Business Cards', 'Base color'], WHITE]
		],
		hide: [['Black & White 1']]
	},
	{
		brand: 'humorist',
		name: 'humorist-containers',
		psd: 'Other/7520_shipping_container_mockup.psd',
		art: {
			'18f2dd99': 'containerA',
			bd79aeed: 'containerB',
			ee0f1c3c: 'containerC',
			'342f9401': 'containerD'
		},
		fill: [
			[['Change Color', 'Lifted Container'], M],
			[['Change Color', 'Back Cotainer 3'], M],
			[['Change Color', 'Back Container 2'], L],
			[['Change Color', 'Back Container 1'], M]
		]
	},
	{
		brand: 'humorist',
		name: 'humorist-escalator',
		psd: 'Signage/Signboard/11081_wide_escalator_signboard_mockup.psd',
		art: { '60df272c': 'signboard' }
	},
	{
		brand: 'humorist',
		name: 'humorist-tea',
		psd: 'Other/7407_tea_bag_mockup.psd',
		art: { '70ad3dc5': 'teaTag' },
		fill: [[['Background', 'Background Color'], L]],
		crop: { zoom: 0.76, x: 0.64, y: 0.46 }
	}
];
