# Osaka 2026 · Osaka Kyoto Nara Uji

เว็บโปรแกรมทริป CHEER Holidays 19–26 ธ.ค. 2026 (Osaka · Kyoto · Nara · Uji) — static site บน GitHub Pages (HTML/CSS/JS ล้วน ไม่มีขั้น build, ใช้ออฟไลน์ได้แบบ PWA)

**URL:** https://boytheerapol.github.io/osaka-2026/

## สองโหมด
- **🗓 โหมดภาพรวม** — ภาพรวมทริป 8 วัน, หน้ารายวัน (carousel รูปไฮไลท์ + timeline), กิน (ร้านอาหาร/คาเฟ่), ช้อป/ที่เที่ยวเพิ่ม, คู่มือ, QR แชร์
- **🚆 โหมดเดินทาง** (ปุ่มมุมขวาบน) — เลือกวัน แล้วแบ่งเป็น *ช่วง* ตามจุดหมาย มี dropdown เลือกช่วง แต่ละ step บอกเดิน/รถไฟ/รถบัส สาย ขึ้นที่ ลงที่/Exit เดินต่ออย่างไร และปุ่มเปิด Google Maps; D4 แยกแท็บ ทุกคน / เด็ก USJ / ผู้ใหญ่ Kobe
- ปุ่ม "📍 วันนี้" ปรากฏเฉพาะ 19–26 ธ.ค. 2026 (เวลาญี่ปุ่น) · ทดสอบได้ด้วย `?today=2026-12-23&now=14:00`

## โครงสร้าง
```
source/day_meta.json         intro + รูป carousel ของแต่ละวัน (แก้ด้วยมือได้)
source/*.xlsx                ไฟล์ Excel — ไม่อยู่ใน repo (.gitignore)
scripts/build_data.py        แปลง Excel → site/data/trip.json
site/                        ตัวเว็บที่ deploy
.github/workflows/pages.yml  push เข้า main แล้ว deploy อัตโนมัติ
```

## อัปเดตเมื่อมี Excel ฉบับใหม่
```bash
pip install openpyxl
python3 scripts/build_data.py "/path/to/Osaka2026_CHEER_Itinerary_v8.xlsx"
git add site/data/trip.json && git commit -m "Update itinerary data" && git push
```
script **ไม่อ่าน** ชีต Budget, ชีต "สิ่งที่ปรับใน vX", ชีตตรวจร้านอาหาร และไม่เอายอดเงินกลุ่ม/ราคาที่พัก/เลขจองขึ้นเว็บ (เก็บเฉพาะค่าโดยสาร ¥ ต่อคน)
ช่วง (part) ในโหมดเดินทางแบ่งอัตโนมัติ: step ที่จบแล้วกลุ่มอยู่ที่นั่น ≥ 20 นาที = จบช่วง (`make_parts` ใน build_data.py)
ถ้า step ไหนไม่มีลิงก์ Google Maps ใน Excel script จะสร้างจากชื่อ "จาก → ไป" ให้และพิมพ์รายการออกมา

## รูปภาพ
รูปใน carousel โหลดตรงจาก Wikimedia Commons (hotlink) ไม่ได้เก็บไฟล์ใน repo — เครดิตและลิงก์ต้นทางแสดงใต้รูปทุกใบ และเก็บไว้ใน `source/day_meta.json` · repo เป็น public ถ้าต้องการเอารูปออกให้ลบรายการใน `photos`

## ดูบนเครื่อง
```bash
cd site && python3 -m http.server 8000   # เปิด http://localhost:8000
```

## ตั้งค่า GitHub Pages (ครั้งเดียว)
Settings → Pages → Build and deployment → Source: **GitHub Actions** แล้ว merge เข้า `main`
