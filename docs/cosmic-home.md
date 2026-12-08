# The cosmic home

The entrance to toni.ltd is one composition: the purpose sentence, a star, four points of light,
the shadow of a structure, and a nebula. Each point of light leads to the encounter it names. The
approved prototype (`experiments/cosmic-home/`, commit fb7a620) is the visual source of truth.
Behind the entrance, the interior pages keep their own restrained editorial layout.

| What | Where |
|---|---|
| The home | `src/cosmic/` (`CosmicHome.tsx`, `cosmic.css`, `art/`) |
| Which encounters the sky shows, and where | `src/cosmic/selection.ts` (the editorial selection) |
| The encounter catalogue | `src/site/encounters.ts` |
| The encounters themselves | `public/encounters/<slug>/`, static pages outside the app |
| Interior pages and nav | `src/site/` |

## Routes

| Path | Page |
|---|---|
| `/` | the cosmic home |
| `/thesis` | the complete current thesis and its earlier versions |
| `/encounters` | the encounters, with the play sketches |
| `/encounters/<slug>/` | an encounter (static page; `?return=` and `?t=` below) |
| `/work`, `/work/:id` | work |
| `/essays`, `/read/:id` | writing, and the essay reader |
| `/play`, `/play/:id` | play |
| `/who` | about; `/now` and `/hi` are reached from it |
| `/writing/:id`, `/read/:id/full` | redirect to `/read/:id` |
| anything else | redirects to `/` |

Every path `main` served before the replacement still resolves. `public/_redirects` is unchanged;
the encounters are real folders, and Cloudflare Pages serves those ahead of the `/* /index.html 200`
rewrite (checked with `wrangler pages dev dist`).

## What is observed, computed, reconstructed or imagined

| Element | Kind | Said on the page |
|---|---|---|
| Background sky, nebula, star | artist's impression (generated imagery) | "Crab Nebula / M1 · Artist's impression"; the star's note ends "artist's impression" |
| The four points of light | computed, live | "Jupiter and its moons at HH:MM, computed", and whether spacing is to scale or eased |
| The shadow of a structure | computed from a model, with an artistic look | "Calculated from a model helix, ten units to a turn · not a photograph" |
| Encounter I's Crab images | observation (2017 release; Chandra 2008), recoloured | slates name each telescope; credits under each; "Colour: assigned by us" |
| Encounter II's moons | computed for each night of January 1610 | in the encounter |
| Encounter III's pattern | computed live from the model | "calculated from the model · not the photograph" |

The notes are part of each label's accessible description (`aria-describedby`). They appear on
hover or focus; nothing has to be chased to be read.

### The four points of light

`src/cosmic/jovian.ts` computes the Galilean moons with the lower-accuracy method of Meeus,
*Astronomical Algorithms* (2nd ed.), chapter 44. This is the calculation Encounter II uses
(`public/encounters/lib/jovian.js`), and `jovian.test.ts` keeps the two equal. Offsets are in
Jupiter radii, with west drawn to the right, as the sky looks to the eye.

`moonLayout.ts` maps the offsets onto the approved art. The scale (200 px for 26.4 Jupiter radii)
fits Callisto's greatest elongation inside the composition. A moon within 1.05 radii of the disc's
centre is in front of or behind Jupiter, and is not drawn. Where two moons would merge, the layout
eases them apart, outward from Jupiter, to a minimum gap. When it does, the note says "spacing eased
where two would merge" instead of "spacing to scale". Positions are recomputed every minute while
the page is visible. Jupiter is drawn too, as the brightest point.

### The shadow of a structure

`src/cosmic/diffraction.ts` computes X-ray fibre diffraction from helical point scatterers. This is
the model Encounter III calculates, for the structure Photograph 51 is consistent with: pitch 34 Å,
ten units to a turn, the second strand three-eighths of a turn along, bases inside, Cu Kα on flat
film.

    I(qR, qz) = Σ f_a f_b J0(qR·ρ) cos(qz·Δz), averaged over rotation about the fibre axis

Reality sets the geometry: every spot and layer line falls where this sum puts it. The look is
artistic, and is confined to the last lines of the shader (`SKY_LOOK`):

- log gain;
- a held-back centre with a soft beam glow;
- a dissolve of the outer lines into the dark;
- silver-blue colour.

The look was fitted to the approved image's visual weight: its mean light, and the share of that
light in the centre. On attention the pattern gains clarity: the blur lifts and contrast rises.

It is painted once, in eight bands across frames, and repainted only when the size changes by more
than 8%. Where WebGL2 is missing or fails, `art/diffraction-computed.webp` stands in. That still is
rendered from the same model by `scripts/renderDiffractionStill.mjs`. No artist-made diffraction
image ships.

## The encounter interface

Defined in one place, `public/encounters/lib/score.js`. The home uses only this:

- **URL**:
  - `?return=/PATH` — where leaving goes. Same-site paths only; the default is `/encounters`.
  - `?t=SECONDS` — opens at a moment.
  - `&paused` — holds it there.
- **Storage**: `localStorage["toni.encounters.<slug>"] = { t, ended, updatedAt }`, written on
  pause, on leaving, when the page is hidden, and every five seconds of play. An unfinished visit
  less than 30 days old resumes at the start of the scene where it stopped, and offers "From the
  start".
- **Script**: `window.encounter = { slug, duration, cues, t, playing, play(), pause(), seek(t),
  leave() }`.
- **Keys**:
  - Space plays and pauses.
  - The arrows step between scenes.
  - Esc leaves.

The home links each label to `/encounters/<slug>/?return=/`. On the way out it stores the chosen
slug and its scroll position in `sessionStorage` (`toni.home.departure`). On return it restores both
and puts focus back on the label. Intent (pointer over or focus on a label) prefetches the
encounter's page and three.js; nothing of an encounter loads with the home itself.

Encounters start through `lib/boot.js`. Without WebGL2, or if the encounter throws while starting,
the page shows its title, description and way out instead of going blank. Sound never starts on
its own. Under reduced motion the score holds at each scene. A hidden or paused encounter stops
drawing.

## Rights and provenance

| Asset | Source | Terms (as checked) | Status |
|---|---|---|---|
| `src/cosmic/art/background, nebula, star, moons` | generated artist's impressions, registered to the approved composition | depends on the generator's terms | **open:** the generator and its terms must be recorded here before publication |
| `src/cosmic/art/diffraction-computed.webp` | rendered from the model in this repository | ours | clear |
| `media/crab-optical.jpg` | 2017 release, Hubble (A. Loll et al.) | NASA/STScI: no copyright asserted, credit requested | credited on screen |
| `media/crab-infrared.jpg` | 2017 release, Spitzer (T. Temim et al.) | NASA/JPL-Caltech: as NASA, credit requested | credited on screen |
| `media/crab-radio.jpg` | 2017 release, VLA (G. Dubner et al.) | NRAO media policy: CC BY 4.0, credit clearly visible; named researchers may assert ownership | credited, licence linked, changes stated; **open:** confirm with NRAO/the authors for a company site |
| `media/crab-ultraviolet.jpg` | 2017 release, XMM-Newton | ESA: standard licence (educational or informational use) or CC BY-SA 3.0 IGO, image by image | **open:** confirm which applies to this panel, and that the use is within it |
| `media/crab-xray.jpg`, `crab-xray-chandra.jpg` | Chandra (F. Seward et al.; 2008 image NASA/CXC/SAO) | Chandra: no copyright asserted, credit requested; non-NASA data in multiwavelength images needs its owners' terms | credited on screen |
| `media/crab-composite.jpg` | 2017 release composite, NASA's colours | joint credit, including the third-party data above | joint credit on screen |
| Photograph 51 print | Science History Institute holding | not cleared | **not in the repository or the build.** Encounter III shows only the calculation and links to the holding |
| `vendor/three.*` | three.js | MIT (`vendor/three-LICENSE`) | clear |

Sources checked on 2026-12-08:

- NASA media guidelines: nasa.gov/nasa-brand-center/images-and-media
- Chandra image use: chandra.harvard.edu/photo/image_use.html
- STScI copyright: stsci.edu/copyright
- NRAO media resources: public.nrao.edu/media-resources
- ESA XMM-Newton conditions: cosmos.esa.int/web/xmm-newton/conditions
- The 2017 release credit: public.nrao.edu/news/image-release-crab-nebula

## Rollback

The production state before this replacement is tagged locally as `production/pre-cosmic-home`.
It is the `main` commit `06c32da`, and the tag has not been pushed.

To roll back:

1. Revert the merge commit of the replacement PR on `main` (`git revert -m 1 <merge>`), and deploy
   `main` as usual.
2. Or, in Cloudflare Pages, re-promote the last deployment built from `06c32da`. Nothing in the
   replacement changes storage formats the old site reads, and it adds no server state.
