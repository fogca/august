// iOS Safari drags a range input only when the touch lands on its thumb, and the
// thumbs here are small. This drives the value from the pointer instead, so the
// whole track can be grabbed (moved from the former weight row). A mouse keeps
// the native behaviour. The element needs `touch-action: none`.
export function rangeDrag(input: HTMLInputElement) {
	function apply(clientX: number) {
		const box = input.getBoundingClientRect();
		const t = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
		const min = Number(input.min || 0);
		const max = Number(input.max || 100);
		// The input rounds what it is given to its own step.
		input.value = String(min + t * (max - min));
		input.dispatchEvent(new Event('input', { bubbles: true }));
	}

	const move = (e: PointerEvent) => apply(e.clientX);

	// Listeners on window, so a drag that leaves the control still works.
	function end() {
		window.removeEventListener('pointermove', move);
		window.removeEventListener('pointerup', end);
		window.removeEventListener('pointercancel', end);
	}

	function start(e: PointerEvent) {
		if (e.pointerType === 'mouse') return;
		e.preventDefault();
		apply(e.clientX);
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', end);
		window.addEventListener('pointercancel', end);
	}

	input.addEventListener('pointerdown', start);
	return {
		destroy() {
			input.removeEventListener('pointerdown', start);
			end();
		}
	};
}
