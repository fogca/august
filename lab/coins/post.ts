// The photograph after the render: depth of field for close-ups, a little
// bloom where the metal flares, film grain and the falling-off of the lens
// towards the corners. Each is optional and mild — enough that a frame stops
// reading as a clean render.

import * as THREE from 'three';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

export interface PostOptions {
	/** Bloom strength (0: none). */
	bloom?: number;
	/** Grain amount, in output levels (0.03 ≈ 8/255 at its strongest). */
	grain?: number;
	/** How much the corners darken, 0…1. */
	vignette?: number;
	/** Below this luminance the grain fades out, so a black ground stays black. */
	floor?: number;
	/** Depth of field: the distance in focus, and the blur per mm away from it. */
	dof?: { focus: number; aperture: number; maxblur?: number };
}

const GrainVignette = {
	uniforms: {
		tDiffuse: { value: null as THREE.Texture | null },
		amount: { value: 0.03 },
		vignette: { value: 0.2 },
		seed: { value: 0 },
		blackFloor: { value: 0 },
		resolution: { value: new THREE.Vector2(1, 1) }
	},
	vertexShader: /* glsl */ `
		varying vec2 vUv;
		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
		}`,
	fragmentShader: /* glsl */ `
		uniform sampler2D tDiffuse;
		uniform float amount;
		uniform float vignette;
		uniform float seed;
		uniform float blackFloor;
		uniform vec2 resolution;
		varying vec2 vUv;
		float hash(vec2 p) {
			p = fract(p * vec2(443.897, 441.423) + seed);
			p += dot(p, p.yx + 19.19);
			return fract((p.x + p.y) * p.x);
		}
		void main() {
			vec4 c = texture2D(tDiffuse, vUv);
			vec2 px = floor(vUv * resolution);
			// Triangular noise, strongest in the mid-tones, as film's is.
			float n = hash(px) + hash(px + 17.0) - 1.0;
			float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
			float mid = 0.35 + 0.65 * smoothstep(0.0, 0.45, l) * (1.0 - smoothstep(0.55, 1.0, l));
			if (blackFloor > 0.0) mid *= smoothstep(0.0, blackFloor, l);
			c.rgb += n * amount * mid;
			vec2 d = vUv - 0.5;
			d.x *= resolution.x / resolution.y;
			c.rgb *= mix(1.0, smoothstep(1.05, 0.25, length(d)), vignette);
			gl_FragColor = c;
		}`
};

export interface Post {
	render(t: number): void;
}

export function makePost(
	renderer: THREE.WebGLRenderer,
	scene: THREE.Scene,
	camera: THREE.Camera,
	width: number,
	height: number,
	o: PostOptions
): Post {
	const dpr = renderer.getPixelRatio();
	const target = new THREE.WebGLRenderTarget(width * dpr, height * dpr, {
		type: THREE.HalfFloatType,
		samples: 4
	});
	const composer = new EffectComposer(renderer, target);
	composer.setPixelRatio(dpr);
	composer.setSize(width, height);
	composer.addPass(new RenderPass(scene, camera));
	if (o.dof) {
		composer.addPass(
			new BokehPass(scene, camera, {
				focus: o.dof.focus,
				aperture: o.dof.aperture,
				maxblur: o.dof.maxblur ?? 0.012
			})
		);
	}
	if (o.bloom) {
		composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), o.bloom, 0.55, 0.82));
	}
	composer.addPass(new OutputPass());
	const grain = new ShaderPass(GrainVignette);
	grain.uniforms.amount.value = o.grain ?? 0.03;
	grain.uniforms.vignette.value = o.vignette ?? 0.2;
	grain.uniforms.blackFloor.value = o.floor ?? 0;
	grain.uniforms.resolution.value.set(width * dpr, height * dpr);
	composer.addPass(grain);
	return {
		render(t: number) {
			// New grain every frame, the same grain for the same moment.
			grain.uniforms.seed.value = (t * 7.31) % 1;
			composer.render();
		}
	};
}
