<!-- Home page top (2026-10 redesign, Figma "II-ii"): the opening (1:635 PC,
     7:782 SP), then the resting top (175:178 PC, 7:874 SP).

     Opening: the wordmark's letters, in white, rise into view at the CENTRE
     of the screen, on a violet ground (--opening-ground; #4640A0 since
     2026-11-25, at the user's request — #554EB1 earlier that day, black from
     2026-11-05, brand blue in Figma 1:635). The words overlap: each begins
     when the one before it is three letters in ("Tim" of Time), not when it
     is done, so the whole name is up sooner (the user asked for a shorter
     opening). Then, on one beat, the ground lifts away to the white page
     underneath, the letters turn black, and they travel up one after another
     to their place at the top (2026-11-26, at the user's request —
     "テキストinを画面下にて行って、背景色が切り替わるタイミングで、それを
     staggerで上に移動"; the same day they started from the foot of the
     screen, then "画面中央から、上にするように". Before that they rose in at
     the top and stayed). The
     lead text fades in as they arrive, and the first typeface hero comes up
     from below, growing as it rises, until its top rests at half the screen:
     the first screen shows it half (2026-12-01, at the user's request —
     "以前の最初のpjがファーストビューに半分見えてる感じにして、横スクロールで
     3つ見せるのは完全に削除で", which brings back what the page did until
     2026-11-25 and removes the row of thumbnails added 2026-11-27).

     The opening is a fixed overlay carrying its own copy of the wordmark
     (Logo.svelte, the same component and position as the Header's, one box
     per letter so each can travel), above the Header. The Header's own mark
     is held back while the letters are on their way — it would show through
     the fading ground as a second wordmark — and returns when the last has
     landed (--handover-at), black on exactly the same pixels as the
     overlay's, which goes just after: the hand-over is invisible. Both are
     CSS animations, so neither waits for a script.

     The whole sequence is CSS animation, so it runs from the server-rendered
     first paint without waiting on hydration, and a page that never gets its
     JS still finishes (the overlay fades on its own). The script only adds
     what CSS can't: the scroll lock while it plays ("OP中はスクロール禁止"),
     skipping it, and signalling completion (homeIntro.introComplete) so the
     page's snap can arm. Completion is read off the running animation itself
     (getAnimations / .finished), never off animation events alone: on a slow
     hydration those can fire before any listener exists, which would leave
     the page locked for good.

     It plays once, on arriving at the site. An in-app navigation back to "/"
     (homeIntro.inApp) and a page that loads already scrolled (a restored
     position) both land straight on the resting state.

     Heroes: one panel per typeface (Figma "II-ii" 483:331, 2026-12-01): a
     picture, full bleed, with the name and classification bottom-left and a
     bar under them that opens the typeface ("Maxa | Discover"). Each typeface
     gets its own picture (HomePanel.image — "画像は各書体で用意するように
     する"), and may have a landscape one for PC (HomePanel.imagePc); until it has one, the panel shows the stand-in it had since
     2026-11-05: a flat ground with the name set huge in the face, centred,
     every name at one size so the panels read as one list. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import type { HomePanel } from '$lib/data/typefaces';
	import { homeIntro } from '$lib/state/homeIntro.svelte';
	import { initScroll, getLenis } from '$lib/scroll';
	import Logo from '$lib/components/Logo.svelte';
	import { CATHEDRAL_MARK } from '$lib/data/cathedralMark';
	import T from '$lib/components/T.svelte';

	interface Props {
		panels: HomePanel[];
	}

	let { panels }: Props = $props();

	// ── Panel motion ────────────────────────────────────────────────────────
	// Each panel's name moves only while the panel is on screen (`live`), and
	// not at all under reduced motion (the CSS drops the animations, and the
	// typewriter below is never started, so the name stays whole).

	/** Share of a panel that must be on screen for it to count as live — a
	 *  name sits at the middle, so it is in view well before this. */
	const LIVE_THRESHOLD = 0.4;
	/** The typewriter's pace, in ms: a letter typed, a letter backspaced, the
	 *  hold on the whole name, and the pause on the empty line. */
	const TYPE_MS = 130;
	const ERASE_MS = 55;
	const HOLD_MS = 2600;
	const EMPTY_MS = 700;

	const reducedMotion = browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/** Which panels are on screen, by key. */
	let live: Record<string, boolean> = $state({});
	/** How many letters of a typewriter panel are typed. Absent = all of them
	 *  (the server-rendered state, no script, reduced motion). */
	let typed: Record<string, number> = $state({});

	/** Reports whether the element is mostly on screen. */
	function inview(node: HTMLElement, onChange: (isLive: boolean) => void) {
		const io = new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), {
			threshold: LIVE_THRESHOLD
		});
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}

	/** The panel's letters in all, across its lines. */
	function letterCount(panel: HomePanel): number {
		return panel.lines.reduce((n, line) => n + line.length, 0);
	}

	/** Where a line's letters start in the panel's running count — the index
	 *  each letter's place in the typing comes from. */
	function lineStart(panel: HomePanel, line: number): number {
		return panel.lines.slice(0, line).reduce((n, l) => n + l.length, 0);
	}

	/** Types the name, holds, backspaces it, pauses, and again, until stopped.
	 *  Returns the stop. */
	function runTypewriter(key: string, total: number): () => void {
		let count = 0;
		let timer = 0;
		const show = (n: number) => {
			count = n;
			typed[key] = n;
		};
		const typeNext = () => {
			if (count < total) {
				show(count + 1);
				timer = window.setTimeout(typeNext, TYPE_MS);
			} else {
				timer = window.setTimeout(eraseNext, HOLD_MS);
			}
		};
		const eraseNext = () => {
			if (count > 0) {
				show(count - 1);
				timer = window.setTimeout(eraseNext, ERASE_MS);
			} else {
				timer = window.setTimeout(typeNext, EMPTY_MS);
			}
		};
		show(0);
		timer = window.setTimeout(typeNext, EMPTY_MS);
		return () => {
			window.clearTimeout(timer);
			// Off screen it waits empty, so it never shows whole for a moment on
			// the way back in.
			typed[key] = 0;
		};
	}

	$effect(() => {
		if (reducedMotion) return;
		const stops = panels
			.filter((p) => p.motion === 'typewriter' && live[p.key])
			.map((p) => runTypewriter(p.key, letterCount(p)));
		return () => stops.forEach((stop) => stop());
	});

	/** Distance (px) the page may already be scrolled before the opening is
	 *  skipped outright — a restored mid-page position must never meet the
	 *  scroll lock. */
	const AT_TOP = 4;

	/** True once the opening is over or was skipped: the overlay goes and
	 *  the heroes and lead render at rest with no animation. */
	let settled = $state(false);
	let heroesEl: HTMLElement | undefined = $state();

	function finish() {
		settled = true;
		homeIntro.introComplete = true;
	}

	/** Blocks every common way to move the page (wheel, touch-drag, scroll
	 *  keys) and stops Lenis. Capture phase, with propagation stopped, so
	 *  Lenis never sees the gesture even if something else restarts it
	 *  mid-opening. Returns the matching unlock. */
	function lockScroll(): () => void {
		const blockedKeys = new Set([' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End']);
		const block = (e: Event) => {
			e.preventDefault();
			e.stopPropagation();
		};
		const onKeydown = (e: KeyboardEvent) => {
			if (blockedKeys.has(e.key)) e.preventDefault();
		};
		const opts = { capture: true, passive: false };
		window.addEventListener('wheel', block, opts);
		window.addEventListener('touchmove', block, opts);
		window.addEventListener('keydown', onKeydown);
		getLenis()?.stop();

		return () => {
			window.removeEventListener('wheel', block, opts);
			window.removeEventListener('touchmove', block, opts);
			window.removeEventListener('keydown', onKeydown);
			const l = getLenis();
			l?.start();
			// Resync Lenis's internal target to wherever the window really is
			// (a scroll it didn't originate leaves it stale — see below).
			l?.scrollTo(window.scrollY, { immediate: true, force: true });
		};
	}

	/** The heroes' rise — the opening's last beat — if it is still to run or
	 *  running. Svelte scopes keyframe names, hence endsWith. */
	function heroesEntrance(): Animation | undefined {
		return heroesEl
			?.getAnimations()
			.find((a) => 'animationName' in a && String(a.animationName).endsWith('heroes-in'));
	}

	onMount(() => {
		homeIntro.introComplete = false;

		const entrance = heroesEntrance();
		if (
			homeIntro.inApp ||
			window.scrollY > AT_TOP ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
			!entrance ||
			entrance.playState === 'finished'
		) {
			finish();
			return;
		}

		let unlock: (() => void) | undefined;
		let released = false;

		// Nothing in the opening scrolls the page, so any scroll while it plays
		// is external. Bail to the resting state rather than stay locked with
		// the page moved out from under the lock.
		const onExternalScroll = () => {
			release();
			finish();
		};

		function release() {
			if (released) return;
			released = true;
			window.removeEventListener('scroll', onExternalScroll);
			unlock?.();
			unlock = undefined;
		}

		window.addEventListener('scroll', onExternalScroll, { passive: true });
		initScroll().then(() => {
			if (!released) unlock = lockScroll();
		});

		// Resolves at the end; rejects if the animation is cancelled (settling
		// early removes it) — either way the opening is over.
		const done = () => {
			release();
			finish();
		};
		entrance.finished.then(done, done);

		return release;
	});
</script>

<div class="HomeTop" class:is-settled={settled}>
	<div class="Opening" aria-hidden="true">
		<div class="Opening__logo"><Logo split /></div>
	</div>

	<!-- The first screen's upper half; the first hero fills the rest. -->
	<section class="HomeLead">
		<h1 class="HomeLead__title">Paradise Type</h1>
		<!-- The frame's own copy (it repeats twice there as filler), with the
		     brand name updated and "from Tokyo" left out, per the user's
		     earlier request to keep the city out of the site's copy. -->
		<p class="HomeLead__text">
			<T
				en="Paradise Type is an independent type foundry. We draw humanist typefaces that treat the letter as the medium meaning passes through — retail families and bespoke type for those who value the power of design."
				ja="Paradise Typeは独立系のタイプファウンドリーです。文字を、意味を伝えるための媒体と考え、ヒューマニスト書体をデザインしています。デザインの力を大切にする方に向けて、販売用の書体ファミリーとオーダーメイドの書体を提供しています。"
			/>
		</p>
	</section>

	<div class="HomeHeroes" bind:this={heroesEl}>
		{#each panels as panel (panel.key)}
			<!-- The ground is a plain CSS background, which is what the Header
			     samples to pick its own colour — see Header.svelte. A name with
			     no page yet is a section, not a link. -->
			<svelte:element
				this={panel.href ? 'a' : 'section'}
				class="HomeHero HomeHero--{panel.motion}"
				class:is-live={live[panel.key]}
				href={panel.href}
				aria-label="{panel.name}, {panel.meta.join(', ')}"
				data-header-tone={panel.image ? undefined : ''}
				style="--panel-bg: {panel.bg}; --panel-fg: {panel.fg}; --panel-font: '{panel.fontFamily}'; --panel-weight: {panel.weight}; --panel-name-scale: {panel.nameScale ??
					1};"
				use:inview={(isLive) => (live[panel.key] = isLive)}
			>
				{#if panel.image}
					<!-- PC takes the landscape picture when there is one; the phone
					     (and PC, until then) the portrait one. The width matches the
					     SP breakpoint below. -->
					<picture>
						{#if panel.imagePc}
							<source media="(min-width: 768px)" srcset={panel.imagePc} />
						{/if}
						<img
							class="HomeHero__image"
							src={panel.image}
							alt=""
							loading="lazy"
							style:object-position={panel.imagePosition}
						/>
					</picture>
					{#if panel.mark}
						<!-- A phone only: PC's picture has the wordmark in it. -->
						<svg
							class="HomeHero__mark"
							viewBox="0 0 {CATHEDRAL_MARK.box.width} {CATHEDRAL_MARK.box.height}"
							style:--mark-colour={panel.mark.colour}
							style:--mark-width="{panel.mark.widthPhone * 100}vw"
							aria-hidden="true"
							focusable="false"
						>
							<path d={CATHEDRAL_MARK.d} fill="currentColor" />
						</svg>
					{/if}
				{:else}
					<!-- The caption says it all to a screen reader, so the big name is
				     for the eye only. Its letters are spans, for the motions that
				     work on them one by one (the weight swing, the typing). -->
					<p class="HomeHero__name" aria-hidden="true">
						{#each panel.lines as line, l (line)}
							<span class="HomeHero__line">
								{#each [...line] as ch, c (c)}
									{@const i = lineStart(panel, l) + c}
									{@const count = typed[panel.key] ?? Infinity}
									<span
										class="HomeHero__ch"
										class:is-typed={i < count}
										class:is-caret={count === 0 ? i === 0 : i === count - 1}
										class:is-before={count === 0}>{ch}</span
									>
								{/each}
							</span>
						{/each}
					</p>
				{/if}
				<!-- Name, then classification, in the face itself; then the bar
				     that opens it. -->
				<div class="HomeHero__foot" aria-hidden="true">
					<p class="HomeHero__caption">
						<span class="HomeHero__label">{panel.title}</span>
						<span class="HomeHero__meta">{panel.meta.join('  ')}</span>
					</p>
					{#if panel.href}
						<span class="HomeHero__discover"
							>{panel.title}&nbsp;&nbsp;|&nbsp;&nbsp;<span class="i18n"
								><span lang="en">Discover</span><span lang="ja">詳しく見る</span></span
							></span
						>
					{/if}
				</div>
			</svelte:element>
		{/each}
	</div>
</div>

<style>
	/* Opening timeline (seconds from first paint). On <body> rather than
	   .HomeTop because the Header, outside it, waits on the same clock. */
	:global(body:has(.HomeTop)) {
		--rise-at: 0.3s;
		--rise-dur: 1.2s;
		--rise-step: 60ms;
		/* How many letters of a word are up before the next word starts. */
		--word-lead: 3;
		/* The ground's change and the letters' departure upwards. */
		--lift-at: 1.9s;
		--lift-dur: 0.8s;
		/* Each letter's trip to the top, and the gap between departures. */
		--travel-dur: 1.1s;
		/* 60ms until the same day: "staggerよわえて" (2026-11-26). */
		--travel-step: 30ms;
		/* The last of the twelve letters lands. */
		--handover-at: calc(var(--lift-at) + 11 * var(--travel-step) + var(--travel-dur));
		/* The ground turns white first, then the first hero comes up into the
		   lower half. Its rise is the last beat: it has to END after
		   --handover-at, since its end is what marks the opening over. */
		--hero-at: 2.25s;
		--hero-dur: 1.6s;
		/* The lead text, as the letters arrive. */
		--lead-at: 3s;
		--lead-dur: 0.8s;
	}

	.HomeTop {
		--opening-ground: #4640a0;
		--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
		--ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1);
		/* Heroes: lower than a screen since 2026-11-11 (at the user's request —
		   "Fontsページのように高さは少し抑えて", then "もう少し高くして" from a
		   /fonts row's ~50vh): 70vh; 85vh on PC since 2026-12-01 ("もう少し高さ
		   あってもいい"). On SP the Figma frame's proportion (below). */
		--hero-h: 85vh;
		/* The lead holds the top half of the first screen; the first hero's
		   top rests there. */
		--lead-h: 50vh;
		/* Where the heroes start their rise: just below the fold. */
		--hero-from: calc(100vh - var(--lead-h));
		/* The foot of a hero (Figma 483:331, a 395 x 700 phone frame): the
		   name and classification, 14px above a 50px bar that sits 47px off
		   the panel's foot. On PC the page inset. */
		--hero-inset: var(--edge);
		--hero-foot: var(--edge);
		/* The page's side inset (base.css --padding). */
		--edge: var(--padding);
	}

	/* ── Opening overlay ── */
	.Opening {
		position: fixed;
		inset: 0;
		/* Above the Header (1200), whose own mark it hands over to. */
		z-index: 1300;
		background: var(--opening-ground);
		pointer-events: none;
		/* For the letters' starting place, the middle of the overlay. */
		container-type: size;
		/* The whole overlay goes a hair after the Header's mark is back under it. */
		animation:
			opening-lift var(--lift-dur) ease var(--lift-at) forwards,
			opening-gone 0s linear calc(var(--handover-at) + 50ms) forwards;
	}

	.Opening__logo {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 0;
	}

	/* Each letter rises out of its own box (the <svg> clips to its
	   viewBox), staggered left to right. translateY is in viewBox units here
	   — 1.1 line heights clears the box entirely. --w is the letter's word,
	   --j its place in that word (Logo.svelte): a word starts --word-lead
	   letters after the one before it. */
	.Opening :global(.Logo__letter path) {
		animation: letter-rise var(--rise-dur) var(--ease-out-expo) backwards;
		animation-delay: calc(
			var(--rise-at) + (var(--w) * var(--word-lead) + var(--j)) * var(--rise-step)
		);
	}

	@keyframes letter-rise {
		from {
			transform: translateY(calc(var(--logo-h) * 1.1 * 1px));
		}
	}

	/* Only the ground fades (to transparent, so the page shows through); the
	   letters are not faded but recoloured, white to the Header's black, over
	   the same beat. */
	@keyframes opening-lift {
		to {
			background-color: rgba(255, 255, 255, 0);
		}
	}

	@keyframes opening-gone {
		to {
			visibility: hidden;
		}
	}

	/* On that beat each letter also leaves the middle for its place at the top,
	   left to right. --drop is how far below that place it starts: the name
	   centred in the overlay. */
	.Opening :global(.Logo__letter) {
		--drop: calc((100cqh - var(--logo-h) * var(--u)) / 2 - var(--logo-top));
		color: var(--white);
		animation:
			logo-to-ink var(--lift-dur) ease var(--lift-at) forwards,
			letter-travel var(--travel-dur) cubic-bezier(0.76, 0, 0.24, 1)
				calc(var(--lift-at) + var(--i) * var(--travel-step)) backwards;
	}

	@keyframes letter-travel {
		from {
			transform: translateY(var(--drop));
		}
	}

	/* The Header's own mark stays out of sight until the letters have landed
	   on it (see the top comment). */
	@media (prefers-reduced-motion: no-preference) {
		:global(body:has(.HomeTop:not(.is-settled)) .Header__logo) {
			animation: header-mark-waits var(--handover-at) linear backwards;
		}
	}

	@keyframes -global-header-mark-waits {
		from,
		to {
			visibility: hidden;
		}
	}

	@keyframes logo-to-ink {
		to {
			color: var(--black);
		}
	}

	/* ── Lead: the top half of the first screen, white ── */
	.HomeLead {
		position: relative;
		height: var(--lead-h);
		padding: 0;
	}

	.HomeLead__title {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	/* Ango 11px / 1.4, 646px wide, its last line 30px above the hero. */
	.HomeLead__text {
		--lead-foot: 30px;
		position: absolute;
		left: var(--edge);
		bottom: var(--lead-foot);
		width: min(646px, calc(100% - 2 * var(--edge)));
		margin: 0;
		font-family: var(--font-ango), sans-serif;
		font-size: 11px;
		font-weight: var(--fw-regular);
		font-variation-settings: 'wght' var(--fw-regular);
		line-height: 1.4;
		letter-spacing: 0;
		color: var(--color-text);
		animation: lead-in var(--lead-dur) ease var(--lead-at) backwards;
	}

	@keyframes lead-in {
		from {
			opacity: 0;
		}
	}

	/* ── Heroes ── */
	.HomeHeroes {
		/* Rises from fully below the fold, growing to full width. */
		transform-origin: 50% 0;
		animation: heroes-in var(--hero-dur) var(--ease-out-quint) var(--hero-at) backwards;
	}

	@keyframes heroes-in {
		from {
			transform: translateY(var(--hero-from)) scale(0.8);
		}
	}

	/* --panel-bg / -fg / -font / -weight / -name-scale come from the panel's data. */
	.HomeHero {
		position: relative;
		display: block;
		height: var(--hero-h);
		background: var(--panel-bg);
		color: var(--panel-fg);
		text-decoration: none;
		overflow: hidden;
	}

	/* The name, centred, at one size for every panel: sized by the width of
	   the widest with a margin, and capped by the height so a two-line name
	   still sits well inside a short, wide screen. The widest is "HUMORIST" in
	   capitals and Regular since 2026-11-09 (5.28em; it was "Humorist" in
	   Light, 4.05em, at 20vw / 21vw), so the size came down to keep the same
	   share of the width: 81% (85% on a phone). A name wider than that (PARADISE
	   Display, 2026-12-05) scales itself down by --panel-name-scale to the same
	   share. */
	.HomeHero__name {
		--name-size: min(15.3vw, 34vh);
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		margin: 0;
		font-family: var(--panel-font), var(--font-norma), sans-serif;
		font-size: calc(var(--name-size) * var(--panel-name-scale, 1));
		font-weight: var(--panel-weight);
		font-variation-settings: 'wght' var(--panel-weight);
		line-height: 1;
		letter-spacing: 0;
		text-align: center;
		color: var(--panel-fg);
	}

	/* base.css sets font-family and color straight on every div, a, span and
	   p, so none of it inherits: each element in the name takes the panel's
	   own again. (Left alone, the spans set the name in the
	   page's face, in black, and the panel's face is never even fetched.) */
	.HomeHero__line,
	.HomeHero__ch {
		font-family: inherit;
		color: inherit;
	}

	.HomeHero__line {
		display: block;
		white-space: nowrap;
	}

	/* ── Motion (see HomePanelMotion). Every animation below is paused until
	   its panel is live — on screen — and dropped under reduced motion. ── */

	/* wght: every letter swings Hair-ish to Black and back on the same loop,
	   all at the same time — no stagger (2026-11-09, at the user's request —
	   "staggerでずらさず、同じタイミングで"). The word's width breathes with
	   it, centred. */
	.HomeHero--wght .HomeHero__ch {
		animation: ch-weight 3.6s ease-in-out infinite;
		animation-play-state: paused;
	}

	@keyframes ch-weight {
		0%,
		100% {
			font-variation-settings: 'wght' 100;
		}
		50% {
			font-variation-settings: 'wght' 900;
		}
	}

	/* typewriter: the letters not typed yet keep their room (hidden, not
	   gone) so the centred name does not shift as it fills; the caret is a bar
	   after the last letter typed, or before the first while the line is empty.
	   It takes no room either. */
	.HomeHero--typewriter .HomeHero__ch {
		position: relative;
	}

	.HomeHero--typewriter .HomeHero__ch:not(.is-typed) {
		visibility: hidden;
	}

	.HomeHero--typewriter .HomeHero__ch.is-caret::after {
		content: '';
		position: absolute;
		left: 100%;
		bottom: 0.25em;
		width: 0.04em;
		height: 0.73em;
		margin-left: 0.05em;
		background: currentColor;
		visibility: visible;
		animation: caret-blink 1.05s steps(1) infinite;
		animation-play-state: paused;
	}

	.HomeHero--typewriter .HomeHero__ch.is-caret.is-before::after {
		left: 0;
		margin-left: -0.09em;
	}

	@keyframes caret-blink {
		50% {
			opacity: 0;
		}
	}

	.HomeHero.is-live .HomeHero__ch,
	.HomeHero.is-live .HomeHero__ch::after,
	.HomeHero.is-live .HomeHero__name {
		animation-play-state: running;
	}

	/* The picture, full bleed, held to the panel's foot (the Figma frame
	   crops it from the top). */
	.HomeHero__image {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 100%;
	}

	/* The wordmark on a picture, on a phone: centred a little below the middle,
	   --mark-width wide (see HomePanel.mark). */
	.HomeHero__mark {
		position: absolute;
		left: 50%;
		top: 52%;
		width: var(--mark-width, 90vw);
		height: auto;
		transform: translate(-50%, -50%);
		color: var(--mark-colour, #fff);
		pointer-events: none;
	}

	@media (min-width: 768px) {
		.HomeHero__mark {
			display: none;
		}
	}

	/* The foot's colours: white on the picture, a black bar (Figma); on a
	   stand-in ground, the panel's own ink, and a bar in that ink. */
	.HomeHero {
		--foot-ink: var(--panel-fg);
		--bar-bg: var(--panel-fg);
		--bar-ink: var(--panel-bg);
	}

	.HomeHero:has(.HomeHero__image) {
		--foot-ink: var(--white);
		--bar-bg: var(--black);
		--bar-ink: var(--white);
	}

	.HomeHero__foot {
		position: absolute;
		left: var(--hero-inset);
		right: var(--hero-inset);
		bottom: var(--hero-foot);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 14px;
	}

	/* base.css sets font-family and color straight on every div, p and span,
	   so each piece takes the face and ink again. Regular, 10px. */
	.HomeHero__caption,
	.HomeHero__caption > span,
	.HomeHero__discover {
		margin: 0;
		font-family: var(--panel-font), var(--font-norma), sans-serif;
		font-weight: var(--fw-regular);
		font-variation-settings: 'wght' var(--fw-regular);
		letter-spacing: 0;
		color: var(--foot-ink);
	}

	.HomeHero__caption {
		font-size: 10px;
	}

	/* "Discover" in each language: base.css sets a face and ink on every
	   span, so the English takes the bar's again; the Japanese keeps
	   base.css's Japanese face. */
	.HomeHero__discover .i18n,
	.HomeHero__discover .i18n > [lang] {
		color: inherit;
	}

	.HomeHero__discover .i18n,
	.HomeHero__discover .i18n > [lang='en'] {
		font-family: inherit;
	}

	.HomeHero__caption > span {
		display: block;
		white-space: pre;
	}

	.HomeHero__label {
		line-height: 1.4;
	}

	.HomeHero__meta {
		line-height: 1.5;
	}

	/* 50px tall, the name and "Discover" centred in it at 16px. On a phone
	   it spans the inset, as in the frame; on PC it keeps the frame's 329px. */
	.HomeHero__discover {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 329px;
		height: 50px;
		font-size: 16px;
		line-height: 1.2;
		white-space: nowrap;
		background: var(--bar-bg);
		color: var(--bar-ink);
		border-radius: var(--radius-button);
	}

	.HomeHero:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: -6px;
	}

	/* Settled (opening over or skipped): no overlay, everything at rest. */
	.HomeTop.is-settled .Opening {
		display: none;
	}

	.HomeTop.is-settled .HomeHeroes,
	.HomeTop.is-settled .HomeLead__text {
		animation: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.Opening {
			display: none;
		}

		.HomeHeroes,
		.HomeLead__text,
		.HomeHero__name,
		.HomeHero__ch,
		.HomeHero__ch::after {
			animation: none;
		}
	}

	@media (max-width: 767.98px) {
		.HomeTop {
			/* Three quarters of the screen (2026-12-12, at the user's request — "SPでは、
			   Topページの各書体の紹介、75vhとかにして"). It was the Figma frame's
			   proportion, 395 x 700 at the screen's width (about 82vh). */
			--hero-h: 75vh;
			--hero-h: 75svh;
			/* Small viewport: the hero's top lands at the middle of what is
			   actually visible, URL bar and all. */
			--lead-h: 50svh;
			--hero-from: var(--lead-h);
			--hero-inset: calc(100vw * 33 / 395);
			--hero-foot: calc(100vw * 47 / 395);
		}

		.HomeLead__text {
			--lead-foot: 32px;
		}

		.HomeHero__foot {
			align-items: stretch;
		}

		.HomeHero__discover {
			width: auto;
		}

		/* "HUMORIST" across the screen with the page inset either side. */
		.HomeHero__name {
			--name-size: 16.1vw;
		}
	}
</style>
