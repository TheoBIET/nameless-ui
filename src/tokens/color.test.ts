import { describe, expect, it } from 'vitest';

import {
  contrast,
  deltaE2000,
  formatOklch,
  inSrgbGamut,
  parseColor,
  parseOklch,
  resolveColor,
  rgbToOklch,
  simulate,
  VISIONS,
} from './color.ts';

describe('parsing', () => {
  it('reads hex, rgb() and oklch()', () => {
    expect(parseColor('#fff')).toEqual([1, 1, 1]);
    expect(parseColor('rgb(255 0 0 / 0.4)')).toEqual([1, 0, 0]);
    expect(parseOklch('oklch(62.8% 0.2577 29.23deg)')).toEqual({ l: 0.628, c: 0.2577, h: 29.23 });
    const red = parseColor('oklch(0.627955 0.257683 29.2339)');
    red.forEach((channel, i) => expect(channel).toBeCloseTo([1, 0, 0][i]!, 4));
  });

  it.each(['hsl(0 50% 50%)', 'oklch(0.5 0.1 none)', 'oklch(0.5 0.1 120 / 0.5)', '#12345', 'red'])(
    'throws on %s',
    (value) => {
      expect(() => parseColor(value)).toThrow(/Unsupported/);
    },
  );

  it('follows var(), light-dark() and color-mix()', () => {
    const tokens = new Map([
      ['ink', 'light-dark(#000000, #ffffff)'],
      ['half', 'color-mix(in srgb, var(--nt-ink) 50%, #ffffff)'],
    ]);
    expect(resolveColor('var(--nt-half)', 'light', tokens)).toEqual([0.5, 0.5, 0.5]);
    expect(resolveColor('var(--nt-half)', 'dark', tokens)).toEqual([1, 1, 1]);
    expect(() => resolveColor('var(--nt-missing)', 'light', tokens)).toThrow(/Unknown token/);
  });
});

describe('OKLCH', () => {
  it('matches the reference values of sRGB primaries (Ottosson)', () => {
    const red = rgbToOklch([1, 0, 0]);
    expect(red.l).toBeCloseTo(0.62796, 4);
    expect(red.c).toBeCloseTo(0.25768, 4);
    expect(red.h).toBeCloseTo(29.2339, 2);
    const blue = rgbToOklch([0, 0, 1]);
    expect(blue.l).toBeCloseTo(0.45201, 4);
    expect(blue.h).toBeCloseTo(264.052, 2);
  });

  it('knows the sRGB gamut', () => {
    expect(inSrgbGamut({ l: 0.5, c: 0.1, h: 250 })).toBe(true);
    expect(inSrgbGamut({ l: 0.9, c: 0.3, h: 250 })).toBe(false);
  });

  it('formats with three decimals of lightness and chroma, one of hue', () => {
    expect(formatOklch({ l: 0.62796, c: 0.25768, h: 29.2339 })).toBe('oklch(0.628 0.258 29.2)');
    expect(formatOklch({ l: 0.5, c: 0, h: 0 })).toBe('oklch(0.5 0 0)');
  });
});

describe('contrast and colour difference', () => {
  it('gives 21:1 for black on white', () => {
    expect(contrast([0, 0, 0], [1, 1, 1])).toBeCloseTo(21, 5);
  });

  // Sharma, Wu and Dalal (2005), test data pairs 1, 7, 17, 19 and 25.
  it.each([
    [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
    [[50, 0, 0], [50, -1, 2], 2.3669],
    [[50, 2.5, 0], [73, 25, -18], 27.1492],
    [[50, 2.5, 0], [50, 0, -2.5], 4.3065],
    [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644],
  ] as const)('CIEDE2000 of %j and %j is %s', (a, b, expected) => {
    expect(deltaE2000(a, b)).toBeCloseTo(expected, 4);
    expect(deltaE2000(b, a)).toBeCloseTo(expected, 4);
  });

  it.each(VISIONS)('keeps greys grey under %s', (vision) => {
    for (const grey of [0, 0.5, 1]) {
      simulate([grey, grey, grey], vision).forEach((channel) => expect(channel).toBeCloseTo(grey, 2));
    }
  });

  it('confuses red and green under protanopia and deuteranopia, not under tritanopia', () => {
    const [red, green] = [parseColor('#d62728'), parseColor('#2ca02c')];
    const hue = (vision: (typeof VISIONS)[number]): number[] =>
      [red, green].map((color) => rgbToOklch(simulate(color, vision)).h);
    for (const vision of ['protanopia', 'deuteranopia'] as const) {
      const [a = 0, b = 0] = hue(vision);
      expect(Math.abs(a - b)).toBeLessThan(30);
    }
    const [a = 0, b = 0] = hue('tritanopia');
    expect(Math.abs(a - b)).toBeGreaterThan(60);
  });
});
