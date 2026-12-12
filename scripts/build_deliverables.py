#!/usr/bin/env python3
"""Builds the files a buyer downloads (2026-12-02): one static font per style, in
TTF and WOFF2, and the variable font — from the shipped variable font.

    python3 scripts/build_deliverables.py paradise-sans

Output goes to fulfilment/<slug>/ (git-ignored: this repo is public and these
are the paid files); upload that folder to the delivery bucket's `fonts/<slug>/`
(see docs/DELIVERY.md). The files are the same for every buyer — what a buyer
gets is chosen from their order at download time — so this only runs when the
shipped font changes.

Style id → weight: id × 10 (the names are in $lib/data/typefaces.ts).
"""
import sys
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent

# slug → (variable font source, file stem, family, {style id: style name})
FACES = {
    'paradise-sans': (
        'static/fonts/ParadiseSans-VF53.ttf',
        'PARADISESans',
        'PARADISE Sans',
        {'10': 'Thin', '20': 'ExtraLight', '30': 'Light', '40': 'Regular', '50': 'Medium', '70': 'Bold', '90': 'Black'},
    ),
}


def save(font: TTFont, path: Path) -> None:
    font.save(path)
    woff = TTFont(path)
    woff.flavor = 'woff2'
    woff.save(path.with_suffix('.woff2'))


def main(slug: str) -> None:
    source, stem, family, styles = FACES[slug]
    out = ROOT / 'fulfilment' / slug
    out.mkdir(parents=True, exist_ok=True)

    for style_id, name in styles.items():
        font = TTFont(ROOT / source)
        instance = instantiateVariableFont(font, {'wght': int(style_id) * 10}, updateFontNames=True)
        save(instance, out / f'{stem}-{name}.ttf')
        print('wrote', f'{stem}-{name}.ttf/.woff2')

    vf = TTFont(ROOT / source)
    save(vf, out / f'{stem}-Variable.ttf')
    print('wrote', f'{stem}-Variable.ttf/.woff2')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'paradise-sans')
