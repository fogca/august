// Paints an overlay in the colour of the shot a film is showing (the Flare page's
// cathedral film: the wordmark changes colour with each cut). The colours are
// set as `--film-mark` on the film's parent, in step with the film's own clock:
// requestVideoFrameCallback where the browser has it, animation frames otherwise.
// Before the film plays, and for a visitor who asks for reduced motion, it is the
// first shot's colour.

export interface FilmMarkOptions {
	/** One colour per shot, in order. */
	colors: string[];
	/** Seconds each shot lasts. */
	step: number;
}

const VAR = '--film-mark';
/** Keeps a cut that lands a hair early from reading as the shot before. */
const EDGE_S = 0.001;

export function filmMark(video: HTMLVideoElement, options: FilmMarkOptions) {
	let opts = options;
	const target = (video.parentElement ?? video) as HTMLElement;
	let stopped = false;
	let handle = 0;

	const paint = (time: number) => {
		const n = opts.colors.length;
		if (!n) return;
		const i = Math.floor((time + EDGE_S) / opts.step) % n;
		target.style.setProperty(VAR, opts.colors[i]);
	};

	const tick = (_now?: number, meta?: VideoFrameCallbackMetadata) => {
		if (stopped) return;
		paint(meta ? meta.mediaTime : video.currentTime);
		handle = schedule();
	};

	const schedule = (): number =>
		typeof video.requestVideoFrameCallback === 'function'
			? video.requestVideoFrameCallback(tick)
			: requestAnimationFrame(tick);

	const once = () => paint(video.currentTime);
	paint(0);
	video.addEventListener('seeked', once);
	video.addEventListener('loadeddata', once);
	handle = schedule();

	return {
		update(next: FilmMarkOptions) {
			opts = next;
			once();
		},
		destroy() {
			stopped = true;
			video.removeEventListener('seeked', once);
			video.removeEventListener('loadeddata', once);
			if (typeof video.cancelVideoFrameCallback === 'function') {
				video.cancelVideoFrameCallback(handle);
			} else {
				cancelAnimationFrame(handle);
			}
		}
	};
}
