// The photo studio: a renderer and the light the metal reflects.
//
// Metal shows almost nothing but its surroundings, so the "lights" are an
// environment: a dark (or white) room with softboxes and strip lights in it,
// filtered once for every roughness (PMREM). Turning the environment turns the
// light across the relief without moving the coin.

import * as THREE from 'three';

export type EnvPreset = 'noir' | 'atelier' | 'warm' | 'cameo' | 'debug' | 'debugTop';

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
		if (panel.kind === 'arc') {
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
			(mesh.material as THREE.Material).dispose();
		}
	});
	return rt.texture;
}
