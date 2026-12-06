// Sizes a block of type — one line or several — so that its longest line spans the
// width of the nearest size container (`container-type: inline-size`) exactly. The
// showcase's words and lists run the full width of a page, a poster, a card or a
// tile, whatever they say and whatever weight they are set in (2026-12-06).
//
// The block is measured in the DOM, at a probe size, as one unbroken run, so the
// face's own features, letter-spacing and kerning are all in the width (the canvas
// that fitText.ts measures with knows nothing of font-feature-settings). The size is
// then written in `cqw`, hundredths of the container's width, so it follows a resize
// without being fitted again; it is fitted again when the face arrives and when the
// parameter changes (the weight, say, which changes the width of every line).
//
// CSS should give the block a fallback font-size, which is what shows until the face
// is in, and with no script.

/** Size the block is measured at. */
const PROBE_PX = 100;

/** A hair under the full width, so that a line never wraps for want of a pixel. */
const FILL = 0.995;

export function fitLines(node: HTMLElement, key?: unknown) {
	// `false` as the parameter turns the fitting off (a block with a size of its own).
	let on = key !== false;

	function fit() {
		if (!on) return;
		const { width, whiteSpace, fontSize, maxWidth } = node.style;
		node.style.fontSize = `${PROBE_PX}px`;
		node.style.whiteSpace = 'pre';
		node.style.width = 'max-content';
		node.style.maxWidth = 'none';
		const measured = node.getBoundingClientRect().width;
		node.style.width = width;
		node.style.whiteSpace = whiteSpace;
		node.style.maxWidth = maxWidth;
		if (measured > 0) {
			// The block is `measured` px wide at PROBE_PX; the container's width, 100cqw, is
			// what it should come to, so the size is 100cqw * PROBE_PX / measured.
			node.style.fontSize = `${((PROBE_PX * 100 * FILL) / measured).toFixed(3)}cqw`;
		} else {
			node.style.fontSize = fontSize;
		}
	}

	function load() {
		if (!on) return;
		const cs = getComputedStyle(node);
		// Ask for the face at this weight, so that the fit is not made on a fallback.
		document.fonts
			.load(`${cs.fontWeight} ${PROBE_PX}px ${cs.fontFamily}`, node.textContent ?? '')
			.then(fit, fit);
	}

	load();
	document.fonts.addEventListener('loadingdone', fit);

	return {
		update(next?: unknown) {
			on = next !== false;
			load();
		},
		destroy() {
			document.fonts.removeEventListener('loadingdone', fit);
		}
	};
}
