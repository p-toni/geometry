// Marginalia: the thesis as a page you read, with the encounters arriving in its margin.
// Each fragment is drawn in the page's own medium, ink on paper; following one turns the page
// to light on night, and the encounter takes over. Coming back leaves a pencilled note that stays.

import { julianDay, moons } from '../../three-encounters/lib/jovian.js';
import { STATES, createDiffraction, mixStates } from '../lib/diffraction.js';
import { ENCOUNTERS, createVisit } from '../lib/visit.js';

const MEDIA = '../../three-encounters/media/';
const PAPER = [250, 248, 245];
const NIGHT = [4, 5, 9];
const INK = [42, 40, 36];
const LIGHT = [236, 232, 223];
const STORE = 'toni.marginalia.v1';
const BACK = '← Back to the page';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const smooth = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const lerp = (a, b, k) => a + (b - a) * k;
const rgb = (a, b = a, k = 0) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- memory: what this visitor has followed ----------
function recall() {
  if (new URLSearchParams(location.search).has('fresh')) return {};
  try { return JSON.parse(localStorage.getItem(STORE)) ?? {}; } catch { return {}; }
}
const memory = recall();
const remember = () => { try { localStorage.setItem(STORE, JSON.stringify(memory)); } catch { /* private mode: notes last this visit */ } };
const seen = (key) => Boolean(memory[key]?.seen);

function boxBlur(src, S, r) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const n = 2 * r + 1;
  for (let y = 0; y < S; y++) {
    let acc = 0;
    for (let x = -r; x <= r; x++) acc += src[y * S + Math.min(S - 1, Math.max(0, x))];
    for (let x = 0; x < S; x++) {
      tmp[y * S + x] = acc / n;
      acc += src[y * S + Math.min(S - 1, x + r + 1)] - src[y * S + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < S; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(S - 1, Math.max(0, y)) * S + x];
    for (let y = 0; y < S; y++) {
      out[y * S + x] = acc / n;
      acc += tmp[Math.min(S - 1, y + r + 1) * S + x] - tmp[Math.max(0, y - r) * S + x];
    }
  }
  return out;
}

// ---------- I · a point of light that carried a nebula ----------
function crabFragment(canvas) {
  const S = canvas.width;
  const PULSAR = [0.498, 0.494];
  const optical = new Image();
  const composite = new Image();
  optical.src = `${MEDIA}crab-optical.jpg`;
  composite.src = `${MEDIA}crab-composite.jpg`;
  const mask = Object.assign(document.createElement('canvas'), { width: S, height: S });
  const tint = Object.assign(document.createElement('canvas'), { width: S, height: S });
  const mctx = mask.getContext('2d');
  const tctx = tint.getContext('2d');
  // after the visit: the same filaments, inked in the colours the instruments gave them,
  // and, for the way back, the composite's light alone, without its black ground
  const coloured = Object.assign(document.createElement('canvas'), { width: S, height: S });
  const glowing = Object.assign(document.createElement('canvas'), { width: S, height: S });
  let lum = null;
  let level = -1;
  let tinted = '';
  let lit = false;

  function light() {
    if (lit || !lum || !composite.complete || !composite.naturalWidth) return;
    lit = true;
    const g = Object.assign(document.createElement('canvas'), { width: S, height: S }).getContext('2d', { willReadFrequently: true });
    g.drawImage(composite, 0, 0, S, S);
    const src = g.getImageData(0, 0, S, S);
    const ink = new ImageData(S, S);
    const glow = new ImageData(S, S);
    for (let i = 0; i < lum.length; i++) {
      const [r, gg, b] = [src.data[i * 4], src.data[i * 4 + 1], src.data[i * 4 + 2]];
      const peak = Math.max(r, gg, b) || 1;
      // ink: the hue with its white taken out, darkened to sit on paper like the black ink did
      const low = 0.7 * Math.min(r, gg, b);
      const k = 165 / Math.max(1, peak - low);
      ink.data.set([(r - low) * k, (gg - low) * k, (b - low) * k, smooth(0.16, 0.4, lum[i]) * 235], i * 4);
      const x = (i % S) / S - 0.5;
      const y = Math.floor(i / S) / S - 0.5;
      const edge = 1 - smooth(0.3, 0.5, Math.hypot(x, y));
      glow.data.set([r, gg, b, Math.min(1, (peak / 255) * 1.6) * edge * 255], i * 4);
    }
    coloured.getContext('2d').putImageData(ink, 0, 0);
    glowing.getContext('2d').putImageData(glow, 0, 0);
  }

  optical.decode().then(() => {
    const c = Object.assign(document.createElement('canvas'), { width: S, height: S });
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(optical, 0, 0, S, S);
    const px = g.getImageData(0, 0, S, S).data;
    lum = new Float32Array(S * S);
    for (let i = 0; i < lum.length; i++) lum[i] = px[i * 4] / 255;
    // ink the filaments, not the glow: local contrast over a faint body
    const blur = boxBlur(boxBlur(lum, S, 7), S, 7);
    const detail = lum.map((v, i) => Math.max(0, v - 0.9 * blur[i]));
    const q = (arr, p) => Float32Array.from(arr).sort()[Math.floor(arr.length * p)];
    const dTop = q(detail, 0.997) || 1;
    const lTop = q(lum, 0.995) || 1;
    for (let i = 0; i < lum.length; i++) {
      lum[i] = Math.min(1, 0.8 * Math.min(1, detail[i] / dTop) + 0.28 * Math.min(1, lum[i] / lTop));
    }
    level = -1;
  }).catch(() => { /* the point alone still reads */ });

  // a negative developing: the brightest structure first, like the encounter's own plates
  function develop(k) {
    if (!lum) return false;
    const q = Math.round(k * 120) / 120;
    if (q === level) return false;
    level = q;
    const thr = 1.04 - 0.88 * q;
    const img = mctx.createImageData(S, S);
    for (let i = 0; i < lum.length; i++) {
      const a = smooth(thr, thr + 0.24, lum[i]);
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = 255;
      img.data[i * 4 + 3] = a * 220;
    }
    mctx.putImageData(img, 0, 0);
    tinted = '';
    return true;
  }

  function inked(color) {
    if (tinted === color) return tint;
    tctx.globalCompositeOperation = 'copy';
    tctx.drawImage(mask, 0, 0);
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = color;
    tctx.fillRect(0, 0, S, S);
    tctx.globalCompositeOperation = 'source-over';
    tinted = color;
    return tint;
  }

  function drawInto(c, x, y, w, h, { ink, followed, nebula = 1, star = 1, glow = 0, shine = 0 }) {
    if (followed) light();
    if (nebula > 0.001) {
      c.globalAlpha = nebula;
      c.drawImage(followed && lit ? coloured : inked(ink), x, y, w, h);
      c.globalAlpha = 1;
    }
    if (shine > 0.001 && lit) {
      c.globalAlpha = shine;
      c.drawImage(glowing, x, y, w, h);
      c.globalAlpha = 1;
    }
    const px = x + PULSAR[0] * w;
    const py = y + PULSAR[1] * h;
    if (glow > 0.001) {
      const r = 26 * glow + 4;
      const g = c.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(255,246,228,${0.9 * glow})`);
      g.addColorStop(1, 'rgba(255,246,228,0)');
      c.fillStyle = g;
      c.fillRect(px - r, py - r, 2 * r, 2 * r);
    }
    if (star > 0.001 && !followed) {
      c.globalAlpha = star;
      c.fillStyle = ink;
      c.beginPath();
      c.arc(px, py, Math.max(1.8, w * 0.012), 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
    }
  }

  return {
    drawInto,
    develop,
    paint(ctx, followed) {
      ctx.clearRect(0, 0, S, S);
      drawInto(ctx, 0, 0, S, S, { ink: rgb(INK), followed });
    },
    enter(c, r, k) {
      // the world recedes; the point stays
      drawInto(c, r.x, r.y, r.w, r.h, {
        ink: rgb(INK, LIGHT, smooth(0, 0.5, k)), followed: false,
        nebula: 1 - smooth(0.05, 0.55, k), star: 1, glow: smooth(0.4, 1, k),
      });
    },
    leave(c, r, k) {
      // it comes back carrying colour
      drawInto(c, r.x, r.y, r.w, r.h, {
        ink: rgb(LIGHT), followed: true,
        nebula: 1 - smooth(0.05, 0.55, k), shine: smooth(0.25, 0.85, k), glow: smooth(0.6, 1, k),
      });
    },
  };
}

// ---------- II · Galileo's marks, one night at a time ----------
function galileoFragment(canvas) {
  const S = canvas.width;
  const JD0 = julianDay(1610, 1, 7, 17);
  const CLOUDED = new Set([9, 14]);
  const FIELD = 25; // the study's eyepiece field, in Jupiter radii
  const visible = (ms) => {
    const out = [];
    for (const m of [...ms].sort((a, b) => a.x - b.x)) {
      if (Math.abs(m.x) < 1.6 || Math.abs(m.x) > FIELD) continue;
      const last = out[out.length - 1];
      if (last && Math.abs(m.x - last.x) < 1.0) { last.x = (last.x + m.x) / 2; last.n += 1; } else out.push({ x: m.x, n: 1 });
    }
    return out;
  };
  const nights = [7, 8, 9, 10, 11, 12, 13, 14, 15].map((day) => ({
    day, clouded: CLOUDED.has(day), marks: CLOUDED.has(day) ? [] : visible(moons(JD0 + day - 7)),
  }));
  const track = [];
  for (let tau = 0; tau <= 8.0001; tau += 0.02) track.push({ tau, xs: moons(JD0 + tau).map((m) => m.x) });

  function star(c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 2;
      c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.stroke();
  }

  function row(c, x, y, w, night, { ink, alpha = 1, merge = 0, labels = 1 }) {
    const sx = (w * 0.39) / FIELD; // clear of the day numerals
    const cx = x + w / 2;
    c.save();
    c.globalAlpha = alpha;
    c.strokeStyle = ink;
    c.fillStyle = ink;
    c.lineCap = 'round';
    c.lineWidth = Math.max(1, w / 240);
    c.textBaseline = 'middle';
    if (labels > 0.001) {
      c.globalAlpha = alpha * labels;
      c.font = `italic ${w * 0.05}px Junicode, Georgia, serif`;
      c.textAlign = 'left';
      c.fillText('Ori.', x + w * 0.02, y - w * 0.11);
      c.textAlign = 'right';
      c.fillText('Occ.', x + w * 0.98, y - w * 0.11);
      c.textAlign = 'left';
      c.font = `italic ${w * 0.06}px Junicode, Georgia, serif`;
      c.fillText(String(night.day), x + w * 0.02, y);
      c.globalAlpha = alpha;
    }
    if (night.clouded) {
      c.font = `italic ${w * 0.055}px Junicode, Georgia, serif`;
      c.textAlign = 'center';
      c.globalAlpha = alpha * 0.6 * labels;
      c.fillText('clouds', cx, y);
      c.restore();
      return;
    }
    const jr = w * 0.022;
    c.beginPath();
    c.arc(cx, y, jr, 0, Math.PI * 2);
    if (merge > 0.6) c.fill(); else c.stroke();
    for (const m of night.marks) {
      const mx = lerp(cx + m.x * sx, cx, merge);
      star(c, mx, y, w * (m.n > 1 ? 0.026 : 0.02) * (1 - 0.5 * merge));
    }
    c.restore();
  }

  function record(c, x, y, w, h, { ink, alpha = 1 }) {
    const sx = (w * 0.39) / FIELD; // clear of the day numerals
    const cx = x + w / 2;
    const top = y + h * 0.1;
    const step = (h * 0.8) / 8;
    const yOf = (tau) => top + tau * step;
    c.save();
    c.globalAlpha = alpha;
    c.strokeStyle = ink;
    c.lineWidth = Math.max(0.8, w / 400);
    c.globalAlpha = alpha * 0.45;
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      let inside = false;
      for (const { tau, xs } of track) {
        const was = inside;
        inside = Math.abs(xs[k]) <= FIELD;
        if (!inside) continue;
        if (was) c.lineTo(cx + xs[k] * sx, yOf(tau)); else c.moveTo(cx + xs[k] * sx, yOf(tau));
      }
      c.stroke();
    }
    c.globalAlpha = alpha;
    nights.forEach((night, i) => {
      const ry = yOf(i);
      c.fillStyle = ink;
      c.font = `italic ${w * 0.045}px Junicode, Georgia, serif`;
      c.textBaseline = 'middle';
      c.textAlign = 'left';
      c.fillText(String(night.day), x + w * 0.02, ry);
      if (night.clouded) return;
      c.lineWidth = Math.max(1, w / 300);
      c.beginPath();
      c.arc(cx, ry, w * 0.016, 0, Math.PI * 2);
      c.stroke();
      for (const m of night.marks) star(c, cx + m.x * sx, ry, w * 0.014);
    });
    c.restore();
  }

  return {
    nights,
    paint(ctx, followed, time) {
      ctx.clearRect(0, 0, S, S);
      if (followed) { record(ctx, 0, 0, S, S, { ink: rgb(INK) }); return; }
      // a night every few seconds, like turning back through the notebook
      const HOLD = 2.8;
      const i = Math.floor(time / HOLD) % nights.length;
      const f = (time / HOLD) % 1;
      const alpha = smooth(0, 0.12, f) * (1 - smooth(0.88, 1, f));
      row(ctx, 0, S / 2, S, nights[i], { ink: rgb(INK), alpha });
    },
    enter(c, r, k, W, H, time) {
      // the marks close in on Jupiter, as the naked eye would see them, and the light moves to the centre
      const i = Math.floor(time / 2.8) % nights.length;
      const night = nights[i].clouded ? nights[(i + 1) % nights.length] : nights[i];
      const go = smooth(0.35, 1, k);
      const T = ENCOUNTERS.galileo.opening(W, H);
      const cx = lerp(r.x + r.w / 2, T.x, go);
      const cy = lerp(r.y + r.h / 2, T.y, go);
      const w = r.w;
      row(c, cx - w / 2, cy, w, night, { ink: rgb(INK, LIGHT, smooth(0, 0.5, k)), merge: smooth(0.1, 0.6, k), labels: 1 - smooth(0, 0.3, k) });
      const glow = smooth(0.5, 1, k);
      if (glow > 0.001) {
        const g = c.createRadialGradient(cx, cy, 0, cx, cy, 30);
        g.addColorStop(0, `rgba(255,244,222,${0.85 * glow})`);
        g.addColorStop(1, 'rgba(255,244,222,0)');
        c.fillStyle = g;
        c.fillRect(cx - 30, cy - 30, 60, 60);
      }
    },
    leave(c, r, k, W, H) {
      const T = ENCOUNTERS.galileo.opening(W, H);
      const cx = lerp(r.x + r.w / 2, T.x, smooth(0.3, 1, k));
      const cy = lerp(r.y + r.h / 2, T.y, smooth(0.3, 1, k));
      record(c, cx - r.w / 2, cy - r.h / 2, r.w, r.h, { ink: rgb(INK, LIGHT, smooth(0.2, 0.8, k)), alpha: 1 - smooth(0.55, 0.95, k) });
    },
  };
}

// ---------- III · a diffraction pattern, calculated ----------
function photo51Fragment(canvas) {
  const paint = createDiffraction(canvas);
  let painted = '';
  const SEG = 3.6;
  const MORPH = 1.3;
  function stateAt(time) {
    const s = time / SEG;
    const i = Math.floor(s) % STATES.length;
    const j = (i + 1) % STATES.length;
    return mixStates(STATES[i], STATES[j], smooth(1 - MORPH / SEG, 1, s % 1));
  }
  // the panel the encounter opens on: Photograph 51, centred
  const printRect = (W, H) => {
    const o = ENCOUNTERS.photo51.opening(W, H);
    return { x: o.x - o.w / 2, y: o.y - o.h / 2, w: o.w, h: o.h };
  };
  return {
    paint(_ctx, followed, time) {
      const state = followed ? STATES[4] : stateAt(time);
      const water = followed ? 1 : 0;
      const key = `${Object.values(state).map((v) => v.toFixed(3)).join()}|${water}`;
      if (key === painted) return;
      painted = key;
      paint.render(state, { mode: 'film', water, feather: 0.4 });
    },
    enter(c, r, k, W, H) {
      const T = printRect(W, H);
      const e = smooth(0.15, 1, k);
      c.drawImage(canvas, lerp(r.x, T.x, e), lerp(r.y, T.y, e), lerp(r.w, T.w, e), lerp(r.h, T.h, e));
    },
    leave(c, r, k, W, H) {
      const T = printRect(W, H);
      const e = smooth(0, 0.85, k);
      c.drawImage(canvas, lerp(r.x, T.x, e), lerp(r.y, T.y, e), lerp(r.w, T.w, e), lerp(r.h, T.h, e));
    },
  };
}

// ---------- the page ----------
const html = document.documentElement;
const veil = document.getElementById('veil');
const vctx = veil.getContext('2d');
const frame = document.getElementById('encounter');
const forget = document.querySelector('.forget');

const MAKERS = { crab: crabFragment, galileo: galileoFragment, photo51: photo51Fragment };
const frags = {};
for (const button of document.querySelectorAll('.frag')) {
  const key = button.dataset.enc;
  const canvas = button.querySelector('canvas');
  const usesGL = key === 'photo51';
  frags[key] = {
    key, button, canvas,
    ctx: usesGL ? null : canvas.getContext('2d'),
    art: MAKERS[key](canvas),
    time: 0, dwell: 0,
  };
  button.addEventListener('click', () => enter(key));
}

const sections = [...document.querySelectorAll('.s')].map((el) => ({
  el, line: el.querySelector('.line'), frag: el.querySelector('.frag'), key: el.dataset.enc, focus: -1,
}));

function markFollowed(key, animate) {
  for (const el of document.querySelectorAll(`.note[data-enc="${key}"], .pencil[data-enc="${key}"]`)) {
    if (!animate) el.classList.add('at-once');
    el.classList.add('on');
  }
  forget.hidden = false;
}
for (const key of Object.keys(frags)) if (seen(key)) markFollowed(key, false);
forget.addEventListener('click', () => {
  try { localStorage.removeItem(STORE); } catch { /* nothing kept */ }
  location.replace(location.pathname);
});

let busy = false;
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (html.classList.contains('away')) return;
  const H = innerHeight;
  for (const s of sections) {
    const r = s.line.getBoundingClientRect();
    const d = Math.abs(r.top + r.height / 2 - H * 0.46) / (H * 0.5);
    const focus = 1 - smooth(0.12, 0.95, d);
    if (Math.abs(focus - s.focus) > 0.004) {
      s.focus = focus;
      s.line.style.opacity = (0.15 + 0.85 * focus).toFixed(3);
      if (s.frag) s.frag.style.opacity = smooth(0.2, 0.75, focus).toFixed(3);
    }
    const f = s.key && frags[s.key];
    if (!f) continue;
    const followed = seen(f.key);
    if (s.focus > 0.15) f.time += dt;
    if (f.key === 'crab') {
      // the longer the eye stays with the sentence, the more the point turns out to hold
      if (s.focus > 0.55 && !document.hidden) f.dwell += dt;
      const changed = f.art.develop(followed ? 1 : smooth(0.8, 10, f.dwell));
      if (changed || f.painted !== followed) { f.art.paint(f.ctx, followed); f.painted = followed; }
    } else if (f.key === 'galileo') {
      f.art.paint(f.ctx, followed, f.time);
    } else {
      f.art.paint(null, followed, f.time);
    }
  }
}
requestAnimationFrame(loop);

// ---------- following a fragment, and coming back ----------
function sizeVeil() {
  const dpr = Math.min(devicePixelRatio, 2);
  veil.width = Math.round(innerWidth * dpr);
  veil.height = Math.round(innerHeight * dpr);
  vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function animate(ms, draw) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      draw(k);
      if (k < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  });
}
function rectOf(f) {
  const r = f.canvas.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}
function ground(k) {
  vctx.fillStyle = rgb(PAPER, NIGHT, k);
  vctx.fillRect(0, 0, innerWidth, innerHeight);
}

const visit = createVisit(frame, (v) => { back(v); });

async function enter(key) {
  if (busy) return;
  busy = true;
  const f = frags[key];
  const r = rectOf(f);
  const resume = memory[key]?.resume ?? 0;
  const loading = visit.open(key, { t: resume, backLabel: BACK });
  html.classList.add('away');
  sizeVeil();
  veil.classList.add('on');
  await animate(reduced ? 350 : 1500, (k) => {
    ground(smooth(0, 0.75, k));
    f.art.enter(vctx, r, reduced ? 1 : k, innerWidth, innerHeight, f.time);
  });
  try {
    await loading;
  } catch (err) {
    console.error(err);
    await animate(500, (k) => ground(1 - k));
    veil.classList.remove('on');
    html.classList.remove('away');
    busy = false;
    return;
  }
  visit.show();
  await wait(900);
  veil.classList.remove('on');
  busy = false;
}

async function back({ key, t, reason }) {
  busy = true;
  const f = frags[key];
  const first = !seen(key);
  const end = ENCOUNTERS[key].end;
  memory[key] = { seen: true, resume: reason === 'end' || t > end - 8 ? 0 : Math.max(0, t - 2), at: Date.now() };
  remember();
  // repaint in its new state before it is seen again
  if (f.key === 'crab') f.art.paint(f.ctx, true);
  else f.art.paint(f.ctx, true, f.time);
  f.painted = true;
  const r = rectOf(f);
  sizeVeil();
  veil.classList.add('on');
  ground(1);
  f.art.leave(vctx, r, 1, innerWidth, innerHeight);
  visit.hide();
  await wait(850);
  visit.close();
  await animate(reduced ? 350 : 1500, (k) => {
    ground(smooth(0.25, 1, 1 - k));
    f.art.leave(vctx, r, reduced ? 0 : 1 - k, innerWidth, innerHeight);
  });
  veil.classList.remove('on');
  html.classList.remove('away');
  f.button.focus({ preventScroll: true });
  markFollowed(key, first);
  busy = false;
}
