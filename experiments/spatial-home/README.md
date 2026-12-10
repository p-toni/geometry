# toni.ltd — Spatial Intellectual Environment (`experiments/spatial-home/`)

A single unified Three.js WebGL2 spatial environment uniting the dark-sky cosmic artwork, the five-stratum depth & isolation model of STRATA, and the complete guided & interactive versions of all three scientific encounters — with zero parallel-page handoffs and built-in TTS narration support.

## Run locally

Self-contained static bundle (no build step, no external CDN dependencies):

```sh
python3 -m http.server 4195 --bind 127.0.0.1 --directory experiments/spatial-home
```

Open **http://127.0.0.1:4195/** (add `?perf` for a live GPU/FPS telemetry HUD).

For independent review context, design decisions, provenance, measured performance, and open risks, see [REVIEW.md](./REVIEW.md).

## Architecture & Spatial Modes

- **Resting Sky (`Sky`, Depth `0%`):** 100% procedural WebGL2 cosmos with **zero static sky images** — a GPU-baked `1024×512` 360° sky dome + 2,400 Gaussian 3D stars, 48 real J2000 Taurus stars, a procedural chromatic diffraction-spike star shader, a GPU-baked `224×168×48` 3D volumetric Crab Nebula + 2,200 3D dust knots, live UTC Galilean moon positions (Meeus Ch. 44), and a live GPU-calculated X-ray diffraction cross.
- **Unseated Strata (`Strata`, Depth `0–100%` or press `S` / drag):** Smoothly tilts the cosmos into 3D architectural depth and separates five translucent obsidian strata (`I Language`, `II Phenomena`, `III Optics`, `IV Matter`, `V Field`) connected by luminous vertical sightlines. Click any 3D glass slab, projected pill, or keys `1`–`5` to isolate a stratum.
- **Unified Native Encounters (Guided Play + TTS Narration + Live Interruptible 3D Instruments):**
  - **I · Beyond sight (9 chapters):** Begins in the real J2000 horns of Taurus, flares the 4 July 1054 daylight supernova guest star, fades into darkness, then unfolds nine centuries later through Hubble Visible, Spitzer IR, VLA Radio, XMM-Newton UV, the 2008 Chandra 33.8 ms pulsar core, and the **3D Spectral Stack**, accompanied by a dynamic **logarithmic electromagnetic spectrum ruler** (`1 pm → 1 m`) and optional Web Audio pulsar rhythm.
  - **II · Four points of light (10 chapters):** Steps through Galileo's January 7–15, 1610 Paduan eyepiece notebook (including the Jan 9 & 14 clouds), then continuously **unfolds** the 1D eyepiece line into **3D time-helices** and **top-down concentric Keplerian orbits**, with a **Live UTC** switch at any moment.
  - **III · The shadow of a structure (8 chapters):** Walks step-by-step from a single scatterer → periodic column → single coil (X-cross) → two strands at ½ turn → **three-eighths (⅜) turn extinguishing layer line 4** → stacked bases (3.4 Å meridional arcs) → **Silver-Halide Film exposure**, computed 100% live on the GPU via cylindrically averaged Bessel $J_0$ scattering (`Cu Kα 1.5418 Å`).

## Generating Studio TTS Narration (ElevenLabs or Gemini 3.8 Flash TTS)

Press **Play** (`Space`) inside any encounter to begin narrated playback:
- When `audio/manifest.json` contains pre-rendered studio audio clips, `src/narrator.js` plays them automatically with audio-driven pacing and next-chapter preloading.
- Until studio clips are rendered, `Voice` gracefully previews narration using browser `SpeechSynthesis` (or calm timed reading when muted).

All 27 chapters total only **4,060 characters**. To render them with **ElevenLabs** (defaults to `eleven_v4` with cross-chapter `previous_text` / `next_text` prosody continuity, automatically reading `ELEVENLABS_API_KEY` from the repo root `.env`):

```sh
# 1. Inspect available voices in your account
node experiments/spatial-home/scripts/generate-tts.mjs --list-voices

# 2. Audition a voice on Beat 1 (~105 chars)
node experiments/spatial-home/scripts/generate-tts.mjs --voice=George --sample

# 3. Render all 27 chapters (~4,060 chars total)
node experiments/spatial-home/scripts/generate-tts.mjs --voice=George
```

Or render with **Gemini 3.8 Flash TTS**:

```sh
GEMINI_API_KEY=your_key node experiments/spatial-home/scripts/generate-tts.mjs --voice=Charon
```

Flags: `--voice=<name-or-id>`, `--model=eleven_v4|eleven_multilingual_v2`, `--only=crab|galileo|photo51`, `--sample`, `--force`.

## Scientific Integrity & Isolation

- Completely isolated from production (`src/`, `content/`, `public/`) and from archived experiments (`experiments/three-encounters/`, `experiments/the-missing-night/`).
- Strictly separates artist's impression (opening Crab volume) from measured NASA/ESA/CXC multiwavelength observations, Meeus Ch. 44 ephemeris, and live GPU Bessel calculations.
- Never loads or displays `photo51-print.webp`.
