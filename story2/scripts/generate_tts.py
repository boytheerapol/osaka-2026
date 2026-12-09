#!/usr/bin/env python3
"""Generate Thai voiceover WAV/MP3 files for all 10 scenes using Google AI Studio Gemini TTS (Achernar)."""
import base64
import json
import os
import struct
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

ENV_PATH = Path("/Users/boy/Developer/Projects/Travel/osaka-2026/story1/.env")
OUT_DIR = Path("/Users/boy/Developer/Projects/Travel/osaka-2026/story2/assets/audio/vo")
OUT_DIR.mkdir(parents=True, exist_ok=True)

STYLE_PROMPT = (
    "พากย์เสียงภาษาไทยด้วยน้ำเสียงน่ารัก สดใส ขี้เล่น มีอารมณ์ขัน "
    "เหมือนมาสคอตเชฟการ์ตูนญี่ปุ่นกำลังเล่าโปรแกรมทัวร์ให้ลูกค้าฟังอย่างสนุกสนาน "
    "พูดชัดถ้อยชัดคำ จังหวะกระชับเป็นธรรมชาติ ไม่เร็วเกินไป:\n\n"
)

SCENES = [
    ("s00", "ติ๊ง! ยินดีต้อนรับสู่สายพานทริปพิเศษของ CHEER Holidays ค่า! 19 ถึง 26 ธันวาคม 2026 นี้ น้องทาโกะจะเสิร์ฟโอซาก้า เกียวโต นารา อุจิ ครบ 8 จานเด็ด ให้ทั้ง 7 ท่านแบบฟินพุงกางเลย!"),
    ("s01", "จานแรก 19 ธันวา! บินตรงจากดอนเมืองถึงสนามบินคันไซ ต่อรถบัสหน้าโรงแรม RESPIRE อุเมดะแบบชิลๆ ไม่ต้องลากกระเป๋าไกล แล้วประเดิมมื้อแรกด้วยสึเคเมนซุปเข้มข้นที่ Kyoto Menya Takei เส้นหนึบสะใจ!"),
    ("s02", "จานที่ 2 ไปทักทายน้องกวางที่ Nara Park ระวังโดนโค้งทวงขนมนะ! แวะไหว้พระใหญ่ที่วัด Todai-ji แล้วเติมพลังหมูทอดกรอบๆ ที่ Tonkatsu Ganko บ่ายกลับมาช้อปเพลินที่ Nintendo OSAKA และ Pokémon Center เย็นขึ้นชมวิวพระอาทิตย์ตกสุดปังที่ Umeda Sky Building เดินตลาดคริสต์มาสไฟสวยๆ แล้วปิดท้ายด้วยซูชิสดๆ จากฮอกไกโดที่ Hakodate Kantaro!"),
    ("s03", "จานที่ 3 เช็กอินความอลังการที่ปราสาทโอซาก้า แล้วจัดหนักชาบูพรีเมียมที่ Kinno Buta ช้อปปิ้งยาวๆ ย่าน Shinsaibashi ตกเย็นเดินเล่น Dotonbori กับซอยโบราณ Hozenji อ๊ะๆ รอบนี้ป้ายกูลิโกะปิดปรับปรุงชั่วคราว แต่ไม่ต้องห่วง พี่ปูยักษ์ Kani Doraku ยังโบกก้ามต้อนรับเหมือนเดิม! ปิดคืนนี้ด้วยราเมนข้อสอบ Ichiran ร้อนๆ ค่า"),
    ("s04", "จานที่ 4 พิเศษสุดๆ จอแบ่งครึ่งตามสไตล์! ทีมสายมันส์ 3 ท่านพุ่งตรงไปปล่อยพลังเต็มวัน ที่ Universal Studios Japan! ส่วนทีมสายชิล 4 ท่าน นั่งรถไฟไปเที่ยวเมืองท่าโกเบ เดินย่านบ้านยุโรป Kitano Ijinkan ฟินกับเนื้อโกเบละลายในปากที่ซันโนมิยะ เดินชิมย่านไชน่าทาวน์ Nankinmachi ชมวิวอ่าวสวยๆ ที่ Meriken Park และ Harborland แล้วเย็นนี้มารวมตัวเม้าท์มอยพร้อมหน้ากันที่ Universal CityWalk!"),
    ("s05", "จานที่ 5 วาร์ปสู่เมืองเก่าเกียวโต! เริ่มเช้าสดใสที่วัดน้ำใส Kiyomizu-dera ทานโซบะอร่อยๆ ที่ Otowa Saryo เดินเพลินสองข้างทางไม้เก่าที่ Sannenzaka และ Ninenzaka แวะจิบกาแฟสไตล์ทาทามิ ถ่ายรูปมุมมหาชนเจดีย์ Yasaka ตะลุยชิมของอร่อยตลาด Nishiki แวะช้อปที่ Takashimaya ยามเย็นเดินชิลโคมแดงย่าน Gion ปิดท้ายมื้อค่ำสุดหรูด้วยข้าวหน้าเนื้อวากิวในกล่องจูบาโกะที่ Nikuju Hokusai!"),
    ("s06", "จานที่ 6 ฉลองคริสต์มาสอีฟกันแบบจุกๆ! เช้าไปชมวัด Byodo-in ต้นแบบเหรียญ 10 เยนที่เมืองอุจิ ซดราเมนร้อนๆ ที่ Tanaka Kyu Shoten เดินถนนสายชาเขียว Byodo-in Omotesando จัดเต็มมัทฉะแท้ๆ แวะชิมข้าวหน้าปลาไหลย่างร้านเก่าแก่ Nezameya แล้วเดินลอดเสาโทริอิพันต้นที่ Fushimi Inari ค่ำนี้กลับโอซาก้าชมไฟโปรเจกชันสุดอลังการ OSAKA Hikari Renaissance และไฟประดับถนนมิโดสุจิ ปิดท้ายมื้อค่ำที่ Genroku Sushi ต้นตำรับซูชิสายพาน!"),
    ("s07", "จานที่ 7 เมอร์รี่คริสต์มาสค่า! เริ่มเช้าวันคริสต์มาสด้วยการไปให้ศาลเจ้าหัวสิงโตยักษ์ Namba Yasaka ช่วยกลืนความโชคร้าย แล้วตะลุยอาหารทะเลสดๆ ที่ตลาด Kuromon เดินเล่นย่านเรโทร Shinsekai ถ่ายรูปคู่หอคอย Tsutenkaku และ Den Den Town บ่ายพักจิบกาแฟหอมๆ ย่านชินไซบาชิที่ LiLo Coffee Kissa เย็นปิ้งย่างวากิวจัดเต็มที่ Yakiniku Rikimaru แล้วเดินย่อยชมไฟประดับนัมบะคืนคริสต์มาสสุดโรแมนติก!"),
    ("s08", "จานสุดท้าย 26 ธันวา! เช้าเก็บตกของฝากตัวตึง ซาลาเปา 551 Horai และชีสเค้กเด้งดึ๋งคุณลุงริคุโร เสร็จแล้วปิดทริปอย่างยิ่งใหญ่ด้วยคอร์สปูสุดฟินที่ Kani Doraku Dotonbori ก่อนขึ้นรถบัสจากใต้ตึกโรงแรมตรงสู่สนามบินคันไซ บินกลับบ้านพร้อมความทรงจำและของฝากเต็มกระเป๋าเลยค่า!"),
    ("s09", "ครบทั้ง 8 วัน 7 คืน กิน เที่ยว ช้อป ครบทุกจาน! ดูรายละเอียดโปรแกรมและแผนที่เพิ่มเติมได้ที่เว็บไซต์ CHEER Holidays นะคะ แล้วเจอกันที่โอซาก้าค่า!"),
]


def load_api_key():
    for line in ENV_PATH.read_text().splitlines():
        line = line.strip()
        if line.startswith("GEMINI_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("GEMINI_API_KEY not found in .env")


def pick_tts_model(api_key: str) -> str:
    url = f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}&pageSize=100"
    req = urllib.request.Request(url)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    tts_models = [
        m["name"].replace("models/", "")
        for m in data.get("models", [])
        if "tts" in m["name"].lower()
    ]
    print("Available TTS models:", tts_models)
    # Prefer flash-lite-tts / 3.x flash tts / 2.5 flash tts
    preferred_order = [
        "gemini-3.8-flash-lite-tts",
        "gemini-3.1-flash-tts-preview",
        "gemini-2.5-flash-preview-tts",
        "gemini-2.5-flash-tts",
    ]
    for p in preferred_order:
        if p in tts_models:
            return p
    for m in tts_models:
        if "flash" in m:
            return m
    if tts_models:
        return tts_models[0]
    return "gemini-2.5-flash-preview-tts"


def pcm_to_wav(pcm_bytes: bytes, out_wav: Path, sample_rate: int = 24000, channels: int = 1, bits: int = 16):
    byte_rate = sample_rate * channels * bits // 8
    block_align = channels * bits // 8
    data_size = len(pcm_bytes)
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI",
        b"RIFF",
        36 + data_size,
        b"WAVE",
        b"fmt ",
        16,
        1,
        channels,
        sample_rate,
        byte_rate,
        block_align,
        bits,
        b"data",
        data_size,
    )
    out_wav.write_bytes(header + pcm_bytes)


def synthesize(api_key: str, model: str, text: str, out_mp3: Path):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {
                        "voiceName": "Achernar"
                    }
                }
            },
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    part = data["candidates"][0]["content"]["parts"][0]
    inline = part["inlineData"]
    mime = inline.get("mimeType", "audio/L16;rate=24000")
    raw = base64.b64decode(inline["data"])

    tmp_wav = out_mp3.with_suffix(".raw.wav")
    if "wav" in mime.lower():
        tmp_wav.write_bytes(raw)
    else:
        rate = 24000
        if "rate=" in mime:
            try:
                rate = int(mime.split("rate=")[1].split(";")[0])
            except Exception:
                pass
        pcm_to_wav(raw, tmp_wav, sample_rate=rate)

    # Trim leading/trailing silence slightly, resample to 48kHz, normalize loudness to -16 LUFS, export mp3
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(tmp_wav),
            "-af", "silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB,loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar", "48000", "-ac", "1", "-b:a", "192k",
            str(out_mp3),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    tmp_wav.unlink(missing_ok=True)


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)]
    ).decode().strip()
    return round(float(out), 3)


def main():
    api_key = load_api_key()
    model = pick_tts_model(api_key)
    print(f"Using TTS model: {model} (voice: Achernar)")
    durations = {}
    for sid, text in SCENES:
        out_mp3 = OUT_DIR / f"{sid}.mp3"
        if out_mp3.exists() and out_mp3.stat().st_size > 10000 and "--force" not in sys.argv:
            dur = probe_duration(out_mp3)
            print(f"  [skip] {sid}.mp3 ({dur}s)")
            durations[sid] = dur
            continue
        print(f"  [gen ] {sid}.mp3 ...")
        synthesize(api_key, model, text, out_mp3)
        dur = probe_duration(out_mp3)
        print(f"  [done] {sid}.mp3 -> {dur}s")
        durations[sid] = dur

    meta = {"model": model, "voice": "Achernar", "durations": durations, "total_vo_seconds": round(sum(durations.values()), 3)}
    (OUT_DIR / "durations.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False))
    print("Total VO duration:", meta["total_vo_seconds"], "s")


if __name__ == "__main__":
    main()
