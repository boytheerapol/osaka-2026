# Osaka 2026 · Osaka Kyoto Nara Uji

เว็บโปรแกรมทริป CHEER Holidays 19–26 ธ.ค. 2026 (Osaka · Kyoto · Nara · Uji) — static site บน GitHub Pages (HTML/CSS/JS ล้วน ไม่มีขั้น build, ใช้ออฟไลน์ได้แบบ PWA)

**URL:** https://boytheerapol.github.io/osaka-2026/

## สองโหมด
- **โหมดลูกค้า** — hero แอนิเมชัน, การ์ดรายวัน, หน้ารายวัน, กิน, ช้อป/เที่ยว (แยกตามย่าน), คู่มือ (เคล็ดลับ + QR แชร์) · ไม่แสดงราคาหรือแผนที่
- **โหมดเดินทาง** (สำหรับหัวหน้าทัวร์ ไม่มีปุ่มให้ลูกค้าเห็น: เปิดลิงก์ `#/go` หรือกดค้างที่โลโก้ 1.2 วินาที) — เลือกวัน แล้วแบ่งเป็น *ช่วง* ตามจุดหมาย มี dropdown เลือกช่วง แต่ละ step บอกเดิน/รถไฟ/รถบัส สาย ขึ้นที่ ลงที่/Exit เดินต่ออย่างไร และปุ่มเปิด Google Maps; D4 แยกแท็บ ทุกคน / เด็ก USJ / ผู้ใหญ่ Kobe
- ปุ่ม "📍 วันนี้" ปรากฏเฉพาะ 19–26 ธ.ค. 2026 (เวลาญี่ปุ่น) · ทดสอบได้ด้วย `?today=2026-12-23&now=14:00`

## โครงสร้าง
```
source/day_meta.json         เนื้อหาที่เขียนเอง: ชื่อวัน/สถานที่/เวลาออก, intro + รูป carousel, การ์ดเคล็ดลับ, ย่านช้อปปิ้ง
source/*.xlsx                ไฟล์ Excel — ไม่อยู่ใน repo (.gitignore)
scripts/build_data.py        แปลง Excel → site/data/trip.json
site/                        ตัวเว็บที่ deploy
.github/workflows/pages.yml  push เข้า main แล้ว deploy อัตโนมัติ
```

## อัปเดตเมื่อมี Excel ฉบับใหม่
```bash
uv run --with openpyxl scripts/build_data.py source/Osaka2026_CHEER_Itinerary_v8.xlsx
git add site/data/trip.json && git commit -m "Update itinerary data" && git push
```
script **ไม่อ่าน** ชีต Budget, ชีต "สิ่งที่ปรับใน vX", ชีตตรวจร้านอาหาร และไม่เอายอดเงินกลุ่ม/ราคาที่พัก/เลขจองขึ้นเว็บ · ราคาร้าน/ค่าเข้าถูกตัดทิ้ง และข้อความลูกค้าถูกกรองส่วนที่มีเงินออก (`nomoney`) · เหลือค่าโดยสาร ¥ ต่อคนเฉพาะในโหมดเดินทาง
ช่วง (part) ในโหมดเดินทางแบ่งอัตโนมัติ: step ที่จบแล้วกลุ่มอยู่ที่นั่น ≥ 20 นาที = จบช่วง (`make_parts` ใน build_data.py)
ถ้า step ไหนไม่มีลิงก์ Google Maps ใน Excel script จะสร้างจากชื่อ "จาก → ไป" ให้และพิมพ์รายการออกมา

## รูปภาพ
รูปใน carousel โหลดตรงจาก Wikimedia Commons (hotlink) ไม่ได้เก็บไฟล์ใน repo — เครดิตและลิงก์ต้นทางแสดงใต้รูปทุกใบ และเก็บไว้ใน `source/day_meta.json` · repo เป็น public ถ้าต้องการเอารูปออกให้ลบรายการใน `photos`

เพิ่มหรือเปลี่ยนรูปใน `site/img/` แล้วให้รัน `uv run --with pillow scripts/photo_colors.py` เพื่อใส่สีพื้นระหว่างโหลด (`bg`) ให้รูปใหม่

## ดูบนเครื่อง
```bash
cd site && python3 -m http.server 8000   # เปิด http://localhost:8000
```

## ตั้งค่า GitHub Pages (ครั้งเดียว)
Settings → Pages → Build and deployment → Source: **GitHub Actions** แล้ว merge เข้า `main`
