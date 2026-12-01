// Plays a muted, looping film while it is on screen and pauses it once it is
// not, loading nothing until it comes near (the Works pages: several films on
// one page, none of which should cost a visitor anything before it is seen).
//
// The <video> carries `muted loop playsinline preload="none"` and a poster. A
// visitor who asks for reduced motion gets the poster and the controls
// instead, and plays it themselves.

export function playInView(video: HTMLVideoElement) {
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (reduce) {
		video.controls = true;
		video.preload = 'metadata';
		return {};
	}

	// Start loading a screen ahead, so it is ready when it arrives.
	const near = new IntersectionObserver(
		([entry]) => {
			if (entry.isIntersecting) {
				video.preload = 'auto';
				near.disconnect();
			}
		},
		{ rootMargin: '100% 0px' }
	);
	const seen = new IntersectionObserver(
		([entry]) => {
			if (entry.isIntersecting) {
				// A browser that refuses (data saver, low power) leaves the poster.
				video.play().catch(() => {});
			} else {
				video.pause();
			}
		},
		{ threshold: 0.15 }
	);
	near.observe(video);
	seen.observe(video);

	return {
		destroy() {
			near.disconnect();
			seen.disconnect();
		}
	};
}
