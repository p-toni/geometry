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

function unavailable(error) {
  if (error) console.warn('encounter: could not start, showing the still page instead.', error);
  for (const node of document.querySelectorAll('canvas.stage, .hud, .captions')) node.remove();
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
    'This encounter is drawn live with WebGL, which this browser has not made available. ' +
    'Everything else on toni.ltd works without it.';
  const leave = document.createElement('a');
  leave.href = back;
  leave.textContent = leaveText(back);
  page.append(...[title, lede, note, leave].filter(Boolean));
  document.body.classList.add('is-unavailable');
  document.body.append(page);
}

export function start(load) {
  if (!webglAvailable()) {
    unavailable();
    return;
  }
  load().catch(unavailable);
}
