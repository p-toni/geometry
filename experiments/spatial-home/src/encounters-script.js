// Canonical chapter-by-chapter storytelling scripts & spatial choreography for all three native encounters.
// Crafted around zoomed-in scenes (location, physical action, inner thought, embodied emotion, real words)
// so on-screen `caption` stays spare (1-2 lines) while `narration` delivers vivid spoken documentary audio.

export const VOICE_DIRECTION = {
  voice: 'Charon',
  style:
    'Calm, unhurried, contemplative scientific storyteller in a quiet observatory. '
    + 'Warm clarity, understated wonder, crisp articulation, natural breathing pauses between turns of thought, never theatrical or rushed.',
};

export const ENCOUNTER_SCRIPTS = {
  crab: {
    id: 'crab',
    kicker: 'ENCOUNTER I · BEYOND SIGHT',
    title: 'Beyond sight',
    beats: [
      {
        id: 'crab-01-taurus',
        label: 'Taurus',
        slate: 'KAIFENG OBSERVATORY · BEFORE DAWN, JULY 1054',
        caption: 'Look toward the southern horn of Taurus. To the unaided eye, only quiet stars.',
        narration:
          'Kaifeng, before dawn, July ten fifty-four. On the wooden platform of the imperial observatory, the astronomer Yang Weide lifts his eyes toward the southern horn of Taurus. He checks his chart, then checks the sky. Same quiet stars. Same dark gap beside the horn.',
        durationSec: 16.5,
        state: { phase: 'taurus', band: 'all', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'hidden' },
      },
      {
        id: 'crab-02-1054',
        label: '1054',
        slate: '4 JULY 1054 · VISIBLE IN DAYLIGHT, LIKE VENUS',
        caption: 'A guest star flared beside the horn. For twenty-three days it shone in daylight.',
        narration:
          'Then, on the fourth of July, he stops dead. Right beside the horn, a blazing new point of light is cutting straight through the morning blue. He shades his eyes against the rising sun and still sees it — white and sharp as Venus. He picks up his brush and writes to the emperor: A guest star has appeared. Visible even in daylight.',
        durationSec: 20.0,
        state: { phase: 'supernova', band: 'all', stack: 0, guest: 1, daylight: 0.72, chandraCore: 0, rulerSpan: 'hidden' },
      },
      {
        id: 'crab-03-gone',
        label: 'Gone',
        slate: '1054 – 1056 · SIX HUNDRED AND FIFTY-THREE NIGHTS',
        caption: 'It lingered for six hundred and fifty-three nights. Then the eye lost it.',
        narration:
          'For twenty-three days it burns through the afternoon. For six hundred and fifty-three nights it watches over the courtyard. Then one spring evening, the watchman looks up, squints into the dark, and thinks — it’s gone. For nine hundred years, everyone who glances at Taurus sees an empty sky.',
        durationSec: 17.5,
        state: { phase: 'gone', band: 'all', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'hidden' },
      },
      {
        id: 'crab-04-optical',
        label: 'Visible',
        slate: 'HUBBLE SPACE TELESCOPE · VISIBLE LIGHT',
        caption: 'Nine centuries later, through a telescope: a ghost still tearing outward from the blast.',
        narration:
          'Fast-forward nine centuries. Inside a dark dome, an astronomer points a telescope at that exact patch of emptiness and opens the shutter. When the image emerges, she leans in close. Wait — it never left. Hanging right where the guest star vanished is a ragged cage of glowing gas, still tearing outward from the blast.',
        durationSec: 19.0,
        state: { phase: 'band', band: 'optical', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'optical' },
      },
      {
        id: 'crab-05-infrared',
        label: 'Infrared',
        slate: 'SPITZER SPACE TELESCOPE · INFRARED',
        caption: 'Beyond red, warm dust and an unbroken inner glow emerge from the dark.',
        narration:
          'Now trade glass for a sensor that feels heat. Step just past red, into the infrared, and watch the jagged cage soften. Inside it, a warm sea of dust and restless energy has been glowing steadily the whole time — invisible to every human eye that ever lived.',
        durationSec: 16.0,
        state: { phase: 'band', band: 'infrared', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'infrared' },
      },
      {
        id: 'crab-06-radio',
        label: 'Radio',
        slate: 'VERY LARGE ARRAY · RADIO WAVES',
        caption: 'Steel dishes in New Mexico catch waves tens of thousands of times longer than light.',
        narration:
          'Pull back again — to steel dishes in the New Mexico desert listening to radio waves tens of thousands of times longer than light. Suddenly the outer gas fades, and a vast, humming magnetic skeleton rises in its place.',
        durationSec: 14.0,
        state: { phase: 'band', band: 'radio', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'radio' },
      },
      {
        id: 'crab-07-uv',
        label: 'UV',
        slate: 'XMM-NEWTON · ULTRAVIOLET',
        caption: 'Shorter than violet, a fierce glow tightens around something still awake at the centre.',
        narration:
          'Now swing to the far edge of vision, shorter than violet. In ultraviolet light, XMM-Newton catches a harsher, hotter blaze pouring out from deep inside the cloud. Something at the centre is still awake.',
        durationSec: 13.5,
        state: { phase: 'band', band: 'ultraviolet', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'ultraviolet' },
      },
      {
        id: 'crab-08-core',
        label: 'Core',
        slate: 'CHANDRA X-RAY OBSERVATORY · 2008 CORE',
        caption: 'In X-rays, the shell vanishes. At its centre, the 1054 star still turns thirty times a second.',
        narration:
          'Switch to X-rays — and your breath catches. The whole outer shell drops away into blackness. Sitting dead in the middle is the collapsed heart of the ten fifty-four star, crushed to the size of a city, spinning thirty times every second — whipping glowing rings and jets straight out into the dark.',
        durationSec: 18.0,
        state: { phase: 'core', band: 'xray', stack: 0, guest: 0, daylight: 0, chandraCore: 1, rulerSpan: 'xray' },
      },
      {
        id: 'crab-09-together',
        label: 'Together',
        slate: 'ALL FIVE WAVELENGTHS · 3D SPECTRAL STACK',
        caption: 'The eye spans a factor of two. These five layers span hundreds of millions. It had been there all along.',
        narration:
          'Everything a human eye can ever see fits inside one tiny sliver — wavelengths within a factor of two. Tilt these five layers through space, and they span hundreds of millions. Look back at that quiet corner of Taurus. Nothing in the sky changed between ten fifty-four and tonight. Only what we learned to see. It had been there all along.',
        durationSec: 21.0,
        state: { phase: 'stack', band: 'all', stack: 1, guest: 0, daylight: 0, chandraCore: 0.35, rulerSpan: 'all' },
      },
    ],
  },

  galileo: {
    id: 'galileo',
    kicker: 'ENCOUNTER II · FOUR POINTS OF LIGHT',
    title: 'Four points of light',
    beats: [
      {
        id: 'galileo-01-padua',
        label: 'Padua',
        slate: 'PADUA GARDEN · JANUARY 1610 · FIRST HOUR OF NIGHT',
        caption: 'Galileo steps into the winter air, aims two hand-ground lenses at Jupiter, and presses his eye to the rim.',
        narration:
          'A cold January night in Padua, sixteen ten. Galileo steps out into his garden, breath fogging the dark air. He rests a leather tube — two lenses he ground by hand — on a wooden stand, aims it at a steady light in Taurus, and presses his eye to the brass rim.',
        durationSec: 16.5,
        state: { mode: 'padua', day: 0, unfold: 0, eyepiece: 0, notebookUpTo: -1 },
      },
      {
        id: 'galileo-02-jan7',
        label: '7 Jan',
        slate: '7 JANUARY 1610 · 17:00 UT',
        caption: 'Beside Jupiter sit three bright points in a straight line — two east, one west.',
        narration:
          'January seventh. Jupiter’s disc swims into focus — and right beside it sit three tiny points of light in a dead-straight line: two east, one west. He lowers the tube, blinks, looks again. Strange, he thinks. Three little fixed stars, lined up like beads. He sketches them quickly in ink and goes inside.',
        durationSec: 18.5,
        state: { mode: 'padua', day: 0, unfold: 0, eyepiece: 1, notebookUpTo: 0 },
      },
      {
        id: 'galileo-03-jan8',
        label: '8 Jan',
        slate: '8 JANUARY 1610 · 17:00 UT',
        caption: 'All three now stand to the west — as if Jupiter had moved backward against the tables.',
        narration:
          'The very next evening, he steps back out expecting Jupiter to have drifted westward past them, just as every table in Europe says it must. He puts his eye to the lens — and freezes. All three stars are now to the west. He pulls back from the eyepiece, frowning at his notebook. Wait… if those stars didn’t move, then Jupiter just walked backward.',
        durationSec: 20.5,
        state: { mode: 'padua', day: 1, unfold: 0, eyepiece: 1, notebookUpTo: 1 },
      },
      {
        id: 'galileo-04-jan9',
        label: '9 Jan',
        slate: '9 JANUARY 1610 · CLOUDS OVER PADUA',
        caption: 'Thick winter clouds shut the sky. He writes a single word: clouds.',
        narration:
          'January ninth. He carries the tube out into the chill, tilts it up — and sees nothing but thick winter cloud. He closes his notebook, writes a single word — clouds — and spends a restless night turning the puzzle over in his head.',
        durationSec: 14.5,
        state: { mode: 'padua', day: 2, unfold: 0, eyepiece: 1, notebookUpTo: 2 },
      },
      {
        id: 'galileo-05-jan10',
        label: '10–11 Jan',
        slate: '10 & 11 JANUARY 1610 · THE TURNING POINT',
        caption: 'One light vanishes behind Jupiter. By the eleventh, he sets his quill down: they travel with it.',
        narration:
          'On the tenth, the clouds part. Only two lights remain, both to the east. Where on Earth did the third one go? Then on the eleventh, two again — at brand-new distances. He sets his quill down, leaning back in his chair. They aren’t background stars at all, he realises. Jupiter isn’t passing them. It’s carrying them.',
        durationSec: 19.5,
        state: { mode: 'padua', day: 4, unfold: 0, eyepiece: 1, notebookUpTo: 4 },
      },
      {
        id: 'galileo-06-jan13',
        label: '13 Jan',
        slate: '13 JANUARY 1610 · FIRST SIGHTING OF ALL FOUR',
        caption: 'A fourth spark steps out from the glare. Four — one east, three west.',
        narration:
          'Two nights later, January thirteenth. He adjusts the focus, counts left to right — one, two, three — and catches his breath. A fourth tiny spark has stepped out from behind Jupiter’s glare. Four. One east, three west.',
        durationSec: 14.5,
        state: { mode: 'padua', day: 6, unfold: 0, eyepiece: 1, notebookUpTo: 6 },
      },
      {
        id: 'galileo-07-jan15',
        label: '15 Jan',
        slate: '15 JANUARY 1610 · AFTER ONE MORE CLOUDED NIGHT',
        caption: 'After another clouded night, all four stand to the west — pacing along one straight axis.',
        narration:
          'Clouds seal the sky on the fourteenth. On the fifteenth, all four line up cleanly to the west. Page after page of his notebook fills with the same restless shorthand — dots sliding left and right along a single straight line, night after night, never leaving their host.',
        durationSec: 16.5,
        state: { mode: 'padua', day: 8, unfold: 0, eyepiece: 1, notebookUpTo: 8 },
      },
      {
        id: 'galileo-08-waves',
        label: 'Waves',
        slate: 'THE NINE-NIGHT RECORD · UNFOLDED IN TIME',
        caption: 'Lift those nine ink lines off the desk through time — and four braided waves appear.',
        narration:
          'Now lift those nine ink lines off Galileo’s desk and pull them apart through time. Trace each spark from one cold evening to the next — and the jittery dots suddenly smooth out into four graceful, braided waves.',
        durationSec: 13.5,
        state: { mode: 'padua', day: 6, unfold: 0.52, eyepiece: 0, notebookUpTo: -1 },
      },
      {
        id: 'galileo-09-circles',
        label: 'Circles',
        slate: 'A WAVE IS A CIRCLE SEEN EDGE-ON',
        caption: 'Tilt above the plane: four worlds gliding on concentric circles around Jupiter.',
        narration:
          'Because a wave is just a circle seen edge-on. Tilt your view above the plane, and the whole nine-night riddle snaps into silence: four worlds, each gliding around its own clean circle — moons orbiting another planet.',
        durationSec: 14.0,
        state: { mode: 'padua', day: 6, unfold: 1.0, eyepiece: 0, notebookUpTo: -1 },
      },
      {
        id: 'galileo-10-conclusion',
        label: 'Meaning',
        slate: 'GALILEO · SIDEREUS NUNCIUS, 1610',
        caption: 'It did not prove that the Earth moves. It showed that not everything moves around us.',
        narration:
          'In Sidereus Nuncius, Galileo wrote that he had found stars moving about Jupiter, as Venus and Mercury round the sun. In one winter week, a tube of glass broke a two-thousand-year spell. Those four sparks did not prove the Earth moves. They proved something quieter, and far more dangerous to certainty: that not everything in the sky revolves around us.',
        durationSec: 21.5,
        state: { mode: 'padua', day: 6, unfold: 1.0, eyepiece: 0, notebookUpTo: -1 },
      },
    ],
  },

  photo51: {
    id: 'photo51',
    kicker: 'ENCOUNTER III · THE SHADOW OF A STRUCTURE',
    title: 'The shadow of a structure',
    beats: [
      {
        id: 'diff-01-premise',
        label: 'Premise',
        slate: 'KING’S COLLEGE LONDON · MAY 1952 · Cu Kα, 1.5418 Å',
        caption: 'After 62 hours of X-rays, no lens can focus a picture. To read the shadow, imagine a shape and test what it casts.',
        narration:
          'May nineteen fifty-two, a quiet laboratory at King’s College London. After sixty-two hours of X-rays through a hair-thin fibre of wet DNA, Rosalind Franklin and Raymond Gosling lift the film from the developer bath and hold it to the light. No lens on Earth can focus X-rays into a picture. All they are staring at is a ghost — a cross of dark smears. You can’t look closer, the physics tells them. You have to imagine a shape, and ask what shadow it would cast.',
        durationSec: 26.0,
        state: { preset: 4, filmMode: 1, hideMolecule: true, callout: 'none' },
      },
      {
        id: 'diff-02-atom',
        label: 'One atom',
        slate: 'HYPOTHESIS I · SINGLE POINT SCATTERER',
        caption: 'One atom in the beam scatters a pale, empty fog — keeping all its secrets.',
        narration:
          'So start from almost nothing. Put a single atom in the X-ray beam and watch the screen. Waves bounce off it equally in every direction — a pale, empty fog. One point keeps all its secrets.',
        durationSec: 12.5,
        state: { preset: 0, filmMode: 0, hideMolecule: false, callout: 'none' },
      },
      {
        id: 'diff-03-column',
        label: 'Column',
        slate: 'HYPOTHESIS II · PERIODIC VERTICAL STACK',
        caption: 'Stack atoms like ladder rungs: regular rhythm sharpens the fog into parallel stripes.',
        narration:
          'Now stack atoms in a straight vertical column, evenly spaced like ladder rungs. Instantly, the fog snaps into sharp horizontal stripes. Wherever waves strike a regular rhythm, they write clean parallel lines.',
        durationSec: 13.0,
        state: { preset: 1, filmMode: 0, hideMolecule: false, callout: 'none' },
      },
      {
        id: 'diff-04-coil',
        label: 'Coil',
        slate: 'HYPOTHESIS III · SINGLE HELIX (R = 9.5 Å)',
        caption: 'Twist the ladder into a spiral, and the stripes swing open into an unmistakable X.',
        narration:
          'Now grab that straight ladder and twist it outward into a spiral. Watch what happens to the stripes — they split right down the centre and swing open into a bold diagonal X. There it is. Whenever nature builds a helix, X-rays draw a cross in the dark.',
        durationSec: 16.0,
        state: { preset: 2, filmMode: 0, hideMolecule: false, callout: 'none' },
      },
      {
        id: 'diff-05-two-strands',
        label: '½ Turn',
        slate: 'HYPOTHESIS IV · TWO STRANDS HALF A TURN APART',
        caption: 'Drop a second strand opposite the first: their waves collide and erase every odd rung.',
        narration:
          'Hold on — what if there isn’t one strand, but two? Drop a second spiral directly opposite the first, half a turn out of step. The two waves collide head-on, wiping every odd-numbered rung completely off the screen.',
        durationSec: 13.5,
        state: { preset: 3, filmMode: 0, hideMolecule: false, callout: 'none' },
      },
      {
        id: 'diff-06-three-eighths',
        label: '⅜ Turn',
        slate: 'HYPOTHESIS V · PHASE OFFSET 0.375 (THREE-EIGHTHS)',
        caption: 'Slide the second strand to three-eighths: the odd rungs return, and the fourth drops into darkness.',
        narration:
          'Now look back at Franklin’s film. Those odd lines were still there — it was the fourth rung that stood eerily empty. Slide the second strand from half a turn to three-eighths. Watch: the odd rungs flash back, and the fourth line drops straight into darkness. That single missing shadow locks in the exact tilt of the double helix.',
        durationSec: 19.5,
        state: { preset: 4, offset: 0.375, wBase: 0, filmMode: 0, hideMolecule: false, callout: 'layer4' },
      },
      {
        id: 'diff-07-bases',
        label: 'Bases',
        slate: 'DNA B-FORM · TEN BASE PAIRS PER 34 Å TURN',
        caption: 'Tuck ten paired bases inside each 34 Å turn: bright arcs flare top and bottom (3.4 Å).',
        narration:
          'One piece left. Tuck the paired chemical bases inside the staircase — ten flat steps for every thirty-four-angstrom turn. The moment they click into place, bright arcs flare at the very top and bottom of the pattern, pinning down the three-point-four angstrom climb between every rung.',
        durationSec: 17.0,
        state: { preset: 4, offset: 0.375, wBase: 1, filmMode: 0, hideMolecule: false, callout: 'arc34' },
      },
      {
        id: 'diff-08-film',
        label: 'Film',
        slate: 'SILVER-HALIDE EXPOSURE · WATER, DISORDER & GRAIN',
        caption: 'The plate never showed a molecule. It crossed out almost every other molecule life could have been.',
        narration:
          'Now let water cling to the fibre, let the strands sway slightly, and expose it onto silver-halide grain. Out of pure geometry, the famous shadow rises from the dark. That plate never showed anyone a molecule. It did something far stronger: it crossed out almost every molecule life could have been — until only one structure was left standing.',
        durationSec: 21.0,
        state: { preset: 4, offset: 0.375, wBase: 1, filmMode: 1, hideMolecule: false, callout: 'none' },
      },
    ],
  },
};
