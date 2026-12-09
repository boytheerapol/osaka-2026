#!/usr/bin/env python3
"""Build the complete HyperFrames 9:16 vertical project in story2/ with EXACT beat-by-beat sync
between Achernar voiceover, Polaroid photos, bottom captions, and SFX."""
import json
from pathlib import Path

ROOT = Path("/Users/boy/Developer/Projects/Travel/osaka-2026/story2")
VO_DIR = ROOT / "assets/audio/vo"
COMP_DIR = ROOT / "compositions"
COMP_DIR.mkdir(parents=True, exist_ok=True)

INK = "#2B1E1A"

SCENES_META = [
    {
        "id": "s00", "plate": "OPENING · CHEER Holidays", "title": "สายพานทริป 8 จานเด็ด",
        "layout": "intro", "pol_style": "default", "gag_beat": 0,
        "photos": [
            {"name": "Osaka 2026 · CHEER Holidays", "time": "19–26 ธ.ค. 2026", "cap": "ทริปฤดูหนาวช่วงคริสต์มาส 7 ท่าน", "src": "assets/photos/d1-kix-4.webp", "group": "all"},
        ],
    },
    {
        "id": "s01", "plate": "จานที่ 1 · เสาร์ 19 ธ.ค.", "title": "สวัสดีโอซาก้า",
        "layout": "ticket", "pol_style": "ticket", "gag_beat": None,
        "photos": [
            {"name": "สนามบินคันไซ สู่อุเมดะ", "time": "18:15", "cap": "ห้องโถงเทอร์มินัลสนามบินคันไซ", "src": "assets/photos/d1-kix-1.webp", "group": "all"},
            {"name": "Kyoto Menya Takei", "time": "20:45", "cap": "สึเกะเมนเส้นหนานุ่มกับน้ำซุปเข้มข้น", "src": "assets/photos/d1-takei-1.webp", "group": "all"},
        ],
    },
    {
        "id": "s02", "plate": "จานที่ 2 · อาทิตย์ 20 ธ.ค.", "title": "กวางนารา & Umeda Sky",
        "layout": "skyclimb", "pol_style": "string", "gag_beat": 0,
        "photos": [
            {"name": "Nara Park", "time": "09:30", "cap": "กวางน้อยรับขนมเซ็มเบ้", "src": "assets/photos/d2-narapark-3.webp", "group": "all"},
            {"name": "Todai-ji", "time": "09:45", "cap": "พระใหญ่ไดบุตสึภายในวิหาร", "src": "assets/photos/d2-todaiji-2.webp", "group": "all"},
            {"name": "Tonkatsu Ganko Nara", "time": "11:00", "cap": "ชุดทงคัตสึกรอบนอกนุ่มใน", "src": "assets/photos/d2-ganko-1.webp", "group": "all"},
            {"name": "Nintendo & Pokémon Center", "time": "14:50", "cap": "ร้าน Nintendo OSAKA ป้ายสีแดงเด่น", "src": "assets/photos/d2-nintendo-1.webp", "group": "all"},
            {"name": "Umeda Sky Building", "time": "16:15", "cap": "วิวเมืองยามพลบค่ำจากสวนลอยฟ้า", "src": "assets/photos/d2-umedasky-3.webp", "group": "all"},
            {"name": "ตลาดคริสต์มาส Umeda Sky", "time": "17:15", "cap": "ต้นคริสต์มาสยักษ์เรืองแสงยามค่ำ", "src": "assets/photos/d2-xmasmarket-1.webp", "group": "all"},
            {"name": "Hakodate Kantaro", "time": "17:45", "cap": "ซูชิแซลมอนสดชิ้นหนา", "src": "assets/photos/d2-kantaro-1.webp", "group": "all"},
        ],
    },
    {
        "id": "s03", "plate": "จานที่ 3 · จันทร์ 21 ธ.ค.", "title": "ปราสาทโอซาก้า & Dotonbori",
        "layout": "billboard", "pol_style": "default", "gag_beat": 3,
        "photos": [
            {"name": "Osaka Castle", "time": "09:30", "cap": "คูเมืองสะท้อนปราสาทโอซาก้า", "src": "assets/photos/d3-castle-1.webp", "group": "all"},
            {"name": "Kinno Buta PREMIUM", "time": "12:00", "cap": "เนื้อสไลซ์และผักสำหรับชาบู", "src": "assets/photos/d3-kinnobuta-2.webp", "group": "all"},
            {"name": "Shinsaibashi-suji", "time": "13:30", "cap": "ถนนช้อปปิ้งมีหลังคาชินไซบาชิสุจิ", "src": "assets/photos/d3-shinsaibashi-1.webp", "group": "all"},
            {"name": "Dotonbori & Hozenji", "time": "17:30", "cap": "ป้ายไฟโดทงโบริริมคลอง", "src": "assets/photos/d3-dotonbori-1.webp", "group": "all"},
            {"name": "Ichiran Ramen", "time": "18:30", "cap": "ราเมนทงคตสึอิจิรัน", "src": "assets/photos/d3-ichiran-1.webp", "group": "all"},
        ],
    },
    {
        "id": "s04", "plate": "จานที่ 4 · อังคาร 22 ธ.ค.", "title": "แยกสาย 2 เลน! USJ vs โกเบ",
        "layout": "split", "pol_style": "split", "gag_beat": 0,
        "photos": [
            {"name": "Universal Studios Japan", "time": "09:00", "cap": "ลูกโลกยูนิเวอร์แซลสตูดิโอ", "src": "assets/photos/d4-usj-2.webp", "group": "kids"},
            {"name": "Kitano Ijinkan", "time": "10:00", "cap": "บ้านไก่ชี้ลมกับวิวเมืองโกเบ", "src": "assets/photos/d4-kitano-2.webp", "group": "adults"},
            {"name": "เนื้อโกเบ ซันโนมิยะ", "time": "12:15", "cap": "เนื้อโกเบลายหินอ่อนสวย", "src": "assets/photos/d4-kobebeef-3.webp", "group": "adults"},
            {"name": "Nankinmachi", "time": "13:45", "cap": "ถนนไชน่าทาวน์ประดับโคมแดง", "src": "assets/photos/d4-nankinmachi-2.webp", "group": "adults"},
            {"name": "Meriken Park & Harborland", "time": "15:00", "cap": "หอคอยโกเบพอร์ตกับฮาร์เบอร์แลนด์", "src": "assets/photos/d4-harbor-1.webp", "group": "adults"},
            {"name": "Universal CityWalk", "time": "18:00", "cap": "รวมตัวครบ 7 ท่านที่ซิตี้วอล์ก", "src": "assets/photos/d4-citywalk-1.webp", "group": "all"},
        ],
    },
    {
        "id": "s05", "plate": "จานที่ ๕ · พุธ 23 ธ.ค.", "title": "เกียวโตเมืองเก่าสู่กิออน",
        "layout": "kyoto", "pol_style": "kyoto", "gag_beat": None,
        "photos": [
            {"name": "Kiyomizu-dera", "time": "10:20", "cap": "เวทีไม้ของวัดคิโยมิสึ", "src": "assets/photos/d5-kiyomizu-1.webp", "group": "all"},
            {"name": "Otowa Saryo", "time": "11:35", "cap": "ชุดโซบะกับเทมปุระและเครื่องเคียง", "src": "assets/photos/d5-otowa-1.webp", "group": "all"},
            {"name": "Sannenzaka & Ninenzaka", "time": "13:00", "cap": "ถนนซันเน็นซากะร้านไม้เก่า", "src": "assets/photos/d5-sannenzaka-1.webp", "group": "all"},
            {"name": "Yasaka Pagoda & Shrine", "time": "14:10", "cap": "เจดีย์ยาซากะมองจากถนนยาซากะโดริ", "src": "assets/photos/d5-yasaka-1.webp", "group": "all"},
            {"name": "Nishiki Market", "time": "15:10", "cap": "ตลาดนิชิกิกับโคมไฟและร้านอาหาร", "src": "assets/photos/d5-nishiki-2.webp", "group": "all"},
            {"name": "กิออน: Hanamikoji", "time": "17:00", "cap": "โคมแดงและบ้านไม้ย่านกิออนยามค่ำ", "src": "assets/photos/d5-gion-1.webp", "group": "all"},
            {"name": "Nikuju Hokusai", "time": "18:15", "cap": "เนื้อวากิวในกล่องจูบาโกะสีดำ", "src": "assets/photos/d5-hokusai-1.webp", "group": "all"},
        ],
    },
    {
        "id": "s06", "plate": "จานที่ 6 · พฤหัส 24 ธ.ค.", "title": "มัทฉะอุจิ & คืนคริสต์มาสอีฟ",
        "layout": "torii_snow", "pol_style": "snow", "gag_beat": 0,
        "photos": [
            {"name": "Byodo-in", "time": "09:30", "cap": "หอฟีนิกซ์สะท้อนบนผิวน้ำสระ", "src": "assets/photos/d6-byodoin-1.webp", "group": "all"},
            {"name": "Ramen Tanaka Kyu Shoten", "time": "11:00", "cap": "ราเมนซุปทงคตสึเข้มข้น", "src": "assets/photos/d6-tanaka-1.webp", "group": "all"},
            {"name": "Byodo-in Omotesando", "time": "11:45", "cap": "ร้านชาเก่าแก่นากามูระโทคิจิในอุจิ", "src": "assets/photos/d6-omotesando-2.webp", "group": "all"},
            {"name": "Nezameya", "time": "13:15", "cap": "ข้าวหน้าปลาไหลย่างเสิร์ฟพร้อมซุป", "src": "assets/photos/d6-nezameya-2.webp", "group": "all"},
            {"name": "Fushimi Inari Taisha", "time": "13:45", "cap": "อุโมงค์โทริอิสีแดงชาดหลายพันต้น", "src": "assets/photos/d6-inari-1.webp", "group": "all"},
            {"name": "OSAKA Hikari Renaissance", "time": "17:00", "cap": "โปรเจกชันแมปปิงบนหอประชุมกลาง", "src": "assets/photos/d6-hikari-1.webp", "group": "all"},
            {"name": "ไฟประดับถนนมิโดสุจิ", "time": "18:15", "cap": "แถวต้นไม้ประดับไฟสีฟ้าริมถนน", "src": "assets/photos/d6-midosuji-1.webp", "group": "all"},
            {"name": "Genroku Sushi", "time": "19:00", "cap": "สายพานซูชิหมุนต้นตำรับ", "src": "assets/photos/d6-genroku-1.webp", "group": "all"},
        ],
    },
    {
        "id": "s07", "plate": "จานที่ 7 · ศุกร์ 25 ธ.ค.", "title": "ย่านเก่าโอซาก้า & คืนคริสต์มาส",
        "layout": "lion", "pol_style": "default", "gag_beat": 0,
        "photos": [
            {"name": "Namba Yasaka Shrine", "time": "08:30", "cap": "เวทีหัวสิงโตยักษ์กลืนความโชคร้าย", "src": "assets/photos/d7-yasaka-2.webp", "group": "all"},
            {"name": "Kuromon Market", "time": "09:15", "cap": "อาหารทะเลสดๆ ที่ตลาดคุโรมง", "src": "assets/photos/d7-kuromon-1.webp", "group": "all"},
            {"name": "Shinsekai & Tsutenkaku", "time": "11:30", "cap": "ย่านชินเซไกและหอคอยสึเทนคาคุ", "src": "assets/photos/d7-shinsekai-1.webp", "group": "all"},
            {"name": "ชินไซบาชิ & LiLo Coffee", "time": "14:15", "cap": "ร้านกาแฟสไตล์คิซซาเท็งญี่ปุ่น", "src": "assets/photos/d7-cafe-4.webp", "group": "all"},
            {"name": "Yakiniku Rikimaru", "time": "18:00", "cap": "เนื้อวากิวหั่นบางย่างบนเตา", "src": "assets/photos/d7-rikimaru-1.webp", "group": "all"},
            {"name": "ไฟประดับนัมบะคืนคริสต์มาส", "time": "20:00", "cap": "สวนขั้นบันไดนัมบะพาร์คประดับไฟ", "src": "assets/photos/d7-lights-2.webp", "group": "all"},
        ],
    },
    {
        "id": "s08", "plate": "จานที่ 8 · เสาร์ 26 ธ.ค.", "title": "ของฝากตัวตึง & คอร์สปูยักษ์",
        "layout": "suitcase", "pol_style": "pack", "gag_beat": 0,
        "photos": [
            {"name": "551 Horai & คุณลุงริคุโร", "time": "09:00", "cap": "ชีสเค้กนุ่มฟูเด้งดึ๋งของลุงริคุโร", "src": "assets/photos/d8-551-2.webp", "group": "all"},
            {"name": "Kani Doraku Dotonbori", "time": "12:15", "cap": "คอร์สปูเต็มรูปแบบสไตล์ไคเซกิ", "src": "assets/photos/d8-kani-3.webp", "group": "all"},
            {"name": "ลาก่อนโอซาก้า (KIX)", "time": "14:40", "cap": "สนามบินคันไซยามพระอาทิตย์ตก", "src": "assets/photos/d8-bye-2.webp", "group": "all"},
        ],
    },
    {
        "id": "s09", "plate": "END CARD · CHEER Holidays", "title": "แล้วเจอกันที่โอซาก้า!",
        "layout": "outro", "pol_style": "default", "gag_beat": 0,
        "photos": [
            {"name": "CHEER Holidays · Osaka 2026", "time": "19–26 ธ.ค. 2026", "cap": "boytheerapol.github.io/osaka-2026", "src": "assets/photos/og.jpg", "group": "all"},
        ],
    },
]


def svg_tako_markup(prefix: str, x: float, y: float, scale: float = 1.0, mood: str = "happy") -> str:
    eyes = (
        f'<circle cx="-13" cy="-4" r="5.5" fill="#fff" stroke="{INK}" stroke-width="3"/><circle cx="-13" cy="-4" r="2.2" fill="{INK}"/>'
        f'<circle cx="13" cy="-4" r="5.5" fill="#fff" stroke="{INK}" stroke-width="3"/><circle cx="13" cy="-4" r="2.2" fill="{INK}"/>'
        if mood == "shock"
        else f'<path d="M-13 -10 L-11 -4 L-5 -2 L-11 0 L-13 6 L-15 0 L-21 -2 L-15 -4 Z" fill="#ffd447" stroke="{INK}" stroke-width="2"/>'
             f'<path d="M13 -10 L15 -4 L21 -2 L15 0 L13 6 L11 0 L5 -2 L11 -4 Z" fill="#ffd447" stroke="{INK}" stroke-width="2"/>'
        if mood == "sparkle"
        else f'<circle cx="-13" cy="-3" r="4.2" fill="{INK}"/><circle cx="13" cy="-3" r="4.2" fill="{INK}"/>'
             f'<circle cx="-14.5" cy="-4.5" r="1.5" fill="#fff"/><circle cx="11.5" cy="-4.5" r="1.5" fill="#fff"/>'
    )
    return f'''
    <g id="{prefix}-tako-rig" transform="translate({x},{y}) scale({scale})">
      <ellipse cx="0" cy="37" rx="34" ry="8" fill="rgba(43,30,26,0.16)"/>
      <g id="{prefix}-tako-body">
        <ellipse cx="-14" cy="33" rx="8.5" ry="5.5" fill="#f3c184" stroke="{INK}" stroke-width="3.5"/>
        <ellipse cx="14" cy="33" rx="8.5" ry="5.5" fill="#f3c184" stroke="{INK}" stroke-width="3.5"/>
        <g id="{prefix}-tako-arm-l">
          <path d="M-32 4 Q-46 -8 -40 -20" fill="none" stroke="{INK}" stroke-width="8.5" stroke-linecap="round"/>
          <path d="M-32 4 Q-46 -8 -40 -20" fill="none" stroke="#f7cf97" stroke-width="3.8" stroke-linecap="round"/>
        </g>
        <g id="{prefix}-tako-arm-r">
          <path d="M32 4 Q48 -10 42 -24" fill="none" stroke="{INK}" stroke-width="8.5" stroke-linecap="round"/>
          <path d="M32 4 Q48 -10 42 -24" fill="none" stroke="#f7cf97" stroke-width="3.8" stroke-linecap="round"/>
        </g>
        <circle cx="0" cy="0" r="36" fill="#f7cf97" stroke="{INK}" stroke-width="4.5"/>
        <path d="M-32 -14 Q-18 -35 0 -36 Q18 -35 32 -14 Q22 -8 14 -14 Q5 -6 -4 -14 Q-15 -7 -22 -14 Z" fill="#8b4513" stroke="{INK}" stroke-width="3.5"/>
        <path d="M-20 -20 Q-14 -26 -8 -19 T4 -20 T16 -19" fill="none" stroke="#fff7d6" stroke-width="3" stroke-linecap="round"/>
        <path d="M-35 -11 Q0 -19 35 -11 L34 -3 Q0 -11 -34 -3 Z" fill="#ffffff" stroke="{INK}" stroke-width="3"/>
        <circle cx="29" cy="-12" r="5" fill="#e85d3f" stroke="{INK}" stroke-width="2.5"/>
        <path d="M33 -14 L46 -21 L42 -10 Z" fill="#ffffff" stroke="{INK}" stroke-width="2.5"/>
        <ellipse cx="-21" cy="5" rx="6" ry="3.5" fill="#ff9aa2" opacity="0.78"/>
        <ellipse cx="21" cy="5" rx="6" ry="3.5" fill="#ff9aa2" opacity="0.78"/>
        {eyes}
        <ellipse id="{prefix}-tako-mouth" cx="0" cy="10" rx="7" ry="4.5" fill="#e85d3f" stroke="{INK}" stroke-width="3"/>
      </g>
    </g>'''


def svg_blob_markup(x: float, y: float, color: str, acc: str = "beanie", scale: float = 0.85, gid: str = "") -> str:
    acc_svg = ""
    if acc == "beanie":
        acc_svg = f'<path d="M-20 -20 Q0 -40 20 -20 Z" fill="#e85d3f" stroke="{INK}" stroke-width="3.5"/><circle cx="0" cy="-34" r="5.5" fill="#fff" stroke="{INK}" stroke-width="3"/>'
    elif acc == "headphones":
        acc_svg = f'<path d="M-25 -4 A25 25 0 0 1 25 -4" fill="none" stroke="#4287f5" stroke-width="5"/><rect x="-30" y="-10" width="9" height="16" rx="4" fill="#4287f5" stroke="{INK}" stroke-width="3"/><rect x="21" y="-10" width="9" height="16" rx="4" fill="#4287f5" stroke="{INK}" stroke-width="3"/>'
    elif acc == "scarf":
        acc_svg = f'<rect x="-23" y="8" width="46" height="10" rx="5" fill="#e85d3f" stroke="{INK}" stroke-width="3"/><path d="M10 16 L18 30 L8 30 L4 16 Z" fill="#e85d3f" stroke="{INK}" stroke-width="3"/>'
    elif acc == "glasses":
        acc_svg = f'<circle cx="-9" cy="-4" r="7" fill="rgba(255,255,255,0.48)" stroke="{INK}" stroke-width="2.5"/><circle cx="9" cy="-4" r="7" fill="rgba(255,255,255,0.48)" stroke="{INK}" stroke-width="2.5"/><line x1="-2" y1="-4" x2="2" y2="-4" stroke="{INK}" stroke-width="2.5"/>'
    elif acc == "santa":
        acc_svg = f'<path d="M-19 -20 L2 -44 L19 -20 Z" fill="#e63946" stroke="{INK}" stroke-width="3.5"/><rect x="-22" y="-23" width="44" height="8" rx="4" fill="#fff" stroke="{INK}" stroke-width="3"/><circle cx="4" cy="-44" r="5.5" fill="#fff" stroke="{INK}" stroke-width="3"/>'
    elif acc == "mario":
        acc_svg = f'<path d="M-21 -18 Q0 -38 22 -18 Z" fill="#e63946" stroke="{INK}" stroke-width="3.5"/><path d="M-22 -18 L26 -16" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-25" r="6" fill="#fff" stroke="{INK}" stroke-width="2"/>'
    id_attr = f' id="{gid}"' if gid else ""
    return f'''
    <g{id_attr} transform="translate({x},{y}) scale({scale})">
      <ellipse cx="0" cy="30" rx="22" ry="6" fill="rgba(43,30,26,0.14)"/>
      <rect x="-24" y="-24" width="48" height="52" rx="24" fill="{color}" stroke="{INK}" stroke-width="4.5"/>
      <circle cx="-9" cy="-4" r="3.2" fill="{INK}"/><circle cx="9" cy="-4" r="3.2" fill="{INK}"/>
      <ellipse cx="-15" cy="2" rx="4.5" ry="2.5" fill="#ff9aa2" opacity="0.7"/>
      <ellipse cx="15" cy="2" rx="4.5" ry="2.5" fill="#ff9aa2" opacity="0.7"/>
      <path d="M-5 3 Q0 8 5 3" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>
      {acc_svg}
    </g>'''


def backdrop_svg(sid: str) -> str:
    if sid == "s00":
        return f'''<svg viewBox="0 0 1080 1920" preserveAspectRatio="none">
          <rect width="1080" height="1920" fill="#BFE6FF"/>
          <g stroke="#FFFFFF" stroke-width="14" opacity="0.55">
            <line x1="540" y1="960" x2="0" y2="0"/><line x1="540" y1="960" x2="1080" y2="0"/>
            <line x1="540" y1="960" x2="0" y2="620"/><line x1="540" y1="960" x2="1080" y2="620"/>
            <line x1="540" y1="960" x2="0" y2="1350"/><line x1="540" y1="960" x2="1080" y2="1350"/>
            <line x1="540" y1="960" x2="0" y2="1920"/><line x1="540" y1="960" x2="1080" y2="1920"/>
          </g>
          <circle cx="540" cy="960" r="460" fill="#FFF7E6" stroke="{INK}" stroke-width="10" stroke-dasharray="32 20" opacity="0.65"/>
        </svg>'''
    if sid == "s01":
        return f'''<svg viewBox="0 0 1080 1920" preserveAspectRatio="none">
          <rect width="1080" height="1920" fill="#7EC8FF"/>
          <ellipse cx="220" cy="480" rx="190" ry="74" fill="#FFFFFF" opacity="0.88"/>
          <ellipse cx="860" cy="640" rx="210" ry="82" fill="#FFFFFF" opacity="0.88"/>
          <ellipse cx="440" cy="1120" rx="240" ry="88" fill="#FFFFFF" opacity="0.72"/>
          <rect x="46" y="340" width="988" height="1280" rx="300" fill="none" stroke="#FFFFFF" stroke-width="40" opacity="0.62"/>
          <rect x="46" y="340" width="988" height="1280" rx="300" fill="none" stroke="{INK}" stroke-width="8" stroke-dasharray="28 18" opacity="0.32"/>
        </svg>'''
    if sid == "s02":
        return f'''<svg viewBox="0 0 1080 1920" preserveAspectRatio="none">
          <defs><linearGradient id="s02-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#354F8F"/><stop offset="35%" stop-color="#FF9F68"/>
            <stop offset="68%" stop-color="#FFE5B4"/><stop offset="100%" stop-color="#A8E6CF"/>
          </linearGradient></defs>
          <rect width="1080" height="1920" fill="url(#s02-grad)"/>
          <circle cx="180" cy="240" r="9" fill="#FFF"/><circle cx="890" cy="280" r="11" fill="#FFD447"/>
          <circle cx="650" cy="200" r="8" fill="#FFF"/><circle cx="340" cy="350" r="8" fill="#FFD447"/>
          <path d="M0 440 Q540 530 1080 420" fill="none" stroke="{INK}" stroke-width="9"/>
          <ellipse cx="300" cy="1820" rx="480" ry="230" fill="#74C69D" stroke="{INK}" stroke-width="8"/>
          <ellipse cx="860" cy="1850" rx="460" ry="210" fill="#52B788" stroke="{INK}" stroke-width="8"/>
        </svg>'''
    if sid == "s03":
        return f'''<svg viewBox="0 0 1080 1920" preserveAspectRatio="none">
          <rect width="1080" height="1920" fill="#2C3566"/>
          <rect x="60" y="420" width="300" height="440" rx="28" fill="#FF758F" opacity="0.24"/>
          <rect x="720" y="380" width="300" height="480" rx="28" fill="#FFD166" opacity="0.24"/>
          <rect x="0" y="1430" width="1080" height="490" fill="#3B5998"/>
          <line x1="80" y1="1540" x2="400" y2="1540" stroke="#FFD166" stroke-width="12" stroke-linecap="round" opacity="0.72"/>
          <line x1="620" y1="1620" x2="980" y2="1620" stroke="#FF758F" stroke-width="12" stroke-linecap="round" opacity="0.72"/>
          <g id="s03-tape" transform="rotate(-3 540 1068)">
            <rect x="-80" y="1036" width="1240" height="66" fill="#FFD447" stroke="{INK}" stroke-width="7"/>
            <text x="540" y="1081" text-anchor="middle" font-family="Kanit" font-size="32" font-weight="800" fill="{INK}">GLICO ปิดปรับปรุงชั่วคราว · ยกซีนให้พี่ปูยักษ์ KANI DORAKU!</text>
          </g>
        </svg>'''
    if sid == "s04":
        return f'''<svg viewBox="0 0 1080 1920" preserveAspectRatio="none">
          <rect width="1080" height="960" fill="#FFB5A7"/>
          <rect y="960" width="1080" height="960" fill="#FFE699"/>
        </svg>'''
    if sid == "s05":
        return f'''<svg viewBox="0 0 1080 1920" preserveAspectRatio="none">
          <rect width="1080" height="1920" fill="#F9EEDC"/>
          <rect x="36" y="36" width="1008" height="1848" rx="50" fill="none" stroke="#C8553D" stroke-width="12" stroke-dasharray="48 18" opacity="0.55"/>
          <circle cx="260" cy="460" r="150" fill="#F4A261" opacity="0.42"/>
          <g stroke="#D9C3A9" stroke-width="5" opacity="0.48">
            <line x1="0" y1="700" x2="1080" y2="700"/><line x1="0" y1="1180" x2="1080" y2="1180"/>
            <line x1="360" y1="0" x2="360" y2="1920"/><line x1="720" y1="0" x2="720" y2="1920"/>
          </g>
        </svg>'''
    if sid == "s06":
        return f'''<svg viewBox="0 0 1080 1920" preserveAspectRatio="none">
          <defs><linearGradient id="s06-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#80C99E"/><stop offset="48%" stop-color="#F28482"/><stop offset="100%" stop-color="#1D3557"/>
          </linearGradient></defs>
          <rect width="1080" height="1920" fill="url(#s06-grad)"/>
          <rect x="90" y="350" width="900" height="1080" fill="none" stroke="#E63946" stroke-width="40" opacity="0.38"/>
          <rect x="210" y="480" width="660" height="820" fill="none" stroke="#E63946" stroke-width="28" opacity="0.45"/>
          <rect x="330" y="610" width="420" height="560" fill="none" stroke="#E63946" stroke-width="18" opacity="0.52"/>
          <circle cx="150" cy="1420" r="12" fill="#FFF" opacity="0.85"/><circle cx="920" cy="1360" r="14" fill="#FFF" opacity="0.85"/>
          <circle cx="380" cy="1620" r="10" fill="#FFD447"/><circle cx="760" cy="1580" r="12" fill="#FFF"/>
        </svg>'''
    if sid == "s07":
        return f'''<svg viewBox="0 0 1080 1920" preserveAspectRatio="none">
          <rect width="1080" height="1920" fill="#FFE8B6"/>
          <path d="M0 0 L1080 0 L1080 230 L950 165 L830 245 L700 165 L540 250 L380 165 L250 245 L130 165 L0 230 Z" fill="#2D6A4F" stroke="{INK}" stroke-width="9"/>
          <path d="M0 1920 L1080 1920 L1080 1690 L920 1765 L750 1680 L540 1775 L330 1680 L160 1765 L0 1690 Z" fill="#2D6A4F" stroke="{INK}" stroke-width="9"/>
          <circle cx="120" cy="420" r="52" fill="#E63946" stroke="{INK}" stroke-width="7" opacity="0.85"/>
          <circle cx="960" cy="420" r="52" fill="#FFD447" stroke="{INK}" stroke-width="7" opacity="0.85"/>
        </svg>'''
    if sid == "s08":
        return f'''<svg viewBox="0 0 1080 1920" preserveAspectRatio="none">
          <rect width="1080" height="1920" fill="#F7D6BF"/>
          <rect x="48" y="130" width="984" height="1660" rx="110" fill="#A8E6CF" stroke="{INK}" stroke-width="14"/>
          <rect x="96" y="182" width="888" height="1556" rx="76" fill="#FFF9EF" stroke="{INK}" stroke-width="8" stroke-dasharray="30 18"/>
          <line x1="96" y1="520" x2="984" y2="1360" stroke="#E85D3F" stroke-width="44" opacity="0.22"/>
          <line x1="984" y1="520" x2="96" y2="1360" stroke="#E85D3F" stroke-width="44" opacity="0.22"/>
        </svg>'''
    return f'''<svg viewBox="0 0 1080 1920" preserveAspectRatio="none">
      <rect width="1080" height="1920" fill="#C7ECFF"/>
      <circle cx="180" cy="360" r="16" fill="#FFF"/><circle cx="900" cy="480" r="14" fill="#FFF"/>
      <circle cx="800" cy="1120" r="12" fill="#FFF"/><circle cx="240" cy="1280" r="15" fill="#FFF"/>
    </svg>'''


def foreground_svg(sid: str) -> str:
    if sid == "s00":
        return f'''<svg viewBox="0 0 1080 480" style="width:100%;height:100%;">
          <rect x="0" y="390" width="1080" height="90" fill="#D69F6C" stroke="{INK}" stroke-width="9"/>
          <ellipse cx="540" cy="382" rx="220" ry="40" fill="#E85D3F" stroke="{INK}" stroke-width="9"/>
          {svg_blob_markup(260, 290, "#FFF5E4", "santa", 2.3, "s00-b1")}
          {svg_blob_markup(820, 290, "#E3F4FF", "santa", 2.3, "s00-b2")}
          {svg_tako_markup("s00", 540, 270, 3.0, "sparkle")}
        </svg>'''
    if sid == "s01":
        return f'''<svg viewBox="0 0 1080 480" style="width:100%;height:100%;">
          <g id="s01-ramen" transform="translate(750,300) scale(2.8)">
            <path d="M-44 0 Q-38 40 0 40 Q38 40 44 0 Z" fill="#E85D3F" stroke="{INK}" stroke-width="4"/>
            <ellipse cx="0" cy="0" rx="44" ry="12" fill="#FFD447" stroke="{INK}" stroke-width="3.5"/>
            <path d="M-16 -16 Q-10 -32 -16 -44 M6 -18 Q12 -34 6 -46" fill="none" stroke="#FFF" stroke-width="4" stroke-linecap="round"/>
          </g>
          {svg_tako_markup("s01", 330, 300, 2.9, "happy")}
          {svg_blob_markup(520, 330, "#FFF5E4", "scarf", 2.1, "s01-b1")}
        </svg>'''
    if sid == "s02":
        return f'''<svg viewBox="0 0 1080 480" style="width:100%;height:100%;">
          <g id="s02-deer" transform="translate(240,310) scale(2.6)">
            <ellipse cx="0" cy="6" rx="26" ry="19" fill="#D49A6A" stroke="{INK}" stroke-width="3.5"/>
            <g id="s02-deer-head">
              <circle cx="18" cy="-12" r="15" fill="#D49A6A" stroke="{INK}" stroke-width="3.5"/>
              <path d="M14 -26 L10 -40 M22 -26 L28 -40" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
              <circle cx="24" cy="-14" r="3" fill="{INK}"/>
            </g>
            <circle cx="-6" cy="4" r="3.5" fill="#FFF"/><circle cx="3" cy="11" r="2.8" fill="#FFF"/>
          </g>
          <circle cx="430" cy="275" r="32" fill="#E9B872" stroke="{INK}" stroke-width="8"/>
          {svg_tako_markup("s02", 610, 290, 2.8, "sparkle")}
          {svg_blob_markup(860, 310, "#FFD8D1", "beanie", 2.3, "s02-b1")}
        </svg>'''
    if sid == "s03":
        return f'''<svg viewBox="0 0 1080 480" style="width:100%;height:100%;">
          <g id="s03-crab" transform="translate(720,275) scale(2.65)">
            <ellipse cx="0" cy="10" rx="44" ry="28" fill="#E85D3F" stroke="{INK}" stroke-width="4.5"/>
            <g id="s03-claw-l"><path d="M-34 -6 Q-58 -36 -38 -46 Q-26 -34 -32 -16" fill="#E85D3F" stroke="{INK}" stroke-width="4"/></g>
            <g id="s03-claw-r"><path d="M34 -6 Q58 -36 38 -46 Q26 -34 32 -16" fill="#E85D3F" stroke="{INK}" stroke-width="4"/></g>
            <circle cx="-14" cy="2" r="5" fill="#FFF" stroke="{INK}" stroke-width="2.5"/><circle cx="-14" cy="2" r="2.2" fill="{INK}"/>
            <circle cx="14" cy="2" r="5" fill="#FFF" stroke="{INK}" stroke-width="2.5"/><circle cx="14" cy="2" r="2.2" fill="{INK}"/>
            <path d="M-10 18 Q0 27 10 18" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
          </g>
          {svg_tako_markup("s03", 310, 305, 2.7, "shock")}
        </svg>'''
    if sid == "s05":
        return f'''<svg viewBox="0 0 1080 480" style="width:100%;height:100%;">
          <g transform="translate(210,270) scale(2.8)">
            <path d="M-26 24 L26 24 L18 8 L-18 8 Z M-30 4 L30 4 L20 -12 L-20 -12 Z M-22 -16 L22 -16 L0 -38 Z" fill="#C8553D" stroke="{INK}" stroke-width="3.5"/>
            <line x1="0" y1="-38" x2="0" y2="-50" stroke="{INK}" stroke-width="3.5"/>
          </g>
          {svg_tako_markup("s05", 540, 295, 2.8, "happy")}
          {svg_blob_markup(820, 310, "#FFF1CC", "glasses", 2.3, "s05-b1")}
        </svg>'''
    if sid == "s06":
        return f'''<svg viewBox="0 0 1080 480" style="width:100%;height:100%;">
          <g id="s06-coin" transform="translate(220,285) scale(2.6)">
            <circle cx="0" cy="0" r="28" fill="#D99152" stroke="{INK}" stroke-width="3.5"/>
            <circle cx="0" cy="0" r="21" fill="none" stroke="{INK}" stroke-width="2" stroke-dasharray="4 3"/>
            <text x="0" y="6" text-anchor="middle" font-family="Kanit" font-size="16" font-weight="800" fill="{INK}">10¥</text>
          </g>
          <g transform="translate(860,260) scale(2.6)">
            <polygon points="0,-40 -26,20 26,20" fill="#2D6A4F" stroke="{INK}" stroke-width="3.5"/>
            <circle cx="0" cy="-40" r="7" fill="#FFD447" stroke="{INK}" stroke-width="2.5"/>
            <circle cx="-8" cy="-8" r="4" fill="#FF595E"/><circle cx="8" cy="5" r="4" fill="#FFD447"/>
          </g>
          {svg_tako_markup("s06", 540, 295, 2.8, "sparkle")}
        </svg>'''
    if sid == "s07":
        return f'''<svg viewBox="0 0 1080 480" style="width:100%;height:100%;">
          {svg_blob_markup(250, 300, "#E3F4FF", "santa", 2.4, "s07-b1")}
          {svg_tako_markup("s07", 540, 285, 2.9, "shock")}
          {svg_blob_markup(830, 300, "#FFD8D1", "santa", 2.4, "s07-b2")}
        </svg>'''
    if sid == "s08":
        return f'''<svg viewBox="0 0 1080 480" style="width:100%;height:100%;">
          <g id="s08-cake" transform="translate(760,290) scale(2.7)">
            <ellipse cx="0" cy="10" rx="38" ry="22" fill="#FFE082" stroke="{INK}" stroke-width="4"/>
            <ellipse cx="0" cy="-2" rx="36" ry="14" fill="#F4A261" stroke="{INK}" stroke-width="3.5"/>
            <text x="0" y="4" text-anchor="middle" font-family="Kanit" font-size="11" font-weight="800" fill="{INK}">เด้งดึ๋ง!</text>
          </g>
          {svg_tako_markup("s08", 350, 295, 2.9, "sparkle")}
        </svg>'''
    return f'''<svg viewBox="0 0 1080 480" style="width:100%;height:100%;">
      <g transform="translate(540,425) scale(2.8)">
        <ellipse cx="0" cy="0" rx="60" ry="10" fill="#E85D3F" stroke="{INK}" stroke-width="3"/>
        <ellipse cx="0" cy="-10" rx="57" ry="10" fill="#FFD166" stroke="{INK}" stroke-width="3"/>
        <ellipse cx="0" cy="-20" rx="54" ry="10" fill="#74C69D" stroke="{INK}" stroke-width="3"/>
        <ellipse cx="0" cy="-30" rx="51" ry="10" fill="#64B5F6" stroke="{INK}" stroke-width="3"/>
      </g>
      {svg_blob_markup(220, 315, "#FFD8D1", "santa", 2.3, "s09-b1")}
      {svg_blob_markup(860, 315, "#FFF1CC", "santa", 2.3, "s09-b2")}
      {svg_tako_markup("s09", 540, 225, 2.8, "sparkle")}
    </svg>'''


FONT_CSS = """
  @font-face { font-family: 'Kanit'; font-weight: 600; src: url('assets/fonts/Kanit-SemiBold.ttf') format('truetype'); }
  @font-face { font-family: 'Kanit'; font-weight: 700; src: url('assets/fonts/Kanit-Bold.ttf') format('truetype'); }
  @font-face { font-family: 'Kanit'; font-weight: 800; src: url('assets/fonts/Kanit-ExtraBold.ttf') format('truetype'); }
  @font-face { font-family: 'Sarabun'; font-weight: 600; src: url('assets/fonts/Sarabun-SemiBold.ttf') format('truetype'); }
"""


def build_scene_html(scene: dict, timing_info: dict, scene_dur: float) -> str:
    sid = scene["id"]
    is_day = sid not in ("s00", "s09")
    vo_start = float(timing_info["vo_start"])
    vo_dur = float(timing_info["vo_duration"])
    beats = timing_info["beats"]
    photos = scene["photos"]
    n_photos = len(photos)

    # Header HTML
    if scene["layout"] == "ticket":
        header_html = f'''
        <div id="{sid}-hdr" class="hdr-ticket">
          <div><div class="tk-route">DMK ✈ KIX</div><div class="tk-sub">{scene["plate"]}</div></div>
          <div style="text-align:right;"><div class="tk-pax">XJ610 · 7 PAX</div><div class="tk-sub">CHEER Holidays</div></div>
        </div>'''
    elif scene["layout"] == "billboard":
        header_html = f'''
        <div id="{sid}-hdr" class="hdr-billboard">
          <div class="bb-kicker">DOTONBORI BREAKING NEWS!</div>
          <div class="bb-title">{scene["plate"]} · {scene["title"]}</div>
        </div>'''
    elif scene["layout"] == "kyoto":
        header_html = f'''
        <div id="{sid}-hdr" class="hdr-kyoto">จานที่ ๕ · เกียวโตเมืองเก่า</div>'''
    else:
        header_html = f'''
        <div id="{sid}-hdr" class="hdr-std">
          <div class="plate-pill">{scene["plate"]}</div>
          <div class="plate-title">{scene["title"]}</div>
        </div>'''

    # Polaroid / Split stage HTML & EXACT beat-synced JS
    if scene["layout"] == "split":
        kids_p = photos[0]
        adult_photos = [p for p in photos if p["group"] == "adults"]
        reunion_p = photos[-1]
        # Beat 0 = USJ, Beats 1..4 = Kobe adult_photos[0..3], Beat 5 = CityWalk Reunion
        usj_beat = beats[0]
        kobe_beats = beats[1:5]
        reunion_beat = beats[5]

        adult_cards_html = "\n".join(
            f'''<div id="{sid}-apol-{i}" class="mini-pol">
                  <img src="{p['src']}" alt="{p['name']}"/>
                  <div class="mp-name">{p['name']}</div>
                  <div class="mp-sub">{p['time']} · {p['cap']}</div>
                </div>'''
            for i, p in enumerate(adult_photos)
        )
        stage_body_html = f'''
        <div id="{sid}-split-wrap" class="split-wrap">
          <div class="split-half split-top">
            <div class="split-info">
              <div class="sp-tag sp-red">เลนบน · ทีมสายลุย (3 ท่าน)</div>
              <div class="sp-h">USJ เต็มวัน!</div>
              <svg viewBox="0 0 260 190" style="width:280px;height:200px;">
                {svg_blob_markup(78, 110, "#FFD8D1", "mario", 1.55)}
                {svg_blob_markup(186, 110, "#D9F0FF", "headphones", 1.55)}
              </svg>
            </div>
            <div id="{sid}-kpol-0" class="mini-pol">
              <img src="{kids_p['src']}" alt="{kids_p['name']}"/>
              <div class="mp-name">{kids_p['name']}</div>
              <div class="mp-sub">{kids_p['time']} · {kids_p['cap']}</div>
            </div>
          </div>
          <div id="{sid}-vs" class="split-vs">แยกสาย 2 เลน!</div>
          <div class="split-half split-bot">
            <div class="split-info">
              <div class="sp-tag sp-gold">เลนล่าง · ทีมสายชิล (4 ท่าน)</div>
              <div class="sp-h">ชิลโกเบ &amp; เนื้อโกเบ</div>
              <svg viewBox="0 0 260 190" style="width:280px;height:200px;">
                {svg_blob_markup(78, 110, "#FFF5E4", "scarf", 1.55)}
                {svg_blob_markup(186, 110, "#D9F2E6", "glasses", 1.55)}
              </svg>
            </div>
            <div class="mini-pol-stack">{adult_cards_html}</div>
          </div>
        </div>
        <div id="{sid}-reunion" class="reunion-wrap">
          <div class="pol-card pol-default">
            <div class="pol-tape"></div>
            <div class="pol-badge">รวมตัวครบ 7 ท่าน!</div>
            <img class="pol-img" src="{reunion_p['src']}" alt="{reunion_p['name']}"/>
            <div class="pol-name">{reunion_p['name']}</div>
            <div class="pol-sub">{reunion_p['time']} · {reunion_p['cap']}</div>
          </div>
        </div>'''
        fg_html = ""

        kobe_js_lines = []
        for i, kb in enumerate(kobe_beats):
            t_in = kb["start"]
            t_out = kobe_beats[i + 1]["start"] - 0.14 if i < len(kobe_beats) - 1 else reunion_beat["start"] - 0.14
            kobe_js_lines.append(f'gsap.set("#{sid}-apol-{i}", {{ opacity: 0, scale: 0.72, y: 28, rotation: {-4 if i%2==0 else 4} }});')
            kobe_js_lines.append(
                f'tl.fromTo("#{sid}-apol-{i}", {{ opacity: 0, scale: 0.72, y: 28, rotation: {-4 if i%2==0 else 4} }}, '
                f'{{ opacity: 1, scale: 1, y: 0, rotation: {-2 if i%2==0 else 2}, duration: 0.36, ease: "back.out(1.6)" }}, {t_in:.3f});'
            )
            kobe_js_lines.append(
                f'tl.to("#{sid}-apol-{i}", {{ opacity: 0, scale: 0.88, duration: 0.16, ease: "power2.in" }}, {t_out:.3f});'
            )

        pol_js = f'''
        gsap.set("#{sid}-reunion", {{ opacity: 0, scale: 0.75 }});
        gsap.set("#{sid}-kpol-0", {{ opacity: 0, scale: 0.72, y: 25 }});
        tl.fromTo("#{sid}-kpol-0", {{ opacity: 0, scale: 0.72, y: 25 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.38, ease: "back.out(1.6)" }}, {usj_beat["start"]:.3f});
        {"".join(kobe_js_lines)}
        tl.to("#{sid}-split-wrap", {{ opacity: 0, scale: 0.9, duration: 0.25, ease: "power2.in" }}, {reunion_beat["start"] - 0.12:.3f});
        tl.fromTo("#{sid}-reunion", {{ opacity: 0, scale: 0.68, y: 36 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.42, ease: "back.out(1.6)" }}, {reunion_beat["start"]:.3f});
        '''
    else:
        pol_cards_html = "\n".join(
            f'''<div id="{sid}-pol-{i}" class="pol-card pol-{scene['pol_style']}">
                  {"" if scene['pol_style'] == "string" else '<div class="pol-tape"></div>'}
                  <div class="pol-badge">{i+1} / {n_photos}</div>
                  <img class="pol-img" src="{p['src']}" alt="{p['name']}"/>
                  <div class="pol-name">{p['name']}</div>
                  <div class="pol-sub">{p['time']} · {p['cap']}</div>
                </div>'''
            for i, p in enumerate(photos)
        )
        pol_top_cls = "pol-stage-d3" if sid == "s03" else "pol-stage"
        stage_body_html = f'<div class="{pol_top_cls}">{pol_cards_html}</div>'
        fg_cls = "fg-stage-d3" if sid == "s03" else "fg-stage"
        fg_html = f'<div id="{sid}-fg" class="{fg_cls}" data-layout-ignore>{foreground_svg(sid)}</div>'

        # Group beats by photo_idx so each photo appears at the EXACT start of its first beat
        # and stays visible until the EXACT start of the next photo's beat!
        photo_windows = {}
        for b in beats:
            pidx = b["photo_idx"]
            if pidx not in photo_windows:
                photo_windows[pidx] = [b["start"], b["end"]]
            else:
                photo_windows[pidx][1] = b["end"]

        pol_js_lines = []
        sorted_pidxs = sorted(photo_windows.keys())
        for pos, pidx in enumerate(sorted_pidxs):
            t_in = photo_windows[pidx][0]
            rot_end = -2.2 if pidx % 2 == 0 else 2.2
            rot_start = -7 if pidx % 2 == 0 else 7
            pol_js_lines.append(f'gsap.set("#{sid}-pol-{pidx}", {{ opacity: 0, scale: 0.68, y: 45, rotation: {rot_start} }});')
            pol_js_lines.append(
                f'tl.fromTo("#{sid}-pol-{pidx}", '
                f'{{ opacity: 0, scale: 0.68, y: 45, rotation: {rot_start} }}, '
                f'{{ opacity: 1, scale: 1, y: 0, rotation: {rot_end}, duration: 0.36, ease: "back.out(1.65)" }}, {t_in:.3f});'
            )
            pol_js_lines.append(
                f'tl.fromTo("#{sid}-flash", {{ opacity: 0.50 }}, {{ opacity: 0, duration: 0.16, ease: "power2.out", immediateRender: false }}, {t_in:.3f});'
            )
            if pos < len(sorted_pidxs) - 1:
                next_t_in = photo_windows[sorted_pidxs[pos + 1]][0]
                t_out = max(t_in + 0.4, next_t_in - 0.15)
                pol_js_lines.append(
                    f'tl.to("#{sid}-pol-{pidx}", {{ opacity: 0, scale: 0.88, y: -26, duration: 0.16, ease: "power2.in" }}, {t_out:.3f});'
                )
        pol_js = "\n".join(pol_js_lines)

    # EXACT beat-synced bottom captions!
    cap_html = "\n".join(
        f'<div id="{sid}-cap-{i}" class="cap-pill" data-layout-allow-caption-zone>{b["caption"].replace(chr(10), "<br/>")}</div>'
        for i, b in enumerate(beats)
    )
    cap_js_lines = []
    for i, b in enumerate(beats):
        t_in = b["start"]
        t_out = beats[i + 1]["start"] - 0.10 if i < len(beats) - 1 else scene_dur - 0.18
        cap_js_lines.append(f'gsap.set("#{sid}-cap-{i}", {{ opacity: 0, y: 16 }});')
        cap_js_lines.append(
            f'tl.fromTo("#{sid}-cap-{i}", {{ opacity: 0, y: 16 }}, {{ opacity: 1, y: 0, duration: 0.18, ease: "power2.out" }}, {t_in:.3f});'
        )
        if i < len(beats) - 1:
            cap_js_lines.append(
                f'tl.to("#{sid}-cap-{i}", {{ opacity: 0, y: -10, duration: 0.12, ease: "power2.in" }}, {max(t_in + 0.25, t_out):.3f});'
            )
    cap_js = "\n".join(cap_js_lines)

    # Conveyor Transition Bridge (0.0s -> 1.25s for Day 1..Day 8, finishing right when VO starts!)
    bridge_html = ""
    bridge_js = ""
    if is_day:
        bridge_html = f'''
        <div id="{sid}-bridge" class="bridge-overlay" data-layout-ignore>
          <div class="bridge-plate-wrap">
            <div id="{sid}-cloche" class="bridge-cloche"></div>
            <div class="bridge-plate">{scene["plate"]}</div>
            <div class="bridge-belt"></div>
          </div>
        </div>'''
        bridge_js = f'''
        tl.fromTo("#{sid}-bridge", {{ opacity: 1, y: 0 }}, {{ opacity: 1, y: 0, duration: 0.50 }}, 0);
        tl.fromTo("#{sid}-cloche", {{ y: 0, rotation: 0, opacity: 1 }}, {{ y: -420, rotation: -18, opacity: 0, duration: 0.45, ease: "back.in(1.4)" }}, 0.32);
        tl.to("#{sid}-bridge", {{ y: 950, opacity: 0, duration: 0.42, ease: "power3.in" }}, 0.78);
        '''

    # Build speaking windows array in JS so mouth ONLY moves when Achernar is speaking (pauses during breath gaps!)
    speak_windows_js = json.dumps([[b["start"], b["end"]] for b in beats])

    return f'''<template>
  <style>
    {FONT_CSS}
    #root {{
      position: absolute;
      inset: 0;
      overflow: hidden;
      font-family: 'Kanit', 'Sarabun', sans-serif;
      color: {INK};
    }}
    .bg-layer {{ position: absolute; inset: 0; z-index: 1; }}
    .bg-layer svg {{ width: 100%; height: 100%; display: block; }}

    .hdr-std {{
      position: absolute; top: 174px; left: 64px; right: 64px; z-index: 12;
      background: #FFFFFF; border: 6px solid {INK}; border-radius: 30px;
      padding: 16px 26px; text-align: center; box-shadow: 10px 10px 0 {INK};
    }}
    .plate-pill {{
      display: inline-block; background: #E85D3F; color: #FFFFFF;
      font-size: 30px; font-weight: 700; padding: 4px 24px; border-radius: 999px; margin-bottom: 4px;
    }}
    .plate-title {{ font-size: 46px; font-weight: 800; line-height: 1.18; color: {INK}; }}

    .hdr-ticket {{
      position: absolute; top: 174px; left: 64px; right: 64px; z-index: 12;
      background: #FFFFFF; border: 6px solid {INK}; border-radius: 24px;
      padding: 18px 28px; display: flex; align-items: center; justify-content: space-between;
      box-shadow: 10px 10px 0 {INK};
    }}
    .tk-route {{ font-size: 48px; font-weight: 800; color: #E85D3F; line-height: 1.1; }}
    .tk-pax {{ font-size: 36px; font-weight: 800; color: {INK}; line-height: 1.1; }}
    .tk-sub {{ font-size: 28px; font-weight: 600; color: #5C4942; }}

    .hdr-billboard {{
      position: absolute; top: 168px; left: 64px; right: 64px; z-index: 12;
      background: #FFD447; border: 7px solid {INK}; border-radius: 24px;
      padding: 14px 24px; text-align: center; box-shadow: 12px 12px 0 #E85D3F;
    }}
    .bb-kicker {{ font-size: 28px; font-weight: 800; color: #B82314; }}
    .bb-title {{ font-size: 40px; font-weight: 800; color: {INK}; line-height: 1.16; }}

    .hdr-kyoto {{
      position: absolute; top: 185px; right: 48px; z-index: 14;
      background: #FFF9EF; border: 6px solid #8B2E1B; border-radius: 18px;
      padding: 24px 16px; writing-mode: vertical-rl; font-size: 38px; font-weight: 800;
      color: #8B2E1B; box-shadow: 8px 8px 0 {INK}; letter-spacing: 0.08em;
    }}

    .pol-stage {{
      position: absolute; top: 370px; left: 0; right: 0; height: 650px; z-index: 15;
      display: flex; align-items: center; justify-content: center;
    }}
    .pol-stage-d3 {{
      position: absolute; top: 342px; left: 0; right: 0; height: 640px; z-index: 15;
      display: flex; align-items: center; justify-content: center;
    }}
    .pol-card {{
      position: absolute; width: 720px; background: #FFFDF8;
      border: 7px solid {INK}; border-radius: 18px; padding: 22px 22px 26px;
      box-shadow: 16px 18px 0 rgba(43, 30, 26, 0.25);
    }}
    .pol-ticket {{ border-style: dashed; border-radius: 30px; }}
    .pol-kyoto {{ width: 670px; margin-right: 110px; border: 8px solid #8B2E1B; background: #FFF8EA; }}
    .pol-snow {{ border: 8px solid #2B4C7E; border-radius: 34px; box-shadow: 0 0 0 12px rgba(255,255,255,0.82), 18px 20px 0 rgba(43,30,26,0.28); }}
    .pol-pack {{ border: 8px solid {INK}; box-shadow: 14px 14px 0 #E85D3F; }}
    .pol-string::before {{
      content: ''; position: absolute; top: -46px; left: 50%; margin-left: -22px;
      width: 44px; height: 62px; background: #E85D3F; border: 6px solid {INK}; border-radius: 8px;
    }}
    .pol-tape {{
      position: absolute; top: -26px; left: 50%; margin-left: -88px;
      width: 176px; height: 46px; background: rgba(255, 210, 115, 0.9);
      border: 4px solid rgba(43, 30, 26, 0.45); border-radius: 6px;
    }}
    .pol-badge {{
      position: absolute; top: 36px; right: 36px; background: {INK}; color: #FFFFFF;
      font-size: 28px; font-weight: 700; padding: 4px 18px; border-radius: 999px; z-index: 4;
    }}
    .pol-img {{
      width: 100%; height: 420px; object-fit: cover;
      border: 5px solid {INK}; border-radius: 10px; display: block;
    }}
    .pol-name {{ font-size: 40px; font-weight: 800; text-align: center; margin-top: 14px; line-height: 1.18; color: {INK}; }}
    .pol-sub {{ font-family: 'Sarabun', sans-serif; font-size: 30px; font-weight: 600; text-align: center; color: #5C4942; margin-top: 4px; }}

    /* Day 4 Split Screen */
    .split-wrap {{
      position: absolute; top: 360px; left: 42px; right: 42px; height: 1000px; z-index: 15;
      display: flex; flex-direction: column; gap: 24px;
    }}
    .split-half {{
      flex: 1; border: 7px solid {INK}; border-radius: 36px; padding: 24px 28px;
      display: flex; align-items: center; justify-content: space-between; gap: 20px; position: relative;
    }}
    .split-top {{ background: linear-gradient(135deg, #FFDAD4 0%, #FFF0ED 100%); }}
    .split-bot {{ background: linear-gradient(135deg, #FFF1C2 0%, #FFF9E6 100%); }}
    .split-info {{ flex: 1; }}
    .sp-tag {{ display: inline-block; font-size: 28px; font-weight: 800; padding: 4px 16px; border-radius: 999px; margin-bottom: 6px; }}
    .sp-red {{ background: #E85D3F; color: #FFF; }}
    .sp-gold {{ background: #D98A00; color: #FFF; }}
    .sp-h {{ font-size: 40px; font-weight: 800; line-height: 1.15; margin-bottom: 8px; color: {INK}; }}
    .split-vs {{
      position: absolute; left: 50%; top: 50%; margin-left: -135px; margin-top: -32px;
      width: 270px; text-align: center; z-index: 25; background: #E85D3F; color: #FFF;
      border: 6px solid {INK}; border-radius: 999px; padding: 8px 20px; font-size: 32px; font-weight: 800;
      box-shadow: 6px 6px 0 {INK};
    }}
    .mini-pol-stack {{ position: relative; width: 450px; height: 390px; flex-shrink: 0; }}
    .mini-pol {{
      position: relative; width: 450px; background: #FFFDF8; border: 6px solid {INK};
      border-radius: 16px; padding: 14px 14px 16px; box-shadow: 10px 10px 0 rgba(43,30,26,0.22); flex-shrink: 0;
    }}
    .mini-pol-stack .mini-pol {{ position: absolute; inset: 0; }}
    .mini-pol img {{ width: 100%; height: 250px; object-fit: cover; border: 4px solid {INK}; border-radius: 8px; display: block; }}
    .mp-name {{ font-size: 32px; font-weight: 800; text-align: center; margin-top: 8px; line-height: 1.15; }}
    .mp-sub {{ font-family: 'Sarabun', sans-serif; font-size: 24px; font-weight: 600; text-align: center; color: #5C4942; margin-top: 2px; }}
    .reunion-wrap {{
      position: absolute; top: 440px; left: 0; right: 0; height: 760px; z-index: 18;
      display: flex; align-items: center; justify-content: center;
    }}

    .fg-stage {{ position: absolute; top: 1020px; left: 0; right: 0; height: 395px; z-index: 14; }}
    .fg-stage-d3 {{ position: absolute; top: 1068px; left: 0; right: 0; height: 365px; z-index: 14; }}

    .cap-stage {{
      position: absolute; top: 1425px; left: 52px; right: 52px; height: 155px; z-index: 22;
      display: flex; align-items: center; justify-content: center;
    }}
    .cap-pill {{
      position: absolute; max-width: 970px; background: rgba(43, 30, 26, 0.92); color: #FFFFFF;
      border: 5px solid #FFFFFF; border-radius: 26px; padding: 14px 30px;
      font-size: 35px; font-weight: 700; line-height: 1.3; text-align: center;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
    }}

    .flash-overlay {{ position: absolute; inset: 0; background: #FFFFFF; opacity: 0; z-index: 30; pointer-events: none; }}

    .bridge-overlay {{
      position: absolute; inset: 0; background: #FFF6E5; z-index: 35; opacity: 0;
      display: flex; align-items: center; justify-content: center;
    }}
    .bridge-plate-wrap {{ width: 100%; display: flex; flex-direction: column; align-items: center; }}
    .bridge-cloche {{
      width: 560px; height: 280px; background: linear-gradient(180deg, #F5F7FA 0%, #D9E2EC 100%);
      border: 10px solid {INK}; border-radius: 280px 280px 18px 18px; margin-bottom: -14px;
      box-shadow: inset -28px 0 0 rgba(0,0,0,0.08);
    }}
    .bridge-plate {{
      background: #E85D3F; color: #FFFFFF; border: 10px solid {INK}; border-radius: 999px;
      padding: 20px 64px; font-size: 48px; font-weight: 800; box-shadow: 0 14px 0 {INK}; z-index: 2;
    }}
    .bridge-belt {{
      width: 100%; height: 96px; margin-top: 22px;
      background: repeating-linear-gradient(90deg, #D69F6C 0 80px, #C48A55 80px 160px);
      border-top: 10px solid {INK}; border-bottom: 10px solid {INK};
    }}
  </style>

  <div id="root" data-composition-id="{sid}" data-width="1080" data-height="1920">
    <div class="bg-layer" data-layout-ignore>{backdrop_svg(sid)}</div>
    {header_html}
    {stage_body_html}
    {fg_html}
    <div class="cap-stage">{cap_html}</div>
    <div id="{sid}-flash" class="flash-overlay" data-layout-ignore></div>
    {bridge_html}
  </div>

  <script>
    (function() {{
      const tl = gsap.timeline({{ paused: true }});
      const dur = {scene_dur:.3f};
      const speakWindows = {speak_windows_js};

      tl.fromTo("#{sid}-hdr",
        {{ opacity: 0, y: -45, scale: 0.92 }},
        {{ opacity: 1, y: 0, scale: 1, duration: 0.42, ease: "back.out(1.5)" }},
        {vo_start - 0.15 if is_day else 0.12:.3f}
      );

      {bridge_js}
      {pol_js}
      {cap_js}

      const proxy = {{ t: 0 }};
      const takoBody = document.getElementById("{sid}-tako-body");
      const takoMouth = document.getElementById("{sid}-tako-mouth");
      const takoArmR = document.getElementById("{sid}-tako-arm-r");

      tl.to(proxy, {{
        t: dur,
        duration: dur,
        ease: "none",
        onUpdate: () => {{
          const t = proxy.t;
          const step = Math.floor(t * 12);
          const jx = ((step * 7) % 3 - 1) * 1.4;
          const jy = ((step * 11) % 3 - 1) * 1.4;

          if (takoBody) {{
            const beat = Math.abs(Math.sin(t * Math.PI * 2));
            const sy = 0.95 + beat * 0.08;
            const sx = 1.04 - beat * 0.06;
            const bounceY = -beat * 14 + jy;
            takoBody.setAttribute("transform", `translate(${{jx.toFixed(1)}},${{bounceY.toFixed(1)}}) scale(${{sx.toFixed(3)}},${{sy.toFixed(3)}})`);
          }}
          if (takoMouth) {{
            let speaking = false;
            for (let i = 0; i < speakWindows.length; i++) {{
              if (t >= speakWindows[i][0] && t <= speakWindows[i][1]) {{ speaking = true; break; }}
            }}
            const open = speaking ? (2.5 + Math.abs(Math.sin(t * 22)) * 6.5) : 2.2;
            takoMouth.setAttribute("ry", open.toFixed(1));
          }}
          if (takoArmR) {{
            const wave = Math.sin(t * 8) * 12;
            takoArmR.setAttribute("transform", `rotate(${{wave.toFixed(1)}} 32 4)`);
          }}
          const deerHead = document.getElementById("s02-deer-head");
          if (deerHead) {{
            const bow = Math.max(0, Math.sin(t * 3.5)) * 22;
            deerHead.setAttribute("transform", `rotate(${{bow.toFixed(1)}} 10 0)`);
          }}
          const clawL = document.getElementById("s03-claw-l");
          const clawR = document.getElementById("s03-claw-r");
          if (clawL && clawR) {{
            const w = Math.sin(t * 7) * 14;
            clawL.setAttribute("transform", `rotate(${{w.toFixed(1)}} -30 -10)`);
            clawR.setAttribute("transform", `rotate(${{(-w).toFixed(1)}} 30 -10)`);
          }}
          const cake = document.getElementById("s08-cake");
          if (cake) {{
            const jig = Math.sin(t * 10) * 0.08;
            cake.setAttribute("transform", `translate(760,290) scale(${{(2.7 * (1 + jig)).toFixed(3)}},${{(2.7 * (1 - jig)).toFixed(3)}})`);
          }}
        }}
      }}, 0);

      tl.to({{}}, {{ duration: 0.01 }}, dur - 0.01);
      window.__timelines["{sid}"] = tl;
    }})();
  </script>
</template>
'''


def main():
    timing = json.loads((VO_DIR / "beats_timing.json").read_text())
    scene_slots = []
    cursor = 0.0
    sfx_clips = []
    vo_clips = []

    for scene in SCENES_META:
        sid = scene["id"]
        tinfo = timing["scenes"][sid]
        vo_start = float(tinfo["vo_start"])
        vo_dur = float(tinfo["vo_duration"])
        tail_pad = 1.6 if sid == "s09" else 0.55
        slot_dur = round(vo_start + vo_dur + tail_pad, 3)

        scene_slots.append((scene, round(cursor, 3), slot_dur, vo_dur))
        html = build_scene_html(scene, tinfo, slot_dur)
        (COMP_DIR / f"{sid}.html").write_text(html, encoding="utf-8")

        # Voiceover starts at EXACT cursor + vo_start!
        vo_clips.append(
            f'<audio id="vo-{sid}" class="clip" src="assets/audio/vo/{sid}.mp3" '
            f'data-start="{cursor + vo_start:.3f}" data-duration="{vo_dur:.3f}" data-track-index="3" data-volume="1"></audio>'
        )

        # Transition SFX on lane 4
        if sid in ("s00", "s09"):
            sfx_clips.append(
                f'<audio id="sfx-ding-{sid}" class="clip" src="assets/audio/sfx/ding.mp3" '
                f'data-start="{cursor + 0.05:.3f}" data-duration="0.75" data-track-index="4" data-volume="0.52"></audio>'
            )
        else:
            sfx_clips.append(
                f'<audio id="sfx-whoosh-{sid}" class="clip" src="assets/audio/sfx/whoosh.mp3" '
                f'data-start="{cursor + 0.02:.3f}" data-duration="0.44" data-track-index="4" data-volume="0.42"></audio>'
            )
            sfx_clips.append(
                f'<audio id="sfx-ding-{sid}" class="clip" src="assets/audio/sfx/ding.mp3" '
                f'data-start="{cursor + 0.48:.3f}" data-duration="0.70" data-track-index="4" data-volume="0.40"></audio>'
            )

        # Shutter SFX synced to EXACT photo entrance beats (lane 5)
        seen_pidx = set()
        for b in tinfo["beats"]:
            pidx = b["photo_idx"]
            if pidx not in seen_pidx:
                seen_pidx.add(pidx)
                st = cursor + b["start"] + 0.03
                sfx_clips.append(
                    f'<audio id="sfx-shut-{sid}-{pidx}" class="clip" src="assets/audio/sfx/shutter.mp3" '
                    f'data-start="{st:.3f}" data-duration="0.21" data-track-index="5" data-volume="0.34"></audio>'
                )

        # Boing SFX on gag beat (lane 6)
        gb = scene["gag_beat"]
        if gb is not None and gb < len(tinfo["beats"]):
            gt = cursor + tinfo["beats"][gb]["start"] + 0.12
            if gt + 0.55 < cursor + slot_dur:
                sfx_clips.append(
                    f'<audio id="sfx-boing-{sid}" class="clip" src="assets/audio/sfx/boing.mp3" '
                    f'data-start="{gt:.3f}" data-duration="0.52" data-track-index="6" data-volume="0.38"></audio>'
                )

        cursor = round(cursor + slot_dur, 3)

    total_dur = round(cursor, 2)
    print(f"Built 10 EXACT-SYNC compositions! Total video duration: {total_dur:.2f}s ({total_dur/60:.2f} min)")

    hosts_html = "\n    ".join(
        f'<div id="{s["id"]}" data-composition-id="{s["id"]}" data-composition-src="compositions/{s["id"]}.html" '
        f'data-start="{st:.3f}" data-duration="{du:.3f}" data-track-index="1" data-track-kind="graphics" '
        f'data-width="1080" data-height="1920"></div>'
        for s, st, du, _ in scene_slots
    )

    # Ensure BGM covers total_dur (if total_dur > 278s, regenerate bgm_main.mp3 longer if needed)
    index_html = f'''<!DOCTYPE html>
<html lang="th" data-composition-variables='[{{"id":"brand","type":"string","label":"Brand","default":"CHEER Holidays"}}]'>
<head>
  <meta charset="UTF-8" />
  <title>Osaka 2026 — สายพานทริป 8 จานเด็ด (story2 exact-sync)</title>
  <style>
    html, body {{ margin: 0; padding: 0; background: #FFF6E5; overflow: hidden; }}
    #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
  </style>
</head>
<body>
  <div id="root" data-composition-id="main" data-start="0" data-duration="{total_dur:.2f}" data-width="1080" data-height="1920" data-fps="30">
    {hosts_html}

    <audio id="bgm-main" class="clip" src="assets/audio/bgm/bgm_main.mp3" data-start="0" data-duration="{total_dur:.2f}" data-track-index="2" data-volume="0.14" data-fade-in="0.8" data-fade-out="2.0"></audio>

    {"    ".join(v + chr(10) for v in vo_clips)}
    {"    ".join(x + chr(10) for x in sfx_clips)}
  </div>
  <script src="assets/js/gsap.min.js"></script>
  <script>
    window.__timelines = window.__timelines || {{}};
    const mainTl = gsap.timeline({{ paused: true }});
    mainTl.to({{}}, {{ duration: {total_dur:.2f} }}, 0);
    window.__timelines["main"] = mainTl;
  </script>
</body>
</html>
'''
    (ROOT / "index.html").write_text(index_html, encoding="utf-8")
    (ROOT / "timeline_summary.json").write_text(
        json.dumps(
            {
                "total_duration": total_dur,
                "scenes": [
                    {"id": s["id"], "start": st, "duration": du, "vo_duration": vd, "photos": len(s["photos"])}
                    for s, st, du, vd in scene_slots
                ],
            },
            indent=2, ensure_ascii=False,
        )
    )
    print("Wrote exact-sync story2/index.html and timeline_summary.json")


if __name__ == "__main__":
    main()
