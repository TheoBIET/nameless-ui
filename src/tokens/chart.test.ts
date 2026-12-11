import { describe, expect, it } from 'vitest';

import { chartPalette, chartTokenNames } from './chart.ts';
import { contrast, parseColor, parseOklch } from './color.ts';

const LIGHT = ['#ffffff', '#f7f7f7'];
const DARK = ['#0a0a0b', '#1b1d1f'];

describe('chartPalette', () => {
  it('returns five series and five steps of oklch() literals, series 1 being the accent', () => {
    const palette = chartPalette({ anchor: '#0e5a85', surfaces: LIGHT });
    expect(palette.mode).toBe('light');
    expect(palette.categorical).toHaveLength(5);
    expect(palette.sequential).toHaveLength(5);
    for (const value of [...palette.categorical, ...palette.sequential]) expect(parseOklch(value)).toBeDefined();
    expect(palette.categorical[0]).toBe('oklch(0.447 0.097 240.7)');
  });

  it('is deterministic', () => {
    const options = { anchor: '#8c2f2b', surfaces: DARK };
    expect(chartPalette(options)).toEqual(chartPalette(options));
  });

  it('takes the mode from the surfaces', () => {
    expect(chartPalette({ anchor: '#8ccfe8', surfaces: DARK }).mode).toBe('dark');
    expect(() => chartPalette({ anchor: '#8ccfe8', surfaces: [...LIGHT, ...DARK] })).toThrow(/mix light and dark/);
  });

  it('moves only the lightness of an accent under 3:1', () => {
    const [first = ''] = chartPalette({ anchor: '#ff4d2e', surfaces: ['#fffbeb'] }).categorical;
    const accent = parseOklch(first)!;
    expect(contrast(parseColor(first), parseColor('#fffbeb'))).toBeGreaterThanOrEqual(3);
    expect(accent.l).toBeLessThan(0.69);
    expect(accent.h).toBeCloseTo(32.3, 0);
  });

  it('seeds a grey accent with `hue`, and needs it', () => {
    const palette = chartPalette({ anchor: '#18181b', hue: 140, surfaces: LIGHT });
    expect(palette.sequential.every((value) => parseOklch(value)!.h === 140)).toBe(true);
    expect(() => chartPalette({ anchor: '#18181b', surfaces: LIGHT })).toThrow(/achromatic/);
  });

  it('names ten tokens', () => {
    expect(chartTokenNames()).toEqual([
      'chart-1',
      'chart-2',
      'chart-3',
      'chart-4',
      'chart-5',
      'chart-sequential-1',
      'chart-sequential-2',
      'chart-sequential-3',
      'chart-sequential-4',
      'chart-sequential-5',
    ]);
  });
});
