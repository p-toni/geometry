# Independent Reviewer Context — `experiments/spatial-home/`

This document gives an independent reviewer (human or AI) what is needed to evaluate the **Spatial Intellectual Environment** prototype for `toni.ltd` without reading the conversation history. It describes **Iteration 2**.

> Status: experimental. Isolated from production (`src/`, `content/`, `public/`, `fieldwork/` untouched). Not proposed for production migration.

## 1. Purpose

The prototype asks what happens when two references meet in one browser canvas:

1. **The Cosmic Home artwork** — the approved quiet dark-sky composition, editorial typography and three invitations to reality.
2. **STRATA** — an environment built from independently controllable spatial strata with continuous depth separation, isolation, orbit, zoom and pan.

- **Enduring purpose (leads):** *"We understand not simply to know, but to become capable of discovering what we cannot yet imagine."*
- **Provisional December 2026 thesis (secondary):** available in the `thesis` reading sheet. It is no longer mapped onto the strata.

## 2. What changed in Iteration 2

Iteration 2 responds to the independent review of Iteration 1 (PR #24, first commit).

| Review point | Iteration 2 response |
|---|---|
| Procedural purity is not a goal; compare against the approved artwork | Three live sky modes: `?sky=hybrid` (default), `?sky=artwork`, `?sky=procedural`. **Hybrid** reconstructs volumetric depth directly from the approved nebula artwork with a 56-step jittered GPU raymarch (warm ionisation fronts forward, cool synchrotron webs recessed), plus 3,000 colour-sampled filament knots and a faint procedural under-glow. At rest it matches the artwork; in STRATA it opens into genuine depth. |
| Delicate filament detail in STRATA | Nebula extrusion reduced ~30% (1.92 → 1.34 world units) and the depth kernel tightened, recovering filament detail without flattening. |
| STRATA described the website's construction; forced thesis mappings | Strata redefined as **four modes of observation**, with no thesis sentences attached: **I · Appearance** (what meets the eye or film), **II · Record** (what instruments and patience register), **III · Geometry** (what representation reconstructs), **IV · Field** (the larger sky). Each mode shows the same three phenomena differently — e.g. Crab: 1054 guest star → five aligned wavelengths → 3D shell and pulsar axis. |
| Encounters must keep distinct authored character | Per-encounter atmosphere: cold spectral blue (*Beyond sight*), warm Paduan brass and ink (*Four points of light*), silver-halide darkroom (*The shadow of a structure*). |
| Reduce visible interface footprint | Resting Sky shows only wordmark, top navigation, purpose, threshold line, three invitations and a quiet `Modes of observation · S` cue. The dock appears only in STRATA and encounters. |
| Narration was theatrical and contained overclaims | Script rewritten in an understated voice. Removed prescribed emotions and invented gestures; corrected the Crab expansion claim, qualified the X-ray optics claim, restored *"It ruled out most of the molecules it might have been."* Further corrections in §5. |
| Mobile hid the EM ruler, Galileo notebook and diffraction evidence | All three preserved at `375×812` above a compact single-row dock. |
| No deep links / history | `#sky`, `#strata`, `#strata/1..4`, `#crab/1..9`, `#galileo/1..10`, `#diffraction/1..8`, `#thesis`, `#about` with `pushState`/`popstate`. |
| Hidden tab did not pause narration | `visibilitychange` pauses narration, pulsar audio and rendering. |
| Space intercepted focused buttons | Global Space shortcut ignores focused interactive elements. |
| Reduced motion still animated | `prefers-reduced-motion` snaps transitions, freezes ambient motion and renders on demand. |
| Render loop ran while idle | Resting Sky sleeps at **0 FPS** after ~1.4 s idle; wakes on input, resize or asset load; live Galilean moons refresh once a minute. |

## 3. How to run

Self-contained static directory, no build step, no runtime network calls:

```sh
python3 -m http.server 4195 --bind 127.0.0.1 --directory experiments
```

- http://127.0.0.1:4195/spatial-home/ — default (hybrid sky)
- `?sky=artwork` / `?sky=procedural` — comparison modes
- `?perf` — GPU/FPS telemetry (shows `IDLE SLEEP · 0 FPS` at rest)

**Controls.** Resting Sky / STRATA: drag to orbit, Shift-drag to pan, scroll to zoom, `S` or the cue to separate the four modes, `1`–`4` or a pill to isolate a mode, `R` to reset, `Esc` to return. Encounters: `Space` or **Play**, `←`/`→` or chapter dots, **Voice** toggles audio; touching any instrument pauses auto-advance.

## 4. Evidence

Screenshots for this iteration are in [`review/iteration-2/`](review/iteration-2/): three-way sky comparison at rest and in STRATA, each isolated mode, key encounter chapters, and mobile (`375×812`) evidence. Full-length screen recordings of the three encounter journeys and a STRATA tour were produced locally and shared with the project owner (not committed, for size).

Verification (headless Chrome, Apple M4 Metal, `1440×900 @ 2×` and `375×812 @ 2×`): `pnpm lint` 0 warnings / 0 errors; 0 console errors; 0 failed requests; Resting Sky idles at 0 FPS.

## 5. Narration

Text lives in [`src/encounters-script.js`](src/encounters-script.js). Targeted corrections applied after the Iteration 2 script review:

- **SN 1054:** the guest star is attributed to Song court records near Tianguan (ζ Tauri) rather than to a specific act by Yang Weide; the contested "653 nights" figure is replaced by "nearly two years, until April 1056".
- **Radio band:** the 2017 Dubner et al. VLA image is at 3 GHz (≈10 cm), not 20 cm; ratio to visible light corrected to "some two hundred thousand times"; removed the inaccurate "thermal gas shell" claim (radio traces synchrotron emission filling the nebula). EM-ruler bands for radio, UV (XMM-OM 291 nm) and X-ray (Chandra 0.5–8 keV) corrected to match.
- **X-ray core:** "vanishes completely" softened to "the filamentary cage falls away".
- **Galileo, 8 Jan:** removed the invented expectation; uses his own words ("led by I know not what fate"). **13 Jan:** "very nearly on one straight line" (he noted the western three were not exactly aligned).
- **Diffraction:** fourth layer line "almost absent" rather than "missing"; "fibre tilt" → molecular misalignment; the computed pattern "comes to resemble" the B-form photograph rather than "converges on" it.
- Final sentences of all three encounters preserved.

### Audio status — not yet regenerated

The studio narration has **not** been regenerated for Iteration 2, and the player does not use the Iteration 1 clips (`audio/manifest.json` is empty, so narration falls back to the browser voice or timed reading of the corrected text). Reasons:

1. **Publication rights.** The ElevenLabs account that generated the Iteration 1 clips is on the **Free** plan. ElevenLabs' terms limit free-plan output to non-commercial use and require attribution ("elevenlabs.io") when published. Commercial/web-publication rights require a paid plan, and only apply to audio generated while subscribed.
2. **Quota.** The corrected script is ~6,300 characters; the account has ~2,500 remaining this cycle.

The 27 Iteration 1 MP3s remain in `audio/` from the first commit but are unreferenced. They contain the superseded theatrical script and were published without ElevenLabs attribution. Whether to delete them from the branch is an open decision for the project owner.

## 6. Known gaps (unchanged unless noted)

1. Not tested on physical iOS Safari / Android, Firefox or low-end GPUs.
2. No non-WebGL fallback or `webglcontextlost` recovery.
3. No full screen-reader or touch-gesture audit.
4. Media rights: confirm NRAO/G. Dubner (CC BY 4.0) and ESA/XMM-Newton panel licensing for publication on `toni.ltd`. Photograph 51 is never included or loaded.
5. Minor polish noted: the guest-star flare overlaps the "ζ Tau" label on chapter 2; on narrow phones the diffraction film's right edge is slightly cropped.

## 7. For the next review

Please focus on **experiencing the whole creation** rather than on new capabilities: open the Resting Sky, separate the four modes, enter each encounter from the sky, play it through (Voice muted until approved audio exists), and return. Does the environment produce more wonder than the original cosmic homepage, or mainly technical impressiveness?
