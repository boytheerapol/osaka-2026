"""Per-day share pages: site/share/N.html (Open Graph tags + redirect to #/day/N) and a 1200x630 card site/og/dN.jpg.

Link previews in LINE/Facebook ignore the #hash, so each day needs a real page of its own to get its own title and picture.
Run after build_data.py:  uv run --with pillow python scripts/build_og.py
"""
import html
import json
from pathlib import Path

from PIL import Image

SITE = Path(__file__).resolve().parent.parent / "site"
BASE = "https://cheerholidays.github.io/osaka-2026"


def card(src: Path, dest: Path):
    with Image.open(src) as im:
        im = im.convert("RGB")
        w, h = im.size
        r = 1200 / 630
        if w / h > r:
            nw = int(h * r)
            im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        else:
            nh = int(w / r)
            top = int((h - nh) * 0.4)
            im = im.crop((0, top, w, top + nh))
        im.resize((1200, 630), Image.Resampling.LANCZOS).save(dest, "JPEG", quality=82, optimize=True)


def main():
    t = json.loads((SITE / "data" / "trip.json").read_text(encoding="utf-8"))
    (SITE / "og").mkdir(exist_ok=True)
    (SITE / "share").mkdir(exist_ok=True)
    for d in t["days"]:
        ph = next((p for s in d["stops"] for p in s.get("photos", []) if p["src"].startswith("img/") and (SITE / p["src"]).is_file()), None)
        img = f"{BASE}/og.jpg"
        if ph:
            card(SITE / ph["src"], SITE / "og" / f"d{d['n']}.jpg")
            img = f"{BASE}/og/d{d['n']}.jpg"
        title = f"Day {d['n']} · {d['title']}"
        desc = f"{d['dateLabel']} · Osaka 2026 โดย CHEER Holidays"
        url = f"{BASE}/#/day/{d['n']}"
        page = f"""<!doctype html>
<html lang="th"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="robots" content="noindex">
<meta property="og:type" content="website"><meta property="og:locale" content="th_TH">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="{BASE}/share/{d['n']}.html">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0;url=../#/day/{d['n']}">
<link rel="canonical" href="{url}">
</head><body><p><a href="../#/day/{d['n']}">เปิดโปรแกรม Day {d['n']}</a></p>
<script>location.replace("../#/day/{d['n']}")</script></body></html>
"""
        (SITE / "share" / f"{d['n']}.html").write_text(page, encoding="utf-8")
    print("share pages + og cards:", len(t["days"]))


if __name__ == "__main__":
    main()
