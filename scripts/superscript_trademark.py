#!/usr/bin/env python3
"""Redraws ™ in a GODET Sans web font as a small mark at the top right.

    python3 scripts/superscript_trademark.py static/fonts/GodetSans-VF##.woff2

2026-12-01, at the user's request ("™いまTMとなってるので、ちゃんと小さく右上に
表示されるようにしてほしい"). The exported ™ is the face's T and M side by side at
full cap height. This builds it from the same two letters, scaled down and hung
from the cap height. Scaling alone would thin the strokes with the size, so each
master takes its T and M from a heavier point of the weight axis (extrapolated
past Black for the Black master).

It rewrites only ™: its outline, its variations and its advance (glyf, gvar,
hmtx, HVAR), and it takes out the kerning that pulled the full-size mark closer
(GPOS; kerning that opens space around ™ stays). Run it on every new export
until the source draws ™ this way itself; then delete it. Running it twice
changes nothing.

Needs fontTools and brotli.
"""

import sys

from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.varLib.iup import iup_delta
from fontTools.varLib.models import supportScalar

CAP_HEIGHT = 700
SCALE = 0.42  # the mark's height as a share of the capitals'
SIDE = 40  # space either side of the mark
GAP = 34  # between the T and the M

# The stem of each master, by its normalised position on the axis
STEMS = {-1.0: 25, "middle": 62, 0.0: 90, 1.0: 160}
# How heavy the mark's strokes are, as a share of the master's own
WEIGHT_SHARE = {-1.0: 0.85, "middle": 0.78, 0.0: 0.73, 1.0: 0.62}


def location_of_stem(stem: float, masters: list[tuple[float, float]]) -> float:
    """The normalised position whose stem is `stem`, extrapolating at the ends."""
    segments = list(zip(masters, masters[1:]))
    for (x0, s0), (x1, s1) in segments:
        if stem <= s1:
            break
    return x0 + (stem - s0) * (x1 - x0) / (s1 - s0)


def letter_at(font: TTFont, name: str, loc: float) -> tuple[list, float]:
    """The glyph's points and advance at a normalised position. Past the ends of
    the axis it carries on along the last segment."""
    glyf, gvar = font["glyf"], font["gvar"]
    coords, control = glyf._getCoordinatesAndControls(name, font["hmtx"].metrics)
    ends = control.endPts
    variations = gvar.variations[name]

    def at(x: float) -> list:
        out = [list(p) for p in coords]
        for var in variations:
            scalar = supportScalar({"wght": x}, var.axes)
            if not scalar:
                continue
            deltas = var.coordinates
            if None in deltas:
                deltas = iup_delta(deltas, coords, ends)
            for i, (dx, dy) in enumerate(deltas):
                out[i][0] += scalar * dx
                out[i][1] += scalar * dy
        return out

    if loc > 1:
        near, far = at(0.0), at(1.0)
        points = [[a + (b - a) * loc for a, b in zip(p, q)] for p, q in zip(near, far)]
    else:
        points = at(loc)
    outline, phantom = points[:-4], points[-4:]
    return outline, phantom[1][0] - phantom[0][0]


def mark_at(font: TTFont, loc: float) -> tuple[list, int]:
    """™'s points and advance, drawn from the T and M at position `loc`."""
    cmap = font.getBestCmap()
    placed, x = [], SIDE
    for char in "TM":
        points, _ = letter_at(font, cmap[ord(char)], loc)
        left = min(p[0] for p in points)
        right = max(p[0] for p in points)
        placed += [
            (round(x + (px - left) * SCALE), round(CAP_HEIGHT - (CAP_HEIGHT - py) * SCALE))
            for px, py in points
        ]
        x += (right - left) * SCALE + GAP
    return placed, round(x - GAP + SIDE)


def contours_of_t_and_m(font: TTFont) -> tuple[list, bytearray]:
    """Where each contour ends, and the on/off-curve flags, for a T followed by
    an M — the order mark_at lays the points down in."""
    cmap = font.getBestCmap()
    ends, flags = [], bytearray()
    for char in "TM":
        glyph = font["glyf"][cmap[ord(char)]]
        assert not glyph.isComposite(), f"{char} is a composite"
        offset = len(flags)
        ends += [offset + end for end in glyph.endPtsOfContours]
        flags += bytearray(glyph.flags)
    return ends, flags


def redraw(font: TTFont) -> bool:
    """Returns False when ™ is already drawn this way."""
    name = font.getBestCmap()[0x2122]
    supports = [v.axes for v in font["gvar"].variations[name]]
    peaks = [s["wght"][1] for s in supports]
    middle = next(p for p in peaks if -1 < p < 0)
    assert sorted(peaks) == [-1.0, middle, 1.0], f"unexpected masters: {peaks}"
    masters = [(-1.0, STEMS[-1.0]), (middle, STEMS["middle"]), (0.0, STEMS[0.0]), (1.0, STEMS[1.0])]

    def target(master: float) -> tuple[list, int]:
        key = "middle" if master == middle else master
        stem = STEMS[key] * WEIGHT_SHARE[key] / SCALE
        return mark_at(font, location_of_stem(stem, masters))

    base_points, base_advance = target(0.0)
    glyph = font["glyf"][name]
    ends, flags = contours_of_t_and_m(font)
    old_points, old_ends, _ = glyph.getCoordinates(font["glyf"])
    assert len(old_points) == len(base_points) == len(flags), "™ is no longer a T and an M"
    if list(old_points) == base_points and list(old_ends) == ends:
        return False

    variations, advance_deltas = [], []
    for support, peak in zip(supports, peaks):
        points, advance = target(peak)
        deltas = [(p[0] - b[0], p[1] - b[1]) for p, b in zip(points, base_points)]
        delta_advance = advance - base_advance
        # the four phantom points: left origin, advance, top, bottom
        deltas += [(0, 0), (delta_advance, 0), (0, 0), (0, 0)]
        variations.append(TupleVariation(support, deltas))
        advance_deltas.append(delta_advance)

    glyph.coordinates = GlyphCoordinates(base_points)
    glyph.endPtsOfContours, glyph.flags = ends, flags
    glyph.numberOfContours = len(ends)
    glyph.recalcBounds(font["glyf"])
    font["gvar"].variations[name] = variations
    font["hmtx"][name] = (base_advance, glyph.xMin)
    set_advance_variation(font, name, supports, advance_deltas)
    drop_closing_kerning(font, name)
    return True


def set_advance_variation(font: TTFont, name: str, supports: list[dict], deltas: list[int]) -> None:
    """Gives the glyph its own row in HVAR, which browsers read for advances."""
    table = font["HVAR"].table
    regions = [
        tuple(r.VarRegionAxis[0].__dict__[k] for k in ("StartCoord", "PeakCoord", "EndCoord"))
        for r in table.VarStore.VarRegionList.Region
    ]
    wanted = [regions.index(tuple(s["wght"])) for s in supports]
    outer, data = next(
        (i, d) for i, d in enumerate(table.VarStore.VarData) if set(wanted) <= set(d.VarRegionIndex)
    )
    by_region = dict(zip(wanted, deltas))
    data.Item.append([by_region.get(r, 0) for r in data.VarRegionIndex])
    data.ItemCount = len(data.Item)
    data.calculateNumShorts()
    table.AdvWidthMap.mapping[name] = (outer << 16) + data.ItemCount - 1


def drop_closing_kerning(font: TTFont, name: str) -> None:
    """Zeroes the pairs that moved the full-size mark and its neighbour together."""
    for lookup in font["GPOS"].table.LookupList.Lookup:
        for sub in lookup.SubTable:
            kind = lookup.LookupType
            if kind == 9:
                kind, sub = sub.ExtensionLookupType, sub.ExtSubTable
            if kind != 2:
                continue
            if sub.Format != 1:
                assert name not in sub.Coverage.glyphs and name not in sub.ClassDef2.classDefs, (
                    "™ is in class kerning, which this script does not handle"
                )
                continue
            for first, pair_set in zip(sub.Coverage.glyphs, sub.PairSet):
                for pair in pair_set.PairValueRecord:
                    value = pair.Value1
                    if name in (first, pair.SecondGlyph) and getattr(value, "XAdvance", 0) < 0:
                        value.XAdvance = 0
                        if getattr(value, "XAdvDevice", None) is not None:
                            value.XAdvDevice = None


def main(path: str) -> None:
    font = TTFont(path, recalcTimestamp=False)
    if not redraw(font):
        print("™ is already drawn this way; nothing to do")
        return
    font.save(path)
    print(f"redrew ™ in {path}")


if __name__ == "__main__":
    main(sys.argv[1])
