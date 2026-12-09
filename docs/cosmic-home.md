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
and puts focus back on the label. Leaving returns through browser history when the
referrer matches the return route. Direct entries use the validated return path. Intent (pointer over or focus on a label) prefetches the
encounter's page and three.js; nothing of an encounter loads with the home itself.

Encounters start through `lib/boot.js`. Without WebGL2, or if the encounter throws while starting,
the page shows its title, description and way out instead of going blank. Sound never starts on
its own. Under reduced motion the score holds at each scene. A hidden or paused encounter stops
drawing.

## Rights and provenance

Toni describes toni.ltd as his personal intellectual site. The same asset list is used for
public previews and a future production build.

| Material | Source and treatment |
|---|---|
| Generated sky, nebula and star | The original composition was made with ChatGPT image generation. Google Nano Banana extracted independently positionable layers. The approved experiment at `fb7a620` registers them. The implementation crops, masks, blends and re-encodes the layer derivatives, including the lower-bandwidth phone variants and the social card. Toni’s production brief identifies the tools. Exact model versions and original job metadata remain unverified. |
| Homepage moons | Meeus chapter 44 configuration rendered live. The extracted artistic moon layer remains a fallback. |
| Diffraction | Our calculation and computed still. The photographic appearance of the calculated plate is a simulation of density and grain. |
| Optical and infrared | Hubble/STScI and Spitzer/JPL-Caltech from the 2017 release, credited with A. Loll et al. and T. Temim et al. The bands are recoloured. |
| X-ray | Chandra/CXC, with the 2008 NASA/CXC/SAO/F. Seward et al. close view. The images are recoloured and the close view registered to the main field. |
| Closing view of the Crab | The credited optical, infrared and X-ray bands from the study, blended in the shader. |
| Radio, ultraviolet and the 2017 five-band composite | Excluded from the public asset tree. NRAO’s policy asks for permission from named outside institutions. The applicable ESA permission for the XMM-Newton image remains unconfirmed. |
| Photograph 51 | Science History Institute catalogue link. The encounter consists of its calculated pattern and molecular model. |
| three.js | MIT. See `public/encounters/vendor/three-LICENSE`. |

Sources include [OpenAI terms](https://openai.com/policies/terms-of-use/), [Google terms](https://policies.google.com/terms), [NASA media guidance](https://www.nasa.gov/nasa-brand-center/images-and-media/), [STScI copyright](https://www.stsci.edu/copyright), [Chandra image use](https://chandra.harvard.edu/photo/image_use.html), [NRAO media policy](https://public.nrao.edu/media-resources/), [the 2017 release](https://science.nasa.gov/asset/hubble/crab-nebula-in-multiple-wavelengths/) and [the archival entry for Photograph 51](https://digital.sciencehistory.org/works/mjir8wn).

## Rollback

The production state before this replacement is tagged locally as `production/pre-cosmic-home`.
It points to the pre-replacement `main` commit `06c32da`.

To roll back:

1. Revert the merge commit of the replacement PR on `main` (`git revert -m 1 <merge>`), and deploy
   `main` as usual.
2. Or, in Cloudflare Pages, re-promote the last deployment built from `06c32da`. Nothing in the
   replacement changes storage formats the old site reads, and it adds no server state.
