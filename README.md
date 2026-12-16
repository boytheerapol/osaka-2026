# Osaka 2026 · Osaka Kyoto Nara Uji

เว็บโปรแกรมทริป CHEER Holidays 19–26 ธ.ค. 2026 (Osaka · Kyoto · Nara · Uji) — static site บน GitHub Pages (HTML/CSS/JS ล้วน ไม่มีขั้น build, ใช้ออฟไลน์ได้แบบ PWA)

**URL:** https://cheerholidays.github.io/osaka-2026/

## สองโหมด
- **โหมดลูกค้า** — hero แอนิเมชัน, การ์ดรายวัน, หน้ารายวัน, กิน, ช้อป/เที่ยว (แยกตามย่าน), คู่มือ (เคล็ดลับ + QR แชร์) · ไม่แสดงราคา แผนที่ เลขจอง ป้ายยืนยัน/ประมาณการ หรือแผนสำรอง
- **โหมดลับ (หัวหน้าทัวร์)** — ไม่มีปุ่มให้ลูกค้าเห็น: เปิดลิงก์ `#/go` หรือกดค้างที่โลโก้ 1.2 วินาที ใช้ธีม/ฟอนต์/การ์ดชุดเดียวกับหน้าหลัก (`site/private.css`) ประกอบด้วย
  - 🧭 **การเดินทาง** `#/go/N` — infographic รายวัน: เดิน/รถไฟ/รถบัสทีละช่วง สถานี+ทางออก ค่าโดยสาร ปุ่ม Google Maps ป้าย ✅ตรวจแล้ว/⚠️ประมาณ/ℹ️ทั่วไป
  - 📖 **เรื่องเล่า** `#/go/N/story` — เรื่องเล่าประจำสถานที่ 30 แห่ง (มุกเป็นไฮไลต์สีส้ม)
  - 🔒 **เอกสารลับ** `#/go/doc` — คู่มือบัตรคิว LUCUA, ช่วงคนแน่น, กติกากลุ่ม, งานที่ต้องจอง/เตรียม
- ปุ่ม "📍 วันนี้" ปรากฏเฉพาะ 19–26 ธ.ค. 2026 (เวลาญี่ปุ่น) · ทดสอบได้ด้วย `?today=2026-12-23&now=14:00`

> ⚠️ repo เป็น public: โหมดลับ **ซ่อนแค่ปุ่ม** ใครรู้ลิงก์ `#/go` ก็เปิดได้ จึงไม่ใส่เลขจอง ชื่อผู้จอง เบอร์โทร งบ หรือราคาโรงแรมไว้บนเว็บเลย (สคริปต์ตัดออก และ workflow ตรวจซ้ำก่อน deploy)

## โครงสร้าง
```
source/day_meta.json         เนื้อหาหน้าลูกค้าที่เขียนเอง: ชื่อวัน/intro, จุดแวะรายวัน (stops) + รูป, เคล็ดลับ, ร้านแนะนำ, ย่านช้อป, รายการเตรียมตัว
source/*.xlsx               ไฟล์ Excel — ไม่อยู่ใน repo (.gitignore)
scripts/build_data.py        Excel → site/data/trip.json (ข้อมูลลูกค้า: วัน, เที่ยวบิน, โรงแรม, คู่มือที่กรองแล้ว)
scripts/build_private.py     Excel + infographic HTML → site/data/private.json (โหมดลับ, ตัดข้อมูลจอง/เบอร์/งบออก)
site/                        ตัวเว็บที่ deploy (app.js, styles.css, private.css)
.github/workflows/pages.yml  push เข้า main แล้ว deploy อัตโนมัติ (ตรวจข้อมูลรั่วก่อน)
```

## อัปเดตเมื่อมี Excel ฉบับใหม่
```bash
# หน้าลูกค้า
uv run --with openpyxl scripts/build_data.py source/Osaka2026_CHEER_Itinerary_v9.2.xlsx
# โหมดลับ (ต้องมีโฟลเดอร์ infographic dN/index.html และ stories dN_story.html จากโปรเจกต์ — ไม่อยู่ใน repo เพราะมีข้อมูลจอง)
uv run --with openpyxl --with beautifulsoup4 --with lxml scripts/build_private.py \
  --workbook source/Osaka2026_CHEER_Itinerary_v9.2.xlsx --infographic /path/to/infographic --stories /path/to/stories
git add site/data && git commit -m "Update itinerary data" && git push
```
- `build_data.py` **ไม่อ่าน** Budget, ชีต "สิ่งที่ปรับใน vX", ชีตตรวจร้านอาหาร, ชีตแผนเดินทาง (step/ค่ารถ) และไม่ส่งเลขจอง/เงินกลุ่ม/ราคาที่พักออกไป · ลำดับวัน/ชื่อวัน/จุดแวะของหน้าลูกค้าอยู่ใน `source/day_meta.json` (ต้องแก้มือเมื่อโปรแกรมเปลี่ยน ให้ตรงกับ Excel)
- `build_private.py` เปลี่ยน class ใน infographic เป็นคำนำหน้า `pv-` เพื่อให้ใช้ CSS ของเว็บ, เปลี่ยนลิงก์ภายในหน้าไม่ให้ชนกับ router, และลบเบอร์โทร/ชื่อผู้จอง/อีเมลยืนยัน/งบ ก่อนเขียน `private.json`

## รูปภาพ
รูปทั้งหมดเก็บใน `site/img/` (WebP) ไม่มี hotlink แล้ว — เครดิตและลิงก์ต้นทางแสดงใต้รูปทุกใบ และเก็บไว้ใน `source/day_meta.json` · repo เป็น public ถ้าต้องการเอารูปออกให้ลบรายการใน `photos` ของ stop นั้น · จุดแวะที่ยังไม่มีรูป (Kofuku-ji, Naniwa Menjiro Zen, Mizuno & Salomon, Tempura Makino) แสดงเป็นการ์ดข้อความ

เพิ่มหรือเปลี่ยนรูปใน `site/img/` แล้วให้รัน `uv run --with pillow scripts/photo_colors.py` เพื่อใส่สีพื้นระหว่างโหลด (`bg`) ให้รูปใหม่

## ดูบนเครื่อง
```bash
cd site && python3 -m http.server 8000   # เปิด http://localhost:8000
```

## ตั้งค่า GitHub Pages (ครั้งเดียว)
Settings → Pages → Build and deployment → Source: **GitHub Actions** แล้ว merge เข้า `main`

## Share pages and forecast strip
- `python3 scripts/build_og.py` writes `site/share/N.html` and `site/og/dN.jpg`: one link per day with its own preview picture (LINE/Facebook ignore `#/day/N`). Re-run after `build_data.py` or when a day's first photo changes.
- The home page shows a countdown and a 16-day Open-Meteo forecast (Osaka). If the forecast cannot load, the countdown still shows and the last forecast is kept in the browser.
