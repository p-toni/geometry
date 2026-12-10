# Independent Reviewer Context — `experiments/spatial-home/`

This document gives an independent reviewer (human or AI) everything needed to evaluate the **Spatial Intellectual Environment** prototype for `toni.ltd` on its own merits — without reading the full conversation history.

## 1. Purpose & Creative Brief

This prototype explores what happens when **two references meet** inside one unified browser canvas:

1. **The Cosmic Home aesthetic** (quiet dark-sky composition, editorial Junicode typography, three live invitations to reality).
2. **STRATA Canvas Engine** (an environment built from independently controllable spatial strata with continuous depth separation, isolation, orbit, zoom, and pan — rather than a flat webpage with effects added afterward).

### Intellectual hierarchy
- **Enduring purpose (leads):** *"We understand not simply to know, but to become capable of discovering what we cannot yet imagine."*
- **Provisional December 2026 thesis (secondary, held lightly):** Seven lines surfaced inside the translucent `thesis` glass sheet and threaded organically across the five strata (`I Language`, `II Phenomena`, `III Optics`, `IV Matter`, `V Field`).

### Two architectural bets introduced during exploration
1. **100% Procedural GPU-Baked WebGL2 Sky (zero static sky rasters):** Replacing static sky images (`background.webp`, `star.webp`, `nebula.webp`) with a GPU-baked `1024×512` 360° sky dome + 2,400 Gaussian 3D stars + procedural chromatic diffraction-spike star shader + GPU-baked `224×168×48 RGBA16F` 3D volumetric shock-filament Crab Nebula (+ 2,200 3D dust knots). This eliminates flat-card artifacts and viewport edge seams when orbiting or unseating Strata, while locking frame rate to 60 FPS on Retina displays.
2. **No parallel encounter pages:** Rather than linking out to standalone fullscreen films (`experiments/three-encounters/`), all three encounters inhabit the same 3D environment with **chapter-by-chapter storytelling narration** (27 chapters total, synthesized via ElevenLabs `eleven_v4`, voice *George*) paired with **interruptible live 3D instruments**.

---

## 2. How to Run & Inspect

Completely self-contained static directory — no build step, no external network calls at runtime, zero modifications to production (`src/`, `content/`, `public/`, `fieldwork/`):

```sh
python3 -m http.server 4195 --bind 127.0.0.1 --directory experiments/spatial-home
```

- Open **http://127.0.0.1:4195/** (default clean experience).
- Open **http://127.0.0.1:4195/?perf** for the opt-in GPU/FPS telemetry HUD.

### Controls
- **Resting Sky / Strata:** `Drag` to orbit, `Shift + Drag` to pan, `Scroll` to zoom, `S` or **Depth** slider to unseat five 3D strata, `1`–`5` or click any glass slab/pill to isolate a stratum, `R` to reset camera, `Esc` to return.
- **Inside any Encounter:** `Space` or **Play** starts/pauses narrated chapter playback; `←` / `→` or chapter dots jump directly; **Voice** toggles audio; touching any scientific control (wavelength bands, 3D Spectral Stack, pulsar sound, Padua/Live UTC, Unfold slider, Diffraction presets, Phase/Radius sliders, Silver-Halide Film) gracefully pauses auto-advance while keeping full interactive control.

---

## 3. What Each Native Encounter Contains

| Encounter | Chapters | Visual & Computational Choreography | Scientific Integrity |
|---|---|---|---|
| **I · Beyond sight** | 9 (`crab-01`..`09`) | Real J2000 Taurus starfield (`Aldebaran`, `Elnath`, `ζ Tau`) → 4 July 1054 daylight supernova flare → empty sky → opening telescope aperture bloom across Hubble Visible, Spitzer IR, VLA Radio, XMM-Newton UV, 2008 Chandra pulsar core (with hairline wavefront ripples + optional 33.8 ms Web Audio pulse), and 3D Spectral Stack + logarithmic EM ruler (`1 pm … 1 m` vs. `the eye`). | Measured brightness from 2017 NASA/ESA/NRAO/G. Dubner panels + 2008 Chandra core; colour explicitly credited as assigned. Opening Crab volume explicitly credited as procedural artistic impression. |
| **II · Four points of light** | 10 (`galileo-01`..`10`) | Wide Padua night sky → glides into brass Galilean eyepiece (`Ori. · East` / `Occ. · West`) across Jan 7–15, 1610 (with clouds on Jan 9 & 14) while accumulating a live right-side `Ianuarius 1610` nightly ink shorthand record → lifts smoothly into 3D sinusoidal time-helices → tilts overhead into concentric circular orbits. Also switches to **Live UTC** at any moment. | Positions computed live from Meeus (Ch. 44) Galilean satellite theory (`lib/jovian.js`), both for Padua `17:00 UT` and live UTC. |
| **III · The shadow of a structure** | 8 (`diff-01`..`08`) | Beat 1 hides the 3D helix and presents the unexplained Silver-Halide shadow alone (no spoiler) → Beat 2 opens the 3D scatterer builder beside the film (`1 atom` → `column` → `coil / X-cross` → `½ turn` → `⅜ turn` extinguishing layer line 4 with Bragg-computed hairline callout → `stacked bases` with `3.4 Å` arc callout → `silver-halide film`). | 100% live GPU cylindrically averaged Bessel $J_0$ diffraction (`Cu Kα 1.5418 Å`). **No archival Photograph 51 scan is included or loaded anywhere.** |

---

## 4. Measured Performance & Verification

Measured locally in headless Chromium (`1440×900` @ `2×` DPR = `2880×1800` backing buffer) on macOS Apple M4 Metal:
- **Resting Sky (`?perf`):** **60 FPS** (`p50 16.7ms / p95 18.2ms`, `64 draws`, **`7.5ms`** one-time startup GPU bake of `224×168×48 RGBA16F` 3D volume + `1024×512` sky dome).
- **3D Strata (`?perf`):** **60 FPS** (`p50 16.7ms / p95 18.0ms`, `71 draws`).
- **RAF hygiene:** Pauses `requestAnimationFrame` on `document.hidden`; hoisted scratch vectors & cached DOM widths (zero layout reads in RAF); diffraction GPU integral recomputes only when structure parameters change; next-beat audio preloads during playback.
- **Checks passed:** `pnpm lint` (`oxlint`, 0 warnings, 0 errors); 0 console errors and 0 failed network requests (`manifest.json` + MP3 clips HTTP 200); visual checks on `1440×900` across Resting Sky, Strata, and all three encounters, plus `375×812` Resting Sky layout.

### Not yet tested / known gaps before any production promotion
1. **Real mobile devices & non-Chrome browsers:** Not tested on physical iOS Safari / Android (notably `WebGL3DRenderTarget` + `UnsignedByteType` fallback path and iOS audio autoplay/unlock), Firefox, or low-end integrated GPUs.
2. **WebGL fallback & context loss:** No static non-WebGL fallback page or `webglcontextlost` recovery yet.
3. **Accessibility:** Basic focus rings, keyboard shortcuts, and `prefers-reduced-motion` damping exist, but a full screen-reader and mobile touch-gesture audit has not been run.
4. **Asset weight:** Directory is ~13 MB total (~8.6 MB for 27 MP3 clips at 128 kbps + ~2.1 MB unminified vendored Three.js + ~1.8 MB NASA JPEGs). Audio loads lazily per beat + next-beat preload, so initial Sky transfer excludes MP3s, but production would want minified Three.js and 64–96 kbps Opus/MP3 or CDN hosting.
5. **Media & audio rights confirmation before publication:**
   - Confirm commercial/publication licensing for NRAO/G. Dubner (CC BY 4.0) and ESA/XMM-Newton Crab panels on `toni.ltd` (same open item as PR #21 / #23).
   - Confirm ElevenLabs `eleven_v4` commercial/web-publication rights for the generating account tier (audio generated from `src/encounters-script.js` via `scripts/generate-tts.mjs`).
   - Photograph 51 copyright risk is **fully resolved** (never included or loaded).

---

## 5. Decisions & Questions for the Independent Reviewer

1. **Aesthetic poise vs. technical craft:** Does the 100% procedural volumetric sky preserve the stillness, depth, and wonder of the Cosmic Home direction — or does anything feel artificial or over-engineered?
2. **Unified encounters vs. parallel pages:** Does inhabiting all three encounters inside one unbroken spatial canvas (with zoomed-in Play/TTS narration + interruptible 3D instruments) clearly beat the separate-pages model of `experiments/three-encounters/`, or did anything precious get lost?
3. **STRATA mode:** Does separating the five conceptual strata (`Language / Phenomena / Optics / Matter / Field`) deepen the intellectual home and justify the UI footprint, or does it compete with the quiet Resting Sky?
4. **Storytelling & visual sync:** Listen through at least one encounter with **Play** (`Space`). Do the zoomed-in stories (Kaifeng 1054, Padua 1610, King's College 1952) earn their ~2-minute pace, and do the visual reveals (Taurus labels, Padua zoom-in + nightly notebook, solo Beat-1 mystery shadow + Bragg callouts) land cleanly without clutter?
5. **Path to production (if endorsed):** What is the minimal set of fixes (mobile/Safari verification, WebGL fallback, a11y, audio weight/licensing, routing integration with existing `/writing`, `/thesis`, `/who`) needed before promoting this as a candidate for `toni.ltd`?
