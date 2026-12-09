import type { Moon } from './jovian';

/**
 * Where Jupiter and its moons sit inside the approved four-points art (532 × 200 px), drawn
 * from the calculation. The art's four evenly spaced points were centred on x = 257; Jupiter
 * takes that centre, and the moons sit at their true offsets on one linear scale. Two moons
 * closer than a point's own glow would read as one, so they are eased apart just enough to
 * read as two: the only departure from scale, and it is reported.
 */
export const ART = { w: 532, h: 200, cx: 257, cy: 99 } as const;
/** Pixels per Jupiter radius: Callisto's widest elongation (26.4 R♃) lands 200 px out. */
export const SCALE = 200 / 26.4;
/** Closest two points may sit, in art pixels, and still read as two. */
export const MIN_GAP = 14;

export type SkyPoint = { name: Moon['name'] | 'Jupiter'; x: number; y: number };
export type SkyLayout = { points: SkyPoint[]; hidden: Moon['name'][]; eased: boolean };

/** A moon within Jupiter's disc, in front or behind, is not seen apart from it. */
const BESIDE_DISC = 1.05;

export function layoutMoons(moons: readonly Moon[]): SkyLayout {
  const hidden = moons.filter((m) => Math.abs(m.x) < BESIDE_DISC).map((m) => m.name);
  const seen: SkyPoint[] = moons
    .filter((m) => Math.abs(m.x) >= BESIDE_DISC)
    .map((m) => ({ name: m.name, x: ART.cx + m.x * SCALE, y: ART.cy - m.y * SCALE }));
  const jupiter: SkyPoint = { name: 'Jupiter', x: ART.cx, y: ART.cy };
  const points = [jupiter, ...seen].sort(
    (a, b) => a.x - b.x,
  );

  // Ease crowded neighbours apart, outward from Jupiter, which never moves.
  let eased = false;
  const j = points.findIndex((p) => p.name === 'Jupiter');
  for (let i = j + 1; i < points.length; i++) {
    const gap = points[i]!.x - points[i - 1]!.x;
    if (gap < MIN_GAP) {
      points[i]!.x = points[i - 1]!.x + MIN_GAP;
      eased = true;
    }
  }
  for (let i = j - 1; i >= 0; i--) {
    const gap = points[i + 1]!.x - points[i]!.x;
    if (gap < MIN_GAP) {
      points[i]!.x = points[i + 1]!.x - MIN_GAP;
      eased = true;
    }
  }
  return { points, hidden, eased };
}
