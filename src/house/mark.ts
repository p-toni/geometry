import art from './mark.svg?raw';
import './mark.css';

// Only transform the three small vector planes when the viewpoint changes.
export function mountMark(host: HTMLElement) {
  host.innerHTML = art;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const signal = new AbortController();
  const options = { signal: signal.signal };
  let x = 0, y = 0, frame = 0;
  function paint() {
    frame = 0;
    const frozen = reduced.matches || host.hasAttribute('data-paused');
    host.style.setProperty('--dx', frozen ? '0px' : x * 4 + 'px');
    host.style.setProperty('--dy', frozen ? '0px' : y * 3 + 'px');
    host.style.setProperty('--twist', frozen ? '0deg' : x * 15 + 'deg');
  }
  function shift(a = 0, b = 0) {
    x = a;
    y = b;
    if (!frame) frame = requestAnimationFrame(paint);
  }
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch' && !reduced.matches && !host.hasAttribute('data-paused'))
      shift(2 * e.clientX / innerWidth - 1, 2 * e.clientY / innerHeight - 1);
  }, options);
  document.documentElement.addEventListener('pointerleave', () => shift(), options);
  reduced.addEventListener('change', () => shift(), options);
  const observer = new MutationObserver(() => shift());
  observer.observe(host, { attributeFilter: ['data-paused'] });
  return () => {
    signal.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
