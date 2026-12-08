# Thesis and encounters: two explorations

Two working answers to one question: how does the thesis relate to the three encounters in
`../three-encounters/`? Both let a visitor read the thesis, notice the encounters, enter one and
come back to where they were. Neither is wired into the site.

- **A · Marginalia** (`marginalia/`): the thesis is a page you read, one sentence at a time, in
  ink on paper. Three sentences have something in their margin, drawn in the page's own medium: a
  point of light, a row of Galileo's marks, a calculated diffraction pattern. Following one turns
  the page to night and the encounter takes over. Coming back, the fragment has changed, the
  phrase it answered is underlined in pencil, and a short note is written beside it. The pencil
  stays on later visits.
- **B · Orbits** (`orbits/`): the thesis stands in the middle of a dark screen, and the encounters
  orbit it on inclined paths. They pass behind its sentences and in front of them, lighting each
  sentence as they go. Attending to one (hover or focus) slows every orbit and lights the
  sentence that encounter belongs to. Following one moves the view into the body, and the
  encounter opens where its first light appears. Coming back puts the body where it was in its
  orbit, and from then on that orbit is drawn.

## Run

The explorations open the studies in a same-origin frame, so serve the whole `experiments/`
folder from one origin:

```bash
python3 -m http.server 4191 --bind 127.0.0.1 --directory experiments
```

Then open <http://127.0.0.1:4191/thesis-encounters/>. Opening the files directly (`file://`) does
not work. Add `?fresh` to start without the memory of earlier visits. A visit made under `?fresh`
then replaces that memory. Each exploration also has its own control to forget.

`previews/` holds a still sequence of each exploration at 1280×800 and 375×812. They are stills;
the motion has to be seen running.

## What is shared, and what is not

The studies are not modified. Two small modules are shared by both explorations:

- `lib/visit.js` opens an encounter in a frame and redirects its own exits back to the page.
  Those exits are the HUD link, Esc, and the browser's Back. It reads how far the visitor got
  from the study's progress bar and notices when a study has ended. It also records where each
  study's first light appears, so a journey in can land there.
- `lib/diffraction.js` is a small WebGL2 painter for the same fibre-diffraction model Encounter III
  computes, in two looks: film (dark on light) and light (light on dark).

Everything else is per exploration, on purpose. This is not a proposal for site architecture.

## Limitations

- **Coupled to study internals.** `visit.js` depends on the studies' `.hud-leave`, `.hud-fill` and
  `.hud-play` elements. It reads the resume time from the progress bar's width, which is accurate
  to about a second. If a study's HUD changes, the return breaks. The study's own link text is
  replaced while it is framed.
- **Resume and end.** A study is resumed two seconds before where the visitor left it. A study
  that has played to its end returns the visitor five seconds after its "Again" appears, and is
  resumed from the start next time.
- **Handoff positions are measured, not derived.** The point where each study's first light
  appears was measured from its frames at 1280×800 and 375×812. Galileo's sky drifts as the study
  plays, so the handoff is close but not exact at other sizes and resume times. All three studies
  open from darkness, which hides most of the mismatch.
- **Rights.** Neither exploration uses the Photograph 51 print. Every diffraction pattern here is
  calculated, and the previews contain no frame of the print. The print is git-ignored (see
  `../three-encounters/README.md`), so in a clean checkout or a deployment Encounter III opens on
  an empty panel. The Crab images used by both explorations (`crab-optical.jpg`,
  `crab-composite.jpg`) carry the same outstanding rights questions listed in that README.
- **Live moons.** In Orbits, Jupiter's moons are placed for the visitor's current clock with the
  study's low-precision ephemeris (Meeus, ch. 44). That is good enough for their arrangement;
  it is not an observatory.
- **Devices.** Tested only in Chromium, at 1280×800 and in a 375×812 emulation, on one Apple M4
  machine, where both explorations hold 60 fps at DPR 2 (p95 frame 18 ms). Not tested on real
  phones, Safari or Firefox. WebGL2 is required for the diffraction patterns; there is no
  fallback.
- **Touch.** There is no hover on touch screens, so Orbits' titles and the attended sentence only
  appear for keyboard focus. Tapping a body enters at once. Orbits' bodies are moving targets.
  Hovering slows them, but on touch nothing slows them before the tap.
- **Keyboard and motion.** Fragments and bodies are buttons with descriptive labels; focus returns
  to them after a visit. After a keyboard return in Orbits, the focused body's title can sit over
  a sentence. With reduced motion, Orbits holds still at its clock positions and every journey
  becomes a short fade.
- **Memory** is `localStorage` only. In private browsing it lasts for the visit.
