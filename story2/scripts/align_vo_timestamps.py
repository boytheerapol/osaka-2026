#!/usr/bin/env python3
"""Extract exact [start, end] timestamps for every stop/Polaroid and caption directly from the
already-generated Achernar MP3 files (s00.mp3..s09.mp3) using Gemini 2.5 Flash audio alignment."""
import base64
import json
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

ENV_PATH = Path("/Users/boy/Developer/Projects/Travel/osaka-2026/story1/.env")
VO_DIR = Path("/Users/boy/Developer/Projects/Travel/osaka-2026/story2/assets/audio/vo")
ALIGN_MODEL = "gemini-2.5-flash"

# Exact beats (photo_idx, place_anchor, caption_2lines) matching what is ALREADY spoken in s00.mp3..s09.mp3!
SCENE_EXPECTATIONS = {
    "s00": [
        (0, "ติ๊ง! ยินดีต้อนรับสู่สายพานทริปพิเศษของ CHEER Holidays", "ติ๊ง! ยินดีต้อนรับสู่สายพานทริปพิเศษ\nของ CHEER Holidays ค่า!"),
        (0, "19 ถึง 26 ธันวาคม 2026 น้องทาโกะจะเสิร์ฟโอซาก้า เกียวโต นารา อุจิ", "19–26 ธ.ค. 2026 น้องทาโกะเสิร์ฟครบ 8 จาน\nโอซาก้า เกียวโต นารา อุจิ ฟินพุงกางทั้ง 7 ท่าน!"),
    ],
    "s01": [
        (0, "จานแรก 19 ธันวา บินตรงจากดอนเมืองถึงสนามบินคันไซ ต่อรถบัสหน้าโรงแรม RESPIRE", "จานแรก 19 ธ.ค. บินตรงถึงสนามบินคันไซ\nต่อรถบัสหน้าโรงแรม RESPIRE อุเมดะแบบชิลๆ"),
        (1, "แล้วประเดิมมื้อแรกด้วยสึเคเมนซุปเข้มข้นที่ Kyoto Menya Takei", "ประเดิมมื้อแรกด้วยสึเคเมนซุปเข้มข้น\nKyoto Menya Takei เส้นหนึบสะใจ!"),
    ],
    "s02": [
        (0, "จานที่ 2 ไปทักทายน้องกวางที่ Nara Park ระวังโดนโค้งทวงขนมนะ", "จานที่ 2 ทักทายน้องกวางที่ Nara Park\nระวังโดนโค้งทวงเซ็มเบ้นะ!"),
        (1, "แวะไหว้พระใหญ่ที่วัด Todai-ji", "แวะไหว้พระใหญ่ไดบุตสึสุดอลังการ\nที่วัด Todai-ji"),
        (2, "แล้วเติมพลังหมูทอดกรอบๆ ที่ Tonkatsu Ganko", "เติมพลังหมูทอดกรอบนอกนุ่มใน\nที่ Tonkatsu Ganko Nara"),
        (3, "บ่ายกลับมาช้อปเพลินที่ Nintendo OSAKA และ Pokémon Center", "บ่ายกลับมาช้อปเพลินที่ Nintendo OSAKA\nและ Pokémon Center"),
        (4, "เย็นขึ้นชมวิวพระอาทิตย์ตกสุดปังที่ Umeda Sky Building", "เย็นขึ้นชมวิวพระอาทิตย์ตกสุดปัง\nที่ Umeda Sky Building"),
        (5, "เดินตลาดคริสต์มาสไฟสวยๆ", "เดินเล่นตลาดคริสต์มาส Umeda Sky\nชมต้นคริสต์มาสยักษ์ไฟสวยๆ"),
        (6, "แล้วปิดท้ายด้วยซูชิสดๆ จากฮอกไกโดที่ Hakodate Kantaro", "ปิดท้ายด้วยซูชิสดๆ จากฮอกไกโด\nที่ Hakodate Kantaro!"),
    ],
    "s03": [
        (0, "จานที่ 3 เช็กอินความอลังการที่ปราสาทโอซาก้า", "จานที่ 3 เช็กอินความอลังการ\nที่ปราสาทโอซาก้า Osaka Castle"),
        (1, "แล้วจัดหนักชาบูพรีเมียมที่ Kinno Buta", "จัดหนักมื้อเที่ยงชาบูพรีเมียม\nที่ Kinno Buta PREMIUM Shinsaibashi"),
        (2, "ช้อปปิ้งยาวๆ ย่าน Shinsaibashi", "ช้อปปิ้งเพลินๆ ยาวๆ ตลอดสาย\nย่าน Shinsaibashi-suji"),
        (3, "ตกเย็นเดินเล่น Dotonbori กับซอยโบราณ Hozenji ป้ายกูลิโกะปิดปรับปรุง พี่ปูยักษ์ Kani Doraku", "ตกเย็นเดิน Dotonbori! ป้ายกูลิโกะปิดซ่อม\nแต่พี่ปูยักษ์ Kani Doraku โบกก้ามรออยู่!"),
        (4, "ปิดคืนนี้ด้วยราเมนข้อสอบ Ichiran ร้อนๆ ค่า", "ปิดคืนนี้ด้วยราเมนข้อสอบร้อนๆ\nที่ Ichiran Ramen Dotonbori ค่า"),
    ],
    "s04": [
        (0, "จานที่ 4 พิเศษสุดๆ จอแบ่งครึ่งตามสไตล์ ทีมสายมันส์ 3 ท่าน Universal Studios Japan", "จานที่ 4 จอแบ่งครึ่งตามสไตล์!\nทีมสายมันส์ 3 ท่าน ลุย USJ เต็มวัน!"),
        (1, "ส่วนทีมสายชิล 4 ท่าน นั่งรถไฟไปเที่ยวเมืองท่าโกเบ เดินย่านบ้านยุโรป Kitano Ijinkan", "ทีมสายชิล 4 ท่าน เที่ยวเมืองท่าโกเบ\nเดินย่านบ้านยุโรป Kitano Ijinkan"),
        (2, "ฟินกับเนื้อโกเบละลายในปากที่ซันโนมิยะ", "ฟินสุดๆ กับเนื้อโกเบลายหินอ่อน\nละลายในปากที่ย่านซันโนมิยะ!"),
        (3, "เดินชิมย่านไชน่าทาวน์ Nankinmachi", "เดินชิมของอร่อยโคมแดงสดใส\nย่านไชน่าทาวน์ Nankinmachi"),
        (4, "ชมวิวอ่าวสวยๆ ที่ Meriken Park และ Harborland", "ชมวิวอ่าวและหอคอยโกเบพอร์ต\nที่ Meriken Park & Harborland"),
        (5, "แล้วเย็นนี้มารวมตัวเม้าท์มอยพร้อมหน้ากันที่ Universal CityWalk", "เย็นนี้รวมตัวครบ 7 ท่านเม้าท์มอย\nที่ Universal CityWalk Osaka!"),
    ],
    "s05": [
        (0, "จานที่ 5 วาร์ปสู่เมืองเก่าเกียวโต เริ่มเช้าสดใสที่วัดน้ำใส Kiyomizu-dera", "จานที่ 5 วาร์ปสู่เกียวโตเมืองเก่า!\nเริ่มเช้าสดใสที่วัดน้ำใส Kiyomizu-dera"),
        (1, "ทานโซบะอร่อยๆ ที่ Otowa Saryo", "ทานโซบะและเทมปุระกรอบอร่อย\nที่ร้าน Otowa Saryo"),
        (2, "เดินเพลินสองข้างทางไม้เก่าที่ Sannenzaka และ Ninenzaka แวะจิบกาแฟสไตล์ทาทามิ", "เดินถนนไม้เก่า Sannenzaka & Ninenzaka\nแวะจิบกาแฟสไตล์เสื่อทาทามิ"),
        (3, "ถ่ายรูปมุมมหาชนเจดีย์ Yasaka", "ถ่ายรูปมุมมหาชนเจดีย์ Yasaka\nและแวะศาลเจ้ายาซากะ"),
        (4, "ตะลุยชิมของอร่อยตลาด Nishiki แวะช้อปที่ Takashimaya", "ตะลุยชิมของอร่อยตลาด Nishiki\nและแวะช้อปที่ Kyoto Takashimaya"),
        (5, "ยามเย็นเดินชิลโคมแดงย่าน Gion", "ยามเย็นเดินชิลโคมแดงบ้านไม้โบราณ\nย่านกิออน Hanamikoji"),
        (6, "ปิดท้ายมื้อค่ำสุดหรูด้วยข้าวหน้าเนื้อวากิวในกล่องจูบาโกะที่ Nikuju Hokusai", "ปิดท้ายมื้อค่ำข้าวหน้าเนื้อวากิว\nในกล่องจูบาโกะที่ Nikuju Hokusai!"),
    ],
    "s06": [
        (0, "จานที่ 6 ฉลองคริสต์มาสอีฟ เช้าไปชมวัด Byodo-in ต้นแบบเหรียญ 10 เยนที่เมืองอุจิ", "จานที่ 6 คริสต์มาสอีฟ! ชมวัด Byodo-in\nต้นแบบเหรียญ 10 เยนที่เมืองอุจิ"),
        (1, "ซดราเมนร้อนๆ ที่ Tanaka Kyu Shoten", "ซดราเมนซุปเข้มข้นร้อนๆ\nที่ Ramen Tanaka Kyu Shoten"),
        (2, "เดินถนนสายชาเขียว Byodo-in Omotesando จัดเต็มมัทฉะแท้ๆ", "เดินถนนสายชาเขียว Byodo-in Omotesando\nจัดเต็มมัทฉะแท้ๆ นากามูระโทคิจิ"),
        (3, "แวะชิมข้าวหน้าปลาไหลย่างร้านเก่าแก่ Nezameya", "แวะชิมข้าวหน้าปลาไหลย่างหอมๆ\nร้านเก่าแก่ Nezameya"),
        (4, "แล้วเดินลอดเสาโทริอิพันต้นที่ Fushimi Inari", "เดินลอดอุโมงค์เสาโทริอิสีแดงพันต้น\nที่ศาลเจ้า Fushimi Inari Taisha"),
        (5, "ค่ำนี้กลับโอซาก้าชมไฟโปรเจกชันสุดอลังการ OSAKA Hikari Renaissance", "ค่ำกลับโอซาก้าชมไฟโปรเจกชันสุดอลัง\nOSAKA Hikari Renaissance"),
        (6, "และไฟประดับถนนมิโดสุจิ", "เดินถ่ายรูปอุโมงค์ไฟประดับสวยๆ\nตลอดแนวถนนมิโดสุจิ"),
        (7, "ปิดท้ายมื้อค่ำที่ Genroku Sushi ต้นตำรับซูชิสายพาน", "ปิดท้ายมื้อค่ำคริสต์มาสอีฟ\nที่ Genroku Sushi ต้นตำรับซูชิสายพาน!"),
    ],
    "s07": [
        (0, "จานที่ 7 เมอร์รี่คริสต์มาสค่า ศาลเจ้าหัวสิงโตยักษ์ Namba Yasaka ช่วยกลืนความโชคร้าย", "จานที่ 7 เมอร์รี่คริสต์มาสค่า!\nให้หัวสิงโต Namba Yasaka กลืนความโชคร้าย"),
        (1, "แล้วตะลุยอาหารทะเลสดๆ ที่ตลาด Kuromon", "ตะลุยอาหารทะเลสดๆ ชิ้นโต\nที่ตลาด Kuromon Market"),
        (2, "เดินเล่นย่านเรโทร Shinsekai ถ่ายรูปคู่หอคอย Tsutenkaku และ Den Den Town", "เดินเล่นย่านเรโทร Shinsekai\nถ่ายรูปคู่หอคอย Tsutenkaku & Den Den Town"),
        (3, "บ่ายพักจิบกาแฟหอมๆ ย่านชินไซบาชิที่ LiLo Coffee Kissa", "บ่ายพักจิบกาแฟคั่วหอมๆ\nย่านชินไซบาชิที่ LiLo Coffee Kissa"),
        (4, "เย็นปิ้งย่างวากิวจัดเต็มที่ Yakiniku Rikimaru", "เย็นปิ้งย่างวากิวจัดเต็มสุดฟิน\nที่ Yakiniku Rikimaru Shinsaibashi"),
        (5, "แล้วเดินย่อยชมไฟประดับนัมบะคืนคริสต์มาสสุดโรแมนติก", "เดินย่อยชมไฟประดับนัมบะพาร์ค\nคืนคริสต์มาสสุดโรแมนติกค่า!"),
    ],
    "s08": [
        (0, "จานสุดท้าย 26 ธันวา เช้าเก็บตกของฝากตัวตึง ซาลาเปา 551 Horai และชีสเค้กเด้งดึ๋งคุณลุงริคุโร", "จานสุดท้าย 26 ธ.ค. เก็บตกของฝากตัวตึง\nซาลาเปา 551 Horai & ชีสเค้กเด้งดึ๋งลุงริคุโร"),
        (1, "เสร็จแล้วปิดทริปอย่างยิ่งใหญ่ด้วยคอร์สปูสุดฟินที่ Kani Doraku Dotonbori", "ปิดทริปอย่างยิ่งใหญ่ด้วยคอร์สปูสุดฟิน\nที่ Kani Doraku Dotonbori!"),
        (2, "ก่อนขึ้นรถบัสจากใต้ตึกโรงแรมตรงสู่สนามบินคันไซ บินกลับบ้านพร้อมความทรงจำและของฝากเต็มกระเป๋า", "ขึ้นรถบัสใต้ตึกโรงแรมตรงสู่คันไซ\nบินกลับบ้านพร้อมของฝากเต็มกระเป๋าค่า!"),
    ],
    "s09": [
        (0, "ครบทั้ง 8 วัน 7 คืน กิน เที่ยว ช้อป ครบทุกจาน", "ครบทั้ง 8 วัน 7 คืน\nกิน เที่ยว ช้อป ครบทุกจาน!"),
        (0, "ดูรายละเอียดโปรแกรมและแผนที่เพิ่มเติมได้ที่เว็บไซต์ CHEER Holidays แล้วเจอกันที่โอซาก้าค่า", "ดูโปรแกรมและแผนที่เต็มที่เว็บ CHEER Holidays\nแล้วเจอกันที่โอซาก้าค่า!"),
    ],
}


def load_api_key():
    for line in ENV_PATH.read_text().splitlines():
        line = line.strip()
        if line.startswith("GEMINI_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("GEMINI_API_KEY not found")


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)]
    ).decode().strip()
    return round(float(out), 3)


def pick_align_model(api_key: str) -> str:
    url = f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}&pageSize=100"
    with urllib.request.urlopen(url, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    models = [
        m["name"].replace("models/", "")
        for m in data.get("models", [])
        if "generateContent" in m.get("supportedGenerationMethods", [])
        and "tts" not in m["name"].lower()
        and "image" not in m["name"].lower()
        and "embedding" not in m["name"].lower()
    ]
    print("Available alignment models:", models[:12], flush=True)
    for pref in ["gemini-3.5-flash", "gemini-3.0-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"]:
        for m in models:
            if m == pref or m.startswith(pref):
                return m
    for m in models:
        if "flash" in m.lower():
            return m
    return models[0]


def align_scene(api_key: str, model: str, sid: str, mp3_path: Path, vo_dur: float, items: list):
    b64 = base64.b64encode(mp3_path.read_bytes()).decode("ascii")
    numbered = "\n".join(f"{i}: {phrase}" for i, (_, phrase, _) in enumerate(items))
    prompt = (
        f"Listen carefully to this Thai voiceover audio (total length {vo_dur:.2f} seconds). "
        f"Find the exact start_sec and end_sec (in seconds, as decimal numbers like 4.25) when each numbered segment is spoken in the audio. "
        f"Segments must be strictly increasing, cover from 0.0 to {vo_dur:.2f} with no gaps, and each start_sec must match the exact moment the narrator starts speaking that segment.\n\n"
        f"Segments:\n{numbered}\n\n"
        f"Return ONLY valid JSON: {{\"segments\": [{{\"index\": 0, \"start_sec\": 0.0, \"end_sec\": ...}}, ...]}}"
    )
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "contents": [{
            "parts": [
                {"inlineData": {"mimeType": "audio/mpeg", "data": b64}},
                {"text": prompt},
            ]
        }],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.0},
    }
    for attempt in range(4):
        req = urllib.request.Request(
            url, data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"}, method="POST"
        )
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            txt = data["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(txt)
            return parsed["segments"]
        except Exception as e:
            if attempt < 3:
                print(f"  [retry {attempt+1}] {sid}: {e}", flush=True)
                time.sleep(4)
            else:
                raise


def main():
    api_key = load_api_key()
    model = pick_align_model(api_key)
    print(f"Using alignment model: {model}", flush=True)
    timing_out = {"model": "gemini-3.8-flash-lite-tts", "voice": "Achernar", "aligned_by": model, "scenes": {}}

    for sid, items in SCENE_EXPECTATIONS.items():
        mp3_path = VO_DIR / f"{sid}.mp3"
        vo_dur = probe_duration(mp3_path)
        vo_offset = 1.25 if sid not in ("s00", "s09") else 0.35

        print(f"Aligning {sid}.mp3 ({vo_dur:.2f}s, {len(items)} segments)...", flush=True)
        segs = align_scene(api_key, model, sid, mp3_path, vo_dur, items)
        segs_by_idx = {int(s["index"]): s for s in segs}

        beat_records = []
        prev_start = 0.0
        for i, (photo_idx, phrase, caption) in enumerate(items):
            s = segs_by_idx.get(i, {})
            raw_start = float(s.get("start_sec", prev_start))
            raw_end = float(s.get("end_sec", vo_dur))
            if i == 0:
                raw_start = 0.0
            raw_start = max(prev_start + 0.1 if i > 0 else 0.0, min(raw_start, vo_dur - 0.3))
            if i == len(items) - 1:
                raw_end = vo_dur
            else:
                raw_end = max(raw_start + 0.3, min(raw_end, vo_dur))
            prev_start = raw_start

            b_start = round(vo_offset + raw_start, 3)
            b_end = round(vo_offset + raw_end, 3)
            beat_records.append({
                "id": f"{sid}_{i}",
                "photo_idx": photo_idx,
                "caption": caption,
                "start": b_start,
                "end": b_end,
                "duration": round(b_end - b_start, 3),
            })
            print(f"    [{i}] {raw_start:5.2f}s -> {raw_end:5.2f}s (scene {b_start:5.2f}s) | photo={photo_idx} | {caption.splitlines()[0]}")

        timing_out["scenes"][sid] = {
            "vo_start": vo_offset,
            "vo_duration": vo_dur,
            "beats": beat_records,
        }
        time.sleep(0.5)

    (VO_DIR / "beats_timing.json").write_text(json.dumps(timing_out, indent=2, ensure_ascii=False))
    print("Wrote exact aligned beats_timing.json!")


if __name__ == "__main__":
    main()
