// A visit: an encounter opened in a same-origin frame over the page that invited it.
// The encounter files are untouched. While it is open, its own way out (the HUD link and Esc)
// is redirected back to the page, and the page learns where in the encounter the visitor left.

const base = new URL('../../three-encounters/', import.meta.url);

// ground: the colour each study opens on. opening: where its first light appears, measured from
// the studies' own frames at 1280x800 and 375x812 (they open from dark, so a near miss is forgiven).
export const ENCOUNTERS = {
  crab: {
    path: new URL('crab/', base), end: 140, title: 'Beyond sight', ground: [0, 0, 0],
    opening: (W, H) => ({ x: W / 2, y: H / 2, w: 0, h: 0 }),
  },
  galileo: {
    path: new URL('galileo/', base), end: 162, title: 'Four points of light', ground: [6, 7, 12],
    opening: (W, H) => (W > H ? { x: W * 0.559, y: H * 0.63, w: 0, h: 0 } : { x: W * 0.461, y: H * 0.445, w: 0, h: 0 }),
  },
  photo51: {
    path: new URL('photo51/', base), end: 142, title: 'The shadow of a structure', ground: [0, 0, 0],
    // the print, centred
    opening: (W, H) => {
      const s = Math.min(W, H * 0.82) * 0.46;
      return { x: W / 2, y: H * 0.46, w: 2 * s, h: 2 * s };
    },
  },
};

const ENDED_MS = 5000;

/**
 * @param {HTMLIFrameElement} frame Full-viewport frame, hidden until shown.
 * @param {(visit: {key: string, t: number, reason: string}) => void} onLeave Called once per visit.
 */
export function createVisit(frame, onLeave) {
  let current = null;

  // a visit is its own step in the browser's history, so Back (or a phone's back gesture)
  // returns to the page instead of leaving it
  addEventListener('popstate', () => { if (current && !current.left) leave('back', true); });
  // frame loads replace rather than push, so they never add steps of their own
  const go = (href) => {
    try { frame.contentWindow.location.replace(href); } catch { frame.src = href; }
  };

  function timeIn(doc, end) {
    const fill = doc?.querySelector('.hud-fill');
    const pct = fill ? parseFloat(fill.style.width) : NaN;
    return Number.isFinite(pct) ? (pct / 100) * end : 0;
  }

  function leave(reason, viaHistory = false) {
    if (!current || current.left) return;
    current.left = true;
    clearInterval(current.watch);
    if (!viaHistory && history.state?.visit === current.key) history.back();
    const { key } = current;
    const t = timeIn(current.doc, ENCOUNTERS[key].end);
    onLeave({ key, t, reason });
  }

  function hook(backLabel) {
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    if (!doc || !win) throw new Error('visit: the encounter frame is not same-origin');
    current.doc = doc;
    const link = doc.querySelector('.hud-leave');
    if (link) {
      link.textContent = backLabel;
      link.addEventListener('click', (e) => { e.preventDefault(); leave('back'); }, true);
    }
    win.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      leave('back');
    }, true);
    // an encounter that has played to its end lets the visitor go after a moment
    let endedAt = 0;
    current.watch = setInterval(() => {
      const play = doc.querySelector('.hud-play');
      const atEnd = play?.textContent === 'Again';
      endedAt = atEnd ? endedAt || performance.now() : 0;
      if (atEnd && performance.now() - endedAt > ENDED_MS) leave('end');
    }, 400);
  }

  return {
    /** Loads an encounter, hidden. Resolves once its page has loaded and is hooked. */
    open(key, { t = 0, backLabel = '← Back' } = {}) {
      const enc = ENCOUNTERS[key];
      if (!enc) throw new Error(`visit: no encounter called "${key}"`);
      const url = new URL(enc.path);
      if (t > 0) url.searchParams.set('t', t.toFixed(1));
      current = { key, left: false, doc: null, watch: 0 };
      const visit = current;
      return new Promise((resolve, reject) => {
        const onLoad = () => {
          if (visit !== current) return;
          if (visit.doc) {
            // a second load means the frame went somewhere else: treat it as leaving
            if (frame.contentWindow?.location.pathname !== url.pathname) leave('navigated');
            return;
          }
          try { hook(backLabel); resolve(); } catch (err) { current = null; history.back(); reject(err); }
        };
        frame.onload = onLoad;
        history.pushState({ visit: key }, '');
        go(url.href);
      });
    },
    show() {
      frame.classList.add('shown');
      frame.focus();
      frame.contentWindow?.focus();
    },
    hide() {
      frame.classList.remove('shown');
    },
    /** Unloads the encounter so it stops rendering and playing sound. */
    close() {
      clearInterval(current?.watch);
      current = null;
      frame.onload = null;
      go('about:blank');
    },
  };
}
