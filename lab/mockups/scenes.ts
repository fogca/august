// The four pictures each business gets.

import * as THREE from 'three';
import type { Brand } from './brands';
import type { StillLife } from './studio';
import { book, carton, ground, jar, pile, place, slab } from './things';

const CARD = 0.07;
const PAPER = 0.05;

function life(b: Brand, color: string, view: Omit<StillLife, 'scene'>): StillLife {
	const scene = new THREE.Scene();
	scene.add(ground(color));
	return { ...view, scene };
}

export const SCENES = {
	/** Stationery on the desk, seen almost from above. */
	desk(b: Brand) {
		const set = life(b, b.surface.desk, {
			target: new THREE.Vector3(-1, 0, 0.6),
			frame: 56,
			elevation: 78,
			azimuth: 0,
			aperture: 0,
			reach: 40
		});
		// A card back in the desk's own colour would vanish: it goes on the letter.
		const onLetter = b.grounds.cardBack === b.surface.desk;
		const back = slab(b.piece('cardBack'), CARD, b.edge.card);
		const front = pile(b.piece('cardFront'), 9, CARD, b.edge.card);
		set.scene.add(
			place(slab(b.piece('letter'), PAPER, '#e8e5de', 0.02), -12.6, 0.8, 0.045),
			place(slab(b.piece('envelope'), 0.18, b.edge.card, 0.15), 10, -8.2, -0.08),
			onLetter ? place(back, -7.6, 8, -0.16, PAPER + 0.02) : place(back, 14.4, 8.4, -0.2),
			onLetter ? place(front, 11.4, 9.6, 0.12) : place(front, 3.4, 6.4, 0.14),
			place(slab(b.piece('ticket'), CARD, b.edge.card), onLetter ? 8.4 : 11.6, 1.2, 0.05)
		);
		return set;
	},
	/** Three posters on a wall. */
	posters(b: Brand) {
		const set = life(b, b.surface.wall, {
			target: new THREE.Vector3(0, 0, 0),
			frame: 148,
			elevation: 90,
			azimuth: 0,
			aperture: 0,
			reach: 90
		});
		(['poster1', 'poster2', 'poster3'] as const).forEach((name, i) =>
			set.scene.add(place(slab(b.piece(name), 0.12, '#dedbd3', 0.02), (i - 1) * 46, 0, 0, 0.9))
		);
		return set;
	},
	/** The goods, standing. */
	goods(b: Brand) {
		const set = life(b, b.surface.goods, {
			target: new THREE.Vector3(0.2, 3.6, 0.6),
			frame: 39,
			elevation: 22,
			azimuth: -14,
			aperture: 0.35,
			reach: 45,
			// The sun in front, or the faces turned to the camera stand in shade.
			sun: new THREE.Vector3(-0.5, 0.55, 0.67),
			gain: 1.3
		});
		const front = b.piece('boxFront');
		const side = b.piece('boxSide');
		const top = b.piece('boxTop');
		// Whichever side of the card stands out from the ground.
		const card = b.grounds.cardFront === b.surface.goods ? 'cardBack' : 'cardFront';
		set.scene.add(
			place(carton(front, side, top), -5.4, -1.2, 0.3),
			place(jar(b.piece('label'), b.piece('lid'), '#f4f0e6'), 5.4, 0.2, 0.1),
			place(slab(b.piece(card), CARD, b.edge.card), -4.8, 7.4, 0.12),
			place(pile(b.piece('ticket'), 5, CARD, b.edge.card), 7.8, 9.4, -0.2)
		);
		return set;
	},
	/** The book, close. */
	book(b: Brand) {
		const set = life(b, b.surface.book, {
			target: new THREE.Vector3(0.8, 2, 1.6),
			frame: 42,
			elevation: 60,
			azimuth: -20,
			aperture: 0.7,
			reach: 40
		});
		set.scene.add(
			place(book(b.piece('cover'), b.piece('spine'), b.edge.cover), -3, 0, 0.1),
			place(pile(b.piece('cardBack'), 14, CARD, b.edge.card), 11, -5, -0.2),
			place(slab(b.piece('ticket'), CARD, b.edge.card), 11.4, 4.8, 0.34),
			place(slab(b.piece('cardFront'), CARD, b.edge.card), 11.8, 11.4, -0.12)
		);
		return set;
	}
};

export type SceneName = keyof typeof SCENES;
