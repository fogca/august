#!/usr/bin/env python3
"""Draws each typeface page's big name as outlines, for the opening path animation.

    python3 scripts/build_title_paths.py
    python3 scripts/build_title_paths.py paradise-sans   # only these; the rest kept as they are

2026-11-20, at the user's request, after nguyengobber.com/typefaces/sticks
("参考サイトのように、path animationから始めて欲しい"): the typeface page opens
with the name's outlines drawn as thin lines, then filled. The page needs the
outlines as SVG paths, so this sets each name in its own face, at the weight the
page shows it in, with HarfBuzz (kerning on), and writes
src/lib/data/titlePaths.ts: per typeface, one entry whose viewBox is the INK
box of the name (so "90% wide" is the letters themselves, not their side
bearings, and the name centres on its ink), and per letter the whole outline
(for the fill) and its contours one by one (for the stroke that draws itself —
a counter must not be filled by a contour's own path, so the two are separate).

A typeface without an entry here keeps the plain text title (fitText).
Run it again when a font file or the weight a name is shown at changes.

Needs fontTools, brotli, uharfbuzz and skia-pathops.
"""

from __future__ import annotations

import io
import re
import sys
from pathlib import Path

import pathops
import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src/lib/data/titlePaths.ts"

# slug, font file, wght (None: not a variable font), the text as the page sets it
# (see displayNameAsSet() and the page's titleWeight in fonts/[slug]/+page.svelte).
# The text may instead be a list of (text, wght) parts, each set at its own
# weight: PARADISE Sans's name has PARADISE in Bold and Sans in Light (2026-12-01, at
# the user's request — "GODETをBoldでSansをLightで表示して").
TITLES = [
    ("tf-humorist", "static/fonts/Ango-VF60.woff2", 450, "HUMORIST"),
    ("tf-maxa", "static/fonts/Maxica-VF49.woff2", 500, "Maxa"),
    ("paradise-sans", "static/fonts/ParadiseSans-VF53.woff2", None, [("PARADISE", 700), (" Sans", 300)]),
]

DECIMALS = 1


def r(value: float) -> float:
    return round(value, DECIMALS)


def load(path: str, wght: int | None) -> TTFont:
    font = TTFont(ROOT / path)
    if wght is not None:
        font = instancer.instantiateVariableFont(font, {"wght": wght})
    return font


def shape(
    font: TTFont, text: str, features: dict[str, bool] | None = None
) -> list[tuple[str, str, float]]:
    """(the characters, the glyph that sets them, x of its origin), kerning and
    the standard ligatures applied — one entry may stand for two characters
    (PARADISE Sans joins "ET")."""
    buf = io.BytesIO()
    font.flavor = None  # HarfBuzz reads a bare sfnt, not the woff2
    font.save(buf)
    hb_font = hb.Font(hb.Face(buf.getvalue()))
    run = hb.Buffer()
    run.add_str(text)
    run.guess_segment_properties()
    hb.shape(hb_font, run, features)
    # Where each cluster's characters end: at the next cluster's first one
    starts = sorted({info.cluster for info in run.glyph_infos}) + [len(text)]
    ends = dict(zip(starts, starts[1:]))
    x = 0.0
    out = []
    for info, pos in zip(run.glyph_infos, run.glyph_positions):
        chars = text[info.cluster : ends[info.cluster]]
        out.append((chars, font.getGlyphName(info.codepoint), x + pos.x_offset))
        x += pos.x_advance
    return out


def place(path: str, wght: int | None, text: str | list[tuple[str, int]]):
    """(the characters, the glyph set, the glyph, x of its origin) for every
    letter of the name, the parts set one after another, each at its weight."""
    parts = [(text, wght)] if isinstance(text, str) else text
    placed = []
    x0 = 0.0
    for part, part_wght in parts:
        font = load(path, part_wght)
        glyphs = font.getGlyphSet()
        shaped = shape(font, part)
        for ch, name, x in shaped:
            if ch != " ":
                placed.append((ch, glyphs, name, x0 + x))
        # The part's advance: the last glyph's origin plus its width
        _, last, last_x = shaped[-1]
        x0 += last_x + font["hmtx"][last][0]
    return placed


def build_one(slug: str, path: str, wght: int | None, text: str | list[tuple[str, int]]) -> str:
    placed = place(path, wght, text)

    # The ink box, in font units (y up).
    xs0, xs1, ys0, ys1 = [], [], [], []
    for _, glyphs, name, x in placed:
        bp = BoundsPen(glyphs)
        glyphs[name].draw(bp)
        gx0, gy0, gx1, gy1 = bp.bounds
        xs0.append(x + gx0)
        xs1.append(x + gx1)
        ys0.append(gy0)
        ys1.append(gy1)
    min_x, max_x, min_y, max_y = min(xs0), max(xs1), min(ys0), max(ys1)
    width, height = max_x - min_x, max_y - min_y

    letters = []
    for ch, glyphs, name, x in placed:
        # y down, the ink box's top-left at the origin. Overlaps are merged first:
        # a variable font's letters are often several overlapping contours (the
        # bar and the stems of an H), and the stroke would draw each one's edge
        # inside the letter.
        merged = pathops.Path()
        glyphs[name].draw(
            TransformPen(merged.getPen(glyphSet=glyphs), (1, 0, 0, -1, x - min_x, max_y))
        )
        merged.simplify(fix_winding=True, keep_starting_points=False)
        pen = SVGPathPen(glyphs, ntos=lambda v: f"{r(v):g}")
        merged.draw(pen)
        d = pen.getCommands()
        contours = [c for c in re.split(r"(?=M)", d) if c]
        letters.append((ch, d, contours))

    lines = [f"\t'{slug}': {{", f"\t\twidth: {r(width):g},", f"\t\theight: {r(height):g},", "\t\tletters: ["]
    for ch, d, contours in letters:
        joined = ", ".join(f"'{c}'" for c in contours)
        lines.append(f"\t\t\t{{ char: '{ch}', d: '{d}', contours: [{joined}] }},")
    lines.append("\t\t]")
    lines.append("\t}")
    return "\n".join(lines)


def kept_entries() -> dict[str, str]:
    """The entries already in titlePaths.ts, by slug, as written."""
    if not OUT.exists():
        return {}
    entries = re.finditer(r"^\t'([^']+)': \{\n.*?^\t\}", OUT.read_text(), flags=re.M | re.S)
    return {m.group(1): m.group(0) for m in entries}


def main() -> None:
    only = set(sys.argv[1:])
    kept = kept_entries() if only else {}
    body = ",\n".join(
        build_one(*t) if not only or t[0] in only else kept[t[0]] for t in TITLES
    )
    OUT.write_text(
        "// GENERATED by scripts/build_title_paths.py — edit that, not this.\n"
        "//\n"
        "// Each typeface page's big name as outlines (see the script), for the path\n"
        "// animation the page opens with. width / height: the name's ink box, in font\n"
        "// units (the SVG's viewBox is 0 0 width height); a letter's `d` is the whole\n"
        "// outline (the fill), `contours` its sub-paths one by one (the strokes).\n\n"
        "export interface TitleLetter {\n\tchar: string;\n\td: string;\n\tcontours: string[];\n}\n\n"
        "export interface TitlePath {\n\twidth: number;\n\theight: number;\n\tletters: TitleLetter[];\n}\n\n"
        "export const TITLE_PATHS: Record<string, TitlePath> = {\n" + body + "\n};\n"
    )
    print("wrote", OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
