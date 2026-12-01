// The coinage as an interface (2026-12-01, at the user's request — Veda's
// film 08, "こういうのも作って欲しい。背景は#f6f6f6で"). On paper white, a
// coin in a viewfinder turns over; a scan line passes down it and leaves the
// die drawing behind; the view pulls back to nine panels of an app built on
// the coinage, each a coin at work — authenticated, picking a weight, turning,
// joining letters, held in a net of points, orbited by its legend, listed in
// a wallet, passed round a ring — while the scan passes back up and leaves
// the metal; then in again, and round. The lines are the site's violet
// (#4640A0, the ground of its opening) and a dotted grey; the type is GODET.

import * as THREE from 'three';
import { buildCoin, type Coin, type CoinSpec, type Quality } from '$lib/coins/coin.js';
import {
	CAP,
	DENOMINATIONS,
	LEGEND_FEATURES,
	coinSpec,
	valueWithSign
} from '$lib/coins/designs.js';
import type { FinishName, MetalName } from '$lib/coins/metals.js';
import { outlinePath } from '$lib/coins/shape.js';
import { environment, nearStudio } from '$lib/coins/studio.js';
import { elementMarkup, measure } from '$lib/coins/svg.js';
import type { SceneContext, SceneRun } from './scenes.js';

const PAPER = '#f6f6f6';
const VIOLET = '#4640a0';
const DOT = '#c2c2c8';
const INK = '#1d1d1f';
const MUTE = '#8f8f97';
const DRAW = '#aeaeb5';
const SVGNS = 'http://www.w3.org/2000/svg';

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** A number for SVG markup. */
const n = (v: number) => (Math.abs(v) < 5e-4 ? '0' : v.toFixed(3));

/** Cell pitch, mm: the panels sit on a 3 × 3 grid this far apart. */
const P = 64;
/** Viewfinder brackets, mm square. */
const B = 38;

const den = (value: number) => DENOMINATIONS.find((d) => d.value === value)!;

/** A plain token with one character each side (as the hoard's). */
function tokenSpec(ch: string, metal: MetalName, finish: FinishName): CoinSpec {
	const size = 9.4 / CAP;
	const glyph = {
		type: 'text' as const,
		text: ch,
		y: (size * CAP) / 2,
		size,
		weight: 500,
		features: LEGEND_FEATURES
	};
	const face = {
		rim: { width: 0.85, height: 0.24 },
		dish: 0.04,
		groups: [{ elements: [glyph], height: 0.28, bevel: 0.057 }]
	};
	return {
		id: `token-${ch}`,
		diameter: 20,
		thickness: 1.9,
		shape: { kind: 'circle' },
		metal,
		finish,
		obverse: face,
		reverse: face,
		edge: { kind: 'reeded', count: 80, depth: 0.04 },
		seed: 7
	};
}

export async function ui(ctx: SceneContext): Promise<SceneRun> {
	const p = ctx.params;
	const finish = (p.get('finish') as FinishName) ?? 'token';
	const quality = (p.get('quality') as Quality) ?? 'medium';
	const res = Number(p.get('res') ?? 1536);
	const small = Math.max(256, Math.round(res / 3));
	const duration = Number(p.get('duration') ?? 10);
	// The film's beats are written for ten seconds; a longer one is slower.
	const k = duration / 10;

	// Each panel is its own little product shot: every coin has the studio
	// close round it (nearStudio), so its face shades from the softbox's
	// bright corner to the dark of the flag, as a photographed coin does.
	const studios: { coin: Coin; centre: THREE.Vector3; radius: { value: number } }[] = [];
	const near = Number(p.get('near') ?? 46);
	const build = async (spec: CoinSpec, r: number, label: string): Promise<Coin> => {
		ctx.setStatus(`building ${label}…`);
		const coin = await buildCoin(spec, { font: ctx.font, res: r, quality });
		ctx.scene.add(coin.group);
		const centre = new THREE.Vector3();
		const { radius } = nearStudio(coin.materials, near, centre);
		studios.push({ coin, centre, radius });
		return coin;
	};
	const fit = (coin: Coin, mm: number) => coin.group.scale.setScalar(mm / coin.spec.diameter);
	const at = (r: number, c: number) => ({ x: (c - 1) * P, y: (1 - r) * P });

	// The coins.
	const heroDen = den(100);
	const heroSpec = coinSpec(heroDen, finish);
	const hero = await build(heroSpec, res, '&100');
	const genuine = await build(coinSpec(den(50), finish), small * 2, '&50');
	fit(genuine, 21);
	const knob = await build(coinSpec(den(20), finish), small, 'knob');
	fit(knob, 8.6);
	const scallop = await build(coinSpec(den(10), finish), small * 2, '&10');
	fit(scallop, 22.5);
	const hub = await build(tokenSpec('&', 'copper', finish), small, '&');
	fit(hub, 13.6);
	const net = await build(coinSpec(den(20), finish), small, '&20');
	fit(net, 16.4);
	const orbit = await build(coinSpec(den(5), finish), small, '&5');
	fit(orbit, 15.6);
	const ring = await build(coinSpec(den(2), finish), small, '&2');
	fit(ring, 9.4);
	const ledgerValues = [100, 20, 5, 50, 10];
	const ledger: Coin[] = [];
	for (const v of ledgerValues) {
		const c = await build(coinSpec(den(v), finish), small, `ledger ${v}`);
		fit(c, 8.4);
		ledger.push(c);
	}

	// Paper white, and the studio for metal on it.
	ctx.scene.environment = environment(ctx.renderer, 'paper');
	// Darker than the lab's default: on white, metal must hold its darks.
	if (!p.has('exposure')) ctx.renderer.toneMappingExposure = 0.9;
	ctx.scene.background = new THREE.Color(PAPER);
	ctx.renderer.localClippingEnabled = true;

	// The hero is cut away above the scan line (its drawing shows there).
	const heroR = heroDen.diameter / 2 + 0.6;
	const scanPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e6);
	for (const m of hero.materials) m.clippingPlanes = [scanPlane];
	// The wallet's coins are cut at its baseline, and fade as they leave the top.
	const ledgerAt = at(2, 1);
	const pillH = 11.6;
	const pillW = 46;
	const pitch = 14.6;
	const baseY = ledgerAt.y - pitch;
	const basePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -baseY);
	for (const c of ledger) {
		for (const m of c.materials) {
			m.clippingPlanes = [basePlane];
			m.transparent = true;
		}
	}

	// The hero's drawing, as the plates draw it: outline, rim, core, legend, figure.
	const face = heroSpec.reverse;
	const rimW = face.rim?.width ?? 1;
	const drawing =
		`<path d="${outlinePath(heroDen.shape, heroDen.diameter / 2)}"/>` +
		`<path d="${outlinePath(heroDen.shape, heroDen.diameter / 2 - rimW)}"/>` +
		(heroDen.core ? `<circle r="${heroDen.core.diameter / 2}"/>` : '') +
		face.groups.flatMap((g) => g.elements.map((e) => elementMarkup(ctx.font, e))).join('');

	// The legend that orbits the &5.
	const orbitText = 'TEMPVS·ET·FORMA·TEMPVS·ET·FORMA·';
	const orbitR = 21.5;
	const orbitLen = measure(ctx.font, orbitText, {
		size: 1,
		weight: 500,
		tracking: 0.12,
		features: LEGEND_FEATURES
	});
	const orbitSize = (2 * Math.PI * orbitR * 0.985) / orbitLen;

	// A net of points round the &20: an icosahedron, turning.
	const phi = (1 + Math.sqrt(5)) / 2;
	const ico: THREE.Vector3[] = [];
	for (const a of [-1, 1])
		for (const b of [-phi, phi]) {
			ico.push(new THREE.Vector3(0, a, b), new THREE.Vector3(a, b, 0), new THREE.Vector3(b, 0, a));
		}
	const edges: [number, number][] = [];
	for (let i = 0; i < ico.length; i++)
		for (let j = i + 1; j < ico.length; j++)
			if (Math.abs(ico[i].distanceTo(ico[j]) - 2) < 1e-6) edges.push([i, j]);
	const icoR = 22.5 / Math.sqrt(1 + phi * phi);

	// The camera: close on the hero, or back to show all nine panels.
	const cam = ctx.camera;
	cam.fov = 12;
	const aspect = ctx.width / ctx.height;
	const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
	const closeW = 66;
	const farW = 3 * P + 26;

	const svg = document.createElementNS(SVGNS, 'svg');
	svg.setAttribute('preserveAspectRatio', 'none');
	svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:hidden';
	ctx.overlay.appendChild(svg);

	return {
		duration,
		fps: 25,
		frame(T) {
			const t = T / k;
			// Pull back after the first scan, push in again before the end.
			const z = inOut(span(t, 3.3, 4.05)) - inOut(span(t, 7.45, 8.2));
			const width = Math.exp(lerp(Math.log(closeW), Math.log(farW), z));
			const halfW = width / 2;
			const halfH = halfW / aspect;
			const dist = halfH / tanH;
			cam.position.set(0, 0, dist);
			cam.near = dist / 20;
			cam.far = dist * 4;
			cam.lookAt(0, 0, 0);
			cam.updateProjectionMatrix();
			svg.setAttribute('viewBox', `${n(-halfW)} ${n(-halfH)} ${n(2 * halfW)} ${n(2 * halfH)}`);

			// Lines thicken a little as the view closes in, as a drawing's would
			// when enlarged — though not as much.
			const pxPerMM = ctx.width / width;
			const grow = Math.pow(pxPerMM / (ctx.width / farW), 0.45);
			const px = (v: number) => v / pxPerMM;
			const sw = px(1.7 * grow);
			const dotGap = px(4.2 * grow);
			const solid = (w = sw, color = VIOLET) =>
				`fill="none" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"`;
			const dotted = (w = sw * 1.1) =>
				`fill="none" stroke="${DOT}" stroke-width="${n(w)}" stroke-linecap="round" stroke-dasharray="0 ${n(dotGap)}"`;
			const Y = (y: number) => -y;
			const out: string[] = [
				`<style>text{font-family:'GODET Sans';font-feature-settings:'kern' 1,'liga' 1}</style>`
			];

			const brackets = (cx: number, cy: number) => {
				const h = B / 2;
				const L = B * 0.19;
				const r = B * 0.07;
				const corner = (sx: number, sy: number) => {
					const x = cx + sx * h;
					const y = Y(cy) + sy * h;
					return (
						`M${n(x)},${n(y - sy * L)}L${n(x)},${n(y - sy * r)}` +
						`Q${n(x)},${n(y)} ${n(x - sx * r)},${n(y)}L${n(x - sx * L)},${n(y)}`
					);
				};
				out.push(
					`<path d="${corner(-1, -1)}${corner(1, -1)}${corner(1, 1)}${corner(-1, 1)}" ${solid()}/>`
				);
			};
			const pill = (cx: number, cy: number, attrs: string, opacity = 1) =>
				out.push(
					`<rect x="${n(cx - pillW / 2)}" y="${n(Y(cy) - pillH / 2)}" width="${pillW}" height="${pillH}" rx="${pillH / 2}" ${attrs} opacity="${n(opacity)}"/>`
				);

			// The light moves a little over the whole film.
			ctx.scene.environmentRotation.set(0, Math.sin((t / 10) * Math.PI * 2) * 0.35, 0);

			// ── The hero, in its viewfinder: it turns over, then the scan.
			{
				const calm = 1 - (ease(span(t, 1.9, 2.15)) - ease(span(t, 6.4, 7.0)));
				const turn = (inOut(span(t, 1.05, 2.05)) + inOut(span(t, 8.35, 9.35))) * Math.PI * 2;
				const a = (t / 10) * Math.PI * 2;
				hero.group.rotation.set(
					Math.sin(a * 2) * 0.07 * calm,
					Math.PI + turn + Math.sin(a * 3 + 0.5) * 0.12 * calm - Math.sin(0.5) * 0.12 * calm,
					0
				);
				// Down the face first (metal → drawing), later back up (drawing → metal).
				let scan = Infinity;
				let line = 0;
				if (t >= 2.2 && t < 3.1) scan = lerp(heroR, -heroR, inOut(span(t, 2.2, 3.1)));
				else if (t >= 3.1 && t < 4.4) scan = -heroR;
				else if (t >= 4.4 && t < 6.3) scan = lerp(-heroR, heroR, inOut(span(t, 4.4, 6.3)));
				if (t < 4) line = ease(span(t, 2.05, 2.2)) * (1 - ease(span(t, 3.15, 3.4)));
				else line = ease(span(t, 4.2, 4.4)) * (1 - ease(span(t, 6.35, 6.6)));
				scanPlane.constant = Number.isFinite(scan) ? scan : 1e6;
				brackets(0, 0);
				if (Number.isFinite(scan) && scan < heroR + 1) {
					const top = heroR + 2;
					out.push(
						`<clipPath id="scan"><rect x="${-B}" y="${n(-top)}" width="${2 * B}" height="${n(Math.max(0, top - scan))}"/></clipPath>` +
							`<g clip-path="url(#scan)" fill="none" stroke="${DRAW}" stroke-width="${n(px(1.1 * grow))}" stroke-linejoin="round">${drawing}</g>`
					);
				}
				if (line > 0.001) {
					const y = Number.isFinite(scan) ? Math.max(-heroR, Math.min(heroR, scan)) : heroR;
					out.push(
						`<path d="M${n(-B * 0.47)},${n(Y(y))}H${n(B * 0.47)}" ${solid(sw * 1.15)} opacity="${n(line)}"/>`
					);
				}
			}

			// The rest only while pulled back (and a moment either side).
			const shown = z > 0.02;
			for (const c of [genuine, knob, scallop, hub, net, orbit, ring, ...ledger])
				c.group.visible = shown;
			if (shown) {
				// ── Authenticated: the &50 spins in its viewfinder, ticked.
				{
					const { x, y } = at(0, 0);
					genuine.group.position.set(x, y, 0);
					genuine.group.rotation.set(-0.1, t * 1.45, 0);
					brackets(x, y);
					const bx = x + B * 0.3;
					const by = Y(y) + B * 0.28;
					const r = 3.7;
					out.push(
						`<circle cx="${n(bx)}" cy="${n(by)}" r="${r}" fill="${VIOLET}"/>` +
							`<path d="M${n(bx - 1.5)},${n(by + 0.05)}L${n(bx - 0.45)},${n(by + 1.1)}L${n(bx + 1.6)},${n(by - 1.1)}" fill="none" stroke="#fff" stroke-width="${n(Math.max(0.55, sw))}" stroke-linecap="round" stroke-linejoin="round"/>`
					);
				}

				// ── A weight picker: Thin, Medium, Black; the knob is a coin.
				{
					const { x, y } = at(0, 1);
					const names = [
						['Thin', 100],
						['Medium', 500],
						['Black', 900]
					] as const;
					// Medium → Black → Thin → Medium.
					const steps: [number, number, number][] = [
						[4.55, 1, 2],
						[5.75, 2, 0],
						[6.95, 0, 1]
					];
					let pos = 1;
					for (const [t0, from, to] of steps)
						if (t >= t0) pos = lerp(from, to, inOut(span(t, t0, t0 + 0.5)));
					names.forEach(([name, w], i) => {
						const py = y + pitch - i * pitch;
						const on = clamp01(1 - Math.abs(pos - i));
						pill(x, py, dotted(), 1 - on);
						if (on > 0) pill(x, py, solid(), on);
						const tx = x - pillW / 2 + 14.2;
						const ty = Y(py) + (4.6 * CAP) / 2;
						const style = `font-size="4.6" style="font-variation-settings:'wght' ${w}" font-weight="${w}"`;
						out.push(
							`<text x="${n(tx)}" y="${n(ty)}" ${style} fill="${MUTE}" opacity="${n(1 - on)}">${name}</text>` +
								`<text x="${n(tx)}" y="${n(ty)}" ${style} fill="${INK}" opacity="${n(on)}">${name}</text>`
						);
					});
					knob.group.position.set(x - pillW / 2 + pillH / 2, y + pitch - pos * pitch, 0);
					knob.group.rotation.set(0, Math.PI + Math.sin(t * 2.1) * 0.25, -t * 0.4);
				}

				// ── The scalloped &10 turns in its viewfinder like a wheel.
				{
					const { x, y } = at(0, 2);
					scallop.group.position.set(x, y, 0);
					scallop.group.rotation.set(-0.12, Math.PI + 0.1, -t * 0.42);
					brackets(x, y);
				}

				// ── The ampersand joins letters: a hub and its spokes.
				{
					const { x, y } = at(1, 0);
					hub.group.position.set(x, y, 0);
					hub.group.rotation.set(-0.08, Math.sin(t * 1.3) * 0.16, 0);
					const letters = ['A', 'G', 'M', 'Q', 'R', 'S', 'a', 'g'];
					const spin = t * 0.16;
					const ringR = 8.9;
					const nodeR = 4.8;
					const reach = 22.5;
					const slot = Math.floor((t - 3.9) / 0.55);
					const into = ((t - 3.9) % 0.55) / 0.55;
					const target = (((slot * 3) % 8) + 8) % 8;
					out.push(`<circle cx="${n(x)}" cy="${n(Y(y))}" r="${ringR}" ${solid()}/>`);
					letters.forEach((ch, i) => {
						const a = spin + (i * Math.PI) / 4 + Math.PI / 8;
						const ca = Math.cos(a);
						const sa = Math.sin(a);
						const nx = x + ca * reach;
						const ny = y + sa * reach;
						const lit = t >= 3.9 && i === target ? ease(span(into, 0.55, 0.75)) : 0;
						out.push(
							`<path d="M${n(x + ca * (ringR + 1.4))},${n(Y(y + sa * (ringR + 1.4)))}L${n(nx - ca * (nodeR + 1.2))},${n(Y(ny - sa * (nodeR + 1.2)))}" ${dotted()}/>` +
								`<circle cx="${n(nx)}" cy="${n(Y(ny))}" r="${nodeR}" ${dotted()} opacity="${n(1 - lit)}"/>` +
								(lit > 0
									? `<circle cx="${n(nx)}" cy="${n(Y(ny))}" r="${nodeR}" ${solid()} opacity="${n(lit)}"/>`
									: '') +
								`<text x="${n(nx)}" y="${n(Y(ny) + (4.2 * (ch === ch.toUpperCase() ? CAP : 0.5)) / 2)}" font-size="4.2" text-anchor="middle" fill="${lit > 0.5 ? VIOLET : MUTE}" style="font-variation-settings:'wght' 500" font-weight="500">${ch}</text>`
						);
						// A pulse runs out along the spoke to the letter it lights.
						if (t >= 3.9 && i === target && into < 0.6) {
							const s = ringR + 1.4 + (reach - nodeR - ringR - 2.6) * inOut(clamp01(into / 0.55));
							out.push(
								`<circle cx="${n(x + ca * s)}" cy="${n(Y(y + sa * s))}" r="0.85" fill="${VIOLET}"/>`
							);
						}
					});
				}

				// ── A net of points round the &20, turning.
				{
					const { x, y } = at(1, 2);
					net.group.position.set(x, y, 0);
					net.group.rotation.set(0.05, Math.PI + Math.sin(t * 0.9) * 0.2, 0);
					const rot = new THREE.Euler(0.42, 0.3 + t * 0.3, 0.12, 'XYZ');
					const v = ico.map((q) => q.clone().multiplyScalar(icoR).applyEuler(rot));
					const hole = 16.4 / 2 + 0.8;
					const back: string[] = [];
					const front: string[] = [];
					for (const [i, j] of edges) {
						const seg = `<path d="M${n(x + v[i].x)},${n(Y(y + v[i].y))}L${n(x + v[j].x)},${n(Y(y + v[j].y))}" ${dotted(sw)}/>`;
						(v[i].z + v[j].z < 0 ? back : front).push(seg);
					}
					for (const q of v) {
						const dot = `<circle cx="${n(x + q.x)}" cy="${n(Y(y + q.y))}" r="0.8" fill="${VIOLET}"/>`;
						(q.z < 0 ? back : front).push(dot);
					}
					out.push(
						`<mask id="net"><rect x="${n(x - 40)}" y="${n(Y(y) - 40)}" width="80" height="80" fill="#fff"/><circle cx="${n(x)}" cy="${n(Y(y))}" r="${n(hole)}" fill="#000"/></mask>` +
							`<g mask="url(#net)">${back.join('')}${front.join('')}</g>`
					);
				}

				// ── The &5 spins, its legend orbiting it.
				{
					const { x, y } = at(2, 0);
					orbit.group.position.set(x, y, 0);
					orbit.group.rotation.set(-0.08, t * 1.9, 0);
					const r1 = 13.6;
					out.push(`<circle cx="${n(x)}" cy="${n(Y(y))}" r="${r1}" ${dotted()}/>`);
					for (const a0 of [0, Math.PI]) {
						const a = a0 + t * 1.05;
						out.push(
							`<circle cx="${n(x + Math.cos(a) * r1)}" cy="${n(Y(y + Math.sin(a) * r1))}" r="0.95" fill="${VIOLET}"/>`
						);
					}
					const d = `M${n(x - orbitR)},${n(Y(y))}a${orbitR},${orbitR} 0 1,1 ${2 * orbitR},0a${orbitR},${orbitR} 0 1,1 ${-2 * orbitR},0`;
					out.push(
						`<g transform="rotate(${n((-t * 0.12 * 180) / Math.PI)} ${n(x)} ${n(Y(y))})">` +
							`<path id="orbit" d="${d}" fill="none"/>` +
							`<text font-size="${n(orbitSize)}" letter-spacing="${n(orbitSize * 0.12)}" fill="${MUTE}" style="font-variation-settings:'wght' 500;font-feature-settings:${LEGEND_FEATURES}" font-weight="500"><textPath href="#orbit">${orbitText}</textPath></text></g>`
					);
				}

				// ── A wallet: amounts in the coinage's own sign, scrolling up.
				{
					const { x, y } = at(2, 1);
					let offset = 0;
					for (const t0 of [4.7, 5.9, 7.1]) offset += inOut(span(t, t0, t0 + 0.55));
					out.push(
						`<clipPath id="ledger"><rect x="${n(x - 40)}" y="${n(Y(y) - 40)}" width="80" height="${n(40 + (y - baseY))}"/></clipPath>`
					);
					const rows: string[] = [];
					ledger.forEach((coin, i) => {
						const s = i - offset;
						const py = y + pitch - s * pitch;
						const fade = clamp01(1 + s * 1.6);
						const visible = s > -0.7 && s < 2.6;
						coin.group.visible = visible;
						if (!visible) return;
						coin.group.position.set(x - pillW / 2 + pillH / 2, py, 0);
						coin.group.rotation.set(0, Math.PI + Math.sin(t * 1.7 + i) * 0.2, 0);
						for (const m of coin.materials) m.opacity = fade;
						rows.push(
							`<rect x="${n(x - pillW / 2)}" y="${n(Y(py) - pillH / 2)}" width="${pillW}" height="${pillH}" rx="${pillH / 2}" ${solid()} opacity="${n(fade)}"/>` +
								`<text x="${n(x - pillW / 2 + 14.2)}" y="${n(Y(py) + (4.8 * CAP) / 2)}" font-size="4.8" fill="${INK}" opacity="${n(fade)}" style="font-variation-settings:'wght' 500" font-weight="500">${valueWithSign(ledgerValues[i])}</text>` +
								`<text x="${n(x + pillW / 2 - 5.5)}" y="${n(Y(py) + (3.2 * CAP) / 2)}" font-size="3.2" text-anchor="end" fill="${MUTE}" opacity="${n(fade)}" style="font-variation-settings:'wght' 500" font-weight="500">GODET</text>`
						);
					});
					out.push(
						`<g clip-path="url(#ledger)">${rows.join('')}</g>` +
							`<path d="M${n(x - pillW / 2 - 3)},${n(Y(baseY))}H${n(x + pillW / 2 + 3)}" ${solid()}/>`
					);
				}

				// ── Passed round a ring: six places, the &2 moving on.
				{
					const { x, y } = at(2, 2);
					const R = 15.6;
					const slotR = 5.5;
					for (let i = 0; i < 6; i++) {
						const a = Math.PI / 2 - (i * Math.PI) / 3;
						out.push(
							`<circle cx="${n(x + Math.cos(a) * R)}" cy="${n(Y(y + Math.sin(a) * R))}" r="${slotR}" ${dotted()}/>`
						);
					}
					const hop = Math.max(0, t - 3.9);
					const step = Math.floor(hop / 0.7) + ease(clamp01((hop % 0.7) / 0.4));
					const a = Math.PI / 2 - (step * Math.PI) / 3;
					const cx = x + Math.cos(a) * R;
					const cy = y + Math.sin(a) * R;
					ring.group.position.set(cx, cy, 0);
					ring.group.rotation.set(0, Math.PI + Math.sin(t * 2.3) * 0.25, -step * 0.6);
					out.push(`<circle cx="${n(cx)}" cy="${n(Y(cy))}" r="${n(slotR + 0.6)}" ${solid()}/>`);
				}
			}

			// Each coin's studio goes where it goes (and shrinks with it).
			for (const { coin, centre, radius } of studios) {
				centre.copy(coin.group.position);
				radius.value = (near * coin.spec.diameter * coin.group.scale.x) / heroDen.diameter;
			}
			svg.innerHTML = out.join('');
		}
	};
}
