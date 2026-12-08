#!/usr/bin/env python3
"""Sets the site's wordmark in PARADISE Display Regular and writes it out as outlines.

    python3 scripts/build_wordmark.py

2026-11-30, at the user's request ("ロゴはGigi Sans Boldで打ち文字で
letter-spacing 0emで"; the name became Time & Form the same day; Medium since
12-01, "ロゴはMediumで"): the name as typed — the font's own spacing and
kerning, no tracking added. It replaces the supplied logo artwork
(scripts/build_wordmark_from_svg.py, no longer in use).

Reads the woff2 named by FONT below, pins it to one weight, shapes
WORDMARK_TEXT with HarfBuzz (kerning on) and writes src/lib/data/wordmark.ts:
one SVG path per letter, in one coordinate space, y down. Logo.svelte draws
them, so the opening's letter-by-letter rise and the Header's shrink into its
compact lockup work unchanged, and the Header needs no web font to show its
mark. The box is cropped to the ink on all four sides, so the page's inset is
measured to the letters themselves, not to their side bearings.

After running it, run scripts/build_icons.py (favicon, icons, share image) and
re-measure the home page's pile letter (PILE_* in src/routes/+page.svelte).

Needs fontTools, brotli and uharfbuzz. To change the name, the face or the
weight, edit the constants below and run it again.

2026-12-05, at the user's request ("ロゴは今度最新版になるPARADISE Displayの書体使って、
Regularで"): the face is PARADISE Display, at Regular. The wordmark was in PARADISE Sans
Medium (VF33) until then. Display is two masters (Hair wght 100, Ultra 900); its
Regular is the Glyphs master-axis 62 = wght 319 (see app.html's PARADISE Display
@font-face). The copy below is VF03, the build on the site; when the Display
product version is exported, copy it to scripts/fonts/, point FONT at it and run
this again (then build_icons.py and the PILE_* measure, as above).

2026-12-05, at the user's request ("ロゴもVF04で作り直して"): the face is now
PARADISE Display at seven weights, from VF05 — VF04 with the user's later edits
(among them the I), the build on the site. Since VF04 it has seven weights, and its
Regular (wght 400) has PARADISE Sans's Regular stem, 90 — much heavier than the
logo. The user chose to keep the logo's weight ("今と同じ太さ（ステム 62）"),
so WEIGHT is the wght where VF04's avar puts stem 62: 310, between Light (300,
stem 59) and Regular.

2026-12-06, at the user's request ("ロゴもVF08で作り直して"): from VF08, the build
on the site. Its Black straight capitals have stems of 180 (E F I M R T among
them), and P R Y K raised counters and joins; at wght 310 (still stem 62) these
move the letters by about a unit.

2026-12-08, at the user's request ("ロゴもVF10で作り直して"): from VF10, the build
on the site. Since VF09 the R is the joined one by default (the bowl closed onto
the stem), so FORM changes. VF10 moved the Thin and Light (200 is stem 59, 300 is
74), so the logo's stem 62 now sits at wght 221.

Later the same day, at the user's request ("Regularにして"): the logo is the face's
Regular, wght 400 (stem 90), no longer the stem 62 it had kept since VF03.

2026-12-08, at the user's request ("PARADISE TYPEをブランド名にしてみて"): a trial of
the name PARADISE TYPE, set the same way.
"""

import io
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
# A copy kept out of static/, so the wordmark stays reproducible when the site's
# font moves on. Point FONT at a newer build to follow the face.
FONT = ROOT / "scripts/fonts/ParadiseDisplay-VF10.woff2"
OUT = ROOT / "src/lib/data/wordmark.ts"

WORDMARK_TEXT = "PARADISE TYPE"
# Regular (stem 90) since 2026-12-08. VF10's wght runs 100-900 with its own stems
# (avar): 200 is stem 59, 300 is 74, 400 is 90.
WEIGHT = 400
# Where the name breaks into the two words the Header moves (the first word's
# letters, then the rest — a space inside the second word stays a space).
FIRST_WORD = "PARADISE"

# The wordmark's height in the output's units: about what the artwork's was, so
# sizes given in viewBox units (a split letter's padding, the pile) still hold.
OUT_HEIGHT = 112

DECIMALS = 2


def r(value: float) -> float:
    return round(value, DECIMALS)


def pinned_font() -> TTFont:
    font = TTFont(FONT)
    return instancer.instantiateVariableFont(font, {"wght": WEIGHT})


def shaped_positions(font: TTFont) -> tuple[list[tuple[str, float]], float]:
    """(character, x of its origin) for every character, kerning applied, and
    the line's total advance."""
    buf = io.BytesIO()
    font.flavor = None  # HarfBuzz reads a bare sfnt, not the woff2 the file was
    font.save(buf)
    face = hb.Face(buf.getvalue())
    hb_font = hb.Font(face)
    run = hb.Buffer()
    run.add_str(WORDMARK_TEXT)
    run.guess_segment_properties()
    hb.shape(hb_font, run)
    x = 0.0
    out = []
    for info, pos in zip(run.glyph_infos, run.glyph_positions):
        out.append((WORDMARK_TEXT[info.cluster], x + pos.x_offset))
        x += pos.x_advance
    return out, x


def glyph_bounds(font: TTFont, char: str) -> tuple[float, float, float, float]:
    glyph_set = font.getGlyphSet()
    bp = BoundsPen(glyph_set)
    glyph_set[font.getBestCmap()[ord(char)]].draw(bp)
    return bp.bounds


def outline(
    font: TTFont, char: str, x: float, k: float, left: float, ascent: float
) -> str:
    """The letter's path in wordmark space: origin at x (font units), scaled by
    k, with `left` and `ascent` (font units) at the box's top-left corner."""
    glyph_set = font.getGlyphSet()
    name = font.getBestCmap()[ord(char)]
    pen = SVGPathPen(glyph_set, ntos=lambda v: f"{r(v):g}")
    transform = (k, 0, 0, -k, (x - left) * k, ascent * k)
    glyph_set[name].draw(TransformPen(pen, transform))
    return pen.getCommands()


def build() -> str:
    font = pinned_font()
    assert font["head"].unitsPerEm == 1000, "the numbers below are in 1000-unit em"
    placed, _ = shaped_positions(font)

    # The box: the ink of the whole name, scaled to OUT_HEIGHT.
    inked = [(i, ch, x, glyph_bounds(font, ch)) for i, (ch, x) in enumerate(placed) if ch != " "]
    left = min(x + b[0] for _, _, x, b in inked)
    right = max(x + b[2] for _, _, x, b in inked)
    ascent = max(b[3] for _, _, _, b in inked)
    descent = -min(b[1] for _, _, _, b in inked)
    k = OUT_HEIGHT / (ascent + descent)
    total, height = (right - left) * k, OUT_HEIGHT

    letters = [
        {
            "char": ch,
            "x0": r((x + b[0] - left) * k),
            "x1": r((x + b[2] - left) * k),
            "d": outline(font, ch, x, k, left, ascent),
            "index": i,
        }
        for i, ch, x, b in inked
    ]

    # The two words as ink crops: the first FIRST_WORD, then the rest.
    n_first = sum(1 for lt in letters if lt["index"] < len(FIRST_WORD))
    words = [
        {"text": text, "from": start, "to": end,
         "x0": min(lt["x0"] for lt in letters[start:end]),
         "x1": max(lt["x1"] for lt in letters[start:end])}
        for text, start, end in (
            (FIRST_WORD, 0, n_first),
            (WORDMARK_TEXT[len(FIRST_WORD):].strip(), n_first, len(letters)),
        )
    ]

    lines = [
        "// GENERATED by scripts/build_wordmark.py — edit that, not this.",
        "//",
        f"// The wordmark \"{WORDMARK_TEXT}\" in {FONT.stem} at wght {WEIGHT} (PARADISE Display Regular),",
        "// set with the font's own spacing and kerning, one outline per letter in one",
        "// coordinate space (y down), cropped to the ink.",
        "// Logo.svelte draws it; $lib/data/logo.ts turns its proportions into the CSS",
        "// custom properties the Header's lockup and the masthead are laid out from.",
        "",
        f"export const WORDMARK_TEXT = {WORDMARK_TEXT!r};",
        f"export const WORDMARK_W = {r(total)};",
        f"export const WORDMARK_H = {height};",
        "",
        "export interface WordmarkLetter {",
        "\tchar: string;",
        "\tx0: number;",
        "\tx1: number;",
        "\td: string;",
        "}",
        "",
        "/** The two words the Header moves: the letters from..to of WORDMARK_LETTERS,",
        " *  and the x range of the wordmark they stand on. */",
        "export const WORDMARK_WORDS = [",
    ]
    for w in words:
        lines.append(
            f"\t{{ text: {w['text']!r}, from: {w['from']}, to: {w['to']}, x0: {w['x0']}, x1: {w['x1']} }},"
        )
    lines[-1] = lines[-1].rstrip(",")
    lines += ["] as const;", "", "export const WORDMARK_LETTERS: WordmarkLetter[] = ["]
    for i, lt in enumerate(letters):
        comma = "," if i < len(letters) - 1 else ""
        lines.append(
            f"\t{{ char: {lt['char']!r}, x0: {lt['x0']}, x1: {lt['x1']}, d: {lt['d']!r} }}{comma}"
        )
    lines.append("];")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    OUT.write_text(build())
    print(f"wrote {OUT.relative_to(ROOT)}")
