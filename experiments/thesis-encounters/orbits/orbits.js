// Orbits: the thesis as a gravitational centre. The three encounters circle it on inclined orbits,
// passing behind its sentences and in front of them, and lighting each one as they go by.
// Follow one in and the view travels into it; come back and it is where you left it, and the
// orbit it has been travelling is drawn from then on.

import { moons } from '../../three-encounters/lib/jovian.js';
import { STATES, createDiffraction, mixStates } from '../lib/diffraction.js';
import { ENCOUNTERS, createVisit } from '../lib/visit.js';

const MEDIA = '../../three-encounters/media/';
const LIGHT = [236, 231, 220];
const STORE = 'toni.orbits.v1';
const BACK = '← Back to the orbit';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const smooth = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const lerp = (a, b, k) => a + (b - a) * k;
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const TAU = Math.PI * 2;

// ---------- memory ----------
function recall() {
  if (new URLSearchParams(location.search).has('fresh')) return {};
  try { return JSON.parse(localStorage.getItem(STORE)) ?? {}; } catch { return {}; }
}
const memory = recall();
const remember = () => { try { localStorage.setItem(STORE, JSON.stringify(memory)); } catch { /* private mode: this visit only */ } };
const seen = (key) => Boolean(memory[key]?.seen);

// ---------- the orbits ----------
// a: semi-major axis as a share of the long side; flat: how edge-on the orbit is seen (minor/major);
// tilt: the orbit's angle on screen; line: the sentence the encounter belongs to.
// Galileo weaves through the sentences, Photo 51 rings them, the Crab sweeps the whole night.
const ORBITS = {
  galileo: { a: 0.25, flat: 0.3, tilt: -0.08, period: 74, phase: 0.15, line: 2, size: 36 },
  photo51: { a: 0.35, flat: 0.42, tilt: 0.1, period: 118, phase: 0.55, line: 4, size: 78 },
  crab: { a: 0.44, flat: 0.52, tilt: -0.14, period: 181, phase: 0.85, line: 0, size: 64 },
};

const view = { W: 0, H: 0, dpr: 1, cx: 0, cy: 0, portrait: false, unit: 1 };

/** Where an orbit puts its body at angle phi: screen position and depth (z > 0 is nearer). */
function place(o, phi) {
  const long = view.portrait ? view.H : view.W;
  const A = o.a * long * (view.portrait ? 0.98 : 1);
  // upright, the narrow axis is the screen's width: nest the orbits inside it
  const B = view.portrait ? view.W * 0.46 * (o.a / ORBITS.crab.a) : A * o.flat;
  const u = Math.cos(phi);
  const v = Math.sin(phi);
  // seen a little from above: the near side of each orbit passes below the thesis (to its right, upright)
  let x = view.portrait ? B * v : A * u;
  let y = view.portrait ? A * u : B * v;
  const c = Math.cos(o.tilt);
  const s = Math.sin(o.tilt);
  [x, y] = [x * c - y * s, x * s + y * c];
  return { x: view.cx + x, y: view.cy + y, z: v };
}

// ---------- I · the guest star ----------
function crabArt() {
  const img = new Image();
  img.src = `${MEDIA}crab-composite.jpg`;
  const S = 160;
  const sprite = Object.assign(document.createElement('canvas'), { width: S, height: S });
  let ready = false;
  img.decode().then(() => {
    const g = sprite.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, S, S);
    const px = g.getImageData(0, 0, S, S);
    // keep the light, lose the black ground, so it adds to the night instead of covering it
    for (let i = 0; i < S * S; i++) {
      const d = px.data;
      const peak = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) / 255;
      const x = (i % S) / S - 0.5;
      const y = Math.floor(i / S) / S - 0.5;
      d[i * 4 + 3] = Math.min(1, peak * 1.5) * (1 - smooth(0.32, 0.5, Math.hypot(x, y))) * 255;
    }
    g.putImageData(px, 0, 0);
    ready = true;
  }).catch(() => { /* the star alone still reads */ });

  return {
    draw(c, x, y, size, { nebula = 1, alpha = 1, glow = 0 } = {}) {
      if (ready && nebula > 0.001) {
        c.globalAlpha = nebula * alpha;
        c.drawImage(sprite, x - size / 2, y - size / 2, size, size);
      }
      const r = size * (0.16 + 0.5 * glow);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,246,228,${0.85 * alpha})`);
      g.addColorStop(0.18, `rgba(255,240,215,${0.28 * alpha})`);
      g.addColorStop(1, 'rgba(255,240,215,0)');
      c.globalAlpha = 1;
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.fillStyle = rgba([255, 248, 236], alpha);
      c.beginPath();
      c.arc(x, y, Math.max(1.1, size * 0.028), 0, TAU);
      c.fill();
    },
  };
}

// ---------- II · Jupiter, with its moons where they are tonight ----------
function galileoArt() {
  const jdNow = () => Date.now() / 86400000 + 2440587.5;
  let sats = moons(jdNow());
  let at = 0;
  return {
    update(now) {
      if (now - at < 2000) return;
      at = now;
      sats = moons(jdNow());
    },
    // size: half the eyepiece field, 25 Jupiter radii, in pixels
    draw(c, x, y, size, { merge = 0, alpha = 1, glow = 0 } = {}) {
      const sx = size / 25;
      const r = size * (0.32 + 0.6 * glow);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,244,222,${(0.5 + 0.4 * glow) * alpha})`);
      g.addColorStop(1, 'rgba(255,244,222,0)');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.fillStyle = rgba([255, 247, 232], alpha);
      c.beginPath();
      c.arc(x, y, Math.max(1.5, size * 0.065), 0, TAU);
      c.fill();
      c.fillStyle = rgba([236, 231, 220], alpha * (1 - smooth(0.5, 1, merge)));
      for (const m of sats) {
        if (m.z < 0 && Math.abs(m.x) < 1) continue; // behind the planet
        const mx = lerp(x + m.x * sx, x, merge);
        const my = lerp(y + m.y * sx, y, merge);
        c.beginPath();
        c.arc(mx, my, Math.max(0.75, size * 0.03), 0, TAU);
        c.fill();
      }
    },
  };
}

// ---------- III · a diffraction pattern, being calculated ----------
function photo51Art() {
  const sprite = Object.assign(document.createElement('canvas'), { width: 192, height: 192 });
  const film = Object.assign(document.createElement('canvas'), { width: 512, height: 512 });
  const light = createDiffraction(sprite);
  let develop = null;
  let painted = '';
  const SEG = 5;
  const MORPH = 1.6;
  let state = STATES[0];
  return {
    update(time, solved) {
      if (solved) state = STATES[4];
      else {
        const s = time / SEG;
        const i = Math.floor(s) % STATES.length;
        state = mixStates(STATES[i], STATES[(i + 1) % STATES.length], smooth(1 - MORPH / SEG, 1, s % 1));
      }
      const key = Object.values(state).map((v) => v.toFixed(3)).join();
      if (key === painted) return;
      painted = key;
      light.render(state, { mode: 'light' });
    },
    // the same structure as the encounter will show it: a negative on film
    toFilm() {
      develop ??= createDiffraction(film);
      develop.render(state, { mode: 'film', water: 1 });
    },
    draw(c, x, y, size, { alpha = 1, film: f = 0 } = {}) {
      if (f < 1) {
        c.globalAlpha = alpha * (1 - f);
        c.globalCompositeOperation = 'lighter';
        c.drawImage(sprite, x - size / 2, y - size / 2, size, size);
        c.globalCompositeOperation = 'source-over';
      }
      if (f > 0) {
        c.globalAlpha = alpha * f;
        c.drawImage(film, x - size / 2, y - size / 2, size, size);
      }
      c.globalAlpha = 1;
    },
  };
}

// ---------- the scene ----------
const html = document.documentElement;
const scene = document.querySelector('.scene');
const behind = document.getElementById('behind');
const before = document.getElementById('before');
const bctx = behind.getContext('2d');
const fctx = before.getContext('2d');
const veil = document.getElementById('veil');
const vctx = veil.getContext('2d');
const frame = document.getElementById('encounter');
const forget = document.querySelector('.forget');
const column = document.querySelector('.column');
const lineEls = [...document.querySelectorAll('.line')];
const purposeEl = document.querySelector('.purpose');

const art = { crab: crabArt(), galileo: galileoArt(), photo51: photo51Art() };
const bodies = {};
for (const button of document.querySelectorAll('.body')) {
  const key = button.dataset.enc;
  bodies[key] = { key, button, x: 0, y: 0, z: 0, phi: 0, size: 0, west: null };
  button.addEventListener('click', () => enter(key));
  button.addEventListener('pointerenter', () => { attending = key; });
  button.addEventListener('pointerleave', () => { if (attending === key) attending = null; });
  button.addEventListener('focus', () => { attending = key; });
  button.addEventListener('blur', () => { if (attending === key) attending = null; });
}

let lines = [];
function fit(canvas, ctx) {
  canvas.width = Math.round(view.W * view.dpr);
  canvas.height = Math.round(view.H * view.dpr);
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
}
function layout() {
  view.W = innerWidth;
  view.H = innerHeight;
  view.dpr = Math.min(devicePixelRatio || 1, 2);
  view.portrait = view.H > view.W * 1.1;
  view.unit = Math.min(1.25, Math.max(0.7, Math.min(view.W, view.H) / 760));
  fit(behind, bctx);
  fit(before, fctx);
  // measure the thesis where it rests, not where a journey has scaled it to
  const moved = scene.style.transform;
  scene.style.transform = '';
  const c = column.getBoundingClientRect();
  view.cx = c.left + c.width / 2;
  view.cy = c.top + c.height / 2;
  lines = [...lineEls, purposeEl].map((el, i) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    return { el, i, purpose: el === purposeEl, y: r.top + r.height / 2, x0: r.left, x1: r.right, h: r.height, level: lines[i]?.level ?? 0 };
  });
  scene.style.transform = moved;
}
addEventListener('resize', layout);
layout();
document.fonts?.ready.then(layout);

// how bright each sentence is: what passes near it lights it, and the sentence an encounter
// belongs to answers when that encounter is attended to
function lightLines(dt, elapsed) {
  const ease = Math.min(1, dt * 5);
  for (const line of lines) {
    let lit = 0;
    for (const b of Object.values(bodies)) {
      const dy = (b.y - line.y) / (line.h * 0.5 + 26 * view.unit);
      const dx = b.x < line.x0 ? line.x0 - b.x : b.x > line.x1 ? b.x - line.x1 : 0;
      lit = Math.max(lit, Math.exp(-dy * dy) * Math.exp(-((dx / (110 * view.unit)) ** 2)) * (b.z > 0 ? 1 : 0.7));
    }
    const base = line.purpose ? 0.62 : 0.4;
    let target = base + (1 - base) * lit;
    if (attending) target = line.i === ORBITS[attending].line ? 1 : line.purpose ? 0.3 : 0.16;
    // the sentences arrive one at a time
    const intro = reduced ? 1 : smooth(0.3 + line.i * 0.32, 1.5 + line.i * 0.32, elapsed);
    line.level += (target - line.level) * ease;
    const o = (line.level * intro).toFixed(3);
    if (o !== line.shown) { line.el.style.opacity = o; line.shown = o; }
  }
}

// ---------- drawing ----------
function depthOf(z) {
  return { scale: 1 + 0.3 * z, alpha: 0.72 + 0.28 * z };
}
function drawBody(c, key, x, y, z, look = {}) {
  const d = depthOf(z);
  const size = ORBITS[key].size * view.unit * d.scale;
  const followed = seen(key);
  if (key === 'crab') art.crab.draw(c, x, y, size, { nebula: followed ? 0.95 : 0.4, alpha: d.alpha, ...look });
  else art[key].draw(c, x, y, size, { alpha: d.alpha, ...look });
  return size;
}

// a path along an orbit, split by depth so the near half crosses in front of the thesis
function strokeArc(key, from, to, steps, alphaOf) {
  const o = ORBITS[key];
  let prev = place(o, from);
  for (let i = 1; i <= steps; i++) {
    const k = i / steps;
    const p = place(o, lerp(from, to, k));
    const c = (prev.z + p.z) / 2 > 0 ? fctx : bctx;
    c.strokeStyle = rgba(LIGHT, alphaOf(k, p));
    c.beginPath();
    c.moveTo(prev.x, prev.y);
    c.lineTo(p.x, p.y);
    c.stroke();
    prev = p;
  }
}

const tracing = {};
function drawOrbits(now) {
  for (const key of Object.keys(bodies)) {
    const b = bodies[key];
    bctx.lineWidth = fctx.lineWidth = 1;
    // a short wake, so the motion reads
    strokeArc(key, b.phi - 0.55, b.phi, 22, (k) => 0.13 * k * k);
    if (!seen(key)) continue;
    // the orbit it travelled, once it has been followed
    const t = tracing[key];
    const drawn = t ? smooth(0, 1, (now - t.start) / 2600) : 1;
    if (t && drawn >= 1) delete tracing[key];
    if (drawn > 0.001) strokeArc(key, b.phi - TAU * drawn, b.phi, Math.max(2, Math.round(160 * drawn)), (k, p) => 0.075 + 0.045 * p.z);
  }
}

let attending = null;
let mode = 'here'; // here | moving | away
let rate = 1;
let simTime = Date.now() / 1000; // phased from the clock, so the orbits keep time between visits
let hiddenKey = null;
const t0 = performance.now();
let last = t0;

function frameLoop(now) {
  requestAnimationFrame(frameLoop);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (mode === 'away') return;
  const target = mode === 'moving' || reduced ? 0 : attending ? 0.08 : 1;
  rate += (target - rate) * Math.min(1, dt * (target < rate ? 4 : 1.2));
  simTime += dt * rate;
  const elapsed = (now - t0) / 1000;
  art.galileo.update(now);
  art.photo51.update(simTime, seen('photo51'));

  bctx.clearRect(0, 0, view.W, view.H);
  fctx.clearRect(0, 0, view.W, view.H);
  const appear = reduced ? 1 : smooth(2.2, 4.2, elapsed);
  for (const key of Object.keys(bodies)) {
    const o = ORBITS[key];
    const b = bodies[key];
    b.phi = TAU * (simTime / o.period + o.phase);
    Object.assign(b, place(o, b.phi));
  }
  bctx.globalAlpha = fctx.globalAlpha = 1;
  if (appear > 0.001) {
    bctx.save(); fctx.save();
    bctx.globalAlpha = fctx.globalAlpha = appear;
    drawOrbits(now);
    bctx.restore(); fctx.restore();
  }
  for (const b of Object.values(bodies).sort((p, q) => p.z - q.z)) {
    const west = b.x > view.W - 280;
    if (west !== b.west) { b.button.classList.toggle('west', west); b.west = west; }
    b.button.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px)`;
    if (b.key === hiddenKey || appear <= 0.001) continue;
    const c = b.z > 0 ? fctx : bctx;
    c.save();
    c.globalAlpha = appear;
    b.size = drawBody(c, b.key, b.x, b.y, b.z, appear < 1 ? { alpha: appear * depthOf(b.z).alpha } : {});
    c.restore();
  }
  lightLines(dt, elapsed);
}
requestAnimationFrame(frameLoop);

if (Object.keys(bodies).some(seen)) forget.hidden = false;
forget.addEventListener('click', () => {
  try { localStorage.removeItem(STORE); } catch { /* nothing kept */ }
  location.replace(location.pathname);
});

// ---------- following an encounter in, and coming back ----------
const sizeVeil = () => fit(veil, vctx);
function animate(ms, draw) {
  return new Promise((resolve) => {
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms);
      draw(k);
      if (k < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  });
}

// one picture of the journey, k = 0 in orbit, k = 1 at the encounter's first light
function journey(key, from, k) {
  const enc = ENCOUNTERS[key];
  const T = enc.opening(view.W, view.H);
  const go = smooth(0.1, 0.95, k);
  const x = lerp(from.x, T.x, go);
  const y = lerp(from.y, T.y, go);
  vctx.clearRect(0, 0, view.W, view.H);
  vctx.fillStyle = rgba(enc.ground, smooth(0.25, 0.85, k));
  vctx.fillRect(0, 0, view.W, view.H);
  if (key === 'galileo') {
    // the moons close in on the planet, as the naked eye has them, and it becomes one light
    art.galileo.draw(vctx, x, y, from.size, { merge: smooth(0.05, 0.6, k), glow: smooth(0.4, 1, k) });
  } else if (key === 'photo51') {
    // the calculation grows to the size of the photograph, and turns into film
    art.photo51.draw(vctx, x, y, lerp(from.size, T.w, smooth(0.05, 1, k)), { film: smooth(0.55, 0.95, k) });
  } else {
    // the nebula falls away; what is left is what the eye had in 1054
    art.crab.draw(vctx, x, y, lerp(from.size, from.size * 1.4, go), {
      nebula: (seen('crab') ? 0.95 : 0.4) * (1 - smooth(0, 0.5, k)), glow: smooth(0.3, 1, k),
    });
  }
}

const visit = createVisit(frame, (v) => { back(v); });
let busy = false;

async function enter(key) {
  if (busy) return;
  busy = true;
  mode = 'moving';
  attending = null;
  const b = bodies[key];
  const from = { x: b.x, y: b.y, size: b.size };
  const loading = visit.open(key, { t: memory[key]?.resume ?? 0, backLabel: BACK });
  if (key === 'photo51') art.photo51.toFilm();
  html.classList.add('away');
  hiddenKey = key;
  sizeVeil();
  veil.classList.add('on');
  scene.style.transformOrigin = `${from.x}px ${from.y}px`;
  await animate(reduced ? 350 : 1800, (k) => {
    const e = reduced ? 1 : k;
    scene.style.transform = `scale(${1 + 1.4 * smooth(0, 1, e) ** 1.6})`;
    scene.style.opacity = String(1 - smooth(0.05, 0.6, e));
    journey(key, from, e);
  });
  try {
    await loading;
  } catch (err) {
    console.error(err);
    await animate(500, (k) => { scene.style.opacity = String(k); scene.style.transform = ''; journey(key, from, 1 - k); });
    veil.classList.remove('on');
    html.classList.remove('away');
    hiddenKey = null;
    mode = 'here';
    busy = false;
    return;
  }
  visit.show();
  mode = 'away';
  await wait(900);
  veil.classList.remove('on');
  busy = false;
}

async function back({ key, t, reason }) {
  busy = true;
  const first = !seen(key);
  const end = ENCOUNTERS[key].end;
  memory[key] = { seen: true, resume: reason === 'end' || t > end - 8 ? 0 : Math.max(0, t - 2), at: Date.now() };
  remember();
  forget.hidden = false;
  if (key === 'photo51') { art.photo51.update(simTime, true); art.photo51.toFilm(); }
  mode = 'moving';
  hiddenKey = key;
  layout();
  const b = bodies[key];
  Object.assign(b, place(ORBITS[key], b.phi));
  const from = { x: b.x, y: b.y, size: ORBITS[key].size * view.unit * depthOf(b.z).scale };
  if (first) tracing[key] = { start: Infinity };
  sizeVeil();
  veil.classList.add('on');
  journey(key, from, 1);
  visit.hide();
  await wait(850);
  visit.close();
  scene.style.transformOrigin = `${from.x}px ${from.y}px`;
  await animate(reduced ? 350 : 1900, (k) => {
    const e = reduced ? 0 : 1 - k;
    scene.style.transform = `scale(${1 + 1.4 * smooth(0, 1, e) ** 1.6})`;
    scene.style.opacity = String(1 - smooth(0.05, 0.6, e));
    journey(key, from, e);
  });
  scene.style.transform = '';
  scene.style.opacity = '';
  veil.classList.remove('on');
  hiddenKey = null;
  html.classList.remove('away');
  if (first) tracing[key] = { start: performance.now() };
  mode = 'here';
  b.button.focus({ preventScroll: true });
  attending = null;
  busy = false;
}
