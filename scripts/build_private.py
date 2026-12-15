#!/usr/bin/env python3
"""Build site/data/private.json: the tour leader's hidden mode (#/go).

Inputs (none of them are committed to this public repo, because they hold booking details):
  --workbook     Osaka2026_CHEER_Itinerary_v9.2.xlsx (sheet "4.1 เรื่องเล่าสถานที่" = place stories;
                 sheets 3.1 / 8 = held-back guide rows and the to-do list)
  --infographic  folder holding d1/index.html ... d8/index.html (per-day travel infographics)

What it does
  * restyles nothing itself: it keeps the infographic markup, prefixes every class/id with "pv-" so the
    site's own CSS (site/private.css, built on the main site's tokens) styles it, and rewrites in-page
    links so they never touch the hash router.
  * scrubs everything that must not sit on a public site: phone numbers, the names bookings are made
    under, booking confirmations, budget amounts.
  * parses the stories sheet into structured data (rendered by app.js in the same template).

Usage: python3 scripts/build_private.py --workbook source/<v9.2>.xlsx --infographic /path/to/infographic
"""
import argparse
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

import openpyxl
from bs4 import BeautifulSoup, NavigableString

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_data as bd  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site" / "data" / "private.json"

# ---------- scrubbing ----------
PHONE = re.compile(r"(?:(?:โทร|(?<![A-Za-z])tel)\.?\s*)?\(?(?<![\d-])(?:\+81[-\s]?\d{1,2}|0\d{1,3})-\d{1,4}-\d{3,4}\)?")
PHONE_WORDS = re.compile(r"(?:โทร|(?<![A-Za-z])tel)\.?\s*(?=[·|)\]\s]|$)", re.I)
NAMES = re.compile(r"ชื่อ\s*(?:<b>)?\s*(?:Plam Sangkhamma|Aey Moosirilert)\s*(?:</b>)?")
BOOKINGS = [
    (re.compile(r"\s*\(อีเมลยืนยัน[^)]*\)"), ""),
    (re.compile(r"(?:จองที่|ใบจอง|เลขจอง|confirmation)[^·|)]*", re.I), ""),
    (re.compile(r"บอกพนักงานว่าจอง 2 โต๊ะ 18:30 ตามชื่อข้างบน"), "บอกพนักงานว่าจอง 2 โต๊ะ 18:30 (ชื่อตามอีเมลยืนยัน)"),
]
BUDGET = [
    (re.compile(r"\s*[·,]?\s*งบ(?:ในแผน| ใน Excel|ใน Excel)?\s*~?¥[\d,–\-~]+(?:/คน)?(?:\s*\(?(?:gnavi|Excel)[^)·]*\)?)?"), ""),
    (re.compile(r"\s*\((?:อยู่ใน|ไม่นับใน|ไม่อยู่ใน|ไม่รวม)งบ\)"), ""),
    (re.compile(r"\s*[·,]?\s*(?:ไม่นับใน|ไม่อยู่ใน|อยู่ใน|ไม่รวม)งบ"), ""),
    (re.compile(r"\s*·?\s*ประหยัดงบถ้าไม่ไป[^·|<]*"), ""),
    (re.compile(r"\s*·?\s*ค่าเข้า ¥[\d,]+ ?× ?\d+ คน ใส่ในงบแล้ว \(¥[\d,]+\)"), ""),
    (re.compile(r"\s*\((?:ℹ️\s*)?ไม่ได้ใส่ในงบ\)"), ""),
]
STORY_EXCEL = [
    (re.compile(r"\s*\(ตาม\s*Excel[^)]*\)"), ""),
    (re.compile(r"Excel(?: v[\d.]+)?(?:\s*ชีต\s*[\d.]+(?:\s*และ\s*[\d.]+)?)?"), "โปรแกรมทริป"),
    (re.compile(r"ตามขั้นตอนใน โปรแกรมทริป"), "ตามขั้นตอนในคู่มือเดินทาง"),
]
EXCEL = [
    (re.compile(r"\s*\((?:ตาม)?(?:แผน)?(?:ใน )?Excel[^)]*\)"), ""),
    (re.compile(r"ตามแผนใน Excel(?:\s*(?:v[\d.]+|ชีต\s*[\d.]+))?"), "ตามแผน"),
    (re.compile(r"\s*\(Excel v[\d.]+[^)]*\)"), ""),
    (re.compile(r"\s*·?\s*ดู(?:ใน)?ชีต\s*[\d.]+"), ""),
]


def scrub_text(t):
    t = re.sub(r"\s*\(\s*$", "", t)
    t = NAMES.sub("ชื่อตามอีเมลยืนยัน", t)
    for rx, rep in BOOKINGS:
        t = rx.sub(rep, t)
    t = PHONE.sub("", t)
    t = PHONE_WORDS.sub("", t)
    for rx, rep in BUDGET + EXCEL:
        t = rx.sub(rep, t)
    t = re.sub(r"\s*[·]\s*(?=[·|)\]])", "", t)
    t = re.sub(r"\(\s*\)", "", t)
    t = re.sub(r"[ \t]{2,}", " ", t)
    return re.sub(r"\s*\(\s*$", "", t)


# ---------- infographic ----------
KEEP_ATTR = {"class", "id", "href", "target", "rel", "aria-label", "colspan", "data-pv"}
HTTPS_OK = re.compile(r"^https://[^\s\"'<>]+$")


def pv_prefix(cls):
    return [f"pv-{c}" for c in cls]


def convert_infographic(path, n):
    soup = BeautifulSoup(path.read_text(encoding="utf-8"), "lxml")
    body = soup.body
    head = body.find("header", class_="top")
    kick = head.find("div", class_="d").get_text(" ", strip=True)
    kick = re.sub(r"\s*·\s*(?:7 คน[^·]*|แยกกลุ่ม[^·]*)$", "", kick)
    title = head.find("h1").get_text(" ", strip=True)
    sub = head.find("p").get_text(" ", strip=True) if head.find("p") else ""
    nav = []
    for a in body.find("nav", class_="jump").find_all("a"):
        nav.append([a.get_text(" ", strip=True), "pv-" + a["href"].lstrip("#")])
    secs = []
    for el in body.find_all(["section", "footer"], recursive=False):
        secs.append(el)
    # tidy nodes
    for el in secs:
        for t in el.find_all(string=True):
            if isinstance(t, NavigableString) and not t.strip() == "":
                new = scrub_text(str(t))
                if new != str(t):
                    t.replace_with(new)
        for tag in [el, *el.find_all(True)]:
            for k in list(tag.attrs):
                if k not in KEEP_ATTR:
                    del tag.attrs[k]
            if "class" in tag.attrs:
                tag["class"] = pv_prefix(tag["class"])
            if tag.get("id"):
                tag["id"] = "pv-" + tag["id"]
            if tag.name == "a":
                href = tag.get("href", "")
                if href.startswith("#"):
                    tag["data-pv"] = "pv-" + href.lstrip("#")
                    tag["href"] = f"#/go/{n}"
                elif HTTPS_OK.match(href):
                    # waypoints made some Maps links open blank: send plain origin->destination
                    tag["href"] = re.sub(r"&waypoints=[^&]*", "", href)
                    tag["target"] = "_blank"
                    tag["rel"] = "noopener noreferrer"
                else:
                    tag.attrs.pop("href", None)
    html = "".join(str(el) for el in secs)
    html = scrub_text(html)
    # sections that were their own printed pages: no page-break classes needed
    html = html.replace("pv-page", "pv-pg")
    return {"kicker": kick, "title": title, "sub": sub, "nav": nav, "html": html}


# ---------- stories ----------
def split_lines(v):
    return [x.strip() for x in str(v or "").split("\n") if x.strip()]


JOKES = []


def load_jokes(folder):
    """Joke extents are not stored in the workbook text (only an orange bold run, lost on save), so read
    them from the story HTML pages and re-mark them as ⟦😄 ...⟧ in the sheet text."""
    for f in sorted(Path(folder).glob("d*_story.html")):
        for el in BeautifulSoup(f.read_text(encoding="utf-8"), "lxml").find_all(class_="joke"):
            j = el.get_text(" ", strip=True)
            if j.startswith("😄"):
                JOKES.append(j)
    JOKES.sort(key=len, reverse=True)


def story_text(v):
    t = scrub_text(str(v or ""))
    for rx, rep in STORY_EXCEL:
        t = rx.sub(rep, t)
    for j in JOKES:
        t = t.replace(j, "⟦" + j + "⟧")
    # a 😄 outside any marked joke: highlight up to the end of its line
    t = re.sub(r"(?<!⟦)(😄[^\n⟧]*)", lambda m: "⟦" + m.group(1).rstrip() + "⟧" if "⟧" not in m.group(1) else m.group(1), t)
    t = re.sub(r"⟦⟦", "⟦", t)
    t = re.sub(r"⟧⟧", "⟧", t)
    return re.sub(r"\s*\(\s*$", "", t)


def parse_stories(ws):
    out = {}
    for r in range(5, ws.max_row + 1):
        day = bd.s(ws.cell(r, 1).value)
        m = re.match(r"^D(\d)\s*·\s*(.+)$", day)
        if not m:
            continue
        n = int(m.group(1))
        g = lambda c: story_text(ws.cell(r, c).value).strip()  # noqa: E731
        name = g(3)
        en, _, jp = name.partition("(")
        faqs = []
        for line in split_lines(ws.cell(r, 12).value):
            mq = re.match(r"^Q:\s*(.*?)\s*A:\s*(.*)$", story_text(line))
            faqs.append({"q": mq.group(1), "a": mq.group(2)} if mq else {"q": "", "a": story_text(line)})
        out.setdefault(n, {"date": m.group(2), "places": []})["places"].append({
            "no": int(ws.cell(r, 2).value or 0),
            "name": name,
            "level": g(4),
            "hook": g(5),
            "story": [p.strip() for p in re.split(r"\n\s*\n", g(6)) if p.strip()],
            "highlights": [re.sub(r"^[•\-]\s*", "", x) for x in split_lines(g(7))],
            "arrive": [re.sub(r"^\d+\.\s*", "", x) for x in split_lines(g(8))],
            "etiquette": g(9),
            "walk": g(10),
            "fun": g(11),
            "faq": faqs,
            "status": g(13),
            "sources": g(14),
        })
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workbook", required=True)
    ap.add_argument("--infographic", required=True)
    ap.add_argument("--stories", default="", help="folder with dN_story.html (only used to locate the joke spans)")
    a = ap.parse_args()
    wb = openpyxl.load_workbook(a.workbook)
    if a.stories:
        load_jokes(a.stories)
    days = {}
    for n in range(1, 9):
        f = Path(a.infographic) / f"d{n}" / "index.html"
        days[n] = convert_infographic(f, n)
    stories = parse_stories(wb["4.1 เรื่องเล่าสถานที่"])
    guide = bd.parse_guide(wb[bd.S_GUIDE], private=True)
    for g in guide:
        for r in g["rows"]:
            for k in ("k", "v", "when"):
                r[k] = scrub_text(r[k])
    todo = []
    for it in bd.parse_checklist(wb[bd.S_CHECK]):
        row = {k: scrub_text(it[k]) for k in ("item", "due", "note")}
        if "Express Pass" in row["item"]:  # Boy: USJ passes already bought
            row["item"] = "USJ Studio Pass ×3 + Express Pass (22 ธ.ค.)"
            row["due"] = "ซื้อแล้ว"
            row["note"] = re.sub(r"^ซื้อที่ usj\.co\.jp\s*·\s*", "", row["note"])
        todo.append(row)
    out = {
        "generated": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "days": days,
        "stories": stories,
        "guide": guide,
        "todo": todo,
    }
    howto_src = ROOT / "source" / "day_meta.json"
    out["howto"] = json.loads(howto_src.read_text(encoding="utf-8")).get("howto")
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB) · {len(days)} infographic days · "
          f"{sum(len(v['places']) for v in stories.values())} stories · {len(guide)} private guide groups · {len(todo)} to-dos")


if __name__ == "__main__":
    main()
