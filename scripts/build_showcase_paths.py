#!/usr/bin/env python3
"""Draws the outlines the typeface page's showcase sections are made of.

    python3 scripts/build_showcase_paths.py

2026-12-06, at the user's request ("第1段階で進めて": the research into how
typeface sites show a face, output/trends/2026-12-06_書体の見せ方_リサーチ.md).
Two sections of the GODET Display page are drawn from the font file itself:

  * Weight axis: a few letters with their seven weights (Hair to Black) laid
    over one another, from the same origin and baseline.
  * Anatomy: letters enlarged and marked, each mark with a note. The numbers in
    the notes are MEASURED from the outlines here, never typed in, so they
    follow the font when it is rebuilt.

Writes src/lib/data/showcasePaths.ts: per typeface, SVG paths (y down, one
shared baseline and scale), the metric lines, the marks and their notes. The page
loads it on demand (dynamic import), so no other typeface page carries it.
Run it again when the font file changes.

Units in the notes are thousandths of the em (the fonts are 1000 per em).

Needs fontTools, brotli and skia-pathops.
"""

from __future__ import annotations

import json
from pathlib import Path

import pathops
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src/lib/data/showcasePaths.ts"

DISPLAY_FONT = "static/fonts/GodetDisplay-VF08.ttf"
SANS_FONT = "static/fonts/GodetSans-VF48.ttf"

# The seven stops, as GODET_WEIGHTS in presets.ts names them.
WEIGHTS = [(100, "Hair"), (200, "Thin"), (300, "Light"), (400, "Regular"), (500, "Medium"), (700, "Bold"), (900, "Black")]

# Letters laid over one another: ones where the flares and the contrast show.
SPECTRUM_CHARS = "Rage"

# Space round the ink, in font units.
PAD = 40
# Room for the marks' callouts (anatomy): under the baseline, and beside and
# above the letter where a mark sits there.
MARK_ROOM = 150
SIDE_ROOM = 110
TOP_ROOM = 110
DECIMALS = 1

_fonts: dict[tuple[str, int], TTFont] = {}


def r(v: float) -> float:
    return round(v, DECIMALS)


def instance(path: str, wght: int) -> TTFont:
    key = (path, wght)
    if key not in _fonts:
        _fonts[key] = instancer.instantiateVariableFont(TTFont(ROOT / path), {"wght": wght})
    return _fonts[key]


def merged(font: TTFont, ch: str) -> pathops.Path:
    """The letter's outline with its overlaps merged (a variable font's letters
    are several overlapping contours; a stroke would draw each one's edge)."""
    gs = font.getGlyphSet()
    path = pathops.Path()
    gs[font.getBestCmap()[ord(ch)]].draw(path.getPen(glyphSet=gs))
    path.simplify(fix_winding=True, keep_starting_points=False)
    return path


def advance(font: TTFont, ch: str) -> int:
    return font["hmtx"][font.getBestCmap()[ord(ch)]][0]


def bounds(path: pathops.Path) -> tuple[float, float, float, float]:
    bp = BoundsPen(None)
    path.draw(bp)
    return bp.bounds


def svg_d(path: pathops.Path, dx: float, base: float) -> str:
    """y down: font y 0 sits at `base`; x shifted by dx."""
    flipped = pathops.Path()
    path.draw(TransformPen(flipped.getPen(), (1, 0, 0, -1, dx, base)))
    pen = SVGPathPen(None, ntos=lambda v: f"{r(v):g}")
    flipped.draw(pen)
    return pen.getCommands()


def band(path: pathops.Path, y0: float, y1: float) -> list[tuple[float, float]]:
    """The x spans the outline covers in the thin band y0..y1, left to right."""
    rect = pathops.Path()
    pen = rect.getPen()
    pen.moveTo((-2000, y0))
    pen.lineTo((4000, y0))
    pen.lineTo((4000, y1))
    pen.lineTo((-2000, y1))
    pen.closePath()
    out = []
    for c in pathops.op(path, rect, pathops.PathOp.INTERSECTION).contours:
        x0, _, x1, _ = bounds(c)
        out.append((x0, x1))
    return sorted(out)


# ── Weight axis ───────────────────────────────────────────


def spectrum(font_path: str) -> dict:
    # One scale for every letter: the same box, the letter centred in it.
    letters = []
    top, bottom, widest = -1e9, 1e9, 0.0
    for ch in SPECTRUM_CHARS:
        shapes = []
        max_adv = 0
        for wght, _ in WEIGHTS:
            font = instance(font_path, wght)
            p = merged(font, ch)
            x0, y0, x1, y1 = bounds(p)
            top, bottom = max(top, y1), min(bottom, y0)
            max_adv = max(max_adv, advance(font, ch))
            shapes.append((wght, p))
        letters.append((ch, shapes, max_adv))
        widest = max(widest, max_adv)
    width = widest + 2 * PAD
    base = top + PAD  # svg y of the baseline
    height = top - bottom + 2 * PAD
    glyphs = []
    for ch, shapes, max_adv in letters:
        dx = (width - max_adv) / 2
        glyphs.append(
            {"char": ch, "outlines": [{"wght": w, "d": svg_d(p, dx, base)} for w, p in shapes]}
        )
    # The x-height is not one line: it rises with the weight, and the flat
    # letters say how far (an x is as tall as its weight's x-height).
    first, last = WEIGHTS[0][0], WEIGHTS[-1][0]
    x_from = bounds(merged(instance(font_path, first), "x"))[3]
    x_to = bounds(merged(instance(font_path, last), "x"))[3]
    cap = bounds(merged(instance(font_path, first), "H"))[3]
    return {
        "viewBox": [0, 0, r(width), r(height)],
        "baseline": r(base),
        "capHeight": r(base - cap),
        "xHeightFrom": r(base - x_from),
        "xHeightTo": r(base - x_to),
        "xHeightValues": [round(x_from), round(x_to)],
        "glyphs": glyphs,
    }


# ── Anatomy ───────────────────────────────────────────────


def flare_panel(font_path: str) -> dict:
    """The n at Hair and at Black, side by side: how far the foot of the left
    stem spreads beyond the stem."""
    stops = [(100, "Hair", "a fine, sharp flare"), (900, "Black", "a broad, curved foot")]
    figs = []
    for wght, label, how in stops:
        font = instance(font_path, wght)
        p = merged(font, "n")
        foot = band(p, 0, 3)[0]
        stem = band(p, 225, 228)[0]
        figs.append(
            dict(
                wght=wght,
                label=label,
                how=how,
                path=p,
                adv=advance(font, "n"),
                foot=foot,
                stem=stem,
                bounds=bounds(p),
            )
        )
    gap = 160
    width = sum(f["adv"] for f in figs) + gap + 2 * PAD
    top = max(f["bounds"][3] for f in figs)
    base = top + PAD
    height = top + PAD + MARK_ROOM
    shapes, marks, notes = [], [], []
    x = PAD
    for i, f in enumerate(figs, start=1):
        shapes.append({"d": svg_d(f["path"], x, base), "role": "main"})
        ax = x + f["foot"][0]  # the foot's outer tip, on the baseline
        marks.append(
            {"n": i, "x": r(ax), "y": r(base), "cx": r(ax - 20), "cy": r(base + 100)}
        )
        spread = f["stem"][0] - f["foot"][0]
        stem_w = f["stem"][1] - f["stem"][0]
        notes.append(
            {
                "n": i,
                "text": f"{f['label']} — the foot spreads {spread:.0f} beyond a stem {stem_w:.0f} wide: {f['how']}.",
            }
        )
        x += f["adv"] + gap
    return {
        "id": "flare",
        "title": "Flare",
        "lead": "Every stroke ends in a small flared serif, and the flare grows with the weight.",
        "viewBox": [0, 0, r(width), r(height)],
        "baseline": r(base),
        "shapes": shapes,
        "marks": marks,
        "notes": notes,
    }


def contrast_panel(font_path: str, sans_path: str) -> dict:
    """The o at Regular, with GODET Sans's o behind it: the thick strokes (the
    sides) against the thin ones (top and bottom)."""

    def strokes(font: TTFont):
        gs_path = merged(font, "o")
        contours = sorted(gs_path.contours, key=lambda c: bounds(c)[2] - bounds(c)[0], reverse=True)
        ox0, oy0, ox1, oy1 = bounds(contours[0])
        ix0, iy0, ix1, iy1 = bounds(contours[1])
        return gs_path, (ox0, oy0, ox1, oy1), ix0 - ox0, oy1 - iy1, advance(font, "o")

    d_font = instance(font_path, 400)
    s_font = instance(sans_path, 400)
    d_path, d_box, d_thick, d_thin, d_adv = strokes(d_font)
    s_path, s_box, s_thick, s_thin, s_adv = strokes(s_font)

    width = max(d_adv, s_adv) + 2 * (PAD + SIDE_ROOM)
    top = max(d_box[3], s_box[3])
    base = top + TOP_ROOM
    height = TOP_ROOM + top + PAD + 40  # the o sits on the baseline: little below
    dx = (width - d_adv) / 2
    sx = (width - s_adv) / 2
    mid_y = base - (d_box[1] + d_box[3]) / 2
    mid_x = dx + (d_box[0] + d_box[2]) / 2
    marks = [
        # beside the left side, level with it
        {"n": 1, "x": r(dx + d_box[0] + d_thick / 2), "y": r(mid_y), "cx": r(dx + d_box[0] - 80), "cy": r(mid_y)},
        # above the top stroke, to the right
        {"n": 2, "x": r(mid_x), "y": r(base - d_box[3] + d_thin / 2), "cx": r(mid_x + 170), "cy": r(base - d_box[3] - 60)},
    ]
    notes = [
        {"n": 1, "text": f"Thick stroke, the sides of the o: {d_thick:.0f}."},
        {
            "n": 2,
            "text": (
                f"Thin stroke, top and bottom: {d_thin:.0f} ({d_thick / d_thin:.1f} to 1). "
                f"GODET Sans, in grey: {s_thick:.0f} and {s_thin:.0f} ({s_thick / s_thin:.1f} to 1)."
            ),
        },
    ]
    return {
        "id": "contrast",
        "title": "Contrast",
        "lead": "Thick and thin strokes differ far more than in GODET Sans.",
        "viewBox": [0, 0, r(width), r(height)],
        "baseline": r(base),
        "shapes": [
            {"d": svg_d(s_path, sx, base), "role": "ghost"},
            {"d": svg_d(d_path, dx, base), "role": "main"},
        ],
        "marks": marks,
        "notes": notes,
    }


# ── Output ────────────────────────────────────────────────


def build() -> str:
    data = {
        "tf-godet-display": {
            "weights": [{"wght": w, "label": label} for w, label in WEIGHTS],
            "spectrum": spectrum(DISPLAY_FONT),
            "anatomy": [flare_panel(DISPLAY_FONT), contrast_panel(DISPLAY_FONT, SANS_FONT)],
        }
    }
    body = json.dumps(data, ensure_ascii=False, indent="\t")
    return (
        "// GENERATED by scripts/build_showcase_paths.py — edit that, not this.\n"
        "//\n"
        "// The outlines the typeface page's Weight axis and Anatomy sections are drawn\n"
        "// from, measured from the font file (see the script). SVG paths: y down, the\n"
        "// baseline at `baseline`, one scale for a whole set. Loaded on demand.\n\n"
        "export interface ShowcaseOutline {\n\twght: number;\n\td: string;\n}\n\n"
        "export interface ShowcaseSpectrum {\n"
        "\tviewBox: [number, number, number, number];\n"
        "\tbaseline: number;\n\tcapHeight: number;\n"
        "\t/** The x-height at the lightest and at the heaviest weight (svg y), and in font units. */\n"
        "\txHeightFrom: number;\n\txHeightTo: number;\n\txHeightValues: [number, number];\n"
        "\tglyphs: { char: string; outlines: ShowcaseOutline[] }[];\n}\n\n"
        "export interface ShowcaseAnatomy {\n"
        "\tid: string;\n\ttitle: string;\n\tlead: string;\n"
        "\tviewBox: [number, number, number, number];\n\tbaseline: number;\n"
        "\tshapes: { d: string; role: 'main' | 'ghost' }[];\n"
        "\t/** (x, y) on the letter; (cx, cy) where the numbered marker sits. */\n"
        "\tmarks: { n: number; x: number; y: number; cx: number; cy: number }[];\n"
        "\tnotes: { n: number; text: string }[];\n}\n\n"
        "export interface Showcase {\n"
        "\tweights: { wght: number; label: string }[];\n"
        "\tspectrum: ShowcaseSpectrum;\n\tanatomy: ShowcaseAnatomy[];\n}\n\n"
        f"export const SHOWCASE_PATHS: Record<string, Showcase> = {body};\n"
    )


def main() -> None:
    OUT.write_text(build())
    print("wrote", OUT.relative_to(ROOT), f"({OUT.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
