// Canonical chapter-by-chapter storytelling scripts & spatial choreography for all three native encounters.
// Grounded in primary historical records and exact physics — calm, understated intellectual voice
// without theatrical inventions, exaggerated scientific claims, or prescribed emotional reactions.

export const VOICE_DIRECTION = {
  voice: 'George',
  style:
    'Calm, unhurried, contemplative scientific voice in a quiet study. '
    + 'Warm clarity, restrained precision, crisp articulation, natural breathing pauses between turns of thought, never theatrical or rushed.',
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
        slate: 'KAIFENG · BEFORE DAWN, JULY 1054',
        caption: 'Toward the southern horn of Taurus, the unaided eye finds only familiar stars.',
        narration:
          'Kaifeng, before dawn, July ten fifty-four. Imperial astronomers watching the eastern sky look toward the southern horn of Taurus. On the star charts, and above the horizon, the field beside zeta Tauri appears dark and ordinary.',
        durationSec: 15.0,
        state: { phase: 'taurus', band: 'all', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'hidden' },
      },
      {
        id: 'crab-02-1054',
        label: '1054',
        slate: '4 JULY 1054 · RECORDED IN THE SONG HUIYAO',
        caption: 'On 4 July 1054, a guest star appeared near the southern horn. For twenty-three days it was visible in daylight.',
        narration:
          'On the fourth of July, Song court records note a guest star near Tianguan — zeta Tauri. Visible by day like Venus, with pointed rays on all sides, it remained in daylight view for twenty-three days.',
        durationSec: 14.5,
        state: { phase: 'supernova', band: 'all', stack: 0, guest: 1, daylight: 0.72, chandraCore: 0, rulerSpan: 'hidden' },
      },
      {
        id: 'crab-03-gone',
        label: 'Gone',
        slate: 'JULY 1054 – APRIL 1056 · NIGHT SKY',
        caption: 'It remained visible at night until April 1056. After that, the unaided eye lost it.',
        narration:
          'It stays visible in the night sky for nearly two years, fading slowly until April ten fifty-six. After that, to the unaided eye, the patch beside the horn returns to darkness — though the debris of the explosion continues expanding outward at roughly fifteen hundred kilometres a second.',
        durationSec: 17.5,
        state: { phase: 'gone', band: 'all', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'hidden' },
      },
      {
        id: 'crab-04-optical',
        label: 'Visible',
        slate: 'HUBBLE SPACE TELESCOPE · VISIBLE LIGHT',
        caption: 'Through a telescope, the vanished star resolves into an expanding cage of glowing gas.',
        narration:
          'With enough glass to gather faint light, the empty patch resolves. Where the guest star faded, Hubble records a tangled cage of ionised gas filaments, now roughly eleven light-years across, still expanding from the ten fifty-four blast.',
        durationSec: 16.0,
        state: { phase: 'band', band: 'optical', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'optical' },
      },
      {
        id: 'crab-05-infrared',
        label: 'Infrared',
        slate: 'SPITZER SPACE TELESCOPE · INFRARED',
        caption: 'Longer than red, Spitzer maps warm dust and an interior synchrotron glow.',
        narration:
          'Step past the red edge of human sight into the infrared. Through Spitzer, the crisp outer filaments soften, revealing dust grains warmed by the nebula and a steady interior glow invisible in ordinary light.',
        durationSec: 14.5,
        state: { phase: 'band', band: 'infrared', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'infrared' },
      },
      {
        id: 'crab-06-radio',
        label: 'Radio',
        slate: 'VERY LARGE ARRAY · RADIO WAVES',
        caption: 'At ten centimetres, radio dishes trace high-energy electrons spiralling through magnetic fields.',
        narration:
          'At ten centimetres — some two hundred thousand times longer than visible light — the Very Large Array records synchrotron radiation: relativistic electrons spiralling through a magnetic field that fills the entire nebula.',
        durationSec: 14.5,
        state: { phase: 'band', band: 'radio', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'radio' },
      },
      {
        id: 'crab-07-uv',
        label: 'UV',
        slate: 'XMM-NEWTON · ULTRAVIOLET',
        caption: 'Shorter than violet, ultraviolet light concentrates toward the energetic interior.',
        narration:
          'Move shorter than violet into the ultraviolet. XMM-Newton records higher-energy emission tightening around the interior, pointing toward a power source deeper inside the cloud.',
        durationSec: 12.5,
        state: { phase: 'band', band: 'ultraviolet', stack: 0, guest: 0, daylight: 0, chandraCore: 0, rulerSpan: 'ultraviolet' },
      },
      {
        id: 'crab-08-core',
        label: 'Core',
        slate: 'CHANDRA X-RAY OBSERVATORY · 2008 CORE',
        caption: 'In X-rays, the filamentary cage falls away. At the centre, the collapsed 1054 star turns thirty times a second.',
        narration:
          'In X-rays, the filamentary cage falls away. Chandra isolates the engine at the centre: the collapsed neutron-star remnant of ten fifty-four, about twenty kilometres wide, spinning thirty times every second and driving glowing rings and polar jets into the surrounding nebula.',
        durationSec: 17.5,
        state: { phase: 'core', band: 'xray', stack: 0, guest: 0, daylight: 0, chandraCore: 1, rulerSpan: 'xray' },
      },
      {
        id: 'crab-09-together',
        label: 'Together',
        slate: 'ALL FIVE WAVELENGTHS · 3D SPECTRAL STACK',
        caption: 'The eye spans a factor of two in wavelength. These five instruments span hundreds of millions.',
        narration:
          'Everything the human eye can detect lies within a single factor of two in wavelength. Separated across depth, these five records span hundreds of millions. The remnant has been expanding and radiating across every band all along; each instrument changed which part of its physics could enter view.',
        durationSec: 18.5,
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
        slate: 'PADUA · JANUARY 1610 · FIRST HOUR OF NIGHT',
        caption: 'In January 1610, Galileo turned a twenty-power refractor toward Jupiter.',
        narration:
          'Padua, January sixteen ten. With a refractor magnifying roughly twenty times, Galileo turns from the Moon and fixed stars toward Jupiter — a steady light in the winter sky.',
        durationSec: 12.5,
        state: { mode: 'padua', day: 0, unfold: 0, eyepiece: 0, notebookUpTo: -1 },
      },
      {
        id: 'galileo-02-jan7',
        label: '7 Jan',
        slate: '7 JANUARY 1610 · 17:00 UT',
        caption: 'Three small bright points stood on one straight line beside Jupiter — two east, one west.',
        narration:
          'On the evening of January seventh, three small bright points appear beside Jupiter’s disc, arranged along a straight line: two to the east, one to the west. At first Galileo takes them for fixed background stars, noting their alignment and brightness in ink.',
        durationSec: 16.5,
        state: { mode: 'padua', day: 0, unfold: 0, eyepiece: 1, notebookUpTo: 0 },
      },
      {
        id: 'galileo-03-jan8',
        label: '8 Jan',
        slate: '8 JANUARY 1610 · 17:00 UT',
        caption: 'The next night all three stood to the west — opposite to Jupiter’s computed motion.',
        narration:
          'On January eighth he returns to Jupiter — led, he wrote, by I know not what fate — and finds all three points to the west of the planet. If they were fixed stars, Jupiter would have to be moving east, contrary to the astronomical computations.',
        durationSec: 15.5,
        state: { mode: 'padua', day: 1, unfold: 0, eyepiece: 1, notebookUpTo: 1 },
      },
      {
        id: 'galileo-04-jan9',
        label: '9 Jan',
        slate: '9 JANUARY 1610 · OVERCAST',
        caption: 'Cloud covered Padua on the ninth. The record stops for a night.',
        narration:
          'On January ninth, cloud covers the sky over Padua. No observation is possible; the line in the record remains blank.',
        durationSec: 9.5,
        state: { mode: 'padua', day: 2, unfold: 0, eyepiece: 1, notebookUpTo: 2 },
      },
      {
        id: 'galileo-05-jan10',
        label: '10–11 Jan',
        slate: '10 & 11 JANUARY 1610 · CONSEQUENCE',
        caption: 'Only two appear, both east; by the eleventh their spacing shifts again. The motion belongs to them.',
        narration:
          'On the tenth, only two points appear, both east of Jupiter, suggesting a third lies hidden behind the disc. On the eleventh, two stand east again at a different spacing. Galileo concludes the motion does not belong to Jupiter passing fixed stars; the points are moving around Jupiter itself.',
        durationSec: 18.0,
        state: { mode: 'padua', day: 4, unfold: 0, eyepiece: 1, notebookUpTo: 4 },
      },
      {
        id: 'galileo-06-jan13',
        label: '13 Jan',
        slate: '13 JANUARY 1610 · FOUR SEEN TOGETHER',
        caption: 'For the first time, four points appear together — one east, three west.',
        narration:
          'On January thirteenth, four companion points appear together for the first time: one east of Jupiter, three to the west, very nearly on one straight line.',
        durationSec: 11.5,
        state: { mode: 'padua', day: 6, unfold: 0, eyepiece: 1, notebookUpTo: 6 },
      },
      {
        id: 'galileo-07-jan15',
        label: '15 Jan',
        slate: '15 JANUARY 1610 · NINE-NIGHT RECORD',
        caption: 'After another clouded night, all four stand west — shifting along one line without leaving Jupiter.',
        narration:
          'Clouds return on the fourteenth. On the fifteenth, all four appear to the west. Across the notebook page, the nightly shorthand repeats one constraint: four points moving back and forth along a single line, never separating from their planet.',
        durationSec: 15.5,
        state: { mode: 'padua', day: 8, unfold: 0, eyepiece: 1, notebookUpTo: 8 },
      },
      {
        id: 'galileo-08-waves',
        label: 'Waves',
        slate: 'NINE NIGHTS · UNFOLDED IN TIME',
        caption: 'Separate the nightly rows along time, and the shifting dots trace four continuous waves.',
        narration:
          'Separate those nightly rows along a vertical time axis. Connected from one evening to the next, the irregular one-dimensional positions resolve into four smooth, repeating sinusoidal waves of distinct periods.',
        durationSec: 13.5,
        state: { mode: 'padua', day: 6, unfold: 0.52, eyepiece: 0, notebookUpTo: -1 },
      },
      {
        id: 'galileo-09-circles',
        label: 'Circles',
        slate: 'A WAVE IS A CIRCLE SEEN EDGE-ON',
        caption: 'View the plane from above: four waves collapse into four concentric orbits.',
        narration:
          'A sine wave in one dimension is the edge-on projection of circular motion. Viewed from above the orbital plane, the nine-night record reduces to four concentric orbits around Jupiter.',
        durationSec: 12.5,
        state: { mode: 'padua', day: 6, unfold: 1.0, eyepiece: 0, notebookUpTo: -1 },
      },
      {
        id: 'galileo-10-conclusion',
        label: 'Meaning',
        slate: 'GALILEO · SIDEREUS NUNCIUS, MARCH 1610',
        caption: 'It did not prove that the Earth moves. It showed that not everything revolves around us.',
        narration:
          'In Sidereus Nuncius, published that March, Galileo described four planets circling Jupiter as Venus and Mercury circle the Sun. Those four points did not by themselves prove that the Earth moves. They established something more decisive against the old certainty: the sky holds more than one centre of motion.',
        durationSec: 19.0,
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
        caption: 'At 1.54 Å, no laboratory lens focused these X-rays into a direct atomic picture. Structure had to be inferred from its shadow.',
        narration:
          'King’s College London, May nineteen fifty-two. After sixty-two hours of exposure to copper X-rays through a hydrated fibre of DNA, Rosalind Franklin and Raymond Gosling develop a dark cross of spots on film. At one-point-five-four angstroms, no laboratory lens could refract these X-rays into a direct atomic image. To read the pattern, one proposes a geometry and tests what shadow it casts.',
        durationSec: 23.0,
        state: { preset: 4, filmMode: 1, hideMolecule: true, callout: 'none' },
      },
      {
        id: 'diff-02-atom',
        label: 'One atom',
        slate: 'MODEL I · SINGLE SCATTERER',
        caption: 'A single point scatterer produces an even radial haze — no spacing, no orientation.',
        narration:
          'Begin with the simplest geometry: a single point scatterer in the beam. It spreads radiation smoothly in every direction, leaving an even haze with no hint of repeating structure.',
        durationSec: 12.0,
        state: { preset: 0, filmMode: 0, hideMolecule: false, callout: 'none' },
      },
      {
        id: 'diff-03-column',
        label: 'Column',
        slate: 'MODEL II · PERIODIC VERTICAL STACK',
        caption: 'A regular vertical stack concentrates scattered waves into parallel horizontal layer lines.',
        narration:
          'Arrange scatterers along a vertical column at regular intervals. Interference now concentrates the scattered intensity onto equally spaced horizontal layer lines.',
        durationSec: 12.5,
        state: { preset: 1, filmMode: 0, hideMolecule: false, callout: 'none' },
      },
      {
        id: 'diff-04-coil',
        label: 'Coil',
        slate: 'MODEL III · SINGLE HELIX (R = 9.5 Å)',
        caption: 'Coiling the column into a helix opens the layer lines into a diagonal cross.',
        narration:
          'Coil that vertical stack outward into a helix of constant pitch and radius. On the detector, the horizontal layer lines split away from the centre and open into an unmistakable X. The cross is the Fourier signature of a helix.',
        durationSec: 14.5,
        state: { preset: 2, filmMode: 0, hideMolecule: false, callout: 'none' },
      },
      {
        id: 'diff-05-two-strands',
        label: '½ Turn',
        slate: 'MODEL IV · TWO STRANDS HALF A TURN APART',
        caption: 'A second strand half a turn out of phase cancels every odd-numbered layer line.',
        narration:
          'Now add a second helical strand exactly half a turn away from the first. Along every odd-numbered layer line, waves from the two strands arrive out of phase and cancel completely, leaving only the even lines.',
        durationSec: 13.5,
        state: { preset: 3, filmMode: 0, hideMolecule: false, callout: 'none' },
      },
      {
        id: 'diff-06-three-eighths',
        label: '⅜ Turn',
        slate: 'MODEL V · PHASE OFFSET 0.375 (THREE-EIGHTHS)',
        caption: 'Shifting the second strand to three-eighths restores the odd lines and extinguishes the fourth.',
        narration:
          'On the DNA B-form film, however, the odd lines were present, while the fourth layer line was almost absent. Shifting the second strand from half a turn to three-eighths restores the odd lines and places destructive interference on the fourth — fixing the asymmetric offset between the two backbones.',
        durationSec: 17.5,
        state: { preset: 4, offset: 0.375, wBase: 0, filmMode: 0, hideMolecule: false, callout: 'layer4' },
      },
      {
        id: 'diff-07-bases',
        label: 'Bases',
        slate: 'DNA B-FORM · TEN BASE PAIRS PER 34 Å TURN',
        caption: 'Ten stacked base pairs per 34 Å turn produce strong meridional arcs at 3.4 Å.',
        narration:
          'Place ten flat base-pair scatterers inside each thirty-four-angstrom turn, spaced three-point-four angstroms apart. Strong meridional arcs appear at the top and bottom of the pattern, directly recording that internal vertical repeat.',
        durationSec: 14.5,
        state: { preset: 4, offset: 0.375, wBase: 1, filmMode: 0, hideMolecule: false, callout: 'arc34' },
      },
      {
        id: 'diff-08-film',
        label: 'Film',
        slate: 'SILVER-HALIDE EXPOSURE · WATER, DISORDER & GRAIN',
        caption: 'The photograph did not show the molecule. It ruled out most of the molecules it might have been.',
        narration:
          'Add surrounding water scattering, slight misalignment of the molecules in the fibre, and photographic grain, and the computed pattern comes to resemble the familiar B-form photograph. The photograph did not show the molecule. It ruled out most of the molecules it might have been.',
        durationSec: 15.5,
        state: { preset: 4, offset: 0.375, wBase: 1, filmMode: 1, hideMolecule: false, callout: 'none' },
      },
    ],
  },
};
