// The photo studio: a renderer and the light the metal reflects.
//
// Metal shows almost nothing but its surroundings, so the "lights" are an
// environment: a dark (or white) room with softboxes and strip lights in it,
// filtered once for every roughness (PMREM). Turning the environment turns the
// light across the relief without moving the coin.

import * as THREE from 'three';

export type EnvPreset =
	| 'noir'
	| 'tray'
	| 'paper'
	| 'atelier'
	| 'warm'
	| 'cameo'
	| 'debug'
	| 'debugTop';

export function makeRenderer(
	canvas: HTMLCanvasElement,
	width: number,
	height: number,
	pixelRatio: number
): THREE.WebGLRenderer {
	const r = new THREE.WebGLRenderer({
		canvas,
		antialias: true,
		alpha: true,
		preserveDrawingBuffer: true,
		powerPreference: 'high-performance'
	});
	r.setPixelRatio(pixelRatio);
	r.setSize(width, height, false);
	r.toneMapping = THREE.NeutralToneMapping;
	r.toneMappingExposure = 1;
	r.outputColorSpace = THREE.SRGBColorSpace;
	return r;
}

/** A light in the environment: a rectangle facing the coin, or an arc of a
 *  ring round the camera's axis (a ring light, seen from the coin). */
type Panel =
	| {
			kind?: 'rect';
			size: [number, number];
			at: [number, number, number];
			intensity: number;
			color?: number;
	  }
	| {
			/** A softbox as it really glows: hottest at its centre, fading
			 *  smoothly to nothing at its edges (added over what is behind). */
			kind: 'glow';
			size: [number, number];
			at: [number, number, number];
			intensity: number;
			color?: number;
			/** How quickly it fades from the centre (1: linearly). */
			power?: number;
	  }
	| {
			kind: 'arc';
			/** Angles off the camera's axis, degrees. */
			from: number;
			to: number;
			/** Where on the ring, degrees (0 = right, 90 = top). */
			start: number;
			end: number;
			intensity: number;
			color?: number;
	  };

const PRESETS: Record<EnvPreset, { room: number; floor?: number; panels: Panel[] }> = {
	// One light, above and to the left of the lens: for checking which way is up.
	debug: {
		room: 0x020202,
		panels: [{ size: [14, 14], at: [-30, 0, 30], intensity: 4 }]
	},
	debugTop: {
		room: 0x020202,
		panels: [{ size: [14, 14], at: [0, 30, 30], intensity: 4 }]
	},
	// Black studio, as Veda's films: a big softbox above the lens, brightest at
	// the top left, so a face shades from light to dark; strips either side to
	// draw the edge and the walls of the relief.
	noir: {
		room: 0x020202,
		panels: [
			// The softbox, in bands that brighten upwards: a face shades from
			// light at the top to dark at the bottom.
			{ size: [70, 7], at: [-4, 6.5, 45], intensity: 0.1, color: 0xfff4e8 },
			{ size: [70, 8], at: [-4, 14, 43], intensity: 0.3, color: 0xfff4e8 },
			{ size: [70, 9], at: [-6, 22.5, 39], intensity: 0.8, color: 0xfff4e8 },
			{ size: [60, 11], at: [-8, 32, 33], intensity: 1.6, color: 0xfff4e8 },
			{ size: [5, 50], at: [-36, 6, 20], intensity: 2.4 },
			{ size: [4, 44], at: [36, 10, 14], intensity: 1.1 },
			{ size: [30, 6], at: [0, 36, -14], intensity: 1.6 },
			// Behind the coin, either side: the walls of the relief catch these.
			{ size: [6, 40], at: [-40, 14, -16], intensity: 2, color: 0xfff0e0 },
			{ size: [6, 40], at: [40, 4, -20], intensity: 1 }
		]
	},
	// Tokens laid flat and seen square on, against black (the hoard): one big
	// diffuser above the lens, hottest up and to the left and fading smoothly
	// to nothing just below the axis, so each face shades from light to dark
	// and the tray from one corner to the other; black under the lens; low
	// strips at either side and along the top, for the walls of the letters and
	// the rims — the left one warm and strong, the right one cool and faint —
	// so every stroke has a lit side and a dark one.
	tray: {
		room: 0x000000,
		panels: [
			{
				kind: 'glow',
				size: [120, 90],
				at: [-17, 25, 34],
				intensity: 3.2,
				color: 0xfff2e4,
				power: 1.6
			},
			// A white card opposite, low and to the right, to lift the far side.
			{
				kind: 'glow',
				size: [110, 90],
				at: [17, -13, 40],
				intensity: 0.45,
				color: 0xf2f4ff,
				power: 1.4
			},
			{ size: [5, 46], at: [-43, 5, 12], intensity: 2.6, color: 0xffecd8 },
			{ size: [4, 36], at: [42, -8, 12], intensity: 0.6, color: 0xe4ecff },
			{ size: [44, 4], at: [-4, 43, 9], intensity: 1.2, color: 0xfff6ee }
		]
	},
	// Metal on paper white (the interface film): a pale grey room, one big
	// soft light above and to the left, a black flag to the right — so every
	// face shades from bright to dark across it and every edge has a dark side
	// — a white strip at the left and one along the top for the walls.
	paper: {
		room: 0x34322f,
		panels: [
			{
				kind: 'glow',
				size: [120, 100],
				at: [-14, 22, 36],
				intensity: 4.2,
				color: 0xfffaf2,
				power: 1.2
			},
			{ size: [34, 70], at: [40, -6, 14], intensity: 0, color: 0x000000 },
			{ size: [30, 40], at: [16, -34, 22], intensity: 0, color: 0x000000 },
			{ size: [8, 50], at: [-42, 0, 14], intensity: 2.4 },
			{ size: [50, 6], at: [0, 42, 10], intensity: 1.4 }
		]
	},
	// A ring light round the lens, nothing on its axis: a mirror field stays
	// black and frosted letters light up — the cameo of a proof coin. Brighter
	// at the top left, to model the relief. For faces seen nearly square on.
	cameo: {
		room: 0x030303,
		panels: [
			{ kind: 'arc', from: 28, to: 58, start: 100, end: 190, intensity: 3.2, color: 0xfff3e4 },
			{ kind: 'arc', from: 28, to: 58, start: 190, end: 280, intensity: 0.9 },
			{ kind: 'arc', from: 28, to: 58, start: -80, end: 100, intensity: 1.5 },
			{ size: [5, 56], at: [-42, 0, 10], intensity: 2.4 },
			{ size: [5, 56], at: [42, 0, 6], intensity: 1.2 }
		]
	},
	// White cyclorama: pale metal, soft relief.
	atelier: {
		room: 0xb9b6b0,
		floor: 0xdedbd5,
		panels: [
			{ size: [44, 24], at: [-6, 30, 30], intensity: 2.6 },
			{ size: [8, 46], at: [-34, 4, 18], intensity: 2.2 },
			{ size: [8, 46], at: [34, 4, 14], intensity: 1.4 }
		]
	},
	// A warm interior with one window high on the right: raking light for the
	// cast medal on a plaster wall.
	warm: {
		room: 0x120805,
		panels: [
			// A big diffuser beside the lens: the soft sheen across the metal.
			{ size: [30, 24], at: [15, 13, 44], intensity: 1.2, color: 0xffe6c8 },
			{ size: [16, 28], at: [30, 32, 16], intensity: 8.5, color: 0xffe2c0 },
			{ size: [30, 8], at: [0, 36, 12], intensity: 0.8, color: 0xffd9b0 },
			{ size: [6, 30], at: [-36, -4, 18], intensity: 0.35, color: 0xc08060 }
		]
	}
};

/** An environment texture for scene.environment. */
export function environment(renderer: THREE.WebGLRenderer, preset: EnvPreset): THREE.Texture {
	const p = PRESETS[preset];
	const scene = new THREE.Scene();
	const room = new THREE.Mesh(
		new THREE.SphereGeometry(60, 48, 24),
		new THREE.MeshBasicMaterial({ color: p.room, side: THREE.BackSide })
	);
	scene.add(room);
	if (p.floor) {
		const floor = new THREE.Mesh(
			new THREE.CircleGeometry(60, 48),
			new THREE.MeshBasicMaterial({ color: p.floor })
		);
		floor.rotation.x = -Math.PI / 2;
		floor.position.y = -24;
		scene.add(floor);
	}
	const D = 45;
	for (const panel of p.panels) {
		const material = new THREE.MeshBasicMaterial({
			color: new THREE.Color(panel.color ?? 0xffffff).multiplyScalar(panel.intensity),
			side: THREE.DoubleSide
		});
		if (panel.kind === 'glow') {
			material.map = glowTexture(panel.power ?? 1.5);
			material.transparent = true;
			material.blending = THREE.AdditiveBlending;
			material.depthWrite = false;
			const m = new THREE.Mesh(new THREE.PlaneGeometry(...panel.size), material);
			m.position.set(...panel.at);
			m.lookAt(0, 0, 0);
			scene.add(m);
		} else if (panel.kind === 'arc') {
			// A flat ring at distance D in front, spanning the angles off the axis.
			const z = D * Math.cos(THREE.MathUtils.degToRad((panel.from + panel.to) / 2));
			const r0 = z * Math.tan(THREE.MathUtils.degToRad(panel.from));
			const r1 = z * Math.tan(THREE.MathUtils.degToRad(panel.to));
			const a0 = THREE.MathUtils.degToRad(panel.start);
			const a1 = THREE.MathUtils.degToRad(panel.end);
			const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 64, 1, a0, a1 - a0), material);
			m.position.z = z;
			scene.add(m);
		} else {
			const m = new THREE.Mesh(new THREE.PlaneGeometry(...panel.size), material);
			m.position.set(...panel.at);
			m.lookAt(0, 0, 0);
			scene.add(m);
		}
	}
	// A little blur, so the softboxes' edges fall off as real ones do.
	const pmrem = new THREE.PMREMGenerator(renderer);
	const rt = pmrem.fromScene(scene, 0.025, 0.1, 200);
	pmrem.dispose();
	scene.traverse((o) => {
		const mesh = o as THREE.Mesh;
		if (mesh.isMesh) {
			mesh.geometry.dispose();
			const m = mesh.material as THREE.MeshBasicMaterial;
			m.map?.dispose();
			m.dispose();
		}
	});
	return rt.texture;
}

/** A softbox's face: 1 at the centre, falling smoothly to 0 at the edge of
 *  the ellipse it fills. Linear light. */
function glowTexture(power: number, size = 128): THREE.DataTexture {
	const data = new Float32Array(size * size * 4);
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const u = ((x + 0.5) / size) * 2 - 1;
			const v = ((y + 0.5) / size) * 2 - 1;
			const d = Math.min(1, Math.sqrt(u * u + v * v));
			const k = Math.pow(1 - d * d * (3 - 2 * d), power);
			const i = (y * size + x) * 4;
			data[i] = data[i + 1] = data[i + 2] = k;
			data[i + 3] = 1;
		}
	}
	const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.FloatType);
	t.magFilter = THREE.LinearFilter;
	t.minFilter = THREE.LinearFilter;
	t.needsUpdate = true;
	return t;
}

/** The studio brought close. An environment is infinitely far away, so it
 *  lights every coin in a row alike — the mark of a render. Here the
 *  reflected ray of each point is followed out to a sphere of `radius` mm
 *  round `centre`, and the environment is read where it meets it: a coin at
 *  the left sees the softbox from further right than one at the right does,
 *  and the light falls off across a tray as it does under a real one. */
export function nearStudio(
	materials: THREE.Material[],
	radius: number,
	centre = new THREE.Vector3()
): { radius: { value: number }; centre: { value: THREE.Vector3 } } {
	const uniforms = { studioRadius: { value: radius }, studioCentre: { value: centre } };
	const chunk = THREE.ShaderChunk.envmap_physical_pars_fragment;
	const lookup = 'envMapRotation * reflectVec';
	if (!chunk.includes(lookup)) throw new Error('nearStudio: three.js envmap chunk changed');
	const near = /* glsl */ `
		uniform float studioRadius;
		uniform vec3 studioCentre;
		vec3 studioDirection( const in vec3 r ) {
			vec3 p = cameraPosition + transformDirectionByInverseViewMatrix( - vViewPosition, viewMatrix ) * length( vViewPosition );
			vec3 o = p - studioCentre;
			float b = dot( o, r );
			float c = dot( o, o ) - studioRadius * studioRadius;
			return normalize( o + r * ( - b + sqrt( max( b * b - c, 0.0 ) ) ) );
		}
		${chunk.replace(lookup, 'envMapRotation * studioDirection( reflectVec )')}`;
	for (const m of materials) {
		m.onBeforeCompile = (shader) => {
			shader.uniforms.studioRadius = uniforms.studioRadius;
			shader.uniforms.studioCentre = uniforms.studioCentre;
			shader.fragmentShader = shader.fragmentShader.replace(
				'#include <envmap_physical_pars_fragment>',
				near
			);
		};
		m.customProgramCacheKey = () => 'near-studio';
		m.needsUpdate = true;
	}
	return { radius: uniforms.studioRadius, centre: uniforms.studioCentre };
}
