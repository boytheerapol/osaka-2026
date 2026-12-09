// Record Shika's narration for every scene that has a `vo`, one MP3 per scene.
// Usage: node story1/scripts/voiceover.mjs [sceneNo ...]   (reads GEMINI_API_KEY from story1/.env)
// Existing files are kept; delete one (or pass its scene number) to record it again.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const env = Object.fromEntries(fs.readFileSync(path.join(root, '.env'), 'utf8').split('\n')
  .map(l => l.match(/^(\w+)='?(.*?)'?$/)).filter(Boolean).map(m => [m[1], m[2]]));
const KEY = env.GEMINI_API_KEY;
if (!KEY) throw new Error('GEMINI_API_KEY missing in story1/.env');

const MODEL = process.env.MODEL || 'gemini-3.8-flash-lite-tts';   // Boy's choice
const VOICE = 'Achernar';                                            // Boy's choice
// Flash Lite TTS reads long instructions aloud and refuses system instructions; a short [tag] steers the tone without being spoken.
const STYLE = '[excited, playful, cute little girl]';

globalThis.window = {};
// eval is safe here: scenes.js is this project's own data file, written for the browser as `window.SCENES = [...]`.
eval(fs.readFileSync(path.join(root, 'storyboard/scenes.js'), 'utf8'));
const only = process.argv.slice(2).map(Number);
// TAKE=B or TAKE=C records the alternative wording (sayB / sayC) to <no>-B.mp3 / <no>-C.mp3, for comparing; durations.json is left alone.
const ALT = ['B', 'C'].includes(process.env.TAKE) ? process.env.TAKE : '';
const out = path.join(root, 'audio/vo');
fs.mkdirSync(out, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function speak(text) {
  for (let tryNo = 1; tryNo <= 5; tryNo++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: `${STYLE} ${text}` }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } } })
    });
    const j = await res.json().catch(() => ({}));
    const data = j.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (data) return Buffer.from(data, 'base64');
    console.error(`  try ${tryNo} failed: ${(j.error?.message || res.status).toString().slice(0, 200)}`);
    await sleep(20000 * tryNo);
  }
  throw new Error('no audio after 5 tries');
}

const durations = {};
for (const [i, s] of window.SCENES.entries()) {
  const no = i + 1, file = path.join(out, `${String(no).padStart(2, '0')}${ALT ? '-' + ALT : ''}.mp3`);
  const text = ALT ? s['say' + ALT] : (s.say || s.vo);   // say = vo tuned for clear pronunciation
  if (!text) continue;
  if (only.length ? only.includes(no) : !fs.existsSync(file)) {
    const pcm = await speak(text);
    // This model returns a WAV file (24 kHz mono); ffmpeg reads its header.
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', '-', '-b:a', '128k', file], { input: pcm });
  }
  durations[no] = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim();
  console.log(`${no} ${s.title}: ${durations[no].toFixed(2)} s`);
}
if (!ALT) fs.writeFileSync(path.join(out, 'durations.json'), JSON.stringify(durations, null, 1));
