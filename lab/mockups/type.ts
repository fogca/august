// Drawing the printed pieces: a canvas to each face of each object, set in the
// site's own variable fonts.

export const FONTS = {
	display: { family: 'PARADISE Display', file: 'ParadiseDisplay-VF18.woff2', weights: '100 900' },
	sans: { family: 'PARADISE Sans', file: 'ParadiseSans-VF52.woff2', weights: '100 900' },
	maxa: { family: 'Maxica', file: 'Maxica-VF49.woff2', weights: '50 950' },
	humorist: { family: 'Ango', file: 'Ango-VF59.woff2', weights: '50 950' },
	flare: { family: 'PARADISE Flare', file: 'ParadiseFlare-VF18.woff2', weights: '100 900' }
};

export async function loadFonts() {
	await Promise.all(
		Object.values(FONTS).map(async (f) => {
			const face = new FontFace(f.family, `url(/fonts/${f.file})`, { weight: f.weights });
			document.fonts.add(await face.load());
		})
	);
}

export interface Style {
	size: number;
	weight?: number;
	color?: string;
	align?: CanvasTextAlign;
	/** Letter-spacing in em. */
	tracking?: number;
}

/** A printed piece: its colour, and where ink is pressed into or foiled on it. */
export class Sheet {
	readonly color: HTMLCanvasElement;
	readonly press: HTMLCanvasElement;
	readonly g: CanvasRenderingContext2D;
	private readonly p: CanvasRenderingContext2D;
	readonly w: number;
	readonly h: number;
	/** Whether anything was pressed. */
	pressed = false;

	/** Sizes in centimetres; coordinates after this are in centimetres too. */
	constructor(
		readonly wcm: number,
		readonly hcm: number,
		ppc: number,
		bg: string,
		readonly family: string
	) {
		this.color = document.createElement('canvas');
		this.press = document.createElement('canvas');
		this.w = wcm;
		this.h = hcm;
		for (const c of [this.color, this.press]) {
			c.width = Math.round(wcm * ppc);
			c.height = Math.round(hcm * ppc);
		}
		this.g = this.color.getContext('2d')!;
		this.p = this.press.getContext('2d')!;
		this.p.fillStyle = '#000';
		this.p.fillRect(0, 0, this.press.width, this.press.height);
		this.g.scale(ppc, ppc);
		this.p.scale(ppc, ppc);
		this.g.fillStyle = bg;
		this.g.fillRect(0, 0, wcm, hcm);
	}

	private set(g: CanvasRenderingContext2D, s: Style) {
		// Canvas ignores sizes under 1px of its own units, so type is set at 100×
		// and scaled back down.
		g.font = `${s.weight ?? 400} ${s.size * 100}px "${this.family}"`;
		g.letterSpacing = `${(s.tracking ?? 0) * s.size * 100}px`;
		g.textAlign = 'left';
		g.textBaseline = 'alphabetic';
		g.fontKerning = 'normal';
	}

	/** The width a string takes, without the trailing letter-space. */
	measure(str: string, s: Style) {
		this.g.save();
		this.set(this.g, s);
		const w = this.g.measureText(str).width / 100 - (s.tracking ?? 0) * s.size;
		this.g.restore();
		return w;
	}

	/** The size at which a string is `width` wide. */
	fit(str: string, width: number, s: Omit<Style, 'size'>) {
		return width / this.measure(str, { ...s, size: 1 });
	}

	private draw(g: CanvasRenderingContext2D, str: string, x: number, y: number, s: Style, color: string) {
		const w = this.measure(str, s);
		const left = s.align === 'center' ? x - w / 2 : s.align === 'right' ? x - w : x;
		g.save();
		g.translate(left, y);
		g.scale(0.01, 0.01);
		this.set(g, s);
		g.fillStyle = color;
		g.fillText(str, 0, 0);
		g.restore();
	}

	text(str: string, x: number, y: number, s: Style) {
		this.draw(this.g, str, x, y, s, s.color ?? '#000');
	}

	/** Type pressed into the sheet (and, in a smooth ink, catching the light). */
	foil(str: string, x: number, y: number, s: Style) {
		this.text(str, x, y, s);
		this.draw(this.p, str, x, y, s, '#fff');
		this.pressed = true;
	}

	/** Running text broken to a measure; returns the y after the last line. */
	para(str: string, x: number, y: number, width: number, leading: number, s: Style) {
		let line = '';
		for (const word of str.split(' ')) {
			const next = line ? `${line} ${word}` : word;
			if (line && this.measure(next, s) > width) {
				this.text(line, x, y, s);
				y += leading;
				line = word;
			} else line = next;
		}
		if (line) this.text(line, x, y, s);
		return y + leading;
	}

	rect(x: number, y: number, w: number, h: number, color: string) {
		this.g.fillStyle = color;
		this.g.fillRect(x, y, w, h);
	}

	circle(x: number, y: number, r: number, color: string) {
		this.g.fillStyle = color;
		this.g.beginPath();
		this.g.arc(x, y, r, 0, Math.PI * 2);
		this.g.fill();
	}

	ring(x: number, y: number, r: number, width: number, color: string) {
		this.g.strokeStyle = color;
		this.g.lineWidth = width;
		this.g.beginPath();
		this.g.arc(x, y, r, 0, Math.PI * 2);
		this.g.stroke();
	}

	/** A band of tide lines across the sheet. */
	waves(y: number, amplitude: number, length: number, width: number, color: string) {
		this.g.strokeStyle = color;
		this.g.lineWidth = width;
		this.g.beginPath();
		for (let x = 0; x <= this.w; x += this.w / 400) {
			const dy = Math.sin((x / length) * Math.PI * 2) * amplitude;
			if (x === 0) this.g.moveTo(x, y + dy);
			else this.g.lineTo(x, y + dy);
		}
		this.g.stroke();
	}

	/** A quarter-turned line of type, read from the foot upwards. */
	upright(str: string, x: number, y: number, s: Style) {
		this.g.save();
		this.g.translate(x, y);
		this.g.rotate(-Math.PI / 2);
		this.draw(this.g, str, 0, 0, s, s.color ?? '#000');
		this.g.restore();
	}
}
