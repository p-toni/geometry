/**
 * Leaving the sky for an encounter, and coming back to the same place.
 *
 * On the way out the home remembers which encounter was chosen and how far down the page the
 * visitor was; on the way back it puts focus on that encounter's label and the page where it
 * was. The encounter itself is told where to return with `?return=/` (see
 * public/encounters/lib/score.js); nothing here reads the encounter's page.
 */

const KEY = 'toni.home.departure';
const MAX_AGE = 30 * 60 * 1000;
const prefetched = new Set<string>();

type Departure = { slug: string; scrollY: number; at: number };

/** The link the home gives an encounter: the study's own page, told to come back here. */
export function departureHref(path: string): string {
  return `${path}?return=/`;
}

export function rememberDeparture(slug: string): void {
  try {
    const record: Departure = { slug, scrollY: window.scrollY, at: Date.now() };
    sessionStorage.setItem(KEY, JSON.stringify(record));
  } catch {
    /* blocked storage: the return simply starts at the top */
  }
}

/** The departure this tab made recently, consumed: it applies to one return only. */
export function takeDeparture(): Departure | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    if (!raw) return null;
    const record = JSON.parse(raw) as Partial<Departure>;
    if (typeof record.slug !== 'string' || typeof record.at !== 'number') return null;
    if (Date.now() - record.at > MAX_AGE) return null;
    return { slug: record.slug, scrollY: Number(record.scrollY) || 0, at: record.at };
  } catch {
    return null;
  }
}

/**
 * Fetch an encounter's page and its engine ahead of a click, once the visitor shows intent
 * (pointer over, or focus on, its label). Nothing of an encounter loads with the home itself.
 */
export function prefetchEncounter(path: string): void {
  for (const href of [path, '/encounters/vendor/three.module.js', '/encounters/vendor/three.core.js']) {
    if (prefetched.has(href)) continue;
    prefetched.add(href);
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = href;
    document.head.append(link);
  }
}

/** A click the page should handle itself: primary button, no modifier asking for a new tab. */
export function isPlainClick(e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}
