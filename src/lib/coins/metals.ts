// Metals and finishes.
//
// A metal is its colour at normal incidence (linear RGB, the specular colour
// of a conductor) and how its tarnish tints the recesses. A finish is how the
// surface was struck and kept: a proof's mirror field and frosted letters, a
// business strike's satin, a circulated coin's scuffs, a cast medal's grain.

export type MetalName = 'gold' | 'silver' | 'copper' | 'bronze' | 'steel';

export interface Metal {
	/** Linear RGB, 0…1. */
	color: [number, number, number];
	/** Multiplier for the dirt that settles in the recesses. */
	dirt: [number, number, number];
	/** Multiplier for the patches of toning on the field. */
	toning: [number, number, number];
}

export const METALS: Record<MetalName, Metal> = {
	// A pale brass ("Nordic gold"), warmer than steel, paler than gold.
	gold: { color: [0.98, 0.76, 0.4], dirt: [0.36, 0.25, 0.12], toning: [0.82, 0.66, 0.46] },
	// Cupronickel / silver.
	silver: { color: [0.86, 0.86, 0.84], dirt: [0.2, 0.2, 0.21], toning: [0.78, 0.72, 0.66] },
	copper: { color: [0.93, 0.56, 0.42], dirt: [0.26, 0.12, 0.08], toning: [0.72, 0.5, 0.42] },
	bronze: { color: [0.72, 0.48, 0.3], dirt: [0.18, 0.13, 0.08], toning: [0.55, 0.52, 0.4] },
	steel: { color: [0.62, 0.62, 0.63], dirt: [0.2, 0.2, 0.22], toning: [0.6, 0.58, 0.6] }
};

export type FinishName =
	| 'proof'
	| 'mint'
	| 'circulated'
	| 'artefact'
	| 'handled'
	| 'token'
	| 'antique';

export interface Finish {
	/** Roughness of the field and of the raised design. */
	field: number;
	relief: number;
	/** Fine grain of a frosted surface: amplitude in mm, size in mm. */
	grain: number;
	grainSize: number;
	/** Low, uneven waves in the surface (a cast or hand-finished face), mm. */
	cast: number;
	/** Small pits, mm. */
	pitting: number;
	/** How dark the recesses get, 0…1. */
	dirt: number;
	/** How much the high points are polished bright, 0…1. */
	polish: number;
	/** Softening of every edge by wear, mm. */
	wear: number;
	/** Scratches per face. */
	scratches: number;
	/** Strength of the ambient occlusion baked from the relief. */
	ao: number;
	/** Patches of toning, 0…1. */
	toning: number;
	/** Lathe marks on the field (anisotropic highlights), 0…1. */
	turned: number;
	/** How unevenly the design came up in the strike: ± share of its height. */
	uneven: number;
	/** Hairline scratches from wiping, in parallel runs. */
	hairlines: number;
	/** Clouding left by handling (fingers, cloth), 0…1. */
	smudge: number;
	/** Small dents on the rim and on the high points. */
	nicks: number;
}

export const FINISHES: Record<FinishName, Finish> = {
	proof: {
		field: 0.05,
		relief: 0.58,
		grain: 0.0012,
		grainSize: 0.02,
		cast: 0,
		pitting: 0,
		dirt: 0.05,
		polish: 0,
		wear: 0,
		scratches: 0,
		ao: 0.55,
		toning: 0,
		turned: 0,
		uneven: 0,
		hairlines: 40,
		smudge: 0.12,
		nicks: 0
	},
	mint: {
		field: 0.16,
		relief: 0.3,
		grain: 0.0008,
		grainSize: 0.03,
		cast: 0,
		pitting: 0,
		dirt: 0.12,
		polish: 0.1,
		wear: 0,
		scratches: 24,
		ao: 0.6,
		toning: 0.05,
		turned: 0.7,
		uneven: 0.03,
		hairlines: 140,
		smudge: 0.3,
		nicks: 6
	},
	circulated: {
		field: 0.3,
		relief: 0.32,
		grain: 0.0008,
		grainSize: 0.04,
		cast: 0.003,
		pitting: 0,
		dirt: 0.6,
		polish: 0.35,
		wear: 0.025,
		scratches: 420,
		ao: 0.8,
		toning: 0.45,
		turned: 0.15,
		uneven: 0.08,
		hairlines: 420,
		smudge: 0.5,
		nicks: 70
	},
	// New metal that already looks kept: satin, a dark mottle of tarnish, the
	// recesses darkened, the high points bright — Veda's coins.
	artefact: {
		field: 0.27,
		relief: 0.33,
		grain: 0.0008,
		grainSize: 0.03,
		cast: 0.0015,
		pitting: 0,
		dirt: 0.75,
		polish: 0.45,
		wear: 0.015,
		scratches: 140,
		ao: 0.85,
		toning: 0.5,
		turned: 0.25,
		uneven: 0.05,
		hairlines: 280,
		smudge: 0.45,
		nicks: 26
	},
	// A coin that has been held: hairlines from wiping, a little clouding, a few
	// dents in the rim, the design not quite even. For close-ups, where a
	// perfect surface reads as rendered rather than photographed.
	handled: {
		field: 0.2,
		relief: 0.3,
		grain: 0.0009,
		grainSize: 0.03,
		cast: 0.0012,
		pitting: 0,
		dirt: 0.65,
		polish: 0.4,
		wear: 0.012,
		scratches: 60,
		ao: 0.85,
		toning: 0.1,
		turned: 0.1,
		uneven: 0.06,
		hairlines: 520,
		smudge: 0.32,
		nicks: 45
	},
	// New tokens, struck and wiped and laid out for a photograph: a satin
	// field with a little cartwheel, letters frosted a shade rougher, fine
	// hairlines and a few dents, but almost no clouding — under a big soft
	// light, clouding reads as camouflage rather than as fingers.
	token: {
		field: 0.18,
		relief: 0.33,
		grain: 0.0009,
		grainSize: 0.03,
		cast: 0.001,
		pitting: 0,
		dirt: 0.6,
		polish: 0.35,
		wear: 0.01,
		scratches: 40,
		ao: 0.85,
		toning: 0.04,
		turned: 0.16,
		uneven: 0.05,
		hairlines: 420,
		smudge: 0.06,
		nicks: 30
	},
	antique: {
		field: 0.34,
		relief: 0.3,
		grain: 0.002,
		grainSize: 0.05,
		cast: 0.035,
		pitting: 0.004,
		dirt: 0.8,
		polish: 0.75,
		wear: 0.05,
		scratches: 160,
		ao: 0.85,
		toning: 0.4,
		turned: 0,
		uneven: 0.1,
		hairlines: 150,
		smudge: 0.4,
		nicks: 40
	}
};
