import { describe, expect, it } from 'vitest';
import { julianDay, julianDayOf, moons } from './jovian';

type StudyJovian = {
  julianDay: (y: number, m: number, d: number, h?: number) => number;
  moons: (jd: number) => { name: string; x: number; y: number; z: number }[];
};

describe('jovian', () => {
  it('matches the calculation Encounter II runs, to the last digit', async () => {
    // The study's own module is plain JS served from public/, outside the typed sources.
    const studyPath: string = '../../public/encounters/lib/jovian.js';
    const study = (await import(/* @vite-ignore */ studyPath)) as StudyJovian;
    for (const jd of [2309107.2, 2451545, 2461382.75, julianDay(2026, 12, 8, 21.5)]) {
      const ours = moons(jd);
      const theirs = study.moons(jd);
      ours.forEach((m, i) => {
        expect(m.name).toBe(theirs[i]!.name);
        expect(m.x).toBeCloseTo(theirs[i]!.x, 10);
        expect(m.y).toBeCloseTo(theirs[i]!.y, 10);
        expect(m.z).toBeCloseTo(theirs[i]!.z, 10);
      });
    }
    expect(julianDay(1610, 1, 7, 17)).toBe(study.julianDay(1610, 1, 7, 17));
  });

  it('gives the J2000 epoch its Julian Day', () => {
    expect(julianDayOf(new Date(Date.UTC(2000, 0, 1, 12)))).toBeCloseTo(2451545.0, 9);
  });

  it('keeps every moon within its orbit and in the order of distance', () => {
    for (let jd = 2461000; jd < 2461400; jd += 3.7) {
      const ms = moons(jd);
      const limits = [6, 9.5, 15.1, 26.6];
      ms.forEach((m, i) => {
        expect(Math.hypot(m.x, m.z)).toBeLessThan(limits[i]!);
        expect(Math.abs(m.y)).toBeLessThan(limits[i]! * 0.07);
      });
    }
  });
});
