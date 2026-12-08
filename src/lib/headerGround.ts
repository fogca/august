// The header is white blended with `difference`. Over black or white that reads
// well; over a flat brand colour it shows the complement (teal on rust), a third
// colour and often hard to read. So over an element that declares its colours
// ([data-tone], [data-header-tone]) the header takes that element's text colour.

/** The text colour of the flat ground under a point, or null where the blend
 *  should stay: photographs, and anything that declares nothing. */
export function groundColour(header: Element, x: number, y: number): string | null {
	const top = document.elementsFromPoint(x, y).find((el) => !header.contains(el));
	if (!top || top.closest('img, video, canvas')) return null;
	const ground = top.closest('[data-tone], [data-header-tone]');
	return ground ? getComputedStyle(ground).color : null;
}
