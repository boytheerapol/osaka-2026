#!/usr/bin/env python3
"""Generate warm, production-grade Japanese marimba/pizzicato stereo BGM and crisp cartoon SFX."""
import math
import random
import struct
import subprocess
import wave
from pathlib import Path

BASE = Path("/Users/boy/Developer/Projects/Travel/osaka-2026/story2/assets/audio")
BGM_DIR = BASE / "bgm"
SFX_DIR = BASE / "sfx"
BGM_DIR.mkdir(parents=True, exist_ok=True)
SFX_DIR.mkdir(parents=True, exist_ok=True)

SR = 44100


def write_wav(path: Path, samples_l, samples_r=None):
    n = len(samples_l)
    if samples_r is None:
        samples_r = samples_l
    with wave.open(str(path), "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray(n * 4)
        for i in range(n):
            l = max(-0.98, min(0.98, samples_l[i]))
            r = max(-0.98, min(0.98, samples_r[i]))
            struct.pack_into("<hh", buf, i * 4, int(l * 32767), int(r * 32767))
        wf.writeframes(buf)


def to_mp3(wav_path: Path, mp3_path: Path, lufs: float = -18.0):
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(wav_path),
            "-af", f"loudnorm=I={lufs}:TP=-1.5:LRA=11",
            "-ar", "48000", "-ac", "2", "-b:a", "192k",
            str(mp3_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    wav_path.unlink(missing_ok=True)


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def add_marimba(buf_l, buf_r, start_s: float, midi: float, dur_s: float, amp: float = 0.22, pan: float = 0.0):
    freq = midi_to_hz(midi)
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    g_l = amp * math.cos((pan + 1.0) * math.pi * 0.25)
    g_r = amp * math.sin((pan + 1.0) * math.pi * 0.25)
    for i in range(n):
        idx = i0 + i
        if idx >= len(buf_l):
            break
        t = i / SR
        # Warm wooden marimba envelope + gentle 4th harmonic overtone
        env = (1.0 - math.exp(-t * 140.0)) * math.exp(-t * 7.5)
        s = (
            math.sin(2.0 * math.pi * freq * t) * 0.80
            + math.sin(2.0 * math.pi * freq * 3.98 * t) * 0.16 * math.exp(-t * 22.0)
            + math.sin(2.0 * math.pi * freq * 2.0 * t) * 0.08 * math.exp(-t * 12.0)
        ) * env
        buf_l[idx] += s * g_l
        buf_r[idx] += s * g_r


def add_bass(buf_l, buf_r, start_s: float, midi: float, dur_s: float, amp: float = 0.22):
    freq = midi_to_hz(midi)
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    for i in range(n):
        idx = i0 + i
        if idx >= len(buf_l):
            break
        t = i / SR
        env = (1.0 - math.exp(-t * 60.0)) * math.exp(-t * 3.2)
        s = (math.sin(2.0 * math.pi * freq * t) * 0.85 + math.sin(4.0 * math.pi * freq * t) * 0.15) * env * amp
        buf_l[idx] += s
        buf_r[idx] += s


def add_pad_chord(buf_l, buf_r, start_s: float, midis, dur_s: float, amp: float = 0.06):
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    freqs = [midi_to_hz(m) for m in midis]
    for i in range(n):
        idx = i0 + i
        if idx >= len(buf_l):
            break
        t = i / SR
        atk = min(1.0, t / 0.18)
        rel = min(1.0, (dur_s - t) / 0.25)
        env = atk * max(0.0, rel) * amp
        s = sum(math.sin(2.0 * math.pi * f * t) for f in freqs) / len(freqs)
        buf_l[idx] += s * env * 0.95
        buf_r[idx] += s * env * 1.05


def add_shaker(buf_l, buf_r, start_s: float, amp: float = 0.035, pan: float = 0.2):
    i0 = int(start_s * SR)
    n = int(0.045 * SR)
    rng = random.Random(int(start_s * 1000))
    g_l = amp * (0.7 - pan * 0.3)
    g_r = amp * (0.7 + pan * 0.3)
    prev = 0.0
    for i in range(n):
        idx = i0 + i
        if idx >= len(buf_l):
            break
        t = i / SR
        env = math.exp(-t * 85.0)
        # high-passed noise
        w = rng.uniform(-1.0, 1.0)
        hp = w - prev * 0.85
        prev = w
        buf_l[idx] += hp * env * g_l
        buf_r[idx] += hp * env * g_r


def generate_bgm(total_sec: float = 280.0):
    print(f"Generating warm Japanese marimba BGM ({total_sec}s)...")
    # Render a rich 16-second (8-bar at 120 BPM) loop then repeat cleanly with slight crossfade
    bpm = 120.0
    beat = 60.0 / bpm  # 0.5s
    loop_bars = 8
    loop_sec = loop_bars * 4 * beat  # 16.0s
    n_loop = int(loop_sec * SR)
    bl = [0.0] * n_loop
    br = [0.0] * n_loop

    # Cheerful Japanese travel progression: Cmaj7 - G6 - Am7 - Em7 - Fmaj7 - Cmaj7 - Dm7 - G7
    chords = [
        (48, [60, 64, 67, 71]),  # Cmaj7
        (43, [59, 62, 67, 69]),  # G6
        (45, [60, 64, 67, 69]),  # Am7
        (40, [59, 62, 64, 67]),  # Em7
        (41, [60, 64, 65, 69]),  # Fmaj7
        (48, [60, 64, 67, 71]),  # Cmaj7
        (50, [60, 62, 65, 69]),  # Dm7
        (43, [59, 62, 65, 67]),  # G7
    ]

    # Playful pentatonic-ish marimba melody (8 bars x 8 eighth-notes = 64 steps)
    melody = [
        72, None, 76, 79, None, 76, 74, None,
        71, None, 74, 79, None, 74, 72, None,
        69, None, 72, 76, None, 74, 72, None,
        71, None, 74, 76, None, 71, 67, None,
        69, None, 72, 77, None, 76, 72, None,
        76, None, 79, 81, None, 79, 76, None,
        74, None, 77, 76, None, 74, 72, None,
        74, 76, 79, None, 74, None, 71, None,
    ]

    for bar, (root, chord) in enumerate(chords):
        bar_t = bar * 4 * beat
        add_pad_chord(bl, br, bar_t, chord, 4 * beat, amp=0.055)
        # Bouncy pizzicato bass on beats 1 and 3, light fifth on beat 4
        add_bass(bl, br, bar_t + 0.0 * beat, root, 0.45, amp=0.20)
        add_bass(bl, br, bar_t + 2.0 * beat, root + 7, 0.40, amp=0.16)
        add_bass(bl, br, bar_t + 3.5 * beat, root + 5, 0.22, amp=0.11)
        # Light shaker on offbeats
        for b in range(4):
            add_shaker(bl, br, bar_t + (b + 0.5) * beat, amp=0.028, pan=0.25 if b % 2 == 0 else -0.25)
        # Arpeggio accompaniment
        for i, note in enumerate(chord):
            add_marimba(bl, br, bar_t + i * beat, note, 0.35, amp=0.075, pan=-0.35)

    for step, note in enumerate(melody):
        if note is not None:
            t = step * (beat * 0.5)
            add_marimba(bl, br, t, note, 0.36, amp=0.17, pan=0.28)

    loop_wav = BGM_DIR / "bgm_loop.raw.wav"
    write_wav(loop_wav, bl, br)

    out_mp3 = BGM_DIR / "bgm_main.mp3"
    # Loop seamlessly to total_sec using ffmpeg stream_loop + gentle warm EQ
    subprocess.run(
        [
            "ffmpeg", "-y", "-stream_loop", str(int(total_sec // loop_sec) + 1),
            "-i", str(loop_wav), "-t", str(total_sec),
            "-af", "lowpass=f=7500,loudnorm=I=-18:TP=-1.5:LRA=9",
            "-ar", "48000", "-ac", "2", "-b:a", "192k",
            str(out_mp3),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    loop_wav.unlink(missing_ok=True)
    print("  [done] bgm_main.mp3")


def generate_sfx():
    # 1. Restaurant bell ding
    n = int(0.85 * SR)
    l = [0.0] * n
    for i in range(n):
        t = i / SR
        env = (1.0 - math.exp(-t * 300.0)) * math.exp(-t * 5.2)
        l[i] = (
            math.sin(2 * math.pi * 1567.98 * t) * 0.55
            + math.sin(2 * math.pi * 3135.96 * t) * 0.25 * math.exp(-t * 9.0)
            + math.sin(2 * math.pi * 4698.6 * t) * 0.12 * math.exp(-t * 16.0)
        ) * env * 0.85
    w = SFX_DIR / "ding.raw.wav"
    write_wav(w, l)
    to_mp3(w, SFX_DIR / "ding.mp3", -14.0)

    # 2. Polaroid camera shutter click
    n = int(0.22 * SR)
    l = [0.0] * n
    rng = random.Random(42)
    for i in range(n):
        t = i / SR
        c1 = math.exp(-((t - 0.015) ** 2) / (2 * 0.004 ** 2))
        c2 = math.exp(-((t - 0.075) ** 2) / (2 * 0.007 ** 2)) * 0.7
        noise = rng.uniform(-1.0, 1.0)
        tone = math.sin(2 * math.pi * 920 * t) * 0.3
        l[i] = (noise * 0.7 + tone) * (c1 + c2) * 0.85
    w = SFX_DIR / "shutter.raw.wav"
    write_wav(w, l)
    to_mp3(w, SFX_DIR / "shutter.mp3", -15.0)

    # 3. Soft whoosh transition
    n = int(0.45 * SR)
    l = [0.0] * n
    rng = random.Random(99)
    lp = 0.0
    for i in range(n):
        t = i / SR
        env = math.sin(math.pi * (t / 0.45)) ** 1.6
        w_n = rng.uniform(-1.0, 1.0)
        lp = lp * 0.82 + w_n * 0.18
        l[i] = lp * env * 0.75
    w = SFX_DIR / "whoosh.raw.wav"
    write_wav(w, l)
    to_mp3(w, SFX_DIR / "whoosh.mp3", -16.0)

    # 4. Playful cartoon boing
    n = int(0.55 * SR)
    l = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SR
        freq = 220.0 + 360.0 * (1.0 - math.exp(-t * 9.0)) + 45.0 * math.sin(2 * math.pi * 16 * t) * math.exp(-t * 5.0)
        phase += 2 * math.pi * freq / SR
        env = (1.0 - math.exp(-t * 120.0)) * math.exp(-t * 5.5)
        l[i] = math.sin(phase) * env * 0.8
    w = SFX_DIR / "boing.raw.wav"
    write_wav(w, l)
    to_mp3(w, SFX_DIR / "boing.mp3", -15.0)

    print("  [done] SFX: ding, shutter, whoosh, boing")


if __name__ == "__main__":
    generate_bgm(280.0)
    generate_sfx()
