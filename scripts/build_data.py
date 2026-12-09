#!/usr/bin/env python3
"""Convert the Osaka itinerary Excel into site/data/trip.json.

Usage: python3 scripts/build_data.py path/to/Osaka2026_CHEER_Itinerary_vX.xlsx

Never read: Budget sheet, change-log sheets, restaurant-feasibility sheet,
money columns (group totals, THB). Only per-person fares (JPY) are kept.
"""
import json
import re
import sys
import urllib.parse
from datetime import datetime, time, timezone
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site" / "data" / "trip.json"
META = ROOT / "source" / "day_meta.json"

S_SUMMARY, S_DAILY, S_STEPS, S_GUIDE = "1 สรุปทริป", "2 โปรแกรมรายวัน", "3 แผนการเดินทาง", "3.1 คู่มือเดินทาง & ควรรู้"
S_MORE, S_FOOD, S_CAFE, S_SHOP, S_CHECK = "4 ที่เที่ยวเพิ่มเติม", "5 ร้านอาหาร", "6 คาเฟ่ & ขนม", "7 ช้อปปิ้ง", "8 Checklist & แหล่งอ้างอิง"

GROUP_ALL, GROUP_KIDS, GROUP_ADULTS = "ทุกคน", "เด็ก (USJ)", "ผู้ใหญ่ (Kobe)"
generated_links = []


def s(v):
    return "" if v is None else str(v).strip()


def scrub(t):
    """Remove internal version notes and personal wording from customer-facing text."""
    t = s(t)
    t = re.sub(r"\([^()]*\bv\d[^()]*\)", "", t)        # "(เร็วกว่า v6 ~50 นาที)"
    t = re.sub(r"\s*\((?:เดิม|เคย)[^()]*\)", "", t)             # "(เดิม 08:30)" change-log leftovers
    t = re.sub(r"\s*\([^()]*\bsheet\s*\d[^()]*\)", "", t)     # "(ดู sheet 8)" workbook pointers
    t = re.sub(r"\bv\d(\.\d)?\s*[:·]\s*", "", t)         # "v7: "
    segs = re.split(r"(?<=\s)·(?=\s)", t)
    segs = [x for x in segs if not re.search(r"\bv\d(\.\d)?\b|คุณ\s*Boy|ยืนยันจากคุณ|ปรับตามคุณ|\bsheet\s*\d", x)]
    t = " · ".join(x.strip() for x in segs if x.strip())
    t = re.sub(r"\s{2,}", " ", t).strip(" ·")
    return t


MONEY = re.compile(r"[¥฿]|บาท|เยน|ตามโพย")


def nomoney(t):
    """Customer text: drop '(…¥…)' asides and every '·' segment that mentions money."""
    t = re.sub(r"\s*\([^()]*(?:[¥฿]|บาท|เยน)[^()]*\)", "", s(t))
    return " · ".join(x.strip() for x in re.split(r"\s·\s", t) if x.strip() and not MONEY.search(x))


assert nomoney("Modan-yaki, Buta-tama (¥800)") == "Modan-yaki, Buta-tama"
assert nomoney("JR ~50 นาที · ¥840 · ขบวนถี่") == "JR ~50 นาที · ขบวนถี่"


def link(cell):
    return cell.hyperlink.target if cell is not None and cell.hyperlink and cell.hyperlink.target else ""


def hhmm(v):
    if isinstance(v, time):
        return v.strftime("%H:%M")
    if isinstance(v, datetime):
        return v.strftime("%H:%M")
    m = re.match(r"^(\d{1,2}):(\d{2})", s(v))
    return f"{int(m.group(1)):02d}:{m.group(2)}" if m else ""


def minutes(hm):
    return int(hm[:2]) * 60 + int(hm[3:]) if hm else None


def maps_dir(origin, dest, mode):
    q = {"api": "1", "origin": origin, "destination": dest, "travelmode": mode}
    return "https://www.google.com/maps/dir/?" + urllib.parse.urlencode(q, quote_via=urllib.parse.quote)


def method_kind(m):
    if "เดิน" in m:
        return "walk"
    if "รถไฟ" in m:
        return "train"
    if "บัส" in m or "รถ" in m:
        return "bus"
    return "other"


def clean_place(t):
    t = re.sub(r"\[[^\]]*\]\s*", "", t)
    t = re.sub(r"\s*\([^)]*\)", "", t)
    return t.strip()


def parse_steps(ws):
    days, cur = [], None
    for r in range(5, ws.max_row + 1):
        a, b = s(ws.cell(r, 1).value), s(ws.cell(r, 2).value)
        if re.match(r"^D\d\s*·", a) and not b:
            m = re.match(r"^D(\d)\s*·\s*(.+)$", a)
            cur = {"n": int(m.group(1)), "heading": scrub(m.group(2)), "steps": []}
            days.append(cur)
            continue
        if cur is None or not b or b.startswith("รวม"):
            continue
        method = s(ws.cell(r, 3).value)
        if not method:
            continue
        bb = re.sub(r"\s*\([^)]*\)?", "", b)
        origin = bb.split("→")[0].strip()
        dest = bb.split("→")[-1].strip()
        dest = re.sub(r"^กลับ\s*", "", dest)
        url = link(ws.cell(r, 18))
        kind = method_kind(method)
        if not url and origin and dest and "→" in b:
            url = maps_dir(clean_place(origin) + " Osaka", clean_place(dest) + " Osaka", "walking" if kind == "walk" else "transit")
            generated_links.append(f"D{cur['n']} {hhmm(ws.cell(r,1).value)} {b}")
        yen = ws.cell(r, 11).value
        step = {
            "time": hhmm(ws.cell(r, 1).value),
            "title": scrub(b),
            "from": clean_place(origin) if "→" in b else "",
            "to": clean_place(dest) if "→" in b else clean_place(b),
            "kind": kind,
            "method": method,
            "line": scrub(ws.cell(r, 4).value).replace("—", ""),
            "board": scrub(ws.cell(r, 5).value).replace("—", ""),
            "transfer": scrub(ws.cell(r, 6).value).replace("—", ""),
            "exit": scrub(ws.cell(r, 7).value).replace("—", ""),
            "walk": scrub(ws.cell(r, 8).value).replace("—", ""),
            "walkM": int(ws.cell(r, 9).value) if isinstance(ws.cell(r, 9).value, (int, float)) else None,
            "min": int(ws.cell(r, 10).value) if isinstance(ws.cell(r, 10).value, (int, float)) else None,
            "yen": int(yen) if isinstance(yen, (int, float)) else 0,
            "group": s(ws.cell(r, 12).value) or GROUP_ALL,
            "tip": scrub(ws.cell(r, 16).value),
            "map": url,
        }
        cur["steps"].append(step)
    return days


def make_parts(steps, dwell_min=20):
    """Group consecutive steps into 'parts': a part ends where the group stays at a place."""
    parts, buf = [], []
    for i, st in enumerate(steps):
        buf.append(st)
        nxt = steps[i + 1] if i + 1 < len(steps) else None
        end = nxt is None
        if nxt and st["time"] and nxt["time"] and st["min"] is not None:
            gap = minutes(nxt["time"]) - minutes(st["time"]) - st["min"]
            end = gap >= dwell_min
        if end:
            parts.append(buf)
            buf = []
    out = []
    for p in parts:
        dest = p[-1]["to"] or p[-1]["title"]
        origin = p[0]["from"] or p[0]["title"]
        total = (minutes(p[-1]["time"]) - minutes(p[0]["time"]) + (p[-1]["min"] or 0)) if p[0]["time"] and p[-1]["time"] else None
        out.append({
            "title": ("ไป" if re.match(r"[ก-๙]", dest) else "ไป ") + dest,
            "from": origin,
            "to": dest,
            "start": p[0]["time"],
            "totalMin": total,
            "yen": sum(x["yen"] for x in p),
            "steps": p,
        })
    return out


def parse_overview(ws):
    days, flights, hotels, sections = {}, [], [], []
    mode = None
    cur_sec = None
    for r in range(1, ws.max_row + 1):
        v = [s(ws.cell(r, c).value) for c in range(1, 9)]
        if not any(v):
            continue
        a = v[0]
        if a.startswith("✈️"):
            mode = "flight"; continue
        if a.startswith("🏨"):
            mode = "hotel"; continue
        if a.startswith("🗓"):
            mode = "days"; continue
        if re.match(r"^[💡🎢🛍]", a) and not any(v[1:]):
            mode = "section"; cur_sec = {"title": a, "items": []}; sections.append(cur_sec); continue
        if a in ("เที่ยว", "คืน", "วันที่"):
            continue
        if mode == "flight":
            flights.append({"dir": v[0], "flight": v[1], "date": v[2], "route": v[3], "terminal": v[4]})
        elif mode == "hotel":
            hotels.append({"nights": v[0], "name": v[1], "jp": v[2], "address": scrub(v[3]), "access": scrub(v[4]), "contact": v[5], "map": link(ws.cell(r, 8))})
        elif mode == "days":
            m = re.search(r"(\d+)\s*ธ\.ค\.", a)
            d = re.match(r"^D(\d)", v[1])
            if d:
                n = int(d.group(1))
                days[n] = {"date": a, "theme": scrub(re.sub(r"^D\d\s*·\s*", "", v[1])), "highlight": scrub(v[2]), "hotel": v[3],
                           "routeUrl": link(ws.cell(r, 5)), "travel": scrub(v[5]), "fare": scrub(re.sub(r"\(ℹ️\)|ℹ️|✅", "", v[6])).strip()}
        elif mode == "section" and cur_sec is not None:
            cur_sec["items"].append(scrub(a))
    return days, flights, hotels, sections


def parse_daily(ws):
    out = {}
    for r in range(5, ws.max_row + 1):
        a = s(ws.cell(r, 1).value)
        m = re.match(r"^(\d+)\s*ธ\.ค\.", a)
        if not m:
            continue
        n = int(m.group(1)) - 18
        out.setdefault(n, []).append({
            "time": scrub(ws.cell(r, 2).value),
            "title": nomoney(scrub(ws.cell(r, 3).value)),
            "place": scrub(ws.cell(r, 4).value),
            "detail": nomoney(scrub(ws.cell(r, 5).value)),
            "food": nomoney(scrub(ws.cell(r, 7).value)),
            "map": link(ws.cell(r, 9)),
        })
    return out


def parse_sectioned(ws, keys):
    """Sheets 4-7: area header row, column header row, then data rows. keys = field names by column."""
    out, area = [], ""
    header_next = False
    for r in range(4, ws.max_row + 1):
        v = [s(ws.cell(r, c).value) for c in range(1, 10)]
        if not any(v):
            continue
        if v[0] and not any(v[1:]):
            area = scrub(v[0]); header_next = True; continue
        if header_next:
            header_next = False; continue
        item = {"area": area}
        for i, k in enumerate(keys):
            item[k] = scrub(v[i])
        # last column with link = map
        for c in range(len(keys), 10):
            u = link(ws.cell(r, c))
            if u:
                item["map"] = u
        out.append(item)
    return out


def parse_guide(ws):
    groups, cur = [], None
    for r in range(4, ws.max_row + 1):
        v = [s(ws.cell(r, c).value) for c in range(1, 5)]
        if not any(v):
            continue
        if v[0] and not any(v[1:]):
            cur = {"title": v[0], "rows": []}
            if not v[0].startswith("🎫"):  # the LUCUA ticket section is the guide-tab "howto" block (day_meta.json)
                groups.append(cur)
            continue
        if cur is not None:
            cur["rows"].append({"k": scrub(v[0]), "v": scrub(v[1]), "when": scrub(v[2])})
    return groups


def parse_checklist(ws):
    rows, ref = [], []
    for r in range(4, ws.max_row + 1):
        v = [s(ws.cell(r, c).value) for c in range(1, 5)]
        if not any(v) or v[0] in ("รายการ",):
            continue
        if v[0] and not any(v[1:]):
            continue
        if v[3] == "☐":
            rows.append({"item": nomoney(scrub(v[0])), "due": scrub(v[1]), "note": nomoney(scrub(v[2]))})
    return rows


def main():
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "source" / "itinerary.xlsx"
    if not src.exists():
        sys.exit(f"workbook not found: {src}")
    wb = openpyxl.load_workbook(src)
    for need in (S_SUMMARY, S_DAILY, S_STEPS, S_GUIDE, S_MORE, S_FOOD, S_CAFE, S_SHOP, S_CHECK):
        if need not in wb.sheetnames:
            sys.exit(f"sheet '{need}' missing; found {wb.sheetnames}")

    meta = json.loads(META.read_text(encoding="utf-8")) if META.exists() else {}
    ov, flights, hotels, sections = parse_overview(wb[S_SUMMARY])
    steps_days = parse_steps(wb[S_STEPS])
    daily = parse_daily(wb[S_DAILY])

    days = []
    for sd in steps_days:
        n = sd["n"]
        o = ov.get(n, {})
        dm = meta.get("days", {}).get(str(n), {})
        steps = sd["steps"]
        day = {
            "n": n,
            "date": f"{18 + n} ธ.ค. 2026",
            "iso": f"2026-12-{18 + n:02d}",
            "dateLabel": o.get("date", ""),
            "title": dm.get("title") or o.get("theme", sd["heading"]),
            "goTitle": o.get("theme", sd["heading"]),
            "intro": dm.get("intro", ""),
            "tip": dm.get("tip"),
            "depart": dm.get("depart", ""),
            "places": dm.get("places", []),
            "stops": dm.get("stops", []),
            "highlight": o.get("highlight", ""),
            "hotel": o.get("hotel", ""),
            "routeUrl": o.get("routeUrl", ""),
            "travel": o.get("travel", ""),
            "fare": o.get("fare", ""),
            "photos": dm.get("photos", []),
            "timeline": daily.get(n, []),
            "tabs": [],
        }
        if n == 4:
            variants = [("all", "ทุกคน", steps),
                        ("kids", "🎢 เด็ก USJ", [x for x in steps if x["group"] in (GROUP_ALL, GROUP_KIDS)]),
                        ("adults", "🥩 ผู้ใหญ่ Kobe", [x for x in steps if x["group"] in (GROUP_ALL, GROUP_ADULTS)])]
        else:
            variants = [("all", "ทั้งวัน", steps)]
        for key, label, lst in variants:
            day["tabs"].append({"key": key, "label": label, "parts": make_parts(lst),
                                "yen": sum(x["yen"] for x in lst)})
        days.append(day)

    trip = {
        "title": "Osaka 2026",
        "subtitle": "Osaka · Kyoto · Nara · Uji",
        "range": "19–26 ธ.ค. 2026",
        "travellers": 7,
        "flights": flights,
        "hotels": hotels,
        "days": days,
        "guide": parse_guide(wb[S_GUIDE]),
        "checklist": parse_checklist(wb[S_CHECK]),
        "food": parse_sectioned(wb[S_FOOD], ["name", "jp", "type", "menu", "_price", "note", "near", "_status"]),
        "cafe": parse_sectioned(wb[S_CAFE], ["name", "jp", "menu", "vibe", "_price", "note", "near", "_status"]),
        "shop": parse_sectioned(wb[S_SHOP], ["name", "jp", "type", "highlight", "fit", "note", "near", "_status"]),
        "more": parse_sectioned(wb[S_MORE], ["name", "jp", "why", "time", "_price", "near", "_status"]),
        "generated": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
    }
    # Customer lists never carry prices: drop price columns, strip money from the rest.
    for k in ("food", "cafe", "shop", "more"):
        for it in trip[k]:
            for f in ("_status", "_price"):
                it.pop(f, None)
            for f in it:
                if f not in ("map", "area"):
                    it[f] = nomoney(it[f])
    # Hand-written customer content (tips cards, shopping areas) lives in source/day_meta.json.
    for key in ("tagline", "overview", "tipCards", "eatPicks", "cafePicks", "areas", "howto"):
        if key in meta:
            trip[key] = meta[key]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(trip, ensure_ascii=False, indent=1), encoding="utf-8")
    nsteps = sum(len(t["parts"]) and sum(len(p["steps"]) for p in t["parts"]) for d in days for t in d["tabs"][:1])
    print(f"wrote {OUT} · {len(days)} days · {nsteps} steps · {len(generated_links)} maps links generated")
    for g in generated_links:
        print("  generated:", g)


if __name__ == "__main__":
    main()
