"""Generate src/lib/data/humoristOverview.ts from the shipped Ango VF (the face
sold as TF Humorist): the encoded glyphs by Unicode block and by OpenType feature, the vertical metrics and
the Hyperglot language list. Run from anywhere:

    python3 docs/gen_humorist_overview.py <path to Ango-VF*.woff2> <out .ts>

It writes PARADISE Sans's too, given the export prefix:

    python3 docs/gen_humorist_overview.py static/fonts/ParadiseSans-VF*.woff2 \\
        src/lib/data/paradiseOverview.ts PARADISE

and TF Maxa's (2026-12-02):

    python3 docs/gen_humorist_overview.py static/fonts/Maxica-VF*.woff2 \\
        src/lib/data/maxaOverview.ts MAXA

and PARADISE Display's (2026-12-06):

    python3 docs/gen_humorist_overview.py static/fonts/ParadiseDisplay-VF*.woff2 \\
        src/lib/data/paradiseDisplayOverview.ts PARADISE_DISPLAY

and PARADISE Flare's (2026-12-10):

    python3 docs/gen_humorist_overview.py static/fonts/ParadiseFlare-VF*.woff2 \\
        src/lib/data/paradiseFlareOverview.ts PARADISE_FLARE
"""
import sys
import unicodedata

from fontTools.ttLib import TTFont
from hyperglot.checker import FontChecker

font_path, out_path = sys.argv[1], sys.argv[2]
prefix = sys.argv[3] if len(sys.argv) > 3 else 'HUMORIST'
humorist = prefix == 'HUMORIST'
font = TTFont(font_path)
cmap = font.getBestCmap()
os2, hhea, post = font['OS/2'], font['hhea'], font['post']

# From the space (U+0020), where Basic Latin's printable characters start.
chars = [chr(cp) for cp in sorted(cmap) if cp >= 0x20 and cp != 0xA0 and unicodedata.category(chr(cp)) not in ('Cc', 'Cf')]  # Cf: soft hyphen has no ink to show


# Grouped by Unicode block, as type foundries' character maps do (2026-11-30,
# after CAST's Franco Stone page): block name by first and last code point.
BLOCKS = [
    (0x0000, 0x007F, 'Basic Latin'),
    (0x0080, 0x00FF, 'Latin-1 Supplement'),
    (0x0100, 0x017F, 'Latin Extended-A'),
    (0x0180, 0x024F, 'Latin Extended-B'),
    (0x0250, 0x02AF, 'IPA Extensions'),
    (0x02B0, 0x02FF, 'Spacing Modifier Letters'),
    (0x0300, 0x036F, 'Combining Diacritical Marks'),
    (0x0370, 0x03FF, 'Greek and Coptic'),
    (0x0400, 0x04FF, 'Cyrillic'),
    (0x1E00, 0x1EFF, 'Latin Extended Additional'),
    (0x2000, 0x206F, 'General Punctuation'),
    (0x2070, 0x209F, 'Superscripts and Subscripts'),
    (0x20A0, 0x20CF, 'Currency Symbols'),
    (0x2100, 0x214F, 'Letterlike Symbols'),
    (0x2150, 0x218F, 'Number Forms'),
    (0x2190, 0x21FF, 'Arrows'),
    (0x2200, 0x22FF, 'Mathematical Operators'),
    (0x25A0, 0x25FF, 'Geometric Shapes'),
    (0xE000, 0xF8FF, 'Private Use Area'),
    (0xFB00, 0xFB4F, 'Alphabetic Presentation Forms'),
]


def block_name(c):
    cp = ord(c)
    for first, last, name in BLOCKS:
        if first <= cp <= last:
            return name
    sys.exit(f'U+{cp:04X} is in no listed block: add its block to BLOCKS')


# Combining marks are left out: on their own they have no base to sit on.
# chars is in code point order, so the groups come out in block order.
groups = {}
for c in chars:
    if not unicodedata.category(c).startswith('M'):
        groups.setdefault(block_name(c), []).append(c)

# Substitution features with no look of their own to show: they build or
# localise glyphs behind the reader's back, (aalt) list every alternate
# again for an application's glyph palette, or (calt, PARADISE Sans VF27) join a
# run of em dashes into one rule.
HIDDEN_FEATURES = {'ccmp', 'locl', 'aalt', 'calt'}
SINGLE_SUBST, LIGATURE_SUBST, EXTENSION_SUBST = 1, 4, 7
# frac (PARADISE, 2026-12-11) is all context: a slash between figures, the figures before and
# after it. Its lookups swap nothing on their own, so its group shows FRACTIONS set with it on.
CHAIN_CONTEXT_SUBST, REVERSE_CHAIN_SUBST = 6, 8
FRACTIONS = ['1/2', '1/3', '2/3', '1/4', '3/4', '5/8', '15/16']


def substitutions(lookup, tag):
    """A lookup's glyph -> glyph swaps and its ligatures (glyph name tuples, in
    the order typed); stops at any other kind."""
    mapping, ligatures = {}, []
    for table in lookup.SubTable:
        kind = lookup.LookupType
        if kind == EXTENSION_SUBST:
            kind, table = table.ExtensionLookupType, table.ExtSubTable
        if kind == SINGLE_SUBST:
            mapping.update(table.mapping)
        elif kind == LIGATURE_SUBST:
            for first, ligs in table.ligatures.items():
                ligatures.extend((first, *lig.Component) for lig in ligs)
        elif tag == 'frac' and kind in (CHAIN_CONTEXT_SUBST, REVERSE_CHAIN_SUBST):
            continue
        else:
            sys.exit(f'{tag}: GSUB lookup type {kind} is not handled: add it here and to GlyphOverview.svelte')
    return mapping, ligatures


def feature_characters():
    """{tag: what the feature changes}: the listed characters whose glyph it
    swaps, or, for a ligature feature (since Gigi Sans VF22), the character
    sequences it joins."""
    if 'GSUB' not in font:
        return {}
    table = font['GSUB'].table
    listed = {cmap[ord(c)]: c for c in chars}
    changed = {}
    for record in table.FeatureList.FeatureRecord:
        tag = record.FeatureTag
        if tag in HIDDEN_FEATURES:
            continue
        for index in record.Feature.LookupListIndex:
            swapped, ligatures = substitutions(table.LookupList.Lookup[index], tag)
            found = changed.setdefault(tag, set())
            found.update(c for c in chars if cmap[ord(c)] in swapped)
            found.update(''.join(listed[g] for g in seq) for seq in ligatures if all(g in listed for g in seq))
        if tag == 'frac':
            found.update(s for s in FRACTIONS if all(c in chars for c in s))
    return {tag: sorted(found, key=FRACTIONS.index) if tag == 'frac' else sorted(found)
            for tag, found in sorted(changed.items()) if found}


# GPOS feature tags -> the names a reader knows them by
gpos = sorted({fr.FeatureTag for fr in font['GPOS'].table.FeatureList.FeatureRecord}) if 'GPOS' in font else []
gsub = sorted({fr.FeatureTag for fr in font['GSUB'].table.FeatureList.FeatureRecord}) if 'GSUB' in font else []
NAMES = {'kern': 'Kerning', 'mark': 'Mark Positioning', 'mkmk': 'Mark to Mark Positioning',
         'ccmp': 'Glyph Composition', 'ss01': 'Stylistic Set 01', 'aalt': 'Access All Alternates',
         'case': 'Case-Sensitive Forms', 'tnum': 'Tabular Figures', 'liga': 'Standard Ligatures',
         'dlig': 'Discretionary Ligatures', 'calt': 'Contextual Alternates',
         'ss02': 'Stylistic Set 02', 'ss03': 'Stylistic Set 03', 'ss04': 'Stylistic Set 04',
         'ss05': 'Stylistic Set 05',   # PARADISE Display's G (2026-12-07)
         'locl': 'Localized Forms', 'onum': 'Oldstyle Figures',
         # PARADISE (2026-12-11): the R alternates of Flare, and the figure features
         'ss06': 'Stylistic Set 06', 'sups': 'Superscript', 'subs': 'Subscript',
         'sinf': 'Scientific Inferiors', 'numr': 'Numerators', 'dnom': 'Denominators', 'frac': 'Fractions'}
features = [NAMES.get(t, t) for t in gpos + gsub]

res = FontChecker(font_path).get_supported_languages(supportlevel='base', validity='verified')
languages = sorted(d.get('name') or iso for langs in res.values() for iso, d in langs.items())


def js(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"


x_height = os2.sxHeight
if not humorist:
    # Gigi's OS/2 sxHeight does not match its drawings, so the line is put
    # where the default weight's flat-topped x actually reaches.
    from fontTools.pens.boundsPen import BoundsPen
    pen = BoundsPen(font.getGlyphSet())
    font.getGlyphSet()[cmap[ord('x')]].draw(pen)
    x_height = round(pen.bounds[3])

lines = []
SOURCES = {
    'HUMORIST': 'Ango VF (the face sold as TF Humorist)',
    'PARADISE': 'PARADISE Sans VF (PARADISE Sans)',
    'MAXA': 'Maxica VF (the face sold as TF Maxa)',
    'PARADISE_DISPLAY': 'PARADISE Display VF (PARADISE Display)',
    'PARADISE_FLARE': 'PARADISE Flare VF (PARADISE Flare)',
}
source = SOURCES[prefix]
lines.append(f"// Generated from the shipped {source} by")
lines.append("// docs/gen_humorist_overview.py — the encoded characters by Unicode block, the vertical metrics and the")
lines.append("// Hyperglot language list (0.7.3, base support, validity=verified: the same")
lines.append("// method and thresholds as the spec table's language count). Regenerate whenever")
lines.append("// the shipped VF changes; do not edit by hand.")
lines.append('')
if humorist:
    lines.append('export interface GlyphGroup {')
    lines.append('\ttitle: string;')
    lines.append('\t/** The characters, in code point order. */')
    lines.append('\tchars: string;')
    lines.append("\t/** A ligature feature's group instead (chars is then empty): the character")
    lines.append('\t *  sequences it joins, each shown in one square. */')
    lines.append('\tsequences?: string[];')
    lines.append("\t/** An OpenType feature's group (its tag): the characters it changes, shown")
    lines.append('\t *  with it switched on. */')
    lines.append('\tfeature?: string;')
    lines.append('}')
    lines.append('')
    lines.append('export interface MetricLine {')
    lines.append('\tlabel: string;')
    lines.append('\t/** Font units (1000 per em), up from the baseline. */')
    lines.append('\tvalue: number;')
    lines.append('}')
    lines.append('')
else:
    lines.append("import type { GlyphGroup, MetricLine } from './humoristOverview.js';")
    lines.append('')
lines.append('export const ' + prefix + '_GLYPH_GROUPS: GlyphGroup[] = [')
for title, cs in groups.items():
    lines.append(f"\t{{ title: {js(title)}, chars: {js(''.join(cs))} }},")
# After the blocks: one group per OpenType feature, shown with it switched on.
by_feature = feature_characters()
for tag, cs in by_feature.items():
    if any(len(c) > 1 for c in cs):
        lines.append(f"\t{{ title: {js(NAMES.get(tag, tag))}, chars: '', sequences: [{', '.join(js(c) for c in cs)}], feature: {js(tag)} }},")
    else:
        lines.append(f"\t{{ title: {js(NAMES.get(tag, tag))}, chars: {js(''.join(cs))}, feature: {js(tag)} }},")
lines.append('];')
lines.append('')
lines.append(f'/** hhea ascent / descent: what the browser sets the line box from (os/2 typo: {os2.sTypoAscender} / {os2.sTypoDescender}). */')
lines.append('export const ' + prefix + '_METRICS: MetricLine[] = [')
lines.append(f"\t{{ label: 'Ascender', value: {hhea.ascent} }},")
lines.append(f"\t{{ label: 'Cap height', value: {os2.sCapHeight} }},")
lines.append(f"\t{{ label: 'x-height', value: {x_height} }},")
lines.append("\t{ label: 'Baseline', value: 0 },")
lines.append(f"\t{{ label: 'Descender', value: {hhea.descent} }}")
lines.append('];')
lines.append('')
lines.append('export const ' + prefix + '_FEATURES: string[] = [' + ', '.join(js(f) for f in features) + '];')
lines.append('')
lines.append('export const ' + prefix + '_LANGUAGES: string[] = [')
for n in languages:
    lines.append(f'\t{js(n)},')
lines.append('];')
open(out_path, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('glyphs', len(chars), {k: len(v) for k, v in groups.items()}, 'feature groups', by_feature, 'features', features, 'languages', len(languages), 'hhea', hhea.ascent, hhea.descent, 'typo', os2.sTypoAscender, os2.sTypoDescender, 'fsSelection bit7', bool(os2.fsSelection & (1 << 7)))
