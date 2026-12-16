#!/usr/bin/env python3
"""Make 800px-wide copies of site/img/*.webp into site/img/m/ (used as the small srcset candidate).
Run after adding or changing photos in site/img/. Skips copies that are already newer than the original."""
import sys
from pathlib import Path
from PIL import Image

IMG = Path(__file__).resolve().parent.parent / "site" / "img"
OUT = IMG / "m"
W = 800

OUT.mkdir(exist_ok=True)
n = 0
for f in sorted(IMG.glob("*.webp")):
    o = OUT / f.name
    if "--force" not in sys.argv and o.exists() and o.stat().st_mtime >= f.stat().st_mtime:
        continue
    im = Image.open(f)
    if im.width > W:
        im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    im.save(o, "WEBP", quality=65, method=6)
    n += 1
print(f"{n} thumbnails written to {OUT}")
