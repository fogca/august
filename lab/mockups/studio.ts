// A still life on a flat ground, photographed by averaging many exposures: each
// one moves the lights a little (soft shadows, and shade where things meet), the
// camera by a fraction of a pixel (smooth edges) and across its aperture (depth
// of field).

import * as THREE from 'three';

export interface StillLife {
	scene: THREE.Scene;
	/** What the camera looks at and focuses on. */
	target: THREE.Vector3;
	/** Width of the picture at the target, cm. */
	frame: number;
	/** Degrees above the ground; 90 looks straight down. */
	elevation: number;
	/** Degrees round from the front. */
	azimuth: number;
	/** Radius of the lens opening, cm; 0 keeps everything sharp. */
	aperture: number;
	/** Half the side of the ground the shadows cover, cm. */
	reach: number;
	/** Where the sun stands, and how bright the whole exposure is. */
	sun?: THREE.Vector3;
	gain?: number;
}

const FOV = 20;
const KEY = { intensity: 2.2, from: new THREE.Vector3(-0.5, 0.75, -0.42), spread: 0.1 };
const SKY = { intensity: 1.9 };
const LIGHT_DISTANCE = 200;

/** A low-discrepancy sequence: the same picture every time, evenly sampled. */
function halton(i: number, base: number) {
	let f = 1;
	let r = 0;
	for (let n = i + 1; n > 0; n = Math.floor(n / base)) {
		f /= base;
		r += f * (n % base);
	}
	return r;
}

function light(intensity: number, reach: number, size: number) {
	const l = new THREE.DirectionalLight(0xffffff, intensity);
	l.castShadow = true;
	l.shadow.mapSize.set(size, size);
	Object.assign(l.shadow.camera, {
		left: -reach,
		right: reach,
		top: reach,
		bottom: -reach,
		near: 1,
		far: LIGHT_DISTANCE * 2
	});
	l.shadow.bias = -0.0002;
	l.shadow.normalBias = 0.02;
	return l;
}

const VERTEX = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export async function shoot(
	canvas: HTMLCanvasElement,
	set: StillLife,
	width: number,
	height: number,
	samples: number
) {
	const renderer = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(width, height, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFShadowMap;

	const { scene, target } = set;
	const gain = set.gain ?? 1.06;
	const key = light(KEY.intensity * gain, set.reach, 4096);
	const sky = light(SKY.intensity * gain, set.reach, 2048);
	for (const l of [key, sky]) {
		l.target.position.copy(target);
		scene.add(l, l.target);
	}

	const camera = new THREE.PerspectiveCamera(FOV, width / height, 1, 2000);
	const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * (width / height);
	const distance = set.frame / 2 / half;
	const el = THREE.MathUtils.degToRad(set.elevation);
	const az = THREE.MathUtils.degToRad(set.azimuth);
	const back = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
	const up = new THREE.Vector3(-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el));
	const right = new THREE.Vector3().crossVectors(up, back);
	const eye = target.clone().addScaledVector(back, distance);

	const exposure = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType });
	const sum = new THREE.WebGLRenderTarget(width, height, { type: THREE.FloatType, depthBuffer: false });
	const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
	const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
	const add = new THREE.ShaderMaterial({
		uniforms: { map: { value: exposure.texture }, weight: { value: 1 / samples } },
		vertexShader: VERTEX,
		fragmentShader: `uniform sampler2D map; uniform float weight; varying vec2 vUv;
			void main() { gl_FragColor = vec4(texture2D(map, vUv).rgb * weight, 1.0); }`,
		blending: THREE.CustomBlending,
		blendSrc: THREE.OneFactor,
		blendDst: THREE.OneFactor,
		depthTest: false,
		depthWrite: false
	});
	// A slight fall-off to the corners and a film grain.
	const print = new THREE.ShaderMaterial({
		uniforms: { map: { value: sum.texture } },
		vertexShader: VERTEX,
		fragmentShader: `uniform sampler2D map; varying vec2 vUv;
			void main() {
				vec3 c = texture2D(map, vUv).rgb;
				vec2 d = vUv - 0.5;
				c *= 1.0 - 0.28 * dot(d, d);
				gl_FragColor = vec4(c, 1.0);
				#include <colorspace_fragment>
				float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
				gl_FragColor.rgb += (n - 0.5) * 0.012;
			}`,
		depthTest: false,
		depthWrite: false
	});

	renderer.setRenderTarget(sum);
	renderer.clear();
	for (let i = 0; i < samples; i++) {
		const jitter = new THREE.Vector3(halton(i, 2), halton(i, 3), halton(i, 5))
			.subScalar(0.5)
			.multiplyScalar(KEY.spread * 2);
		key.position
			.copy(set.sun ?? KEY.from)
			.normalize()
			.add(jitter)
			.normalize()
			.multiplyScalar(LIGHT_DISTANCE)
			.add(target);
		// Cosine-weighted over the whole sky.
		const r = Math.sqrt(halton(i, 7));
		const phi = 2 * Math.PI * halton(i, 11);
		sky.position
			.set(r * Math.cos(phi), Math.sqrt(1 - r * r) + 0.02, r * Math.sin(phi))
			.normalize()
			.multiplyScalar(LIGHT_DISTANCE)
			.add(target);

		const a = Math.sqrt(halton(i, 13)) * set.aperture;
		const t = 2 * Math.PI * halton(i, 17);
		camera.position
			.copy(eye)
			.addScaledVector(right, Math.cos(t) * a)
			.addScaledVector(up, Math.sin(t) * a);
		camera.up.copy(up);
		camera.lookAt(target);
		camera.setViewOffset(width, height, halton(i, 19) - 0.5, halton(i, 23) - 0.5, width, height);

		renderer.autoClear = true;
		renderer.setRenderTarget(exposure);
		renderer.render(scene, camera);
		renderer.autoClear = false;
		renderer.setRenderTarget(sum);
		quad.material = add;
		renderer.render(quad, flat);
		if (i % 16 === 15) await new Promise(requestAnimationFrame);
	}
	renderer.autoClear = true;
	renderer.setRenderTarget(null);
	quad.material = print;
	renderer.render(quad, flat);
	return canvas.toDataURL('image/jpeg', 0.84);
}
