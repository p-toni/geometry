import { describe, expect, it } from 'vitest';
// @ts-expect-error The standalone encounter module is served directly as JavaScript.
import { returnPath } from '../public/encounters/lib/score.js';

const origin = 'https://site.example';
const pathFor = (value: string) => returnPath(new URLSearchParams({ return: value }), origin);

describe('encounter return paths', () => {
  it('keeps local routes, query strings, and fragments', () => {
    expect(pathFor('/')).toBe('/');
    expect(pathFor('/work?mode=light#project')).toBe('/work?mode=light#project');
  });

  it('accepts only same-origin URLs that serialize as local paths', () => {
    const reverseSlash = String.fromCharCode(92);
    for (const value of [
      '',
      'https://other.example/',
      '//other.example/',
      '/' + reverseSlash.repeat(2) + 'other.example/',
      '/.' + reverseSlash + '/other.example/',
    ]) {
      expect(pathFor(value)).toBe('/encounters');
    }
  });
});
