// A score is a film you can hold: the scene is a pure function of time t.
// Play runs t forward; the arrows seek between cues; ?t=SECONDS opens anywhere.

const FADE = 0.9;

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

function buildHud(cues, end, labels) {
  const hud = el('div', 'hud', document.body);
  const leave = el('a', 'hud-leave', hud, '← Encounters');
  leave.href = '../';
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
  return { hud, fill, ticks, prev, play, next, extra, bar };
}

export function createScore({ cues, end, captions = [], labels, render, captionLayer }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  const state = {
    t: Number(params.get('t') ?? 0),
    playing: params.get('paused') === null,
    target: null,
    holdAtCues: reduced,
  };
  const layer = captionLayer ?? el('div', 'captions', document.body);
  const caps = buildCaptions(captions, layer);
  const ui = buildHud(cues, end, labels);

  const cueAfter = (t) => cues.find((c) => c > t + 0.05) ?? end;
  const cueBefore = (t) => {
    const earlier = cues.filter((c) => c < t - 1.2);
    return earlier.length ? earlier[earlier.length - 1] : 0;
  };
  const seek = (target) => {
    state.target = Math.min(end, Math.max(0, target));
    state.playing = true;
  };
  const setPlaying = (on) => {
    state.playing = on;
    if (on && state.t >= end - 0.01) state.t = 0;
  };

  ui.prev.onclick = () => seek(cueBefore(state.t));
  ui.next.onclick = () => seek(cueAfter(state.t));
  ui.play.onclick = () => setPlaying(!state.playing);
  ui.ticks.forEach((b, i) => { b.onclick = () => seek(cues[i]); });
  ui.bar.addEventListener('click', (e) => {
    if (e.target !== ui.bar && e.target !== ui.fill) return;
    const r = ui.bar.getBoundingClientRect();
    seek(((e.clientX - r.left) / r.width) * end);
  });
  addEventListener('keydown', (e) => {
    if (e.key === ' ') { e.preventDefault(); setPlaying(!state.playing); }
    else if (e.key === 'ArrowRight') seek(cueAfter(state.t));
    else if (e.key === 'ArrowLeft') seek(cueBefore(state.t));
    else if (e.key === 'Escape') location.href = '../';
  });

  let idle = 0;
  const wake = () => { idle = 0; document.body.classList.remove('hud-asleep'); };
  addEventListener('pointermove', wake);
  addEventListener('pointerdown', wake);
  addEventListener('keydown', wake);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    idle += dt;
    if (idle > 3.5 && state.playing) document.body.classList.add('hud-asleep');

    if (state.target !== null) {
      const gap = state.target - state.t;
      const step = Math.sign(gap) * Math.max(Math.abs(gap) * dt * 3.2, dt * 2);
      if (Math.abs(step) >= Math.abs(gap)) {
        state.t = state.target;
        state.target = null;
        if (state.holdAtCues) state.playing = false;
      } else {
        state.t += step;
      }
    } else if (state.playing) {
      const before = state.t;
      state.t = Math.min(end, state.t + dt);
      const crossed = state.holdAtCues && cues.find((c) => c > before && c <= state.t);
      if (crossed) { state.t = crossed; state.playing = false; }
      if (state.t >= end) state.playing = false;
    }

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
    ui.ticks.forEach((b, i) => b.classList.toggle('past', cues[i] <= t + 0.05));
    render(t, dt, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { state, seek, hud: ui };
}

export { smooth };
