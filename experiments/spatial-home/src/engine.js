import * as THREE from 'three';
import { STAGE_W, STAGE_H, createStarfield } from './starfield.js';
import { STRATA_DEFS, PHENOMENA_ANCHORS, createStrataArchitecture } from './strata.js';
import { CRAB_BANDS, createNebulaSystem, createPulsarAudio } from './nebula.js';
import { GALILEO_NIGHTS, createJovianSystem } from './jovian.js';
import { DIFFRACTION_PRESETS, createDiffractionSystem } from './diffraction.js';
import { ENCOUNTER_SCRIPTS } from './encounters-script.js';
import { createNarrator } from './narrator.js';

const urlParams = new URLSearchParams(window.location.search);
const rawSkyParam = (urlParams.get('sky') || 'hybrid').toLowerCase();
const SKY_MODE = ['artwork', 'procedural', 'hybrid'].includes(rawSkyParam) ? rawSkyParam : 'hybrid';
const SHOW_PERF = urlParams.has('perf');

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion = reducedMotionQuery.matches;

const canvas = document.getElementById('cosmos');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false,
});
renderer.setClearColor(0x06070a, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 140);

// Master spatial rig holding all 4 epistemic strata + encounter stages so camera & tilt stay gimbal-free
const strataRig = new THREE.Group();
strataRig.rotation.order = 'XYZ';
scene.add(strataRig);

// Four epistemic Modes of Observation:
//   0 = I · Appearance | 1 = II · Record | 2 = III · Geometry | 3 = IV · Field
const stratumGroups = STRATA_DEFS.map((def) => {
  const g = new THREE.Group();
  g.name = `stratum-${def.id}-${def.name.toLowerCase()}`;
  strataRig.add(g);
  return g;
});

// Idle-frame renderer wake forward declaration (wired once loop initializes)
let wakeRenderer = () => {};

const loader = new THREE.TextureLoader();

// Build all 4 epistemic strata & live computational phenomena inside one unified Three.js scene
const starfield = createStarfield(renderer);
scene.add(starfield.domeGroup);
stratumGroups[3].add(starfield.group);

const strataArch = createStrataArchitecture(stratumGroups);
strataRig.add(strataArch.pillarsGroup);
strataRig.add(strataArch.floorGridGroup);

const nebulaSys = createNebulaSystem(
  renderer,
  loader,
  stratumGroups[2],
  stratumGroups[1],
  stratumGroups[0],
  SKY_MODE,
  () => wakeRenderer(),
);
strataRig.add(nebulaSys.encounterGroup);

const jovianSys = createJovianSystem(stratumGroups[0], stratumGroups[1], stratumGroups[2]);
strataRig.add(jovianSys.encounterGroup);

const diffSys = createDiffractionSystem(renderer, stratumGroups[0], stratumGroups[1], stratumGroups[2]);
strataRig.add(diffSys.encounterGroup);

const pulsarAudio = createPulsarAudio();

// ---------------------------------------------------------------------------
// SPATIAL STATE & CAMERA CHOREOGRAPHY
// ---------------------------------------------------------------------------
const app = {
  width: window.innerWidth,
  height: window.innerHeight,
  dpr: Math.min(window.devicePixelRatio || 1, 2),

  mode: 'sky', // 'sky' | 'strata' | 'encounter'
  activeEncounter: null, // null | 'crab' | 'galileo' | 'photo51'
  overlay: null, // null | 'thesis' | 'about'

  // Continuous strata separation [0..1]
  strataSep: 0,
  targetStrataSep: 0,
  isolatedIdx: null,
  hoveredStratum: null,
  hoveredPhenom: null, // null | 'crab' | 'galileo' | 'photo51'

  // Smooth encounter transition weights [0..1]
  encW: { crab: 0, galileo: 0, photo51: 0 },
  hoverW: { crab: 0, galileo: 0, photo51: 0 },

  // Camera & user orbit/zoom/pan
  rigPitch: 0,
  rigYaw: 0,
  userPitch: 0,
  targetUserPitch: 0,
  userYaw: 0,
  targetUserYaw: 0,
  zoom: 1.0,
  targetZoom: 1.0,
  panX: 0,
  panY: 0,
  targetPanX: 0,
  targetPanY: 0,
  camTarget: new THREE.Vector3(0, 0, 0),
  camPos: new THREE.Vector3(0, 0, 17.5),

  // Pointer & drag
  pointerNorm: new THREE.Vector2(0, 0),
  isDragging: false,
  isPanDrag: false,
  dragDist: 0,
  lastPtrX: 0,
  lastPtrY: 0,

  time: 0,
  lastNow: performance.now(),
};

const raycaster = new THREE.Raycaster();
const projVec = new THREE.Vector3();

// ---------------------------------------------------------------------------
// DOM REFERENCES
// ---------------------------------------------------------------------------
const rootEl = document.documentElement;
const elStatement = document.getElementById('statement');
const elDepthSlider = document.getElementById('depth-slider');
const elDepthReadout = document.getElementById('depth-readout');
const elCreditMain = document.getElementById('credit-main');
const elCreditNote = document.getElementById('credit-note');
const elAboutSkyProv = document.getElementById('about-sky-provenance');
const elStratumNote = document.getElementById('stratum-note');
const elStratumNoteTitle = document.getElementById('stratum-note-title');
const elStratumNoteSub = document.getElementById('stratum-note-sub');
const elStratumNoteDesc = document.getElementById('stratum-note-desc');
const elStratumNoteMeta = document.getElementById('stratum-note-meta');
const elBtnReset = document.getElementById('btn-reset');
const elDockNav = document.getElementById('dock-nav');
const elDockEncounter = document.getElementById('dock-encounter');
const elEncounterHeader = document.getElementById('encounter-header');
const elEncounterKicker = document.getElementById('encounter-kicker');
const elEncounterTitle = document.getElementById('encounter-title');
const elStorySlate = document.getElementById('story-slate');
const elEncounterLine = document.getElementById('encounter-line');
const elStoryPlay = document.getElementById('btn-story-play');
const elStoryPlayLabel = document.getElementById('story-play-label');
const elStoryPrev = document.getElementById('btn-story-prev');
const elStoryNext = document.getElementById('btn-story-next');
const elStoryDots = document.getElementById('story-dots');
const elStoryCounter = document.getElementById('story-counter');
const elStoryVoice = document.getElementById('btn-story-voice');
const elStoryProgressFill = document.getElementById('story-progress-fill');
const elEmRuler = document.getElementById('em-ruler');

// Update provenance prose honestly for the active sky rendering mode
if (elAboutSkyProv) {
  if (SKY_MODE === 'procedural') {
    elAboutSkyProv.textContent = 'The resting Sky is rendered 100% procedurally in WebGL2 — an infinite 360° star dome, chromatic optical star shader, and GPU-baked 3D volumetric Crab Nebula (artist’s impression).';
  } else if (SKY_MODE === 'artwork') {
    elAboutSkyProv.textContent = 'The resting Sky displays our commissioned cosmic nebula and optical star artwork planes (artist’s impression) suspended inside a GPU-generated 360° star dome.';
  } else {
    elAboutSkyProv.textContent = 'The resting Sky reconstructs continuous 3D volumetric depth directly from our commissioned cosmic nebula artwork via real-time GPU raymarching and 3,000 color-sampled filament knots (artist’s impression), inside a GPU-generated 360° star dome and chromatic optical star shader.';
  }
}

// Projected 3D->2D HTML labels for the 3 phenomena
const phenomLabels = {
  crab: document.getElementById('lbl-crab'),
  galileo: document.getElementById('lbl-galileo'),
  photo51: document.getElementById('lbl-photo51'),
};

// Projected 3D->2D HTML callout badges for the 4 epistemic strata
const stratumPills = STRATA_DEFS.map((d) => document.getElementById(`stratum-pill-${d.id}`));

// Projected 3D->2D spectral plate badges inside Encounter I
const spectralLabels = CRAB_BANDS.map((b) => document.getElementById(`spec-lbl-${b.key}`));

// Projected 3D->2D Taurus star labels (Encounter I Beats 1-3)
const taurusLabels = [0, 1, 2].map((i) => document.getElementById(`taurus-lbl-${i}`));

// Encounter II eyepiece compass markers & accumulating nightly notebook
const elGalRimEast = document.getElementById('gal-rim-east');
const elGalRimWest = document.getElementById('gal-rim-west');
const elGalNotebook = document.getElementById('galileo-notebook');
const elGalNbRows = document.getElementById('galileo-nb-rows');

// Encounter III Bragg proof callouts (layer line 4 & 3.4 A meridional arcs)
const elCalloutLayer4 = document.getElementById('diff-callout-layer4');
const elCalloutArc34 = document.getElementById('diff-callout-arc34');

// Overlays
const overlays = {
  thesis: document.getElementById('overlay-thesis'),
  about: document.getElementById('overlay-about'),
};

// ---------------------------------------------------------------------------
// URL HASH & BROWSER HISTORY DEEP LINKS (#sky, #strata/1..4, #crab/1..9, #galileo/1..10, #diffraction/1..8)
// ---------------------------------------------------------------------------
let suppressHashSync = false;

function encounterKeyToSlug(key) {
  return key === 'photo51' ? 'diffraction' : key;
}

function slugToEncounterKey(slug) {
  if (slug === 'crab' || slug === 'galileo') return slug;
  if (slug === 'diffraction' || slug === 'photo51') return 'photo51';
  return null;
}

function computeCanonicalHash() {
  if (app.overlay === 'thesis') return '#thesis';
  if (app.overlay === 'about') return '#about';
  if (app.mode === 'encounter' && app.activeEncounter) {
    const slug = encounterKeyToSlug(app.activeEncounter);
    const beatNum = (narrator.getState().beatIdx || 0) + 1;
    return `#${slug}/${beatNum}`;
  }
  if (app.mode === 'strata') {
    return app.isolatedIdx !== null ? `#strata/${app.isolatedIdx + 1}` : '#strata';
  }
  return '#sky';
}

function syncUrlHash(push = false) {
  if (suppressHashSync) return;
  const nextHash = computeCanonicalHash();
  const currentHash = window.location.hash || '#sky';
  if (nextHash === currentHash) return;
  const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
  try {
    if (push) {
      window.history.pushState(null, '', nextUrl);
    } else {
      window.history.replaceState(null, '', nextUrl);
    }
  } catch {
    // Sandboxed / opaque origins may restrict history API
  }
}

// ---------------------------------------------------------------------------
// MODE & TRANSITION HELPERS
// ---------------------------------------------------------------------------
function syncUI() {
  rootEl.dataset.mode = app.mode;
  rootEl.dataset.encounter = app.activeEncounter || '';
  rootEl.dataset.overlay = app.overlay || '';
  rootEl.dataset.skyMode = SKY_MODE;

  // Top nav & dock active highlights
  document.querySelectorAll('[data-action="mode-sky"]').forEach((b) => {
    b.classList.toggle('is-active', app.mode === 'sky' && !app.overlay);
  });
  document.querySelectorAll('[data-action="mode-strata"]').forEach((b) => {
    b.classList.toggle('is-active', app.mode === 'strata' && !app.overlay);
  });
  document.querySelectorAll('[data-overlay]').forEach((b) => {
    b.classList.toggle('is-active', app.overlay === b.dataset.overlay);
  });
  document.querySelectorAll('[data-enter]').forEach((b) => {
    b.classList.toggle('is-active', app.activeEncounter === b.dataset.enter);
  });

  // Depth slider sync
  const pct = Math.round(app.targetStrataSep * 100);
  if (elDepthSlider && document.activeElement !== elDepthSlider) {
    elDepthSlider.value = String(pct);
  }
  if (elDepthReadout) elDepthReadout.textContent = `${pct}%`;

  // Stratum isolation note card (epistemic Mode of Observation — no forced thesis mapping!)
  if (app.mode === 'strata' && app.isolatedIdx !== null) {
    const def = STRATA_DEFS[app.isolatedIdx];
    elStratumNoteTitle.textContent = `Mode ${def.numeral} · ${def.name}`;
    if (elStratumNoteSub) elStratumNoteSub.textContent = def.subtitle;
    if (elStratumNoteDesc) elStratumNoteDesc.textContent = def.desc;
    elStratumNoteMeta.textContent = def.note;
    elStratumNote.hidden = false;
  } else {
    elStratumNote.hidden = true;
  }

  stratumPills.forEach((pill, i) => {
    if (!pill) return;
    pill.classList.toggle('is-isolated', app.isolatedIdx === i);
  });

  // Overlays
  Object.entries(overlays).forEach(([k, el]) => {
    if (!el) return;
    const open = app.overlay === k;
    el.hidden = !open;
    el.setAttribute('aria-hidden', open ? 'false' : 'true');
  });

  // Quiet Resting Sky chrome: hide bottom navigation dock on Resting Sky; reveal cleanly in Strata & Encounters!
  const inEnc = app.mode === 'encounter' && app.activeEncounter;
  elDockNav.hidden = app.mode !== 'strata';
  elDockEncounter.hidden = !inEnc;
  elEncounterHeader.hidden = !inEnc;

  document.querySelectorAll('.enc-controls').forEach((panel) => {
    panel.hidden = panel.dataset.for !== app.activeEncounter;
  });
  renderGalileoNotebook();

  // Update credit line & encounter header truthfully
  const skyCreditTag = SKY_MODE === 'procedural'
    ? '· PROCEDURAL 3D VOLUMETRIC IMPRESSION'
    : SKY_MODE === 'artwork'
      ? '· ARTIST’S IMPRESSION (FLAT ARTWORK)'
      : '· DEPTH-RECONSTRUCTED ARTIST’S IMPRESSION';

  if (!inEnc) {
    elCreditMain.textContent = 'CRAB NEBULA / M1';
    elCreditNote.textContent = app.targetStrataSep > 0.25
      ? '· MODES OF OBSERVATION · MEEUS CH. 44 · LIVE GPU BESSEL J₀'
      : skyCreditTag;
  } else if (app.activeEncounter === 'crab') {
    elEncounterKicker.textContent = 'ENCOUNTER I · MULTIWAVELENGTH OBSERVATION';
    elEncounterTitle.textContent = 'Beyond sight';
    updateCrabReadout({ keepCaption: true });
    elCreditMain.textContent = 'MESSIER 1 · NASA, ESA, NRAO/AUI/NSF, G. DUBNER & NASA/CXC/SAO';
    elCreditNote.textContent = '· BRIGHTNESS MEASURED · COLOUR ASSIGNED BY INSTRUMENT / US';
  } else if (app.activeEncounter === 'galileo') {
    elEncounterKicker.textContent = 'ENCOUNTER II · MEEUS CH. 44 EPHEMERIS';
    elEncounterTitle.textContent = 'Four points of light';
    updateGalileoReadout({ keepCaption: true });
    elCreditMain.textContent = 'JUPITER & GALILEAN MOONS · MEEUS CH. 44 THEORY';
    elCreditNote.textContent = '· PADUA JAN 7–15, 1610 (17:00 UT) & LIVE UTC POSITIONS';
  } else if (app.activeEncounter === 'photo51') {
    elEncounterKicker.textContent = 'ENCOUNTER III · LIVE GPU BESSEL J₀ INTEGRAL';
    elEncounterTitle.textContent = 'The shadow of a structure';
    updateDiffractionReadout({ keepCaption: true });
    elCreditMain.textContent = 'X-RAY FIBRE DIFFRACTION · Cu Kα 1.5418 Å · CALCULATED LIVE';
    elCreditNote.textContent = '· SCHEMATIC HELICAL SCATTERER MODEL, NOT AN ATOMIC STRUCTURE';
  }

  // Reset button visibility
  const cameraMoved = Math.abs(app.targetUserPitch) > 0.04
    || Math.abs(app.targetUserYaw) > 0.04
    || Math.abs(app.targetZoom - 1) > 0.06
    || Math.abs(app.targetPanX) > 0.15
    || Math.abs(app.targetPanY) > 0.15
    || app.isolatedIdx !== null;
  if (elBtnReset) elBtnReset.hidden = !cameraMoved;

  wakeRenderer();
}

// ---------------------------------------------------------------------------
// GUIDED NARRATION & TTS ENGINE (shared chapters for all 3 native encounters)
// ---------------------------------------------------------------------------
let builtDotsFor = null;
let storyDotEls = [];

function buildStoryDots(encKey) {
  if (!elStoryDots || builtDotsFor === encKey) return;
  builtDotsFor = encKey;
  elStoryDots.textContent = '';
  storyDotEls = [];
  const script = ENCOUNTER_SCRIPTS[encKey];
  if (!script) return;
  script.beats.forEach((beat, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'story-dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `${idx + 1}. ${beat.label}`);
    dot.title = `${idx + 1} · ${beat.label}`;
    dot.addEventListener('click', () => narrator.jump(idx));
    elStoryDots.appendChild(dot);
    storyDotEls.push(dot);
  });
}

const narrator = createNarrator({
  onBeatChange(encKey, beat) {
    if (!beat) return;
    if (elStorySlate) elStorySlate.textContent = beat.slate;
    if (elEncounterLine) elEncounterLine.textContent = beat.caption;
    if (encKey === 'crab') {
      nebulaSys.applyBeat(beat.state);
      updateCrabReadout({ keepCaption: true });
    } else if (encKey === 'galileo') {
      jovianSys.applyBeat(beat.state);
      updateGalileoReadout({ keepCaption: true });
    } else if (encKey === 'photo51') {
      diffSys.applyBeat(beat.state);
      updateDiffractionReadout({ keepCaption: true });
    }
    syncUrlHash(false);
    wakeRenderer();
  },
  onStateChange(st) {
    if (st.encounter) buildStoryDots(st.encounter);
    if (elStoryPlay) {
      elStoryPlay.classList.toggle('is-active', st.playing);
      elStoryPlay.classList.toggle('is-playing', st.playing);
    }
    if (elStoryPlayLabel) {
      elStoryPlayLabel.textContent = st.playing ? 'Pause' : 'Play';
    }
    if (elStoryPrev) elStoryPrev.disabled = st.beatIdx <= 0;
    if (elStoryNext) elStoryNext.disabled = st.beatIdx >= Math.max(0, st.beatCount - 1);
    if (elStoryCounter) {
      elStoryCounter.textContent = st.beatCount ? `${st.beatIdx + 1} / ${st.beatCount}` : '';
    }
    if (elStoryVoice) {
      elStoryVoice.classList.toggle('is-active', st.voiceEnabled);
      elStoryVoice.textContent = st.voiceEnabled ? 'Voice' : 'Muted';
      elStoryVoice.title = st.voiceEnabled
        ? (st.hasStudioAudio ? 'Studio TTS narration active — click to mute' : 'Browser TTS preview active — click to mute')
        : 'Narration muted — click to enable TTS voice';
    }
    storyDotEls.forEach((dot, i) => {
      dot.classList.toggle('is-current', i === st.beatIdx);
      dot.classList.toggle('is-done', i < st.beatIdx);
      dot.setAttribute('aria-selected', i === st.beatIdx ? 'true' : 'false');
    });
    wakeRenderer();
  },
  onProgress(frac) {
    if (elStoryProgressFill) {
      elStoryProgressFill.style.transform = `scaleX(${Math.max(0, Math.min(1, frac)).toFixed(4)})`;
    }
  },
});

elStoryPlay?.addEventListener('click', () => narrator.togglePlay());
elStoryPrev?.addEventListener('click', () => narrator.prev());
elStoryNext?.addEventListener('click', () => narrator.next());
elStoryVoice?.addEventListener('click', () => narrator.toggleVoice());

// ---------------------------------------------------------------------------
// ENCOUNTER I — LOGARITHMIC ELECTROMAGNETIC SPECTRUM RULER (SVG)
// ---------------------------------------------------------------------------
const EM_EYE = { lo: Math.log10(380e-9), hi: Math.log10(750e-9) };
const EM_DOMAINS = {
  optical: [-6.9, -5.6],
  infrared: [-6.9, -4.7],
  radio: [-7.2, -0.7],
  ultraviolet: [-7.2, -5.6],
  xray: [-10.4, -5.6],
  all: [-11.5, 0.8],
};
const emRulerState = { lo: -6.9, hi: -5.6 };

const emRulerParts = (() => {
  if (!elEmRuler) return null;
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs, parent = elEmRuler) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    parent.appendChild(el);
    return el;
  };
  const defs = mk('defs', {});
  const grad = mk('linearGradient', { id: 'em-vis-grad', x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
  [
    ['0', '#7b3cff'],
    ['0.2', '#2f6bff'],
    ['0.4', '#1fd0d6'],
    ['0.55', '#4ce04c'],
    ['0.72', '#f4e23c'],
    ['0.86', '#ff8a2a'],
    ['1', '#e0231e'],
  ].forEach(([offset, color]) => mk('stop', { offset, 'stop-color': color }, grad));

  const axis = mk('line', { x1: 12, x2: 508, y1: 30, y2: 30, stroke: 'rgba(235,229,222,0.34)', 'stroke-width': 1 });
  const tickNames = { '-12': '1 pm', '-9': '1 nm', '-6': '1 µm', '-3': '1 mm', 0: '1 m' };
  const ticks = [];
  for (let d = -12; d <= 1; d++) {
    const g = mk('g', {});
    mk('line', { y1: 26, y2: 34, stroke: 'rgba(235,229,222,0.42)', 'stroke-width': 1 }, g);
    if (tickNames[d]) {
      const txt = mk('text', { y: 52, 'text-anchor': 'middle' }, g);
      txt.textContent = tickNames[d];
    }
    ticks.push({ d, g });
  }
  const vis = mk('rect', { y: 27, height: 6, fill: 'url(#em-vis-grad)', rx: 1 });
  const eyeLabel = mk('text', { y: 15, 'text-anchor': 'middle', class: 'eye' });
  eyeLabel.textContent = 'the eye';
  const bandBars = CRAB_BANDS.map((b) => ({
    band: b,
    rect: mk('rect', { y: 37, height: 2.5, fill: 'rgba(235,229,222,0.85)', rx: 1 }),
  }));
  const activeBar = mk('rect', { y: 37, height: 3.2, fill: '#f4eee6', rx: 1 });
  return { axis, ticks, vis, eyeLabel, bandBars, activeBar };
})();

function updateEmRuler() {
  if (!elEmRuler || !emRulerParts) return;
  const showWeight = app.encW.crab * nebulaSys.encounterState.platesVis * (app.overlay ? 0 : 1);
  if (showWeight <= 0.02) {
    if (elEmRuler.style.opacity !== '0') elEmRuler.style.opacity = '0';
    return;
  }
  elEmRuler.style.opacity = showWeight.toFixed(3);

  const key = nebulaSys.encounterState.activeBand;
  const dom = EM_DOMAINS[key] || EM_DOMAINS.all;
  const k = reducedMotion ? 1 : 0.08;
  emRulerState.lo += (dom[0] - emRulerState.lo) * k;
  emRulerState.hi += (dom[1] - emRulerState.hi) * k;

  const pad = 16;
  const spanW = 520 - pad * 2;
  const mapX = (v) => pad + ((v - emRulerState.lo) / (emRulerState.hi - emRulerState.lo)) * spanW;

  for (let i = 0; i < emRulerParts.ticks.length; i++) {
    const tk = emRulerParts.ticks[i];
    const px = mapX(tk.d);
    const inView = px >= pad - 2 && px <= 520 - pad + 2;
    tk.g.setAttribute('transform', `translate(${px.toFixed(1)},0)`);
    tk.g.style.opacity = inView ? '1' : '0';
  }

  const vx = mapX(EM_EYE.lo);
  const vw = Math.max(2, mapX(EM_EYE.hi) - vx);
  emRulerParts.vis.setAttribute('x', vx.toFixed(1));
  emRulerParts.vis.setAttribute('width', vw.toFixed(1));
  emRulerParts.eyeLabel.setAttribute('x', Math.max(36, Math.min(484, vx + vw * 0.5)).toFixed(1));

  const isAll = key === 'all';
  for (let i = 0; i < emRulerParts.bandBars.length; i++) {
    const bb = emRulerParts.bandBars[i];
    const bx = mapX(bb.band.lo);
    const bw = Math.max(3, mapX(bb.band.hi) - bx);
    bb.rect.setAttribute('x', bx.toFixed(1));
    bb.rect.setAttribute('width', bw.toFixed(1));
    bb.rect.style.opacity = isAll ? '0.85' : '0.18';
  }

  if (isAll) {
    emRulerParts.activeBar.style.opacity = '0';
  } else {
    const active = CRAB_BANDS.find((b) => b.key === key);
    if (active) {
      const ax = mapX(active.lo);
      const aw = Math.max(4, mapX(active.hi) - ax);
      emRulerParts.activeBar.setAttribute('x', ax.toFixed(1));
      emRulerParts.activeBar.setAttribute('width', aw.toFixed(1));
      emRulerParts.activeBar.style.opacity = '1';
    }
  }
}

function setSkyMode({ pushHistory = true } = {}) {
  narrator.exit();
  pulsarAudio.stop();
  syncPulsarButton();
  app.mode = 'sky';
  app.activeEncounter = null;
  app.overlay = null;
  app.targetStrataSep = 0;
  app.isolatedIdx = null;
  app.targetUserPitch = 0;
  app.targetUserYaw = 0;
  app.targetZoom = 1.0;
  app.targetPanX = 0;
  app.targetPanY = 0;
  syncUI();
  syncUrlHash(pushHistory);
}

function setStrataMode(sep = 1.0, { pushHistory = true, isolate = null } = {}) {
  narrator.exit();
  pulsarAudio.stop();
  syncPulsarButton();
  app.mode = sep > 0.04 ? 'strata' : 'sky';
  app.activeEncounter = null;
  app.overlay = null;
  app.targetStrataSep = Math.max(0, Math.min(1, sep));
  app.isolatedIdx = sep <= 0.04 ? null : isolate;
  app.targetUserPitch = 0;
  app.targetUserYaw = 0;
  app.targetPanX = 0;
  app.targetPanY = 0;
  app.targetZoom = 1.0;
  syncUI();
  syncUrlHash(pushHistory);
}

function enterEncounter(key, { pushHistory = true, startBeat = 0 } = {}) {
  if (!['crab', 'galileo', 'photo51'].includes(key)) return;
  if (key !== 'crab') {
    pulsarAudio.stop();
    syncPulsarButton();
  }
  app.mode = 'encounter';
  app.activeEncounter = key;
  app.overlay = null;
  app.isolatedIdx = null;
  app.targetStrataSep = 0;
  app.targetUserPitch = 0;
  app.targetUserYaw = 0;
  app.targetZoom = 1.0;
  app.targetPanX = 0;
  app.targetPanY = 0;
  const prevSuppress = suppressHashSync;
  suppressHashSync = true;
  narrator.enter(key, startBeat);
  suppressHashSync = prevSuppress;
  syncUI();
  syncUrlHash(pushHistory);
}

function toggleOverlay(name, { pushHistory = true } = {}) {
  app.overlay = app.overlay === name ? null : name;
  syncUI();
  syncUrlHash(pushHistory);
}

function isolateStratum(idx, { pushHistory = true } = {}) {
  if (app.mode === 'encounter' || idx < 0 || idx >= STRATA_DEFS.length) return;
  if (app.targetStrataSep < 0.35) {
    app.targetStrataSep = 1.0;
    app.mode = 'strata';
  }
  app.isolatedIdx = app.isolatedIdx === idx ? null : idx;
  syncUI();
  syncUrlHash(pushHistory);
}

function applyHash(rawHash) {
  const clean = (rawHash || '').replace(/^#\/?/, '').trim().toLowerCase();
  suppressHashSync = true;
  try {
    if (!clean || clean === 'sky') {
      setSkyMode({ pushHistory: false });
      return;
    }
    if (clean === 'thesis' || clean === 'about') {
      app.overlay = clean;
      syncUI();
      return;
    }
    const parts = clean.split('/');
    const head = parts[0];
    const num = parts[1] ? Number.parseInt(parts[1], 10) : NaN;
    if (head === 'strata') {
      const iso = Number.isFinite(num) && num >= 1 && num <= STRATA_DEFS.length ? num - 1 : null;
      setStrataMode(1.0, { pushHistory: false, isolate: iso });
      return;
    }
    const encKey = slugToEncounterKey(head);
    if (encKey) {
      const beatIdx = Number.isFinite(num) && num >= 1 ? num - 1 : 0;
      enterEncounter(encKey, { pushHistory: false, startBeat: beatIdx });
      return;
    }
    setSkyMode({ pushHistory: false });
  } finally {
    suppressHashSync = false;
  }
}

window.addEventListener('popstate', () => {
  applyHash(window.location.hash);
});

// ---------------------------------------------------------------------------
// ENCOUNTER-SPECIFIC UI BINDINGS
// ---------------------------------------------------------------------------
function updateCrabReadout({ keepCaption = false } = {}) {
  const key = nebulaSys.encounterState.activeBand;
  const stacked = nebulaSys.encounterState.spectralStack > 0.5;
  if (!keepCaption) {
    if (key === 'all') {
      if (elStorySlate) elStorySlate.textContent = stacked ? 'ALL FIVE WAVELENGTHS · 3D SPECTRAL STACK' : 'COMPOSITE · ALL FIVE INSTRUMENTS';
      elEncounterLine.textContent = stacked
        ? 'Five real NASA/ESA/CXC wavelength plates separated along the electromagnetic spectrum — from 10 cm radio down to the 33.8 ms X-ray pulsar core.'
        : 'The eye takes in wavelengths within a factor of two. These aligned observations span hundreds of millions.';
    } else {
      const b = CRAB_BANDS.find((x) => x.key === key);
      if (b) {
        if (elStorySlate) elStorySlate.textContent = `${b.instrument.toUpperCase()} · ${b.label.toUpperCase()}`;
        elEncounterLine.textContent = `${b.instrument} · ${b.wavelength} (${b.credit}).`;
      }
    }
  }
  document.querySelectorAll('[data-crab-band]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.crabBand === key && nebulaSys.encounterState.targetPlatesVis > 0.5);
  });
  const stackBtn = document.getElementById('btn-crab-stack');
  if (stackBtn) stackBtn.classList.toggle('is-active', stacked);
  wakeRenderer();
}

function syncPulsarButton() {
  const btn = document.getElementById('btn-crab-sound');
  if (!btn) return;
  const on = pulsarAudio.isRunning();
  btn.classList.toggle('is-active', on);
  btn.textContent = on ? 'Pulsar 33.8 ms · On' : 'Pulsar 33.8 ms · Sound';
}

function renderGalileoNotebook() {
  if (!elGalNotebook || !elGalNbRows) return;
  const st = jovianSys.encounterState;
  const show = app.activeEncounter === 'galileo'
    && st.mode === 'padua'
    && st.notebookUpTo >= 0
    && st.targetUnfold < 0.2
    && !app.overlay;
  if (!show) {
    elGalNotebook.style.opacity = '0';
    elGalNotebook.hidden = true;
    return;
  }
  elGalNotebook.hidden = false;
  elGalNotebook.style.opacity = '1';
  const curIdx = Math.round(st.targetDayFloat);
  elGalNbRows.textContent = '';
  let currentRowEl = null;
  for (let i = 0; i <= Math.min(8, st.notebookUpTo); i++) {
    const row = jovianSys.paduaNotebookRows[i];
    const rowEl = document.createElement('div');
    rowEl.className = `gal-nb-row${i === curIdx ? ' is-current' : ''}`;
    if (i === curIdx) currentRowEl = rowEl;
    const dateEl = document.createElement('span');
    dateEl.className = 'gal-nb-date';
    dateEl.textContent = row.label;
    const trackEl = document.createElement('div');
    trackEl.className = 'gal-nb-track';
    if (row.cloudy) {
      const cl = document.createElement('span');
      cl.className = 'gal-nb-clouds';
      cl.textContent = 'clouds';
      trackEl.appendChild(cl);
    } else {
      const jup = document.createElement('span');
      jup.className = 'gal-nb-jup';
      trackEl.appendChild(jup);
      row.sparks.forEach((sp) => {
        const dot = document.createElement('span');
        dot.className = 'gal-nb-spark';
        const pct = Math.max(6, Math.min(94, 50 + (sp.x / 27) * 44));
        dot.style.left = `${pct.toFixed(1)}%`;
        trackEl.appendChild(dot);
      });
    }
    rowEl.appendChild(dateEl);
    rowEl.appendChild(trackEl);
    elGalNbRows.appendChild(rowEl);
  }
  if (currentRowEl && app.width <= 720) {
    currentRowEl.scrollIntoView({ block: 'nearest' });
  }
}

function updateGalileoReadout({ keepCaption = false } = {}) {
  const sum = jovianSys.getCurrentSummary();
  if (!keepCaption) {
    if (elStorySlate) elStorySlate.textContent = sum.dateLabel.toUpperCase();
    elEncounterLine.textContent = sum.note;
  }
  renderGalileoNotebook();
  const isPadua = jovianSys.encounterState.mode === 'padua';
  document.getElementById('btn-galileo-padua')?.classList.toggle('is-active', isPadua);
  document.getElementById('btn-galileo-live')?.classList.toggle('is-active', !isPadua);
  const nightWrap = document.getElementById('galileo-night-wrap');
  if (nightWrap) nightWrap.hidden = !isPadua;
  const nightSlider = document.getElementById('galileo-night-slider');
  const nightLabel = document.getElementById('galileo-night-label');
  const dIdx = Math.max(0, Math.min(8, Math.round(jovianSys.encounterState.targetDayFloat)));
  if (nightSlider && document.activeElement !== nightSlider) nightSlider.value = String(dIdx);
  if (nightLabel) nightLabel.textContent = GALILEO_NIGHTS[dIdx].label;

  const unfoldSlider = document.getElementById('galileo-unfold-slider');
  const unfoldLabel = document.getElementById('galileo-unfold-label');
  const uPct = Math.round(jovianSys.encounterState.targetUnfold * 100);
  if (unfoldSlider && document.activeElement !== unfoldSlider) unfoldSlider.value = String(uPct);
  if (unfoldLabel) {
    unfoldLabel.textContent = uPct < 20 ? 'Eyepiece' : uPct < 78 ? '3D Time-Helices' : 'Keplerian Orbits';
  }
  const playBtn = document.getElementById('btn-galileo-play');
  if (playBtn) {
    playBtn.classList.toggle('is-active', jovianSys.encounterState.playing);
    playBtn.textContent = jovianSys.encounterState.playing ? 'Pause' : 'Play nights';
  }
  wakeRenderer();
}

function updateDiffractionReadout({ keepCaption = false } = {}) {
  const preset = DIFFRACTION_PRESETS[diffSys.params.presetIdx] || DIFFRACTION_PRESETS[4];
  const off = diffSys.params.offset;
  const near38 = Math.abs(off - 0.375) < 0.015;
  if (!keepCaption) {
    if (elStorySlate) elStorySlate.textContent = `${preset.label.toUpperCase()} · Cu Kα 1.5418 Å`;
    elEncounterLine.textContent = near38 && diffSys.params.presetIdx === 4
      ? preset.caption
      : `Pitch 34 Å · 10 units/turn · Radius ${diffSys.params.rP.toFixed(1)} Å · Strand phase ${off.toFixed(3)} turns${near38 ? ' (⅜ — 4th layer line vanishes)' : ''}.`;
  }

  document.querySelectorAll('[data-diff-preset]').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.dataset.diffPreset) === diffSys.params.presetIdx);
  });
  const offSlider = document.getElementById('diff-offset-slider');
  const offVal = document.getElementById('diff-offset-val');
  if (offSlider && document.activeElement !== offSlider) offSlider.value = String(Math.round(off * 1000));
  if (offVal) offVal.textContent = near38 ? '0.375 (⅜)' : off.toFixed(3);

  const radSlider = document.getElementById('diff-radius-slider');
  const radVal = document.getElementById('diff-radius-val');
  if (radSlider && document.activeElement !== radSlider) radSlider.value = String(Math.round(diffSys.params.rP * 10));
  if (radVal) radVal.textContent = `${diffSys.params.rP.toFixed(1)} Å`;

  const filmBtn = document.getElementById('btn-diff-film');
  if (filmBtn) {
    const isFilm = diffSys.params.targetFilmMode > 0.5;
    filmBtn.classList.toggle('is-active', isFilm);
    filmBtn.textContent = isFilm ? 'Silver-Halide Film' : 'Luminous Calculation';
  }
  wakeRenderer();
}

// Wire DOM click & input listeners
document.querySelectorAll('[data-action="mode-sky"]').forEach((b) => b.addEventListener('click', () => setSkyMode()));
document.querySelectorAll('[data-action="mode-strata"]').forEach((b) => {
  b.addEventListener('click', () => setStrataMode(app.mode === 'strata' && app.targetStrataSep > 0.5 ? 0 : 1));
});
document.querySelectorAll('[data-overlay]').forEach((b) => {
  b.addEventListener('click', () => toggleOverlay(b.dataset.overlay));
});
document.querySelectorAll('[data-close-overlay]').forEach((b) => {
  b.addEventListener('click', () => {
    app.overlay = null;
    syncUI();
    syncUrlHash(true);
  });
});
document.querySelectorAll('[data-enter]').forEach((b) => {
  b.addEventListener('click', () => enterEncounter(b.dataset.enter));
  b.addEventListener('pointerenter', () => {
    app.hoveredPhenom = b.dataset.enter;
    wakeRenderer();
  });
  b.addEventListener('pointerleave', () => {
    if (app.hoveredPhenom === b.dataset.enter) {
      app.hoveredPhenom = null;
      wakeRenderer();
    }
  });
});

stratumPills.forEach((pill, i) => {
  if (!pill) return;
  pill.addEventListener('click', () => isolateStratum(i));
  pill.addEventListener('pointerenter', () => {
    app.hoveredStratum = i;
    wakeRenderer();
  });
  pill.addEventListener('pointerleave', () => {
    if (app.hoveredStratum === i) {
      app.hoveredStratum = null;
      wakeRenderer();
    }
  });
});

if (elDepthSlider) {
  elDepthSlider.addEventListener('input', (e) => {
    const v = Number(e.target.value) / 100;
    app.targetStrataSep = v;
    app.mode = v > 0.04 ? 'strata' : 'sky';
    if (v <= 0.04) app.isolatedIdx = null;
    syncUI();
    syncUrlHash(false);
  });
}

if (elBtnReset) {
  elBtnReset.addEventListener('click', () => {
    app.targetUserPitch = 0;
    app.targetUserYaw = 0;
    app.targetZoom = 1.0;
    app.targetPanX = 0;
    app.targetPanY = 0;
    app.isolatedIdx = null;
    syncUI();
    syncUrlHash(false);
  });
}

document.getElementById('btn-return-sky')?.addEventListener('click', () => setSkyMode());
document.getElementById('btn-stratum-clear')?.addEventListener('click', () => {
  app.isolatedIdx = null;
  syncUI();
  syncUrlHash(true);
});

// Encounter I controls (interruptible — interacting pauses auto-narration gracefully)
document.querySelectorAll('[data-crab-band]').forEach((btn) => {
  btn.addEventListener('click', () => {
    narrator.pause();
    nebulaSys.setManualBand(btn.dataset.crabBand);
    updateCrabReadout();
  });
});
document.getElementById('btn-crab-stack')?.addEventListener('click', () => {
  narrator.pause();
  nebulaSys.encounterState.targetPlatesVis = 1;
  nebulaSys.encounterState.targetGuest = 0;
  nebulaSys.encounterState.targetDaylight = 0;
  nebulaSys.encounterState.spectralStack = nebulaSys.encounterState.spectralStack > 0.5 ? 0 : 1;
  updateCrabReadout();
});
document.getElementById('btn-crab-sound')?.addEventListener('click', () => {
  pulsarAudio.toggle();
  syncPulsarButton();
});

// Encounter II controls
document.getElementById('btn-galileo-padua')?.addEventListener('click', () => {
  narrator.pause();
  jovianSys.encounterState.mode = 'padua';
  if (jovianSys.encounterState.targetUnfold < 0.2) jovianSys.encounterState.targetEyepiece = 1;
  jovianSys.encounterState.notebookUpTo = Math.round(jovianSys.encounterState.targetDayFloat);
  updateGalileoReadout();
});
document.getElementById('btn-galileo-live')?.addEventListener('click', () => {
  narrator.pause();
  jovianSys.encounterState.mode = 'live';
  jovianSys.encounterState.playing = false;
  if (jovianSys.encounterState.targetUnfold < 0.2) jovianSys.encounterState.targetEyepiece = 1;
  jovianSys.encounterState.notebookUpTo = -1;
  updateGalileoReadout();
});
document.getElementById('galileo-night-slider')?.addEventListener('input', (e) => {
  narrator.pause();
  jovianSys.encounterState.mode = 'padua';
  jovianSys.encounterState.playing = false;
  jovianSys.encounterState.targetDayFloat = Number(e.target.value);
  if (jovianSys.encounterState.targetUnfold < 0.2) jovianSys.encounterState.targetEyepiece = 1;
  jovianSys.encounterState.notebookUpTo = Math.round(jovianSys.encounterState.targetDayFloat);
  updateGalileoReadout();
});
document.getElementById('galileo-unfold-slider')?.addEventListener('input', (e) => {
  narrator.pause();
  jovianSys.encounterState.targetUnfold = Number(e.target.value) / 100;
  jovianSys.encounterState.targetEyepiece = jovianSys.encounterState.targetUnfold < 0.15 ? 1 : 0;
  updateGalileoReadout();
});
document.getElementById('btn-galileo-play')?.addEventListener('click', () => {
  narrator.pause();
  jovianSys.encounterState.mode = 'padua';
  jovianSys.encounterState.playing = !jovianSys.encounterState.playing;
  if (jovianSys.encounterState.targetUnfold < 0.2) jovianSys.encounterState.targetEyepiece = 1;
  updateGalileoReadout();
});

// Encounter III controls
document.querySelectorAll('[data-diff-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    narrator.pause();
    diffSys.setPreset(Number(btn.dataset.diffPreset));
    updateDiffractionReadout();
  });
});
document.getElementById('diff-offset-slider')?.addEventListener('input', (e) => {
  narrator.pause();
  diffSys.setOffset(Number(e.target.value) / 1000);
  updateDiffractionReadout();
});
document.getElementById('diff-radius-slider')?.addEventListener('input', (e) => {
  narrator.pause();
  diffSys.setRadius(Number(e.target.value) / 10);
  updateDiffractionReadout();
});
document.getElementById('btn-diff-film')?.addEventListener('click', () => {
  narrator.pause();
  diffSys.setFilmMode(diffSys.params.targetFilmMode > 0.5 ? 0 : 1);
  updateDiffractionReadout();
});

// ---------------------------------------------------------------------------
// CANVAS POINTER (ORBIT, PAN, ZOOM, RAYCAST STRATA & PHENOMENA) + KEYBOARD
// ---------------------------------------------------------------------------
canvas.addEventListener('pointerdown', (e) => {
  if (app.overlay) return;
  wakeRenderer();
  app.isDragging = true;
  app.isPanDrag = e.shiftKey || e.button === 2;
  app.dragDist = 0;
  app.lastPtrX = e.clientX;
  app.lastPtrY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  app.pointerNorm.set((mx / rect.width) * 2 - 1, -(my / rect.height) * 2 + 1);
  wakeRenderer();

  if (app.isDragging) {
    const dx = e.clientX - app.lastPtrX;
    const dy = e.clientY - app.lastPtrY;
    app.dragDist += Math.hypot(dx, dy);
    app.lastPtrX = e.clientX;
    app.lastPtrY = e.clientY;

    if (app.isPanDrag) {
      app.targetPanX = Math.max(-5, Math.min(5, app.targetPanX - dx * 0.014));
      app.targetPanY = Math.max(-4, Math.min(4, app.targetPanY + dy * 0.014));
    } else {
      app.targetUserYaw = Math.max(-1.15, Math.min(1.15, app.targetUserYaw + dx * 0.0045));
      app.targetUserPitch = Math.max(-0.85, Math.min(0.85, app.targetUserPitch + dy * 0.0045));
      if (app.mode === 'sky' && Math.hypot(app.targetUserPitch, app.targetUserYaw) > 0.36 && app.targetStrataSep < 0.05) {
        app.targetStrataSep = 0.65;
        app.mode = 'strata';
        syncUrlHash(true);
      }
    }
    syncUI();
    return;
  }

  // Hover raycasting on 3D strata slabs when unseated
  if (app.mode === 'strata' && app.strataSep > 0.25 && !app.overlay) {
    raycaster.setFromCamera(app.pointerNorm, camera);
    const hits = raycaster.intersectObjects(strataArch.pickMeshes, false);
    app.hoveredStratum = hits.length > 0 ? hits[0].object.userData.stratumIdx : null;
    canvas.style.cursor = app.hoveredStratum !== null ? 'pointer' : 'grab';
  } else {
    app.hoveredStratum = null;
    canvas.style.cursor = app.mode === 'sky' ? 'default' : 'grab';
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (!app.isDragging) return;
  app.isDragging = false;
  canvas.releasePointerCapture(e.pointerId);
  wakeRenderer();

  // Clean click (no drag): select stratum in Strata mode, or enter nearest phenomenon in Sky mode
  if (app.dragDist < 6 && !app.overlay) {
    if (app.mode === 'strata' && app.hoveredStratum !== null) {
      isolateStratum(app.hoveredStratum);
    } else if (app.mode === 'sky') {
      const entries = Object.entries(PHENOMENA_ANCHORS);
      for (const [key, pos] of entries) {
        projVec.set(pos.x, pos.y, 0.1).applyMatrix4(strataRig.matrixWorld).project(camera);
        const sx = (projVec.x * 0.5 + 0.5) * app.width;
        const sy = (-projVec.y * 0.5 + 0.5) * app.height;
        if (Math.hypot(e.clientX - sx, e.clientY - sy) < 95) {
          enterEncounter(key);
          break;
        }
      }
    }
  }
});

canvas.addEventListener('wheel', (e) => {
  if (app.overlay) return;
  e.preventDefault();
  const factor = e.deltaY < 0 ? 1.07 : 0.935;
  app.targetZoom = Math.max(0.62, Math.min(2.15, app.targetZoom * factor));
  syncUI();
}, { passive: false });

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  wakeRenderer();
  if (e.key === 'Escape') {
    if (app.overlay) {
      app.overlay = null;
      syncUI();
      syncUrlHash(true);
    } else if (app.activeEncounter) {
      setSkyMode();
    } else if (app.isolatedIdx !== null) {
      app.isolatedIdx = null;
      syncUI();
      syncUrlHash(true);
    } else if (app.mode === 'strata') {
      setSkyMode();
    }
  } else if (e.key === 's' || e.key === 'S') {
    if (app.activeEncounter === 'crab') {
      nebulaSys.encounterState.spectralStack = nebulaSys.encounterState.spectralStack > 0.5 ? 0 : 1;
      updateCrabReadout();
    } else if (!app.activeEncounter) {
      setStrataMode(app.targetStrataSep > 0.35 ? 0 : 1);
    }
  } else if (e.key === 'r' || e.key === 'R') {
    app.targetUserPitch = 0;
    app.targetUserYaw = 0;
    app.targetZoom = 1.0;
    app.targetPanX = 0;
    app.targetPanY = 0;
    app.isolatedIdx = null;
    syncUI();
    syncUrlHash(false);
  } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
    const num = Number(e.key) - 1;
    if (app.activeEncounter === 'photo51') {
      narrator.pause();
      diffSys.setPreset(num);
      updateDiffractionReadout();
    } else if (app.activeEncounter === 'crab') {
      narrator.pause();
      nebulaSys.setManualBand(CRAB_BANDS[num].key);
      updateCrabReadout();
    } else if (!app.activeEncounter && num < STRATA_DEFS.length) {
      isolateStratum(num);
    }
  } else if (e.key === ' ' && app.activeEncounter && !app.overlay) {
    // Do NOT hijack Space when an interactive button, link, or control currently holds keyboard focus!
    const interactiveEl = e.target && e.target.closest
      ? e.target.closest('button, a, input, select, textarea, [role="button"]')
      : null;
    if (!interactiveEl) {
      e.preventDefault();
      narrator.togglePlay();
    }
  } else if (e.key === 'ArrowRight' && app.activeEncounter && !app.overlay) {
    e.preventDefault();
    narrator.next();
  } else if (e.key === 'ArrowLeft' && app.activeEncounter && !app.overlay) {
    e.preventDefault();
    narrator.prev();
  }
});

reducedMotionQuery.addEventListener('change', (ev) => {
  reducedMotion = ev.matches;
  wakeRenderer();
});

// ---------------------------------------------------------------------------
// RESIZE, CACHED LABEL METRICS & ZERO-ALLOCATION PROJECTION
// ---------------------------------------------------------------------------
const _projScratch = new THREE.Vector3();
const _projOut = { x: 0, y: 0, visible: false };
const _worldFocus = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _wPos = new THREE.Vector3();
const _restZs = [0.16, 0.04, -0.08, -0.26];
const _fullZs = [4.5, 1.5, -1.5, -4.5];
const _layerZs = [0.16, 0.04, -0.08, -0.26];
const _sAlpha = [1, 1, 1, 1];
const _encKeys = ['crab', 'galileo', 'photo51'];
const _labelOffsets = {
  crab: [0.55, -0.78],
  galileo: [-0.28, -0.58],
  photo51: [-0.95, -1.16],
};
const _phenomEntries = Object.entries(phenomLabels);
const phenomWidths = { crab: 160, galileo: 170, photo51: 200 };
const specWidths = CRAB_BANDS.map(() => 130);

function measureLabelWidths() {
  _phenomEntries.forEach(([key, el]) => {
    if (el && el.offsetWidth > 0) phenomWidths[key] = el.offsetWidth;
  });
  spectralLabels.forEach((el, i) => {
    if (el && el.offsetWidth > 0) specWidths[i] = el.offsetWidth;
  });
}

function onResize() {
  app.width = window.innerWidth;
  app.height = window.innerHeight;
  app.dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(app.dpr);
  renderer.setSize(app.width, app.height, false);
  camera.aspect = app.width / app.height;
  camera.updateProjectionMatrix();
  measureLabelWidths();
  wakeRenderer();
}
window.addEventListener('resize', onResize);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    measureLabelWidths();
    wakeRenderer();
  });
}
onResize();

function projectToScreen(worldVec, out = _projOut) {
  _projScratch.copy(worldVec).project(camera);
  out.x = (_projScratch.x * 0.5 + 0.5) * app.width;
  out.y = (-_projScratch.y * 0.5 + 0.5) * app.height;
  out.visible = _projScratch.z < 1 && _projScratch.z > -1;
  return out;
}

// ---------------------------------------------------------------------------
// OPT-IN ?perf TELEMETRY HUD (invisible unless ?perf is in the URL)
// ---------------------------------------------------------------------------
const perfState = SHOW_PERF
  ? (() => {
      const gl = renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rawGpu = dbg
        ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
        : String(gl.getParameter(gl.RENDERER));
      const rendererMatch = rawGpu.match(/Renderer:\s*([^,)]+)/i);
      const gpuName = (rendererMatch ? rendererMatch[1] : rawGpu.replace(/^ANGLE \((.*)\)$/, '$1').replace(/,\s*Unspecified.*$/i, '')).trim().slice(0, 32);
      const hud = document.createElement('aside');
      hud.id = 'perf-hud';
      hud.className = 'perf-hud';
      hud.setAttribute('aria-live', 'off');
      document.body.appendChild(hud);
      const totalBakeMs = (nebulaSys.perfInfo?.bakeMs || 0) + (starfield.perfInfo?.bakeMs || 0);
      return {
        hud,
        gpuName,
        volFormat: nebulaSys.perfInfo?.volFormat || '3D',
        bakeMs: totalBakeMs,
        samples: new Float32Array(90),
        sampleCount: 0,
        sampleIdx: 0,
        warmup: 6,
        lastPrint: 0,
        lastRawNow: performance.now(),
      };
    })()
  : null;

function renderPerfText(fpsText, calls) {
  if (!perfState) return;
  const bw = Math.round(app.width * app.dpr);
  const bh = Math.round(app.height * app.dpr);
  perfState.hud.textContent =
    `${fpsText}\n`
    + `${bw}×${bh} (${app.dpr}×) · ${calls} draws · bake ${perfState.bakeMs.toFixed(1)}ms\n`
    + `SKY ${SKY_MODE.toUpperCase()} · ${perfState.volFormat} · ${perfState.gpuName}`;
}

function updatePerfHud(now, sleeping = false) {
  if (!perfState) return;
  const calls = renderer.info.render.calls;
  if (sleeping) {
    renderPerfText('IDLE SLEEP · 0 FPS (GPU resting)', calls);
    return;
  }
  const rawMs = now - perfState.lastRawNow;
  perfState.lastRawNow = now;
  if (perfState.warmup > 0) {
    perfState.warmup -= 1;
    return;
  }
  if (rawMs > 0 && rawMs < 500) {
    perfState.samples[perfState.sampleIdx] = rawMs;
    perfState.sampleIdx = (perfState.sampleIdx + 1) % perfState.samples.length;
    if (perfState.sampleCount < perfState.samples.length) perfState.sampleCount += 1;
  }
  if (now - perfState.lastPrint < 400 || perfState.sampleCount < 4) return;
  perfState.lastPrint = now;

  const arr = Array.from(perfState.samples.subarray(0, perfState.sampleCount)).sort((a, b) => a - b);
  const sum = arr.reduce((a, b) => a + b, 0);
  const avg = sum / arr.length;
  const p50 = arr[Math.floor(arr.length * 0.5)];
  const p95 = arr[Math.min(arr.length - 1, Math.floor(arr.length * 0.95))];
  const fps = 1000 / Math.max(0.1, avg);

  renderPerfText(`${fps.toFixed(0)} FPS · p50 ${p50.toFixed(1)}ms / p95 ${p95.toFixed(1)}ms`, calls);
}

// ---------------------------------------------------------------------------
// MAIN RENDER LOOP (pauses narration & rendering when hidden; idle-sleeps at 0 FPS on Resting Sky!)
// ---------------------------------------------------------------------------
let rafId = 0;
let lastActivityMs = performance.now();
let renderSleeping = false;
let renderedFrameCount = 0;

function scheduleFrame() {
  if (!rafId && !document.hidden) {
    rafId = requestAnimationFrame(animate);
  }
}

wakeRenderer = function wake() {
  const now = performance.now();
  lastActivityMs = now;
  if (renderSleeping) {
    renderSleeping = false;
    app.lastNow = now;
    if (perfState) perfState.lastRawNow = now;
  }
  scheduleFrame();
};

// Refresh live UTC Galilean moons once per minute even while Resting Sky is asleep at 0 FPS
window.setInterval(() => {
  if (!document.hidden && app.mode === 'sky') {
    wakeRenderer();
  }
}, 60000);

// Lock renderer, narration, and pulsar synthesis cleanly whenever tab is backgrounded
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    narrator.pause();
    pulsarAudio.stop();
    syncPulsarButton();
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  } else {
    const now = performance.now();
    app.lastNow = now;
    if (perfState) perfState.lastRawNow = now;
    wakeRenderer();
  }
});

// Lightweight read-only debug handle for verifying sky mode, idle sleep, and deep-link state
window.__spatialDebug = {
  getState: () => ({
    mode: app.mode,
    skyMode: SKY_MODE,
    activeEncounter: app.activeEncounter,
    isolatedIdx: app.isolatedIdx,
    sleeping: renderSleeping,
    renderedFrames: renderedFrameCount,
    reducedMotion,
    hash: window.location.hash,
  }),
};

function animate(now) {
  rafId = 0;
  renderedFrameCount += 1;

  const dt = Math.min(0.05, Math.max(0, (now - app.lastNow) / 1000));
  app.lastNow = now;
  if (!reducedMotion) app.time += dt;

  const snap = reducedMotion;
  const damp = snap ? 1.0 : 0.085;
  const zoomDamp = snap ? 1.0 : 0.12;
  const encDamp = snap ? 1.0 : 0.085;
  const hovDamp = snap ? 1.0 : 0.14;
  const camDamp = snap ? 1.0 : 0.11;
  const rigDamp = snap ? 1.0 : 0.095;

  app.strataSep += (app.targetStrataSep - app.strataSep) * damp;
  app.userPitch += (app.targetUserPitch - app.userPitch) * damp;
  app.userYaw += (app.targetUserYaw - app.userYaw) * damp;
  app.zoom += (app.targetZoom - app.zoom) * zoomDamp;
  app.panX += (app.targetPanX - app.panX) * zoomDamp;
  app.panY += (app.targetPanY - app.panY) * zoomDamp;

  // Encounter transition weights
  for (let i = 0; i < _encKeys.length; i++) {
    const k = _encKeys[i];
    const targetE = app.activeEncounter === k ? 1 : 0;
    app.encW[k] += (targetE - app.encW[k]) * encDamp;
    const targetH = app.hoveredPhenom === k && !app.activeEncounter ? 1 : 0;
    app.hoverW[k] += (targetH - app.hoverW[k]) * hovDamp;
  }
  const totalEnc = Math.min(1, app.encW.crab + app.encW.galileo + app.encW.photo51);

  // 1. Update 4 epistemic strata Z positions along the spatial depth axis
  const sep = app.strataSep * (1 - totalEnc);
  for (let i = 0; i < 4; i++) {
    _layerZs[i] = _restZs[i] + (_fullZs[i] - _restZs[i]) * sep;
    stratumGroups[i].position.z = _layerZs[i];
  }

  // 2. Compute smooth target rig orientation & camera distance across Sky, Strata, and all 3 Encounters!
  const aspect = app.width / Math.max(1, app.height);
  const halfFovTan = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
  const skyDistBase = aspect < 0.95
    ? Math.min(39.5, (STAGE_W * 0.65) / (halfFovTan * Math.max(aspect, 0.42)))
    : (STAGE_H * 0.5) / halfFovTan;
  const strataDistBase = aspect < 0.95 ? 36.0 : 26.2;

  let goalPitch = -1.02 * sep + app.userPitch;
  let goalYaw = -0.44 * sep + app.userYaw;
  let goalTargetX = app.panX;
  let goalTargetY = app.panY;
  const goalTargetZ = 0;
  let goalDist = (skyDistBase + (strataDistBase - skyDistBase) * sep) / app.zoom;

  // Whisper-subtle pointer parallax at rest in Sky mode
  if (app.mode === 'sky' && !reducedMotion) {
    goalPitch += app.pointerNorm.y * 0.032;
    goalYaw += -app.pointerNorm.x * 0.032;
  }

  // Encounter I (Beyond sight) camera choreography
  if (app.encW.crab > 0.002) {
    const w = app.encW.crab;
    const st = nebulaSys.encounterState.currentStack;
    const taurusPull = (1 - nebulaSys.encounterState.platesVis) * 2.2;
    const coreClose = nebulaSys.encounterState.chandraCore * (1 - st) * 1.1;
    goalTargetX = THREE.MathUtils.lerp(goalTargetX, PHENOMENA_ANCHORS.crab.x + app.panX * 0.4, w);
    goalTargetY = THREE.MathUtils.lerp(goalTargetY, PHENOMENA_ANCHORS.crab.y + app.panY * 0.4, w);
    goalDist = THREE.MathUtils.lerp(goalDist, (aspect < 0.95 ? 12.2 : 9.4 + st * 2.2 + taurusPull - coreClose) / app.zoom, w);
    goalPitch = THREE.MathUtils.lerp(goalPitch, -0.88 * st + app.userPitch, w);
    goalYaw = THREE.MathUtils.lerp(goalYaw, -0.44 * st + app.userYaw, w);
  }

  // Encounter II (Four points of light) camera choreography
  if (app.encW.galileo > 0.002) {
    const w = app.encW.galileo;
    const unfold = jovianSys.encounterState.unfold;
    const paduaPull = (1 - jovianSys.encounterState.eyepiece) * (1 - unfold) * 3.4;
    goalTargetX = THREE.MathUtils.lerp(goalTargetX, PHENOMENA_ANCHORS.galileo.x + app.panX * 0.4, w);
    goalTargetY = THREE.MathUtils.lerp(goalTargetY, PHENOMENA_ANCHORS.galileo.y + app.panY * 0.4, w);
    goalDist = THREE.MathUtils.lerp(goalDist, (aspect < 0.95 ? 13.5 : 9.6 + unfold * 1.4 + paduaPull) / app.zoom, w);
    const galPitch = unfold < 0.55
      ? (unfold / 0.55) * 0.42
      : 0.42 + ((unfold - 0.55) / 0.45) * 1.12;
    const galYaw = Math.sin(unfold * Math.PI) * 0.36;
    goalPitch = THREE.MathUtils.lerp(goalPitch, galPitch + app.userPitch, w);
    goalYaw = THREE.MathUtils.lerp(goalYaw, galYaw + app.userYaw, w);
  }

  // Encounter III (The shadow of a structure) camera choreography
  if (app.encW.photo51 > 0.002) {
    const w = app.encW.photo51;
    const mv = diffSys.params.molVis;
    goalTargetX = THREE.MathUtils.lerp(goalTargetX, PHENOMENA_ANCHORS.photo51.x - 0.15 * mv + app.panX * 0.4, w);
    goalTargetY = THREE.MathUtils.lerp(goalTargetY, PHENOMENA_ANCHORS.photo51.y + 0.05 + app.panY * 0.4, w);
    const diffMobileDist = Math.min(24.5, (4.8 + 5.2 * mv) / Math.max(aspect, 0.42));
    goalDist = THREE.MathUtils.lerp(goalDist, (aspect < 0.95 ? diffMobileDist : 9.4 + 1.2 * mv) / app.zoom, w);
    goalPitch = THREE.MathUtils.lerp(goalPitch, 0.12 * mv + app.userPitch, w);
    goalYaw = THREE.MathUtils.lerp(goalYaw, -0.18 * mv + app.userYaw, w);
  }

  app.rigPitch += (goalPitch - app.rigPitch) * rigDamp;
  app.rigYaw += (goalYaw - app.rigYaw) * rigDamp;

  strataRig.rotation.set(
    app.rigPitch,
    app.encW.galileo > 0.2 || app.encW.photo51 > 0.2 ? app.rigYaw : 0,
    app.encW.galileo > 0.2 || app.encW.photo51 > 0.2 ? 0 : app.rigYaw,
  );

  _worldFocus.set(goalTargetX, goalTargetY, goalTargetZ).applyEuler(strataRig.rotation);
  app.camTarget.lerp(_worldFocus, camDamp);
  _camGoal.set(_worldFocus.x, _worldFocus.y, _worldFocus.z + goalDist);
  app.camPos.lerp(_camGoal, camDamp);

  camera.position.copy(app.camPos);
  camera.lookAt(app.camTarget);
  strataRig.updateMatrixWorld(true);

  // 3. Per-stratum isolation dimming weights (4 epistemic strata: 0 Appearance, 1 Record, 2 Geometry, 3 Field)
  for (let i = 0; i < 4; i++) {
    _sAlpha[i] = app.isolatedIdx === null ? 1.0 : (app.isolatedIdx === i ? 1.0 : 0.14);
  }

  // 4. Update all spatial subsystems
  const taurusBoost = app.encW.crab * (1 - nebulaSys.encounterState.platesVis * 0.85);
  starfield.update(app.time, sep, _sAlpha[3] * (1 - totalEnc * 0.45), app.dpr, app.isolatedIdx, strataRig.rotation, taurusBoost);
  strataArch.update(app.time, sep, _layerZs, app.isolatedIdx, app.hoveredStratum, totalEnc);

  const crabQuiet = 1 - app.encW.galileo * 0.85 - app.encW.photo51 * 0.85;
  nebulaSys.update(
    app.time,
    sep,
    _sAlpha[2] * crabQuiet,
    _sAlpha[1] * crabQuiet,
    _sAlpha[0] * crabQuiet,
    app.dpr,
    app.hoverW.crab,
    app.encW.crab,
    camera,
    snap,
  );

  const galQuiet = 1 - app.encW.crab * 0.9 - app.encW.photo51 * 0.9;
  jovianSys.update(
    app.time,
    dt,
    sep,
    _sAlpha[0] * galQuiet,
    _sAlpha[1] * galQuiet,
    _sAlpha[2] * galQuiet,
    app.hoverW.galileo,
    app.encW.galileo,
    snap,
  );

  const diffQuiet = 1 - app.encW.crab * 0.9 - app.encW.galileo * 0.9;
  diffSys.update(
    app.time,
    sep,
    _sAlpha[0] * diffQuiet,
    _sAlpha[1] * diffQuiet,
    _sAlpha[2] * diffQuiet,
    app.hoverW.photo51,
    app.encW.photo51,
    snap,
  );

  if (app.activeEncounter === 'galileo' && jovianSys.encounterState.playing) {
    updateGalileoReadout();
  }

  // 5. Render unified WebGL2 scene
  renderer.render(scene, camera);
  updateEmRuler();

  // 6. Project crisp HTML overlays in physical 3D lockstep (zero layout reads in RAF)
  const stmtOp = Math.max(0, 1 - sep * 2.4 - totalEnc * 2.5);
  if (elStatement) {
    elStatement.style.opacity = stmtOp.toFixed(3);
    elStatement.style.pointerEvents = stmtOp > 0.25 ? 'auto' : 'none';
    elStatement.style.transform = `translate3d(0, ${(sep * -18).toFixed(1)}px, 0)`;
  }

  // 3 Phenomenon invitation labels anchored directly to Stratum I (Appearance) world coordinates
  const labelVis = Math.max(0, 1 - sep * 2.6) * (1 - totalEnc * 2.2) * (app.isolatedIdx !== null && app.isolatedIdx !== 0 ? 0.15 : 1.0);
  for (let i = 0; i < _phenomEntries.length; i++) {
    const [key, el] = _phenomEntries[i];
    if (!el) continue;
    if (labelVis <= 0.04 || app.overlay) {
      if (el.style.opacity !== '0') {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }
      continue;
    }
    const anchor = PHENOMENA_ANCHORS[key];
    const [ox, oy] = _labelOffsets[key];
    _wPos.set(anchor.x + ox, anchor.y + oy, _layerZs[0] + 0.14).applyMatrix4(strataRig.matrixWorld);
    const pt = projectToScreen(_wPos);
    const show = pt.visible;
    el.style.opacity = show ? labelVis.toFixed(3) : '0';
    el.style.pointerEvents = show && labelVis > 0.4 ? 'auto' : 'none';
    const w = phenomWidths[key];
    const cx = Math.max(16, Math.min(app.width - w - 16, pt.x));
    const cy = Math.max(72, Math.min(app.height - 96, pt.y));
    el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
  }

  // 4 Epistemic Stratum left-edge leader badges aligned cleanly on the left spine
  const pillAlpha = Math.max(0, (sep - 0.22) / 0.55) * (1 - totalEnc * 2.5) * (app.overlay ? 0 : 1);
  const spineX = Math.max(22, Math.min(app.width * 0.08, 128));
  let prevPillY = 74;
  for (let i = 0; i < strataArch.slabs.length; i++) {
    const el = stratumPills[i];
    if (!el) continue;
    if (pillAlpha <= 0.03) {
      if (el.style.opacity !== '0') {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }
      continue;
    }
    _wPos.copy(strataArch.slabs[i].calloutLocal);
    stratumGroups[i].localToWorld(_wPos);
    const pt = projectToScreen(_wPos);
    const show = pt.visible;
    el.style.opacity = show ? (app.isolatedIdx !== null && app.isolatedIdx !== i ? pillAlpha * 0.42 : pillAlpha).toFixed(3) : '0';
    el.style.pointerEvents = show && pillAlpha > 0.3 ? 'auto' : 'none';
    const desiredY = Math.max(84, Math.min(app.height - 118, pt.y - 13));
    const spacedY = i === 0 ? desiredY : Math.max(desiredY, prevPillY + 42);
    prevPillY = spacedY;
    el.style.transform = `translate3d(${spineX.toFixed(1)}px, ${spacedY.toFixed(1)}px, 0)`;
  }

  // 5 Spectral wavelength plate labels projected cleanly on the open right side of the 3D Spectral Stack
  const specAlpha = app.encW.crab * nebulaSys.encounterState.platesVis * Math.max(0, (nebulaSys.encounterState.currentStack - 0.25) / 0.75) * (app.overlay ? 0 : 1);
  for (let i = 0; i < spectralLabels.length; i++) {
    const el = spectralLabels[i];
    if (!el) continue;
    if (specAlpha <= 0.03) {
      if (el.style.opacity !== '0') {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }
      continue;
    }
    nebulaSys.getBandLabelWorldPos(i, _wPos);
    const pt = projectToScreen(_wPos);
    const isSel = nebulaSys.encounterState.activeBand === CRAB_BANDS[i].key || nebulaSys.encounterState.activeBand === 'all';
    const w = specWidths[i];
    const sx = Math.max(18, Math.min(app.width - w - 22, pt.x + 14));
    const sy = Math.max(82, Math.min(app.height - 110, pt.y - 11));
    el.style.opacity = (specAlpha * (isSel ? 0.96 : 0.42)).toFixed(3);
    el.style.pointerEvents = 'auto';
    el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
  }

  // Taurus star tags projected lockstep onto real J2000 coordinates (Stratum IV · Field) during Encounter I Beats 1-3
  const taurusTagAlpha = app.encW.crab * (1 - nebulaSys.encounterState.platesVis) * (app.overlay ? 0 : 1);
  for (let i = 0; i < taurusLabels.length; i++) {
    const el = taurusLabels[i];
    const anchor = starfield.taurusAnchors[i];
    if (!el || !anchor) continue;
    if (taurusTagAlpha <= 0.04) {
      if (el.style.opacity !== '0') el.style.opacity = '0';
      continue;
    }
    _wPos.copy(anchor.localPos);
    stratumGroups[3].localToWorld(_wPos);
    const pt = projectToScreen(_wPos);
    const inFrame = pt.visible && pt.x > 40 && pt.x < app.width - 130 && pt.y > 70 && pt.y < app.height - 90;
    el.style.opacity = inFrame ? (taurusTagAlpha * 0.85).toFixed(3) : '0';
    if (inFrame) {
      el.style.transform = `translate3d(${(pt.x + 12).toFixed(1)}px, ${(pt.y - 8).toFixed(1)}px, 0)`;
    }
  }

  // Encounter II: Ori. (East) / Occ. (West) compass labels anchored to the brass eyepiece rim
  const rimAlpha = app.encW.galileo
    * jovianSys.encounterState.eyepiece
    * Math.max(0, 1 - jovianSys.encounterState.unfold * 3.0)
    * (app.overlay ? 0 : 1);
  if (elGalRimEast && elGalRimWest) {
    if (rimAlpha <= 0.04) {
      if (elGalRimEast.style.opacity !== '0') elGalRimEast.style.opacity = '0';
      if (elGalRimWest.style.opacity !== '0') elGalRimWest.style.opacity = '0';
    } else {
      jovianSys.getEyepieceRimWorldPos(-1, _wPos);
      const ptE = projectToScreen(_wPos);
      elGalRimEast.style.opacity = ptE.visible ? rimAlpha.toFixed(3) : '0';
      elGalRimEast.style.transform = `translate3d(${Math.max(14, ptE.x - 10).toFixed(1)}px, ${(ptE.y - 10).toFixed(1)}px, 0)`;

      jovianSys.getEyepieceRimWorldPos(1, _wPos);
      const ptW = projectToScreen(_wPos);
      const rightReserve = app.width <= 720 ? 94 : 290;
      elGalRimWest.style.opacity = ptW.visible ? rimAlpha.toFixed(3) : '0';
      elGalRimWest.style.transform = `translate3d(${Math.min(app.width - rightReserve, ptW.x - 54).toFixed(1)}px, ${(ptW.y - 10).toFixed(1)}px, 0)`;
    }
  }

  // Encounter III: Bragg proof callouts anchored to exact l=4 and 3.4 A diffraction coordinates (compact inline badge on <= 720px!)
  const diffActive = app.encW.photo51 * diffSys.params.molVis * (app.overlay ? 0 : 1);
  const isCompactViewport = app.width <= 720;
  if (elCalloutLayer4) {
    const showL4 = diffActive > 0.25 && diffSys.params.callout === 'layer4';
    if (!showL4) {
      if (elCalloutLayer4.style.opacity !== '0') elCalloutLayer4.style.opacity = '0';
    } else if (isCompactViewport) {
      elCalloutLayer4.style.transform = '';
      elCalloutLayer4.style.opacity = diffActive.toFixed(3);
    } else {
      diffSys.getCalloutWorldPos('layer4', _wPos);
      const pt = projectToScreen(_wPos);
      elCalloutLayer4.style.opacity = pt.visible ? diffActive.toFixed(3) : '0';
      elCalloutLayer4.style.transform = `translate3d(${Math.min(app.width - 230, pt.x + 10).toFixed(1)}px, ${(pt.y - 8).toFixed(1)}px, 0)`;
    }
  }
  if (elCalloutArc34) {
    const showA34 = diffActive > 0.25 && diffSys.params.callout === 'arc34';
    if (!showA34) {
      if (elCalloutArc34.style.opacity !== '0') elCalloutArc34.style.opacity = '0';
    } else if (isCompactViewport) {
      elCalloutArc34.style.transform = '';
      elCalloutArc34.style.opacity = diffActive.toFixed(3);
    } else {
      diffSys.getCalloutWorldPos('arc34', _wPos);
      const pt = projectToScreen(_wPos);
      elCalloutArc34.style.opacity = pt.visible ? diffActive.toFixed(3) : '0';
      elCalloutArc34.style.transform = `translate3d(${Math.min(app.width - 210, pt.x + 10).toFixed(1)}px, ${(pt.y - 8).toFixed(1)}px, 0)`;
    }
  }

  // Idle-frame sleep check: stop burning GPU/battery once Resting Sky (or reduced-motion state) is settled!
  const isSettled = Math.abs(app.targetStrataSep - app.strataSep) < 0.0008
    && Math.abs(app.targetZoom - app.zoom) < 0.0008
    && Math.abs(app.targetUserPitch - app.userPitch) < 0.0008
    && Math.abs(app.targetUserYaw - app.userYaw) < 0.0008
    && Math.abs(app.targetPanX - app.panX) < 0.001
    && Math.abs(app.targetPanY - app.panY) < 0.001
    && Math.abs(goalPitch - app.rigPitch) < 0.0008
    && Math.abs(goalYaw - app.rigYaw) < 0.0008
    && app.camPos.distanceToSquared(_camGoal) < 0.0004
    && app.hoverW.crab < 0.002
    && app.hoverW.galileo < 0.002
    && app.hoverW.photo51 < 0.002;

  const restingSkySleep = app.mode === 'sky'
    && !app.isDragging
    && !app.overlay
    && totalEnc < 0.001
    && isSettled
    && (now - lastActivityMs > 1400 || reducedMotion);

  const reducedSleep = reducedMotion
    && !app.isDragging
    && !jovianSys.encounterState.playing
    && isSettled
    && (now - lastActivityMs > 260);

  if (restingSkySleep || reducedSleep) {
    renderSleeping = true;
    updatePerfHud(now, true);
    return;
  }

  updatePerfHud(now, false);
  scheduleFrame();
}

// Initial UI sync, deep-link hydration, & render start
if (window.location.hash && window.location.hash !== '#sky') {
  applyHash(window.location.hash);
} else {
  syncUI();
  updateCrabReadout();
  updateGalileoReadout();
  updateDiffractionReadout();
}
wakeRenderer();
