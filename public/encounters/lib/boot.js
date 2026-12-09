// An encounter is drawn with WebGL. Where the browser cannot give it one (switched off, blocked by
// policy, or a context that will not start) the page says so plainly and keeps its way out,
// instead of going blank. Each encounter's index.html starts through here:
//   start(() => import('./encounter.js'))
import { leaveText, returnPath } from './score.js';

function webglAvailable() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

function unavailable(error, retryAt) {
  if (error) console.warn('encounter: could not start, showing the still page instead.', error);
  if (document.querySelector('.unavailable')) return;
  for (const node of document.querySelectorAll('canvas.stage, .hud, .captions')) node.hidden = true;
  const back = returnPath(new URLSearchParams(location.search));
  const page = document.createElement('main');
  page.className = 'unavailable';
  const title = document.querySelector('h1');
  title?.classList.remove('sr-only');
  const lede = document.createElement('p');
  lede.textContent = document.querySelector('meta[name="description"]')?.content ?? '';
  const note = document.createElement('p');
  note.className = 'unavailable-note';
  note.textContent =
    'Live rendering is unavailable in this tab.';
  const leave = document.createElement('a');
  leave.href = back;
  leave.textContent = leaveText(back);
  page.append(...[title, lede, note, leave].filter(Boolean));
  if (retryAt !== undefined) {
    const retry = document.createElement('a');
    const url = new URL(location.href);
    url.searchParams.set('t', String(retryAt));
    url.searchParams.set('paused', '');
    retry.href = url.href;
    retry.textContent = 'Resume this scene ↗';
    page.append(retry);
  }
  document.body.classList.add('is-unavailable');
  document.body.append(page);
}

export function start(load) {
  if (!webglAvailable()) {
    unavailable();
    return;
  }
  const canvas = document.querySelector('canvas.stage');
  canvas?.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    window.encounter?.pause();
    unavailable(null, window.encounter?.t ?? 0);
    document.querySelector('.unavailable a')?.focus();
  }, { once: true });
  load().catch((error) => unavailable(error));
}
