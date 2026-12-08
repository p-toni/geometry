import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const rootNode = document.getElementById('root');
if (!rootNode) {
  throw new Error('Root element #root not found');
}

// Pre-set the ground before React mounts, or the page opens on the wrong colour for a frame:
// the home is night sky; the interior is paper, or ink if the reader chose dark.
// CosmicHome and SiteFrame own these classes thereafter.
const path = window.location.pathname;
const SYSTEM_ROUTE = /^\/(essay-system|read)(\/|$)/;
if (path === '/') {
  document.documentElement.classList.add('cosmic-sky');
} else if (!SYSTEM_ROUTE.test(path)) {
  try {
    const saved = window.localStorage.getItem('nx-theme');
    const dark =
      saved === 'dark' ||
      (saved !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('nx-dark');
  } catch {
    /* private mode or blocked storage — fall through to the light ground */
  }
}

createRoot(rootNode).render(<App />);
