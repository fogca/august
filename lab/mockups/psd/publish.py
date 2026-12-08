"""Writes the finished mockup shots for the web.

    python3 lab/mockups/psd/publish.py <WORK>/shots

Re-encoding also drops the metadata Photoshop carries over from the mockup files.
"""

import pathlib
import sys

from PIL import Image

QUALITY = 74
OUT = pathlib.Path(__file__).resolve().parents[3] / 'static/images/brands/photo'

OUT.mkdir(parents=True, exist_ok=True)
for shot in sorted(pathlib.Path(sys.argv[1]).glob('*.jpg')):
    picture = Image.open(shot).convert('RGB')
    picture.save(OUT / shot.name, quality=QUALITY, optimize=True, progressive=True)
    print(shot.name, (OUT / shot.name).stat().st_size // 1024, 'KB')
