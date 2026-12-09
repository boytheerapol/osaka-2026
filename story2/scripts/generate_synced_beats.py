#!/usr/bin/env python3
"""Generate atomic beat-by-beat Achernar TTS audio so every Polaroid, caption, and voiceover
starts and ends at the EXACT same millisecond (zero drift)."""
import base64
import json
import struct
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ENV_PATH = Path("/Users/boy/Developer/Projects/Travel/osaka-2026/story1/.env")
VO_DIR = Path("/Users/boy/Developer/Projects/Travel/osaka-2026/story2/assets/audio/vo")
BEATS_DIR = VO_DIR / "beats"
BEATS_DIR.mkdir(parents=True, exist_ok=True)

MODEL = "gemini-3.8-flash-lite-tts"
VOICE = "Achernar"
BREATH_GAP = 0.22  # natural pause between stops in seconds

# Each beat = (beat_id, photo_index_or_None, caption_2lines, spoken_thai_script)
SCENE_BEATS = {
    "s00": [
        ("s00_0", 0, "ติ๊ง! ยินดีต้อนรับสู่สายพานทริปพิเศษ\nของ CHEER Holidays ค่า!",
         "ติ๊ง! ยินดีต้อนรับสู่สายพานทริปพิเศษของ CHEER Holidays ค่า!"),
        ("s00_1", 0, "19–26 ธ.ค. 2026 น้องทาโกะเสิร์ฟครบ 8 จาน\nโอซาก้า เกียวโต นารา อุจิ ฟินพุงกางทั้ง 7 ท่าน!",
         "19 ถึง 26 ธันวาคม 2026 นี้ น้องทาโกะจะเสิร์ฟโอซาก้า เกียวโต นารา อุจิ ครบ 8 จานเด็ด ให้ทั้ง 7 ท่านแบบฟินพุงกางเลย!"),
    ],
    "s01": [
        ("s01_0", 0, "จานแรก 19 ธ.ค. บินตรงถึงสนามบินคันไซ\nต่อรถบัสจอดหน้าโรงแรม RESPIRE อุเมดะแบบชิลๆ",
         "จานแรก 19 ธันวา! บินตรงจากดอนเมืองถึงสนามบินคันไซ ต่อรถบัสจอดหน้าโรงแรม RESPIRE อุเมดะแบบชิลๆ ไม่ต้องลากกระเป๋าไกล"),
        ("s01_1", 1, "ประเดิมมื้อแรกด้วยสึเคเมนซุปเข้มข้น\nKyoto Menya Takei เส้นหนึบสะใจ!",
         "แล้วประเดิมมื้อแรกด้วยสึเคเมนซุปเข้มข้นที่ Kyoto Menya Takei เส้นหนึบสะใจ!"),
    ],
    "s02": [
        ("s02_0", 0, "จานที่ 2 ทักทายน้องกวางที่ Nara Park\nระวังโดนโค้งทวงเซ็มเบ้นะ!",
         "จานที่ 2 ไปทักทายน้องกวางที่ Nara Park ระวังโดนโค้งทวงขนมเซ็มเบ้นะ!"),
        ("s02_1", 1, "แวะไหว้พระใหญ่ไดบุตสึสุดอลังการ\nที่วัด Todai-ji",
         "แวะไหว้พระใหญ่ไดบุตสึสุดอลังการที่วัด Todai-ji"),
        ("s02_2", 2, "เติมพลังหมูทอดกรอบนอกนุ่มใน\nที่ Tonkatsu Ganko Nara",
         "แล้วเติมพลังหมูทอดกรอบนอกนุ่มในที่ Tonkatsu Ganko Nara"),
        ("s02_3", 3, "บ่ายกลับมาช้อปเพลินที่ Nintendo OSAKA\nและ Pokémon Center",
         "บ่ายกลับมาช้อปเพลินที่ Nintendo OSAKA และ Pokémon Center"),
        ("s02_4", 4, "เย็นขึ้นชมวิวพระอาทิตย์ตกสุดปัง\nที่ Umeda Sky Building",
         "เย็นขึ้นชมวิวพระอาทิตย์ตกสุดปังที่ Umeda Sky Building"),
        ("s02_5", 5, "เดินเล่นตลาดคริสต์มาส Umeda Sky\nชมต้นคริสต์มาสยักษ์ไฟสวยๆ",
         "เดินเล่นตลาดคริสต์มาส Umeda Sky ชมต้นคริสต์มาสยักษ์ไฟสวยๆ"),
        ("s02_6", 6, "ปิดท้ายด้วยซูชิสดๆ จากฮอกไกโด\nที่ Hakodate Kantaro!",
         "แล้วปิดท้ายด้วยซูชิสดๆ จากฮอกไกโดที่ Hakodate Kantaro!"),
    ],
    "s03": [
        ("s03_0", 0, "จานที่ 3 เช็กอินความอลังการ\nที่ปราสาทโอซาก้า Osaka Castle",
         "จานที่ 3 เช็กอินความอลังการที่ปราสาทโอซาก้า"),
        ("s03_1", 1, "จัดหนักมื้อเที่ยงชาบูพรีเมียม\nที่ Kinno Buta PREMIUM Shinsaibashi",
         "แล้วจัดหนักมื้อเที่ยงชาบูพรีเมียมที่ Kinno Buta"),
        ("s03_2", 2, "ช้อปปิ้งเพลินๆ ยาวๆ ตลอดสาย\nย่าน Shinsaibashi-suji",
         "ต่อด้วยช้อปปิ้งเพลินๆ ยาวๆ ย่าน Shinsaibashi"),
        ("s03_3", 3, "ตกเย็นเดิน Dotonbori! ป้ายกูลิโกะปิดซ่อม\nแต่พี่ปูยักษ์ Kani Doraku โบกก้ามรออยู่!",
         "ตกเย็นเดินเล่น Dotonbori กับซอยโบราณ Hozenji อ๊ะๆ รอบนี้ป้ายกูลิโกะปิดปรับปรุงชั่วคราว แต่ไม่ต้องห่วง พี่ปูยักษ์ Kani Doraku ยังโบกก้ามต้อนรับเหมือนเดิม!"),
        ("s03_4", 4, "ปิดคืนนี้ด้วยราเมนข้อสอบร้อนๆ\nที่ Ichiran Ramen Dotonbori ค่า",
         "ปิดคืนนี้ด้วยราเมนข้อสอบ Ichiran ร้อนๆ ค่า"),
    ],
    "s04": [
        ("s04_0", 0, "จานที่ 4 จอแบ่งครึ่งตามสไตล์!\nทีมสายมันส์ 3 ท่าน ลุย USJ เต็มวัน!",
         "จานที่ 4 พิเศษสุดๆ จอแบ่งครึ่งตามสไตล์! ทีมสายมันส์ 3 ท่านพุ่งตรงไปปล่อยพลังเต็มวันที่ Universal Studios Japan!"),
        ("s04_1", 1, "ทีมสายชิล 4 ท่าน เที่ยวเมืองท่าโกเบ\nเดินย่านบ้านยุโรป Kitano Ijinkan",
         "ส่วนทีมสายชิล 4 ท่าน นั่งรถไฟไปเที่ยวเมืองท่าโกเบ เดินย่านบ้านยุโรป Kitano Ijinkan"),
        ("s04_2", 2, "ฟินสุดๆ กับเนื้อโกเบลายหินอ่อน\nละลายในปากที่ย่านซันโนมิยะ!",
         "ฟินกับเนื้อโกเบละลายในปากที่ย่านซันโนมิยะ"),
        ("s04_3", 3, "เดินชิมของอร่อยโคมแดงสดใส\nย่านไชน่าทาวน์ Nankinmachi",
         "เดินชิมย่านไชน่าทาวน์ Nankinmachi"),
        ("s04_4", 4, "ชมวิวอ่าวและหอคอยโกเบพอร์ต\nที่ Meriken Park & Harborland",
         "ชมวิวอ่าวสวยๆ ที่ Meriken Park และ Harborland"),
        ("s04_5", 5, "เย็นนี้รวมตัวครบ 7 ท่านเม้าท์มอย\nที่ Universal CityWalk Osaka!",
         "แล้วเย็นนี้มารวมตัวเม้าท์มอยพร้อมหน้ากันครบ 7 ท่านที่ Universal CityWalk!"),
    ],
    "s05": [
        ("s05_0", 0, "จานที่ 5 วาร์ปสู่เกียวโตเมืองเก่า!\nเริ่มเช้าสดใสที่วัดน้ำใส Kiyomizu-dera",
         "จานที่ 5 วาร์ปสู่เมืองเก่าเกียวโต! เริ่มเช้าสดใสที่วัดน้ำใส Kiyomizu-dera"),
        ("s05_1", 1, "ทานโซบะและเทมปุระกรอบอร่อย\nที่ร้าน Otowa Saryo",
         "ทานโซบะอร่อยๆ ที่ Otowa Saryo"),
        ("s05_2", 2, "เดินถนนไม้เก่า Sannenzaka & Ninenzaka\nแวะจิบกาแฟสไตล์เสื่อทาทามิ",
         "เดินเพลินสองข้างทางไม้เก่าที่ Sannenzaka และ Ninenzaka แวะจิบกาแฟสไตล์ทาทามิ"),
        ("s05_3", 3, "ถ่ายรูปมุมมหาชนเจดีย์ Yasaka\nและแวะศาลเจ้ายาซากะ",
         "ถ่ายรูปมุมมหาชนเจดีย์ Yasaka และศาลเจ้ายาซากะ"),
        ("s05_4", 4, "ตะลุยชิมของอร่อยตลาด Nishiki\nและแวะช้อปที่ Kyoto Takashimaya",
         "ตะลุยชิมของอร่อยตลาด Nishiki แล้วแวะช้อปที่ Takashimaya"),
        ("s05_5", 5, "ยามเย็นเดินชิลโคมแดงบ้านไม้โบราณ\nย่านกิออน Hanamikoji",
         "ยามเย็นเดินชิลโคมแดงย่าน Gion"),
        ("s05_6", 6, "ปิดท้ายมื้อค่ำข้าวหน้าเนื้อวากิว\nในกล่องจูบาโกะที่ Nikuju Hokusai!",
         "ปิดท้ายมื้อค่ำสุดหรูด้วยข้าวหน้าเนื้อวากิวในกล่องจูบาโกะที่ Nikuju Hokusai!"),
    ],
    "s06": [
        ("s06_0", 0, "จานที่ 6 คริสต์มาสอีฟ! ชมวัด Byodo-in\nต้นแบบเหรียญ 10 เยนที่เมืองอุจิ",
         "จานที่ 6 ฉลองคริสต์มาสอีฟกันแบบจุกๆ! เช้าไปชมวัด Byodo-in ต้นแบบเหรียญ 10 เยนที่เมืองอุจิ"),
        ("s06_1", 1, "ซดราเมนซุปเข้มข้นร้อนๆ\nที่ Ramen Tanaka Kyu Shoten",
         "ซดราเมนร้อนๆ ที่ Tanaka Kyu Shoten"),
        ("s06_2", 2, "เดินถนนสายชาเขียว Byodo-in Omotesando\nจัดเต็มมัทฉะแท้ๆ นากามูระโทคิจิ",
         "เดินถนนสายชาเขียว Byodo-in Omotesando จัดเต็มมัทฉะแท้ๆ"),
        ("s06_3", 3, "แวะชิมข้าวหน้าปลาไหลย่างหอมๆ\nร้านเก่าแก่ Nezameya",
         "แวะชิมข้าวหน้าปลาไหลย่างร้านเก่าแก่ Nezameya"),
        ("s06_4", 4, "เดินลอดอุโมงค์เสาโทริอิสีแดงพันต้น\nที่ศาลเจ้า Fushimi Inari Taisha",
         "แล้วเดินลอดเสาโทริอิพันต้นที่ Fushimi Inari"),
        ("s06_5", 5, "ค่ำกลับโอซาก้าชมไฟโปรเจกชันสุดอลัง\nOSAKA Hikari Renaissance",
         "ค่ำนี้กลับโอซาก้าชมไฟโปรเจกชันสุดอลังการ OSAKA Hikari Renaissance"),
        ("s06_6", 6, "เดินถ่ายรูปอุโมงค์ไฟประดับสวยๆ\nตลอดแนวถนนมิโดสุจิ",
         "และชมไฟประดับถนนมิโดสุจิ"),
        ("s06_7", 7, "ปิดท้ายมื้อค่ำคริสต์มาสอีฟ\nที่ Genroku Sushi ต้นตำรับซูชิสายพาน!",
         "ปิดท้ายมื้อค่ำที่ Genroku Sushi ต้นตำรับซูชิสายพาน!"),
    ],
    "s07": [
        ("s07_0", 0, "จานที่ 7 เมอร์รี่คริสต์มาสค่า!\nให้หัวสิงโต Namba Yasaka กลืนความโชคร้าย",
         "จานที่ 7 เมอร์รี่คริสต์มาสค่า! เริ่มเช้าวันคริสต์มาสด้วยการไปให้ศาลเจ้าหัวสิงโตยักษ์ Namba Yasaka ช่วยกลืนความโชคร้าย"),
        ("s07_1", 1, "ตะลุยอาหารทะเลสดๆ ชิ้นโต\nที่ตลาด Kuromon Market",
         "แล้วตะลุยอาหารทะเลสดๆ ที่ตลาด Kuromon"),
        ("s07_2", 2, "เดินเล่นย่านเรโทร Shinsekai\nถ่ายรูปคู่หอคอย Tsutenkaku & Den Den Town",
         "เดินเล่นย่านเรโทร Shinsekai ถ่ายรูปคู่หอคอย Tsutenkaku และ Den Den Town"),
        ("s07_3", 3, "บ่ายพักจิบกาแฟคั่วหอมๆ\nย่านชินไซบาชิที่ LiLo Coffee Kissa",
         "บ่ายพักจิบกาแฟหอมๆ ย่านชินไซบาชิที่ LiLo Coffee Kissa"),
        ("s07_4", 4, "เย็นปิ้งย่างวากิวจัดเต็มสุดฟิน\nที่ Yakiniku Rikimaru Shinsaibashi",
         "เย็นปิ้งย่างวากิวจัดเต็มที่ Yakiniku Rikimaru"),
        ("s07_5", 5, "เดินย่อยชมไฟประดับนัมบะพาร์ค\nคืนคริสต์มาสสุดโรแมนติกค่า!",
         "แล้วเดินย่อยชมไฟประดับนัมบะคืนคริสต์มาสสุดโรแมนติก!"),
    ],
    "s08": [
        ("s08_0", 0, "จานสุดท้าย 26 ธ.ค. เก็บตกของฝากตัวตึง\nซาลาเปา 551 Horai & ชีสเค้กเด้งดึ๋งลุงริคุโร",
         "จานสุดท้าย 26 ธันวา! เช้าเก็บตกของฝากตัวตึง ซาลาเปา 551 Horai และชีสเค้กเด้งดึ๋งคุณลุงริคุโร"),
        ("s08_1", 1, "ปิดทริปอย่างยิ่งใหญ่ด้วยคอร์สปูสุดฟิน\nที่ Kani Doraku Dotonbori!",
         "เสร็จแล้วปิดทริปอย่างยิ่งใหญ่ด้วยคอร์สปูสุดฟินที่ Kani Doraku Dotonbori"),
        ("s08_2", 2, "ขึ้นรถบัสใต้ตึกโรงแรมตรงสู่คันไซ\nบินกลับบ้านพร้อมของฝากเต็มกระเป๋าค่า!",
         "ก่อนขึ้นรถบัสจากใต้ตึกโรงแรมตรงสู่สนามบินคันไซ บินกลับบ้านพร้อมความทรงจำและของฝากเต็มกระเป๋าเลยค่า!"),
    ],
    "s09": [
        ("s09_0", 0, "ครบทั้ง 8 วัน 7 คืน\nกิน เที่ยว ช้อป ครบทุกจาน!",
         "ครบทั้ง 8 วัน 7 คืน กิน เที่ยว ช้อป ครบทุกจาน!"),
        ("s09_1", 0, "ดูโปรแกรมและแผนที่เต็มที่เว็บ CHEER Holidays\nแล้วเจอกันที่โอซาก้าค่า!",
         "ดูรายละเอียดโปรแกรมและแผนที่เพิ่มเติมได้ที่เว็บไซต์ CHEER Holidays นะคะ แล้วเจอกันที่โอซาก้าค่า!"),
    ],
}


def load_api_key():
    for line in ENV_PATH.read_text().splitlines():
        line = line.strip()
        if line.startswith("GEMINI_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("GEMINI_API_KEY not found")


def pcm_to_wav(pcm_bytes: bytes, out_wav: Path, sample_rate: int = 24000):
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI",
        b"RIFF", 36 + len(pcm_bytes), b"WAVE", b"fmt ", 16, 1, 1,
        sample_rate, sample_rate * 2, 2, 16, b"data", len(pcm_bytes)
    )
    out_wav.write_bytes(header + pcm_bytes)


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)]
    ).decode().strip()
    return round(float(out), 3)


def synth_one(api_key: str, beat_id: str, text: str, force: bool = False):
    out_wav = BEATS_DIR / f"{beat_id}.wav"
    if out_wav.exists() and out_wav.stat().st_size > 8000 and not force:
        return beat_id, probe_duration(out_wav), "skip"

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={api_key}"
    payload = {
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}},
        },
    }
    data = None
    for attempt in range(6):
        req = urllib.request.Request(
            url, data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"}, method="POST"
        )
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            break
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503) and attempt < 5:
                wait = 6 * (attempt + 1)
                print(f"  [retry {attempt+1}] {beat_id} HTTP {e.code}, waiting {wait}s...", flush=True)
                time.sleep(wait)
            else:
                raise

    inline = data["candidates"][0]["content"]["parts"][0]["inlineData"]
    mime = inline.get("mimeType", "audio/L16;rate=24000")
    raw = base64.b64decode(inline["data"])
    tmp = BEATS_DIR / f"{beat_id}.raw.wav"
    if "wav" in mime.lower():
        tmp.write_bytes(raw)
    else:
        rate = 24000
        if "rate=" in mime:
            try:
                rate = int(mime.split("rate=")[1].split(";")[0])
            except Exception:
                pass
        pcm_to_wav(raw, tmp, sample_rate=rate)

    # Trim dead leading/trailing silence tightly so start/end timestamps are razor-accurate!
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(tmp),
            "-af", "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
            str(out_wav),
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )
    tmp.unlink(missing_ok=True)
    return beat_id, probe_duration(out_wav), "gen"


def make_silence(dur_s: float, path: Path):
    subprocess.run(
        ["ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=mono", "-t", f"{dur_s:.3f}",
         "-c:a", "pcm_s16le", str(path)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )


def main():
    api_key = load_api_key()
    force = "--force" in sys.argv
    tasks = []
    for sid, beats in SCENE_BEATS.items():
        for bid, _, _, text in beats:
            tasks.append((bid, text))

    print(f"Synthesizing {len(tasks)} atomic beats with {MODEL} ({VOICE})...", flush=True)
    beat_durs = {}
    for bid, text in tasks:
        bid, dur, status = synth_one(api_key, bid, text, force)
        beat_durs[bid] = dur
        print(f"  [{status}] {bid}: {dur:.2f}s", flush=True)
        if status == "gen":
            time.sleep(1.5)

    # Assemble per-scene MP3s with exact 0.22s breath gaps and record exact timestamps!
    sil_wav = BEATS_DIR / "_gap.wav"
    make_silence(BREATH_GAP, sil_wav)

    timing_out = {"model": MODEL, "voice": VOICE, "breath_gap": BREATH_GAP, "scenes": {}}
    durations_out = {}

    for sid, beats in SCENE_BEATS.items():
        # In Day scenes (s01..s08), conveyor bridge opens at 0.0..1.25s, so VO starts at 1.25s!
        # In Intro/Outro (s00, s09), VO starts at 0.35s!
        vo_offset = 1.25 if sid not in ("s00", "s09") else 0.35
        concat_list = BEATS_DIR / f"_concat_{sid}.txt"
        lines = []
        cursor_vo = 0.0
        beat_records = []

        for idx, (bid, photo_idx, caption, text) in enumerate(beats):
            dur = beat_durs[bid]
            wav_p = BEATS_DIR / f"{bid}.wav"
            lines.append(f"file '{wav_p.resolve()}'")
            b_start = round(vo_offset + cursor_vo, 3)
            b_end = round(vo_offset + cursor_vo + dur, 3)
            beat_records.append({
                "id": bid,
                "photo_idx": photo_idx,
                "caption": caption,
                "start": b_start,
                "end": b_end,
                "duration": dur,
            })
            cursor_vo += dur
            if idx < len(beats) - 1:
                lines.append(f"file '{sil_wav.resolve()}'")
                cursor_vo += BREATH_GAP

        concat_list.write_text("\n".join(lines) + "\n")
        out_mp3 = VO_DIR / f"{sid}.mp3"
        subprocess.run(
            ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list),
             "-ar", "48000", "-ac", "1", "-b:a", "192k", str(out_mp3)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
        )
        concat_list.unlink(missing_ok=True)

        vo_total = probe_duration(out_mp3)
        durations_out[sid] = vo_total
        timing_out["scenes"][sid] = {
            "vo_start": vo_offset,
            "vo_duration": vo_total,
            "beats": beat_records,
        }
        print(f"Assembled {sid}.mp3 -> {vo_total:.2f}s ({len(beat_records)} exact beats, starts at {vo_offset}s)")

    sil_wav.unlink(missing_ok=True)
    total_vo = round(sum(durations_out.values()), 3)
    (VO_DIR / "beats_timing.json").write_text(json.dumps(timing_out, indent=2, ensure_ascii=False))
    (VO_DIR / "durations.json").write_text(
        json.dumps({"model": MODEL, "voice": VOICE, "durations": durations_out, "total_vo_seconds": total_vo}, indent=2, ensure_ascii=False)
    )
    print(f"DONE! Total VO across all 48 beats: {total_vo:.2f}s")


if __name__ == "__main__":
    main()
