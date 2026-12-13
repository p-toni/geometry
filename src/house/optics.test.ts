import { describe, it, expect } from 'vitest';
import { rulers, distances, field, specimen } from './optics';
describe('two different structures', () => {
  it('rules out translation and reflection but retains the full distance distribution', () => {
    const [a, b] = rulers;
    expect(a).not.toEqual(b);
    expect(a!.map((x) => 17 - x).reverse()).not.toEqual(b);
    expect(distances(a!)).toEqual(distances(b!));
    expect(new Set(distances(a!)).size).toBe(15);
  });
  it('agrees in intensity across the sweep and separates with a reference', () => {
    for (let i = 0; i <= 500; i++) {
      const values = rulers.map((xs) => field(xs, i / 1000).power);
      expect(values[0]).toBeCloseTo(values[1]!, 12);
    }
    expect(field(specimen(0, true), 0.125).power).not.toBeCloseTo(
      field(specimen(1, true), 0.125).power,
      5,
    );
  });
});
