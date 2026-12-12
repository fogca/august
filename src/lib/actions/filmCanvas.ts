// Draws a film and a vector wordmark together, one frame at a time, on a canvas
// laid over the film (the Flare page's cathedral film). The wordmark's colour is
// chosen from the very frame that is being drawn, so the two change on the same
// frame: a DOM overlay recoloured from a callback lands a frame or two off the
// cut, which at 0.8 s a shot reads as drift (2026-12-12, "コンマ1秒単位で合う必要
// がある"). The wordmark is a path, so it stays sharp at any size.
//
// Frames are drawn from requestVideoFrameCallback (the frame's own mediaTime)
// where the browser has it, from animation frames while playing otherwise. The
// canvas is transparent until the first draw, and the <video> beneath it keeps
// playing, so nothing is missing before then. The film's fit (cover or contain)
// is read from the <video>'s own object-fit, so the page's CSS decides it.

export interface FilmCanvasOptions {
	video: HTMLVideoElement;
	/** One colour per shot, in order. */
	colors: string[];
	/** Seconds each shot lasts. */
	step: number;
	/** The wordmark's outline (SVG path data) and the box its path is drawn in. */
	d: string;
	box: { width: number; height: number };
	/** The wordmark's width as a share of the canvas's. */
	widthRatio: number;
	/** The same on a phone (a viewport under 768 px wide), where it differs. */
	widthRatioPhone?: number;
	/** The still shown until the film has a frame. */
	poster?: string;
}

/** Keeps a cut that lands a hair early from reading as the shot before. */
const EDGE_S = 0.001;
/** Pixel density is capped: the film is 1920 px wide, more only costs memory. */
const MAX_DPR = 2;
const MAX_CANVAS_WIDTH = 3200;
/** The page's phone breakpoint. */
const PHONE = '(max-width: 767.98px)';

export function filmCanvas(canvas: HTMLCanvasElement, options: FilmCanvasOptions) {
	let o = options;
	const ctx = canvas.getContext('2d');
	if (!ctx) return {};
	let path = new Path2D(o.d);
	let poster: HTMLImageElement | undefined;
	let stopped = false;
	let handle = 0;
	const phone = window.matchMedia(PHONE);

	function loadPoster() {
		if (!o.poster) return;
		poster = new Image();
		poster.onload = () => draw(0);
		poster.src = o.poster;
	}

	function fit(): boolean {
		const r = canvas.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
		const w = Math.min(Math.round(r.width * dpr), MAX_CANVAS_WIDTH);
		const h = Math.round((w / Math.max(r.width, 1)) * r.height);
		if (w < 1 || h < 1) return false;
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
		}
		return true;
	}

	function draw(time: number) {
		if (stopped || !ctx || !fit()) return;
		const cw = canvas.width;
		const ch = canvas.height;
		ctx.clearRect(0, 0, cw, ch);

		const ready = o.video.readyState >= 2 && o.video.videoWidth > 0;
		const source: CanvasImageSource | undefined = ready
			? o.video
			: poster && poster.complete && poster.naturalWidth
				? poster
				: undefined;
		if (source) {
			const sw = ready ? o.video.videoWidth : (source as HTMLImageElement).naturalWidth;
			const sh = ready ? o.video.videoHeight : (source as HTMLImageElement).naturalHeight;
			const contain = getComputedStyle(o.video).objectFit === 'contain';
			const scale = (contain ? Math.min : Math.max)(cw / sw, ch / sh);
			const dw = sw * scale;
			const dh = sh * scale;
			ctx.drawImage(source, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
		}

		const n = o.colors.length;
		if (!n) return;
		const colour = o.colors[Math.floor((time + EDGE_S) / o.step) % n];
		const share = phone.matches ? (o.widthRatioPhone ?? o.widthRatio) : o.widthRatio;
		const s = (cw * share) / o.box.width;
		ctx.save();
		ctx.translate((cw - o.box.width * s) / 2, (ch - o.box.height * s) / 2);
		ctx.scale(s, s);
		ctx.fillStyle = colour;
		ctx.fill(path);
		ctx.restore();
	}

	const redraw = () => draw(o.video.currentTime);

	function schedule(): number {
		return typeof o.video.requestVideoFrameCallback === 'function'
			? o.video.requestVideoFrameCallback(tick)
			: requestAnimationFrame(() => tick());
	}

	function tick(_now?: number, meta?: VideoFrameCallbackMetadata) {
		if (stopped) return;
		draw(meta ? meta.mediaTime : o.video.currentTime);
		handle = schedule();
	}

	loadPoster();
	redraw();
	for (const type of ['loadeddata', 'seeked', 'pause', 'play'] as const) {
		o.video.addEventListener(type, redraw);
	}
	const resize = new ResizeObserver(redraw);
	resize.observe(canvas);
	handle = schedule();

	return {
		update(next: FilmCanvasOptions) {
			o = next;
			path = new Path2D(o.d);
			redraw();
		},
		destroy() {
			stopped = true;
			resize.disconnect();
			for (const type of ['loadeddata', 'seeked', 'pause', 'play'] as const) {
				o.video.removeEventListener(type, redraw);
			}
			if (typeof o.video.cancelVideoFrameCallback === 'function') {
				o.video.cancelVideoFrameCallback(handle);
			} else {
				cancelAnimationFrame(handle);
			}
		}
	};
}
