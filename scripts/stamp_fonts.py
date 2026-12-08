#!/usr/bin/env python3
"""Stamp the foundry's own webfonts: who owns them, how they may be embedded,
a Windows clipping box that holds every glyph, and the family's current name. Outlines, features, spacing
and the line metrics (hhea / typo) are not touched.

Run after exporting a new build, before shipping it:

    python3 scripts/stamp_fonts.py static/fonts/ParadiseSans-VF*.woff2

then bump the file's ?v= in src/app.html (or ship it under a new name).
Running it again on a stamped file changes nothing. The otref-* fonts are third
parties' (OFL) and must never be passed to it.
"""
import math
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont

# The Glyphs sources still write a family's former name; it is renamed here, so
# that a new export ships under the current one (GODET until 2026-12-08).
FAMILY_RENAMES = {'GODET': 'PARADISE'}
HOLDER = 'Mirai Service Co., Ltd.'
YEAR = 2026
NAMES = {
    0: f'Copyright {YEAR} {HOLDER} All rights reserved.',
    8: 'Paradise Type',
    9: 'Takumi Isobe',
    13: ('This font software is licensed, not sold. It may be used only as permitted by the '
         'Paradise Type End User Licence Agreement.'),
}
# Dropped until there is something true to put there: a trademark notice (no
# mark is registered), a description and sample text (old ones use former
# names) and the vendor and licence URLs (the site's final domain is not decided). Add 11 and 14 to
# NAMES once it is.
DROPPED_NAME_IDS = (7, 10, 11, 14, 19)
WINDOWS_PLATFORM, UNICODE_BMP, ENGLISH_US = 3, 1, 0x409
MAC_PLATFORM, MAC_ROMAN, MAC_ENGLISH = 1, 0, 0
FS_TYPE_EDITABLE = 0x0008
# Places sampled along each variable axis, besides its ends, default and the
# named instances.
AXIS_STEPS = 16


def sample_locations(font):
    if 'fvar' not in font:
        return [None]
    if len(font['fvar'].axes) != 1:
        sys.exit('more than one axis: teach sample_locations() to combine them')
    axis = font['fvar'].axes[0]
    span = axis.maxValue - axis.minValue
    values = {axis.defaultValue}
    values |= {axis.minValue + span * step / AXIS_STEPS for step in range(AXIS_STEPS + 1)}
    values |= {instance.coordinates[axis.axisTag] for instance in font['fvar'].instances}
    return [{axis.axisTag: value} for value in sorted(values)]


def ink_extent(path):
    """(lowest, highest) y any glyph reaches anywhere on the axis."""
    font = TTFont(path)
    low, high = 0, 0
    for location in sample_locations(font):
        glyphs = font.getGlyphSet(location=location)
        for name in font.getGlyphOrder():
            pen = BoundsPen(glyphs)
            glyphs[name].draw(pen)
            if pen.bounds:
                low, high = min(low, pen.bounds[1]), max(high, pen.bounds[3])
    return math.floor(low), math.ceil(high)


def set_names(font):
    table = font['name']
    for record in table.names:
        before = record.toUnicode()
        after = before
        for old, new in FAMILY_RENAMES.items():
            after = after.replace(old, new)
        if after != before:
            record.string = after
    for name_id in (*NAMES, *DROPPED_NAME_IDS):
        table.removeNames(nameID=name_id)
    for name_id, text in NAMES.items():
        table.setName(text, name_id, WINDOWS_PLATFORM, UNICODE_BMP, ENGLISH_US)
        table.setName(text, name_id, MAC_PLATFORM, MAC_ROMAN, MAC_ENGLISH)


def stamp(path):
    low, high = ink_extent(path)
    # recalc off: nothing but the tables edited here may change.
    font = TTFont(path, recalcBBoxes=False, recalcTimestamp=False)
    set_names(font)
    os2 = font['OS/2']
    os2.fsType = FS_TYPE_EDITABLE
    # Only ever widened: Windows cuts off whatever reaches outside this box.
    os2.usWinAscent = max(os2.usWinAscent, high)
    os2.usWinDescent = max(os2.usWinDescent, -low)
    font.save(path)
    print(f'{Path(path).name}: ink {low}..{high}, win {os2.usWinAscent}/{os2.usWinDescent}')


if __name__ == '__main__':
    paths = sys.argv[1:]
    if not paths or any(Path(p).name.startswith('otref-') for p in paths):
        sys.exit(__doc__)
    for path in paths:
        stamp(path)
