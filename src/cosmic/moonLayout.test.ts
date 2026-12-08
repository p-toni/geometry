import { describe, expect, it } from 'vitest';
import type { Moon } from './jovian';
import { ART, MIN_GAP, SCALE, layoutMoons } from './moonLayout';

const moon = (name: Moon['name'], x: number, z = 1): Moon => ({ name, x, y: 0, z });

describe('layoutMoons', () => {
  it('puts Jupiter at the art centre and each moon at its true offset, west to the right', () => {
    const { points, eased } = layoutMoons([
      moon('Io', -5),
      moon('Europa', 9),
      moon('Ganymede', -14),
      moon('Callisto', 26),
    ]);
    expect(eased).toBe(false);
    const at = Object.fromEntries(points.map((p) => [p.name, p.x]));
    expect(at.Jupiter).toBe(ART.cx);
    expect(at.Io).toBeCloseTo(ART.cx - 5 * SCALE);
    expect(at.Europa).toBeCloseTo(ART.cx + 9 * SCALE);
    expect(at.Callisto).toBeCloseTo(ART.cx + 26 * SCALE);
    expect(at.Callisto!).toBeLessThan(ART.w);
  });

  it('hides a moon crossing or behind the disc, and says so', () => {
    const { points, hidden } = layoutMoons([
      moon('Io', 0.4, -1),
      moon('Europa', -0.9, 1),
      moon('Ganymede', 7),
      moon('Callisto', -20),
    ]);
    expect(hidden).toEqual(['Io', 'Europa']);
    expect(points.map((p) => p.name)).toEqual(['Callisto', 'Jupiter', 'Ganymede']);
  });

  it('eases two moons apart only when they would merge, and reports it', () => {
    const { points, eased } = layoutMoons([
      moon('Io', 5.9),
      moon('Europa', 6.3),
      moon('Ganymede', -14),
      moon('Callisto', -26),
    ]);
    expect(eased).toBe(true);
    const xs = points.map((p) => p.x);
    for (let i = 1; i < xs.length; i++) expect(xs[i]! - xs[i - 1]!).toBeGreaterThanOrEqual(MIN_GAP - 1e-9);
    expect(points.find((p) => p.name === 'Jupiter')!.x).toBe(ART.cx);
  });
});
