# Encounters with reality: three studies

Three standalone studies for toni.ltd. They sit in `experiments/` and do not touch the
production site, its content pool or the Fieldwork artifacts.

| | Study | Subject | Length |
|---|---|---|---|
| I | `crab/` · *Beyond sight* | The Crab Nebula from the 1054 guest star across the spectrum | 2:20 |
| II | `galileo/` · *Four points of light* | Galileo's telescope and his Jupiter nights of January 1610 | 2:42 |
| III | `photo51/` · *The shadow of a structure* | X-ray fibre diffraction and Photograph 51 | 2:22 |

## Run

Plain static files: three.js 0.187 is vendored in `vendor/`, and there is no build step.

```bash
python3 -m http.server 4190 --bind 127.0.0.1 --directory experiments/three-encounters
```

Then open <http://localhost:4190/>. The repository's `.claude/launch.json` has the same
server as `three-encounters`.

## Controls

Each study is a score: a fixed sequence of scenes, where the picture is a function of time.

- **Space** plays and pauses. **←/→** move to the previous or next scene. **Esc** returns to the index.
- The ticks on the bar are named scenes. Click one, or click anywhere on the bar.
- `?t=SECONDS` opens at a moment, and `&paused` holds it there. These make it easy to review one frame.
- With `prefers-reduced-motion`, playback stops at each scene, and the visitor advances it.
- The HUD fades after a few seconds without input.
- Encounter I has a **Sound** toggle, off by default. It plays the pulsar's 33.8 ms period with
  its interpulse.

## Contact sheet

`contact-sheet.html` is a single self-contained file. It holds seven stills per encounter in
order, with each frame's time, scene, caption and the transition that follows it.
- Stills are 1280×800 at DPR 1, captured in Chrome via `?t=…&paused` with the HUD hidden.
- It is **git-ignored**, because it embeds Photograph 51. Do not circulate it outside the review.
- It records two composition issues seen only at 16:10, left as they are for the next round:
  - II at 1:40: the caption crosses the moving page.
  - III at 2:00: the panel tags collide with the three-line caption.

## What is real, and what is ours

The studies keep observation apart from reconstruction. These are the specifics.

**I · Beyond sight**
- The five band images are the aligned panels of the 2017 multiwavelength release (NASA, ESA,
  NRAO/AUI/NSF and G. Dubner, University of Buenos Aires):
  - VLA radio
  - Spitzer infrared
  - Hubble visible
  - XMM-Newton ultraviolet
  - Chandra X-ray
- The core close-up is Chandra's 2008 image (NASA/CXC/SAO). It is registered onto the panel
  frame by correlation.
- Brightness in each band is measured. Every hue is assigned by us; the caption says so on screen.
  The final composite uses NASA's own colour assignment.
- The sky uses real Taurus stars (J2000) in a gnomonic projection. Faint background stars are
  seeded scatter.
- The guest star's timing follows the Song dynasty record: visible in daylight for 23 days, and
  at night for 653. Its brightness and the sky colours are illustrative.
- Wavelength positions on the ruler are the instruments' approximate bands, on a log scale.

**II · Four points of light**
- The moon positions on each night are computed for 7–15 January 1610 at about 17:00 UT, the
  first hour of night at Padua. The method is Meeus, *Astronomical Algorithms* (2nd ed.),
  ch. 44, lower-accuracy theory.
- The computed configurations were checked against Galileo's sketches in *Sidereus Nuncius*.
  - 7, 8, 10, 11, 13 and 15 January agree.
  - On 12 January two moons sit merged at the first hour and separate later, as he records.
  - 9 and 14 January were clouded in his account, and they are clouded here.
- Jupiter's 1610 sky position comes from Standish's Keplerian elements.
- The notebook page is a reconstruction in his layout (*Ori.* / *Occ.*, one row per night), not
  a facsimile.
- The telescope is not a replica of a surviving instrument, and the view through it is simulated:
  - It keeps the field (~19′), the colour fringing and seeing.
  - It keeps the order of brightness of the moons.
- The helices are the same nightly record stacked in time. Turning them to the edge-on view
  recovers circles, and their scale is true.
- The closing quote is from *Sidereus Nuncius* (1610). The closing line is careful: the
  observations showed bodies that orbit something other than the Earth. They did not prove
  heliocentrism.

**III · The shadow of a structure**
- The diffraction is calculated in the browser as the cylindrically averaged intensity of point
  scatterers on helices: I = Σ f_a f_b J0(qR·ρ) cos(qz·Δz).
  - Geometry: Cu Kα (1.5418 Å) on flat film.
  - The structure: pitch 34 Å, ten units per turn, a second strand three-eighths of a turn along,
    and bases stacked inside.
- Several factors are approximate and stated as such:
  - The coherence window across molecule lengths
  - The disorientation spread
  - The form factor of each scatterer
  - The water ring, grain and film response, which are a look rather than a measurement
- The molecule drawn beside the film is the scatterer model the calculation uses. It is not an
  atomic model of DNA.
- Photograph 51 (King's College London, May 1952; Rosalind Franklin, Raymond Gosling) is shown
  at the scale of its 3.4 Å arcs, so it can be compared with the calculation.
- The narration does not claim that the photograph alone determined the structure. Its final line
  says what this kind of evidence does: it rules structures out.

## Rights: outstanding

- **Photograph 51** (`media/photo51-print.webp`) is **not in git**. The print is catalogued as in
  copyright, and this repository is public. The file is git-ignored and must be placed by hand.
  - It is a 1580×1788 WebP derivative of the archival print in the Science History Institute
    Digital Collections (<https://digital.sciencehistory.org/works/mjir8wn>). It was supplied as
    `experiments/encounters/media/film.webp`.
  - The scale constants in `photo51.js` (`PRINT`) are measured on this derivative. A different
    scan needs them re-measured.
  - Without the file, Encounter III still runs, but the print panels at the opening and in the
    comparison are blank.
  - Clear rights with the holder before publishing any build, screenshot or recording that shows
    the print. That includes the contact sheet.
- **NASA imagery** is generally not subject to copyright in the US, but its credit lines must be
  kept. The 2017 Crab panels carry the joint credit NASA, ESA, NRAO/AUI/NSF and G. Dubner
  (University of Buenos Aires). ESA material is usually released under CC BY 4.0 IGO. Confirm the
  terms of the XMM-Newton and Hubble contributions before publication. The 2008 Chandra image is
  credited NASA/CXC/SAO.
- three.js is MIT-licensed (`vendor/three-LICENSE`). `fonts/` is a symlink to the repository's
  `public/fonts`.

## Performance: measured on one machine only

These figures are from Chrome on an Apple M4, with a 2048×1536 drawing buffer. They were measured
over 30 consecutive renders with one forced readback. GPU time per frame, steady state:
- Crab: 1.3–1.6 ms
- Galileo: 1.2–2.2 ms
- Photo 51: 1.1 ms

The Photo 51 diffraction pass costs about 8 ms. It runs only on the frames where the structure is
changing, about 25 s of the 142, and is cached otherwise. It evaluates on the order of 10⁸ Bessel
terms per pass. On an integrated laptop GPU or a phone, expect those transitions to drop frames.
There is no adaptive quality yet: the render target is a fixed 512² half-float.

Not yet measured:
- Frame pacing under real rAF. The browser pane used for testing throttles rAF, so timing came
  from forced GPU readbacks.
- Power and thermal behaviour. A paused study keeps rendering every frame.
- Load time on a slow network. Media is about 2.1 MB, and three.js is about 2 MB unminified, with no
  build step.

## Device validation: not done

Tested:
- Chrome (Chromium) on macOS, Apple M4, at desktop size
- Chrome's emulated 375×812 mobile viewport (layout only)
- Keyboard, HUD clicks, tick seeking and the sound toggle at desktop size

Not tested:
- **Real phones and tablets.** Not tested on any physical device: touch input, iOS Safari's
  WebGL2 and half-float render targets, audio unlock on iOS, the notch and safe areas, or device
  memory with the 3200 px optical texture.
- **Safari and Firefox on desktop.**
- **Low-end or integrated GPUs**, and Windows and Linux drivers.
- **Landscape phones and very wide or very short windows.** Layouts switch at an aspect of 1.05
  and a width of 640 px, and nothing in between was checked.
- **`prefers-reduced-motion`.** The hold-at-each-scene behaviour is in the code but was not
  exercised in an emulated or real setting.
- **Screen readers.** Each canvas has an `aria-label` and captions are DOM text, but nothing was
  checked with VoiceOver or NVDA.
- **WebGL context loss and recovery.** Not handled.
