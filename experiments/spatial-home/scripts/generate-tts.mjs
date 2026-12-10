#!/usr/bin/env node
/**
 * Generate studio-grade TTS narration clips for all three spatial-home encounters.
 * Supports ElevenLabs (default when ELEVENLABS_API_KEY / XI_API_KEY is set) and
 * Google Gemini 3.8 Flash TTS (when GEMINI_API_KEY / GOOGLE_API_KEY is set).
 *
 * ElevenLabs usage:
 *   # 1. List voices available in your ElevenLabs account
 *   ELEVENLABS_API_KEY=sk_... node experiments/spatial-home/scripts/generate-tts.mjs --list-voices
 *
 *   # 2. Audition one voice on Beat 1 (~105 chars) before rendering all 27 chapters (~4,060 chars total)
 *   ELEVENLABS_API_KEY=sk_... node experiments/spatial-home/scripts/generate-tts.mjs --voice=George --sample
 *
 *   # 3. Generate all 27 chapters with seamless cross-beat prosody (previous_text / next_text)
 *   ELEVENLABS_API_KEY=sk_... node experiments/spatial-home/scripts/generate-tts.mjs --voice=George
 *
 * Gemini 3.8 Flash TTS usage:
 *   GEMINI_API_KEY=... node experiments/spatial-home/scripts/generate-tts.mjs --voice=Charon
 *
 * Optional flags:
 *   --provider=elevenlabs|gemini   Force TTS provider
 *   --voice=<name-or-id>           Voice name or ID (ElevenLabs default: George; Gemini default: Charon)
 *   --model=<model-id>             ElevenLabs model (default: eleven_multilingual_v2; e.g. eleven_v3)
 *   --only=crab|galileo|photo51    Generate only one encounter
 *   --sample                       Generate only the first beat (quick voice audition)
 *   --list-voices                  Print available ElevenLabs voices and exit
 *   --force                        Regenerate clips even if already present
 *   --wav                          (Gemini only) Keep raw WAV instead of MP3
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ENCOUNTER_SCRIPTS, VOICE_DIRECTION } from '../src/encounters-script.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
const AUDIO_DIR = path.resolve(__dirname, '../audio');
const MANIFEST_PATH = path.join(AUDIO_DIR, 'manifest.json');

// Automatically load project root .env (created by `@elevenlabs/cli onboard init`) without printing or exposing it
const ROOT_ENV = path.join(REPO_ROOT, '.env');
if (typeof process.loadEnvFile === 'function' && fs.existsSync(ROOT_ENV)) {
  try {
    process.loadEnvFile(ROOT_ENV);
  } catch {
    // Ignore unreadable .env and rely on process.env
  }
}

const args = process.argv.slice(2);
const flag = (prefix, fallback = '') => {
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
};

const ELEVEN_KEY = process.env.ELEVENLABS_API_KEY || process.env.XI_API_KEY || '';
const GEMINI_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';

const LIST_VOICES = args.includes('--list-voices');
const SAMPLE = args.includes('--sample');
const FORCE = args.includes('--force');
const KEEP_WAV = args.includes('--wav');
const ONLY = flag('--only=', '');
const MODEL = flag('--model=', 'eleven_v4');

const requestedProvider = flag('--provider=', '').toLowerCase();
const PROVIDER = requestedProvider
  || (LIST_VOICES ? 'elevenlabs' : '')
  || (ELEVEN_KEY ? 'elevenlabs' : GEMINI_KEY ? 'gemini' : '');

if (!PROVIDER || (PROVIDER === 'elevenlabs' && !ELEVEN_KEY) || (PROVIDER === 'gemini' && !GEMINI_KEY)) {
  console.error('Missing API key. Set ELEVENLABS_API_KEY (or GEMINI_API_KEY):');
  console.error('  ELEVENLABS_API_KEY=sk_... node experiments/spatial-home/scripts/generate-tts.mjs --list-voices');
  console.error('  ELEVENLABS_API_KEY=sk_... node experiments/spatial-home/scripts/generate-tts.mjs --voice=George');
  process.exit(1);
}

function hasFfmpeg() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

async function fetchElevenVoices() {
  const res = await fetch('https://api.elevenlabs.io/v1/voices', {
    headers: { 'xi-api-key': ELEVEN_KEY },
  });
  if (!res.ok) {
    throw new Error(`ElevenLabs GET /v1/voices HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  const data = await res.json();
  return data.voices || [];
}

if (LIST_VOICES) {
  const voices = await fetchElevenVoices();
  console.log(`Found ${voices.length} ElevenLabs voices:\n`);
  for (const v of voices) {
    const labels = v.labels ? Object.values(v.labels).filter(Boolean).join(' · ') : '';
    console.log(`  ${v.name.padEnd(22)} ${v.voice_id}  ${labels}`);
  }
  process.exit(0);
}

let resolvedElevenVoice = null;
if (PROVIDER === 'elevenlabs') {
  const target = flag('--voice=', 'George');
  const voices = await fetchElevenVoices();
  const exactId = voices.find((v) => v.voice_id === target);
  const byName = voices.find((v) => v.name.toLowerCase() === target.toLowerCase())
    || voices.find((v) => v.name.toLowerCase().startsWith(target.toLowerCase()));
  if (exactId) {
    resolvedElevenVoice = { id: exactId.voice_id, name: exactId.name };
  } else if (byName) {
    resolvedElevenVoice = { id: byName.voice_id, name: byName.name };
  } else if (/^[A-Za-z0-9]{16,32}$/.test(target)) {
    // Allow direct voice IDs from the public Voice Library not yet in /v1/voices
    resolvedElevenVoice = { id: target, name: target };
  } else {
    console.error(`Could not find ElevenLabs voice "${target}". Run with --list-voices to see available voices.`);
    process.exit(1);
  }
}

async function synthesizeElevenLabs(beat, prevText, nextText) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(resolvedElevenVoice.id)}?output_format=mp3_44100_128`;
  const isV4 = MODEL.startsWith('eleven_v4');
  const voiceSettings = isV4
    ? { stability: 0.54, similarity_boost: 0.78 }
    : { stability: 0.54, similarity_boost: 0.78, style: 0.16, use_speaker_boost: true };
  const payload = {
    text: beat.narration,
    model_id: MODEL,
    voice_settings: voiceSettings,
  };
  if (prevText) payload.previous_text = prevText;
  if (nextText) payload.next_text = nextText;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'audio/mpeg',
      'xi-api-key': ELEVEN_KEY,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`ElevenLabs HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

const GEMINI_VOICE = flag('--voice=', VOICE_DIRECTION.voice);
async function synthesizeGemini(beat) {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-goog-api-key': GEMINI_KEY,
    },
    body: JSON.stringify({
      model: 'gemini-3.8-flash-tts',
      input: [
        {
          type: 'user_input',
          content: [
            {
              type: 'text',
              text: beat.narration,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: VOICE_DIRECTION.style,
                },
              ],
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [{ voice: GEMINI_VOICE }],
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini TTS HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }

  const json = await res.json();
  let audioData = null;
  for (const step of json.steps || []) {
    if (step.type !== 'model_output') continue;
    for (const part of step.content || []) {
      if (part.type === 'audio' && part.data) audioData = part.data;
    }
  }
  if (!audioData) throw new Error(`No audio block returned for ${beat.id}`);
  return Buffer.from(audioData, 'base64');
}

const USE_MP3_FOR_GEMINI = !KEEP_WAV && hasFfmpeg();
fs.mkdirSync(AUDIO_DIR, { recursive: true });

let manifest = {};
if (fs.existsSync(MANIFEST_PATH)) {
  try {
    manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  } catch {
    manifest = {};
  }
}

const encounters = Object.values(ENCOUNTER_SCRIPTS).filter((e) => !ONLY || e.id === ONLY);
const totalChars = encounters.reduce(
  (sum, e) => sum + (SAMPLE ? e.beats[0].narration.length : e.beats.reduce((s, b) => s + b.narration.length, 0)),
  0,
);

if (PROVIDER === 'elevenlabs') {
  console.log(`Generating ElevenLabs TTS (${resolvedElevenVoice.name} · ${MODEL} · ~${totalChars} chars)...`);
} else {
  console.log(`Generating Gemini 3.8 Flash TTS (${GEMINI_VOICE} · ${USE_MP3_FOR_GEMINI ? 'MP3' : 'WAV'} · ~${totalChars} chars)...`);
}

let generatedCount = 0;
for (const enc of encounters) {
  const beats = SAMPLE ? [enc.beats[0]] : enc.beats;
  for (let i = 0; i < beats.length; i++) {
    const beat = beats[i];
    const ext = PROVIDER === 'elevenlabs' || USE_MP3_FOR_GEMINI ? 'mp3' : 'wav';
    const outFile = `${beat.id}.${ext}`;
    const outPath = path.join(AUDIO_DIR, outFile);

    if (!FORCE && fs.existsSync(outPath)) {
      manifest[beat.id] = `./audio/${outFile}`;
      console.log(`  [skip] ${outFile}`);
      continue;
    }

    process.stdout.write(`  [tts]  ${beat.id} (${beat.narration.length} chars) ... `);

    if (PROVIDER === 'elevenlabs') {
      const prevText = i > 0 ? enc.beats[i - 1].narration : '';
      const nextText = i + 1 < enc.beats.length ? enc.beats[i + 1].narration : '';
      const mp3Buf = await synthesizeElevenLabs(beat, prevText, nextText);
      fs.writeFileSync(outPath, mp3Buf);
    } else {
      const wavBuf = await synthesizeGemini(beat);
      if (USE_MP3_FOR_GEMINI) {
        const tmpWav = path.join(AUDIO_DIR, `${beat.id}.tmp.wav`);
        fs.writeFileSync(tmpWav, wavBuf);
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmpWav, '-b:a', '128k', outPath]);
        fs.unlinkSync(tmpWav);
      } else {
        fs.writeFileSync(outPath, wavBuf);
      }
    }

    manifest[beat.id] = `./audio/${outFile}`;
    fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
    generatedCount += 1;
    console.log(`saved (${(fs.statSync(outPath).size / 1024).toFixed(0)} KB)`);
  }
  if (SAMPLE) break;
}

console.log(`Done (${generatedCount} new clips). Manifest updated at ${MANIFEST_PATH}`);
