import { describe, expect, it } from 'vitest';

import { clampLines, withLineClamp } from './line-clamp.ts';

describe('clampLines', () => {
  it('keeps positive integers and floors fractions', () => {
    expect(clampLines(3)).toBe(3);
    expect(clampLines(2.7)).toBe(2);
  });

  it('disables clamping for missing, zero, negative and non-finite values', () => {
    for (const value of [undefined, 0, 0.5, -2, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(clampLines(value)).toBeUndefined();
    }
  });
});

describe('withLineClamp', () => {
  it('returns the style untouched without a line count', () => {
    const style = { color: 'red' };
    expect(withLineClamp(style, '--x', undefined)).toBe(style);
    expect(withLineClamp(undefined, '--x', undefined)).toBeUndefined();
  });

  it('adds the custom property and keeps the other declarations', () => {
    expect(withLineClamp({ color: 'red' }, '--x', 2)).toEqual({ color: 'red', '--x': 2 });
  });
});
