"""Add a placeholder colour ("bg": "#rrggbb") to every local photo, so a slot shows the photo's tone while it loads.

Writes source/day_meta.json (kept by future Excel rebuilds) and site/data/trip.json (live now).
Run after adding or replacing photos:  uv run --with pillow scripts/photo_colors.py
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
FILES = [ROOT / "source" / "day_meta.json", SITE / "data" / "trip.json"]


def avg_hex(path: Path) -> str:
    with Image.open(path) as im:
        r, g, b = im.convert("RGB").resize((1, 1), Image.Resampling.BOX).getpixel((0, 0))
    return f"#{r:02x}{g:02x}{b:02x}"


def walk(node, cache):
    if isinstance(node, dict):
        src = node.get("src")
        if isinstance(src, str) and src.startswith("img/") and (SITE / src).is_file():
            if src not in cache:
                cache[src] = avg_hex(SITE / src)
            node["bg"] = cache[src]
        for v in node.values():
            walk(v, cache)
    elif isinstance(node, list):
        for v in node:
            walk(v, cache)


def main():
    cache = {}
    for path in FILES:
        data = json.loads(path.read_text(encoding="utf-8"))
        walk(data, cache)
        path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(cache)} photos coloured")
    assert all(len(v) == 7 and v.startswith("#") for v in cache.values())


if __name__ == "__main__":
    main()
