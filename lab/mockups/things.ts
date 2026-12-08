// The objects of a still life: cards and sheets, a book, a carton, a jar.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Sheet } from './type';

/** How deep pressed type goes, and the grain of the paper (bump units). */
const BUMP = 0.045;
const PRESS_DEPTH = 80;
const GRAIN = 14;

let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function canvas(w: number, h: number) {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	return c;
}

function texture(c: HTMLCanvasElement, color = false) {
	const t = new THREE.CanvasTexture(c);
	t.anisotropy = 16;
	if (color) t.colorSpace = THREE.SRGBColorSpace;
	return t;
}

/** Grain, and any type pressed into the sheet: the heights, and where it shines. */
function surface(w: number, h: number, press?: HTMLCanvasElement) {
	let pressed: Uint8ClampedArray | undefined;
	if (press) {
		const soft = canvas(w, h);
		const g = soft.getContext('2d')!;
		g.filter = 'blur(1.5px)';
		g.drawImage(press, 0, 0, w, h);
		pressed = g.getImageData(0, 0, w, h).data;
	}
	const bump = canvas(w, h);
	const gloss = canvas(w, h);
	const b = bump.getContext('2d')!;
	const r = gloss.getContext('2d')!;
	const heights = b.createImageData(w, h);
	const rough = r.createImageData(w, h);
	for (let i = 0; i < w * h * 4; i += 4) {
		const p = pressed ? pressed[i] / 255 : 0;
		const height = 128 + (random() - 0.5) * GRAIN - p * PRESS_DEPTH;
		heights.data.set([height, height, height, 255], i);
		const shine = 255 - p * 135;
		rough.data.set([shine, shine, shine, 255], i);
	}
	b.putImageData(heights, 0, 0);
	r.putImageData(rough, 0, 0);
	return { bumpMap: texture(bump), roughnessMap: texture(gloss) };
}

export function printed(sheet: Sheet, roughness = 0.93) {
	const { width, height } = sheet.color;
	return new THREE.MeshStandardMaterial({
		map: texture(sheet.color, true),
		...surface(width, height, sheet.pressed ? sheet.press : undefined),
		bumpScale: BUMP,
		roughness
	});
}

export const plain = (color: string, roughness = 0.9) =>
	new THREE.MeshStandardMaterial({ color, roughness });

function shaded<T extends THREE.Object3D>(o: T) {
	o.traverse((m) => {
		m.castShadow = true;
		m.receiveShadow = true;
	});
	return o;
}

/** The ground everything lies on. */
export function ground(color: string) {
	const grain = surface(1024, 1024).bumpMap;
	grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
	grain.repeat.set(24, 24);
	const m = new THREE.Mesh(
		new THREE.PlaneGeometry(900, 900),
		new THREE.MeshStandardMaterial({ color, roughness: 0.96, bumpMap: grain, bumpScale: 0.12 })
	);
	m.rotation.x = -Math.PI / 2;
	m.receiveShadow = true;
	return m;
}

function outline(w: number, h: number, r: number) {
	const s = new THREE.Shape();
	const x = -w / 2;
	const y = -h / 2;
	s.moveTo(x + r, y);
	s.lineTo(x + w - r, y);
	s.quadraticCurveTo(x + w, y, x + w, y + r);
	s.lineTo(x + w, y + h - r);
	s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	s.lineTo(x + r, y + h);
	s.quadraticCurveTo(x, y + h, x, y + h - r);
	s.lineTo(x, y + r);
	s.quadraticCurveTo(x, y, x + r, y);
	return s;
}

/** A card, sheet or board lying flat, printed side up, its top towards the back. */
export function slab(sheet: Sheet, thickness: number, edge: string, corner = 0.12) {
	const shape = outline(sheet.w, sheet.h, corner);
	const body = new THREE.Mesh(
		new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }),
		plain(edge)
	);
	body.rotation.x = -Math.PI / 2;
	const face = new THREE.ShapeGeometry(shape);
	const at = face.getAttribute('position');
	const uv = face.getAttribute('uv');
	for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / sheet.w + 0.5, at.getY(i) / sheet.h + 0.5);
	const top = new THREE.Mesh(face, printed(sheet));
	top.rotation.x = -Math.PI / 2;
	top.position.y = thickness + 0.004;
	return shaded(new THREE.Group().add(body, top));
}

/** Lays an object on the ground (or at a height), turned by `turn` radians. */
export function place<T extends THREE.Object3D>(o: T, x: number, z: number, turn = 0, y = 0) {
	o.position.set(x, y, z);
	o.rotation.y = turn;
	return o;
}

/** A pile of cards, each a little out of true; the top one shows `top`. */
export function pile(top: Sheet, count: number, thickness: number, edge: string) {
	const g = new THREE.Group();
	for (let i = 0; i < count; i++) {
		const card =
			i === count - 1
				? slab(top, thickness, edge)
				: new THREE.Group().add(
						shaded(
							place(
								new THREE.Mesh(
									new THREE.BoxGeometry(top.w - 0.02, thickness, top.h - 0.02),
									plain(edge)
								),
								0,
								0,
								0,
								thickness / 2
							)
						)
					);
		g.add(
			place(card, (random() - 0.5) * 0.14, (random() - 0.5) * 0.14, (random() - 0.5) * 0.03, i * (thickness + 0.012))
		);
	}
	return g;
}

/** A carton standing on the ground, its front to the camera. */
export function carton(front: Sheet, side: Sheet, top: Sheet) {
	const [f, s, t] = [printed(front, 0.72), printed(side, 0.72), printed(top, 0.72)];
	const m = new THREE.Mesh(
		new RoundedBoxGeometry(front.w, front.h, side.w, 4, 0.12),
		[s, s, t, t, f, f]
	);
	m.position.y = front.h / 2;
	return shaded(new THREE.Group().add(m));
}

/** A jar with a paper label round it and a printed lid. */
export function jar(label: Sheet, lid: Sheet, glass: string) {
	const radius = label.w / (2 * Math.PI);
	const height = label.h + 2.2;
	const body = new THREE.Mesh(
		new THREE.CylinderGeometry(radius - 0.03, radius - 0.03, height, 128),
		new THREE.MeshPhysicalMaterial({ color: glass, roughness: 0.18, clearcoat: 1 })
	);
	body.position.y = height / 2;
	const wrap = new THREE.Mesh(
		new THREE.CylinderGeometry(radius, radius, label.h, 128, 1, true),
		printed(label, 0.8)
	);
	// A quarter turn brings the first of the label's two fronts to the camera.
	wrap.rotation.y = -Math.PI / 2;
	wrap.position.y = 0.9 + label.h / 2;
	const capHeight = 1.4;
	const side = new THREE.MeshStandardMaterial({
		color: new THREE.Color(edgeOf(lid)),
		roughness: 0.42,
		metalness: 0.1
	});
	const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.01, radius * 1.01, capHeight, 128), [
		side,
		printed(lid, 0.5),
		side
	]);
	cap.position.y = height + capHeight / 2 - 0.1;
	return shaded(new THREE.Group().add(body, wrap, cap));
}

/** The colour a sheet was laid in, read from its corner. */
function edgeOf(sheet: Sheet) {
	const [r, g, b] = sheet.g.getImageData(1, 1, 1, 1).data;
	return `rgb(${r}, ${g}, ${b})`;
}

/** A closed book lying on its back. */
export function book(cover: Sheet, spine: Sheet, board: string) {
	const BOARD = 0.28;
	const PAGES = 2.1;
	const lines = canvas(64, 512);
	const g = lines.getContext('2d')!;
	g.fillStyle = '#f1ede4';
	g.fillRect(0, 0, 64, 512);
	for (let y = 0; y < 512; y += 5) {
		g.fillStyle = `rgba(90, 80, 60, ${0.08 + random() * 0.14})`;
		g.fillRect(0, y, 64, 1.5);
	}
	const leaves = new THREE.MeshStandardMaterial({ map: texture(lines, true), roughness: 0.95 });
	const pages = new THREE.Mesh(new THREE.BoxGeometry(cover.w - 0.35, PAGES, cover.h - 0.5), leaves);
	pages.position.set(-0.05, BOARD + PAGES / 2, 0);
	const base = new THREE.Mesh(new THREE.BoxGeometry(cover.w, BOARD, cover.h), plain(board, 0.75));
	base.position.y = BOARD / 2;
	const lidBoard = slab(cover, BOARD, board, 0.1);
	lidBoard.position.y = BOARD + PAGES;
	const height = PAGES + 2 * BOARD;
	const back = new THREE.Mesh(new THREE.BoxGeometry(BOARD, height - 0.02, cover.h), plain(board, 0.75));
	back.position.set(-cover.w / 2 + BOARD / 2 - 0.02, height / 2, 0);
	const title = new THREE.Mesh(new THREE.PlaneGeometry(height, cover.h - 0.1), printed(spine, 0.75));
	title.geometry.rotateX(-Math.PI / 2);
	title.geometry.rotateZ(Math.PI / 2);
	title.position.set(-cover.w / 2 - 0.025, height / 2, 0);
	return shaded(new THREE.Group().add(base, pages, lidBoard, back, title));
}
