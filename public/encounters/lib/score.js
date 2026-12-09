// A score is a film you can hold: the scene is a pure function of time t.
// Play runs t forward; the arrows seek between cues; ?t=SECONDS opens anywhere.
//
// The interface between an encounter and the rest of toni.ltd is explicit, and is all here:
//   URL     ?t=SECONDS opens at a moment; &paused holds it there;
//           ?return=/PATH is where leaving goes (same-site paths only; default /encounters).
//   Storage localStorage["toni.encounters.<slug>"] = { t, ended, updatedAt } — where the
//           visitor stopped. Written on pause, leave, hide and every few seconds of play.
//           Read on entry: an unfinished visit resumes at the start of its scene.
//   Script  window.encounter = { slug, duration, cues, t, playing, play(), pause(), seek(t), leave() }.
// Nothing outside this file needs to know how the HUD is drawn.

const FADE = 0.9;
const STORE_PREFIX = 'toni.encounters.';
const RESUME_MIN = 3; // seconds: a visit shorter than this starts over
const RESUME_MAX_AGE = 30 * 24 * 3600 * 1000;
const SAVE_EVERY = 5; // seconds of play between saves

const smooth = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

export function windowed(t, from, to, fade = FADE) {
  return smooth(from, from + fade, t) * (1 - smooth(to - fade, to, t));
}

function el(tag, cls, parent, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  if (parent) parent.append(node);
  return node;
}

function buildCaptions(captions, layer) {
  return captions.map((c) => {
    const node = el('p', `cap cap-${c.kind ?? 'line'}`, layer);
    node.innerHTML = c.text;
    node.style.opacity = '0';
    return { ...c, node, shown: 0 };
  });
}

/** The slug is the encounter's folder: /encounters/<slug>/. */
function slugOf(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  return parts[parts.length - 1] ?? 'encounter';
}

/** Where leaving goes. Only a path on this site: never another origin, never `//host`. */
export function returnPath(params, origin = location.origin) {
  const asked = params.get('return');
  if (!asked?.startsWith('/') || asked.startsWith('//')) return '/encounters';
  try {
    const url = new URL(asked, origin);
    if (url.origin !== origin || url.pathname.startsWith('//')) return '/encounters';
    return url.pathname + url.search + url.hash;
  } catch {
    return '/encounters';
  }
}

/** The way out names where it goes: the home, or the encounters. */
export function leaveText(back) {
  return back === '/' ? '← toni.ltd' : '← Encounters';
}

function readVisit(key) {
  try {
    const visit = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!visit || typeof visit.t !== 'number') return null;
    return visit;
  } catch {
    return null; // blocked storage or a malformed record: start fresh
  }
}

function writeVisit(key, visit) {
  try {
    localStorage.setItem(key, JSON.stringify(visit));
  } catch {
    /* blocked storage: the visit simply is not remembered */
  }
}

function buildHud(cues, end, labels, back) {
  const hud = el('div', 'hud', document.body);
  const leave = el('a', 'hud-leave', hud, leaveText(back));
  leave.href = back;
  const bar = el('div', 'hud-bar', hud);
  const fill = el('div', 'hud-fill', bar);
  const ticks = cues.map((t, i) => {
    const b = el('button', 'hud-tick', bar);
    b.style.left = `${(t / end) * 100}%`;
    b.setAttribute('aria-label', labels?.[i] ?? `Scene ${i + 1}`);
    b.title = labels?.[i] ?? '';
    return b;
  });
  const controls = el('div', 'hud-controls', hud);
  const prev = el('button', 'hud-btn', controls, '←');
  prev.setAttribute('aria-label', 'Previous scene');
  const play = el('button', 'hud-btn hud-play', controls, 'Pause');
  const next = el('button', 'hud-btn', controls, '→');
  next.setAttribute('aria-label', 'Next scene');
  const extra = el('div', 'hud-extra', hud);
  return { hud, leave, fill, ticks, prev, play, next, extra, bar };
}

export function createScore({ cues, end, captions = [], labels, render, captionLayer, onPlaying }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  const slug = slugOf(location.pathname);
  const key = STORE_PREFIX + slug;
  const back = returnPath(params);

  const visit = params.has('t') ? null : readVisit(key);
  const resumable =
    visit && !visit.ended && visit.t >= RESUME_MIN && visit.t < end &&
    Date.now() - (visit.updatedAt ?? 0) < RESUME_MAX_AGE;
  // An unfinished visit resumes at the start of the scene it stopped in, not mid-sentence.
  const resumeAt = resumable ? [...cues].reverse().find((c) => c <= visit.t) ?? 0 : 0;

  const state = {
    t: params.has('t') ? Math.min(end, Math.max(0, Number(params.get('t')) || 0)) : resumeAt,
    playing: !reduced && !params.has('paused'),
    holdAtCues: reduced,
  };
  const layer = captionLayer ?? el('div', 'captions', document.body);
  const caps = buildCaptions(captions, layer);
  const ui = buildHud(cues, end, labels, back);

  let reported = state.playing;
  let sinceSave = 0;
  const save = () => writeVisit(key, { t: state.t, ended: state.t >= end - 0.01, updatedAt: Date.now() });
  // Tell the study when playback starts or stops (it holds sound, for one), and keep the place.
  const report = () => {
    if (reported === state.playing) return;
    reported = state.playing;
    if (!state.playing) save();
    onPlaying?.(state.playing);
  };

  // —— the loop sleeps when nothing on screen can change, and wakes on any input ——
  let raf = 0;
  let still = 0; // frames drawn since the picture last had a reason to change
  let last = performance.now();
  const wakeLoop = () => {
    still = 0;
    if (raf || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const cueAfter = (t) => cues.find((c) => c > t + 0.05) ?? end;
  const cueBefore = (t) => {
    const earlier = cues.filter((c) => c < t - 1.2);
    return earlier.length ? earlier[earlier.length - 1] : 0;
  };
  const seek = (target) => {
    state.t = Math.min(end, Math.max(0, target));
    if (state.t === end) state.playing = false;
    report();
    wakeLoop();
  };
  const setPlaying = (on) => {
    state.playing = on;
    if (on && state.t >= end - 0.01) state.t = 0;
    report();
    wakeLoop();
  };
  const leave = () => {
    save();
    const referring = document.referrer ? new URL(document.referrer) : null;
    const from = referring && referring.origin === location.origin
      ? referring.pathname.replace(/\/$/, '') || '/'
      : null;
    if (history.length > 1 && from === back) history.back();
    else location.assign(back);
  };

  if (resumable && resumeAt > 0) {
    const fromStart = el('button', 'hud-btn', ui.extra, 'From the start');
    fromStart.onclick = () => {
      fromStart.remove();
      seek(0);
    };
  }

  ui.prev.onclick = () => seek(cueBefore(state.t));
  ui.next.onclick = () => seek(cueAfter(state.t));
  ui.play.onclick = () => setPlaying(!state.playing);
  ui.ticks.forEach((b, i) => { b.onclick = () => seek(cues[i]); });
  ui.leave.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    leave();
  });
  ui.bar.addEventListener('click', (e) => {
    if (e.target !== ui.bar && e.target !== ui.fill) return;
    const r = ui.bar.getBoundingClientRect();
    seek(((e.clientX - r.left) / r.width) * end);
  });
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === ' ' && !e.target.closest?.('a, button, input')) { e.preventDefault(); setPlaying(!state.playing); }
    else if (e.key === 'ArrowRight') seek(cueAfter(state.t));
    else if (e.key === 'ArrowLeft') seek(cueBefore(state.t));
    else if (e.key === 'Escape') leave();
  });

  let idle = 0;
  const wake = () => { idle = 0; document.body.classList.remove('hud-asleep'); wakeLoop(); };
  addEventListener('pointermove', wake);
  addEventListener('pointerdown', wake);
  addEventListener('keydown', wake);
  addEventListener('resize', wakeLoop);

  // A hidden tab pauses the film and stops drawing; coming back shows it where it was.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (state.playing) setPlaying(false);
      save();
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      wakeLoop();
    }
  });
  addEventListener('pagehide', save);
  // Back/forward cache: the page returns frozen mid-frame; draw it again.
  addEventListener('pageshow', (e) => { if (e.persisted) wakeLoop(); });

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    idle += dt;
    if (idle > 3.5 && state.playing && !ui.hud.contains(document.activeElement) && matchMedia('(pointer: fine)').matches) document.body.classList.add('hud-asleep');

    if (state.playing) {
      const before = state.t;
      state.t = Math.min(end, state.t + dt);
      const crossed = state.holdAtCues && cues.find((c) => c > before && c <= state.t);
      if (crossed) { state.t = crossed; state.playing = false; }
      if (state.t >= end) state.playing = false;
      sinceSave += dt;
      if (sinceSave > SAVE_EVERY) { sinceSave = 0; save(); }
    }
    report();

    const t = state.t;
    for (const c of caps) {
      const o = windowed(t, c.at, c.until, c.fade ?? FADE);
      if (Math.abs(o - c.shown) > 0.004 || (o === 0 && c.shown !== 0)) {
        c.node.style.opacity = o.toFixed(3);
        c.node.style.visibility = o > 0 ? 'visible' : 'hidden';
        c.shown = o;
      }
    }
    ui.fill.style.width = `${(t / end) * 100}%`;
    ui.play.textContent = state.playing ? 'Pause' : t >= end - 0.01 ? 'Again' : 'Play';
    ui.ticks.forEach((button, i) => {
      button.classList.toggle('past', cues[i] <= t + 0.05);
      if (cues[i] <= t && (cues[i + 1] ?? Infinity) > t) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    render(t, dt, state);

    // Moving, seeking, or a few frames after stopping (for layouts and fades to settle): draw on.
    const moving = state.playing;
    still = moving ? 0 : still + 1;
    if (moving || still < 3) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  window.encounter = {
    slug,
    duration: end,
    cues: [...cues],
    get t() { return state.t; },
    get playing() { return state.playing; },
    play: () => setPlaying(true),
    pause: () => setPlaying(false),
    seek,
    leave,
  };
  return { state, seek, hud: ui };
}

export { smooth };
