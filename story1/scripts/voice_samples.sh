#!/usr/bin/env bash
# Make one Thai sample of Shika's voice per Gemini voice, so Boy can pick one.
# Usage: bash story1/scripts/voice_samples.sh   (reads GEMINI_API_KEY from story1/.env)
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; source .env; set +a
: "${GEMINI_API_KEY:?GEMINI_API_KEY missing in story1/.env}"

API=https://generativelanguage.googleapis.com/v1beta
# Boy's choice: the cheapest TTS model. Override with MODEL=models/... to compare.
MODEL=${MODEL:-models/gemini-3.8-flash-lite-tts}
OUT=audio/voice-samples/${MODEL#models/}
mkdir -p "$OUT"
echo "Model: $MODEL"

# Key goes in a header read from stdin, never on the command line or in output.
gcurl() { printf 'x-goog-api-key: %s\n' "$GEMINI_API_KEY" | curl -sS -H @- "$@"; }

STYLE="Speak in Thai as Shika, a cute little girl cartoon deer from Nara narrating a kids' anime travel show. Bright, cheerful, playful and a bit cheeky, with lively rhythm, smiles you can hear, and short fun pauses so listeners want to keep watching. Read exactly this:"
TEXT="สวัสดีค่าาา ชิกะเองน้า! กวางน้อยจากนารา วันนี้ชิกะจะพาทุกคนไปเที่ยวโอซาก้า แปดวันเต็มๆ เลย! วันที่สอง เราจะไปบ้านชิกะที่สวนนารา มีเพื่อนกวางเป็นพันตัวเลยน้า... แต่ขอบอกไว้ก่อนนะ ขนมกวางน่ะ ชิกะขอชิมก่อนคำนึง แหะๆ"

# Gemini prebuilt voices that suit a bright young girl (Google's own one-word labels).
VOICES="Leda:Youthful Zephyr:Bright Laomedeia:Upbeat Autonoe:Bright Aoede:Breezy Achernar:Soft"

i=0
for pair in $VOICES; do
  i=$((i + 1)); v=${pair%%:*}
  f="$OUT/$i-$v.mp3"
  [[ -s "$f" ]] && { echo "skip $f (exists)"; continue; }
  body=$(jq -n --arg t "$STYLE $TEXT" --arg v "$v" '{contents:[{parts:[{text:$t}]}],
    generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:$v}}}}}')
  for try in 1 2 3 4; do
    resp=$(gcurl -X POST -H 'Content-Type: application/json' -d "$body" "$API/$MODEL:generateContent")
    data=$(printf '%s' "$resp" | jq -r '.candidates[0].content.parts[0].inlineData.data // empty')
    [[ -n "$data" ]] && break
    echo "  $v try $try failed: $(printf '%s' "$resp" | jq -r '.error.message // "no audio"' | head -c 200)" >&2
    sleep 30
  done
  [[ -n "$data" ]] || { echo "giving up on $v" >&2; continue; }
  # Gemini returns raw 24 kHz 16-bit mono PCM.
  printf '%s' "$data" | base64 -d | ffmpeg -v error -y -f s16le -ar 24000 -ac 1 -i - -b:a 128k "$f"
  echo "made $f ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")s)"
done
