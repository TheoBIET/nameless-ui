import { describe, expect, it } from 'vitest';

import {
  CHART_MIN_CONTRAST,
  CHART_SEQUENTIAL_STEPS,
  CHART_SERIES,
  CHART_SURFACES,
  chartPaletteOf,
  chartTokenNames,
  themeWithChartTokens,
  tokenValues,
} from '../tokens/chart.ts';
import {
  contrast,
  deltaE2000,
  inSrgbGamut,
  type Mode,
  type Oklch,
  oklchToRgb,
  parseColor,
  parseOklch,
  resolveColor,
  type Rgb,
  VISIONS,
  visionLabs,
} from '../tokens/color.ts';
import { allTokens } from '../tokens/definitions.ts';
import { themes } from './index.ts';

/* The evaluator in tokens/color.ts understands exactly what the tokens use (hex, rgb(), oklch(), var(), light-dark(),
 * color-mix() in oklab or srgb) and throws on anything else, so a new syntax cannot silently skip this gate. */

const MODES = ['light', 'dark'] as const;

const TONES = ['primary', 'success', 'warning', 'danger', 'info'] as const;
const TEXTS = ['text', 'text-muted', 'text-subtle'] as const;
const SURFACES = ['background', 'surface-subtle', 'surface-raised'] as const;

/** ADR-022 §3: pairs of series apart by this CIEDE2000 under every vision, adjacent ramp steps by the second. */
const MIN_SERIES_DELTA_E = 9;
const MIN_RAMP_DELTA_E = 8;

const SERIES = chartTokenNames().slice(0, CHART_SERIES);
const RAMP = chartTokenNames().slice(CHART_SERIES);

/** Themes as shipped: with the chart tokens scripts/generate.ts writes into their CSS. */
const shipped = themes.map((theme) => themeWithChartTokens(theme, allTokens));

/** Every token's value in one theme, resolved in one mode. */
function resolver(theme: (typeof shipped)[number], mode: Mode): (name: string) => Rgb {
  const values = tokenValues(allTokens, theme.tokens);
  return (name) => resolveColor(`var(--nt-${name})`, mode, values);
}

/** The literal of one mode inside a chart token's `light-dark()`. */
function chartLiteral(value: string, mode: Mode): string {
  const match = /^light-dark\((oklch\([^)]*\)), (oklch\([^)]*\))\)$/.exec(value);
  if (!match) throw new Error(`A chart token must be light-dark() of two oklch() literals: ${value}`);
  return mode === 'light' ? match[1]! : match[2]!;
}

/** Smallest CIEDE2000 over the given pairs of colours, for each vision in the order of VISIONS. */
function smallestDeltaE(pairs: Array<[Rgb, Rgb]>): number[] {
  return VISIONS.map((_, i) => Math.min(...pairs.map(([a, b]) => deltaE2000(visionLabs(a)[i]!, visionLabs(b)[i]!))));
}

const allPairs = <T>(items: T[]): Array<[T, T]> =>
  items.flatMap((a, i) => items.slice(i + 1).map((b): [T, T] => [a, b]));
const adjacent = <T>(items: T[]): Array<[T, T]> => items.slice(1).map((b, i): [T, T] => [items[i]!, b]);

/** Lowers chroma until the colour is inside sRGB, as a theme builder's colour picker would. */
function fitInGamut(color: Oklch): Oklch {
  let { c } = color;
  while (c > 0 && !inSrgbGamut({ ...color, c })) c = Math.max(0, c - 0.002);
  return { ...color, c };
}

describe.each(shipped)('contrast of the $name theme', (theme) => {
  describe.each(MODES)('%s mode', (mode) => {
    const color = resolver(theme, mode);
    const ratio = (foreground: string, background: string): number => contrast(color(foreground), color(background));

    const pairs: Array<[string, string, number]> = [
      ...TEXTS.flatMap((text) => SURFACES.map((surface): [string, string, number] => [text, surface, 4.5])),
      ...TONES.map((tone): [string, string, number] => [`${tone}-foreground`, tone, 4.5]),
      ['neutral-foreground', 'neutral', 4.5],
      ...TONES.flatMap((tone): Array<[string, string, number]> => [
        [`${tone}-text`, 'background', 4.5],
        [`${tone}-text`, `${tone}-soft`, 4.5],
      ]),
      ['border-control', 'background', 3],
      ['focus-ring-color', 'background', 3],
      ...SERIES.flatMap((series) => SURFACES.map((surface): [string, string, number] => [series, surface, 3])),
      ...SURFACES.map((surface): [string, string, number] => [RAMP.at(-1)!, surface, 3]),
    ];

    it.each(pairs)('%s on %s is at least %s:1', (foreground, background, minimum) => {
      expect(ratio(foreground, background)).toBeGreaterThanOrEqual(minimum);
    });

    describe('chart colours', () => {
      const values = tokenValues(allTokens, theme.tokens);
      const literal = (name: string): string => chartLiteral(values.get(name) ?? '', mode);

      it.each(chartTokenNames())('%s is an oklch() literal inside sRGB', (name) => {
        const parsed = parseOklch(literal(name));
        expect(parsed).toBeDefined();
        expect(inSrgbGamut(parsed!)).toBe(true);
      });

      it.each(VISIONS)('keeps every pair of series %s apart by a ΔE2000 of 9', (vision) => {
        const smallest = smallestDeltaE(allPairs(SERIES.map(color)))[VISIONS.indexOf(vision)];
        expect(smallest).toBeGreaterThanOrEqual(MIN_SERIES_DELTA_E);
      });

      it.each(VISIONS)('keeps adjacent sequential steps %s apart by a ΔE2000 of 8', (vision) => {
        const smallest = smallestDeltaE(adjacent(RAMP.map(color)))[VISIONS.indexOf(vision)];
        expect(smallest).toBeGreaterThanOrEqual(MIN_RAMP_DELTA_E);
      });

      it('orders the sequential ramp from faint to strong', () => {
        const lightness = RAMP.map((name) => parseOklch(literal(name))!.l);
        const sorted = [...lightness].sort((a, b) => (mode === 'light' ? b - a : a - b));
        expect(new Set(lightness).size).toBe(CHART_SEQUENTIAL_STEPS);
        expect(lightness).toEqual(sorted);
      });
    });
  });
});

/** Worst case over every hue, on the surfaces of every shipped theme (ADR-022 §3, "every hue"). */
describe.each(MODES)('chart palette over every hue, %s mode', (mode) => {
  const surfaces = shipped.flatMap((theme) => CHART_SURFACES.map(resolver(theme, mode)));
  const ink = mode === 'light' ? parseColor('#18181b') : parseColor('#f4f4f5');
  const hues = Array.from({ length: 72 }, (_, i) => i * 5);
  const anchors: Array<[string, (hue: number) => Rgb]> = [
    ['an accent of that hue', (h) => oklchToRgb(mode === 'light' ? { l: 0.55, c: 0.15, h } : { l: 0.78, c: 0.12, h })],
    // A custom accent can sit at either end of the lightness range, under 3:1 on one of the modes.
    ['a pale accent of that hue', (h) => oklchToRgb(fitInGamut({ l: 0.93, c: 0.06, h }))],
    ['a very dark accent of that hue', (h) => oklchToRgb(fitInGamut({ l: 0.22, c: 0.08, h }))],
    ['grey ink seeded with that hue', () => ink],
  ];

  it.each(anchors)('passes every rule with %s', (_, anchor) => {
    const failures: string[] = [];
    let worstSeries = Infinity;
    for (const hue of hues) {
      const palette = chartPaletteOf(anchor(hue), surfaces, hue);
      const series = palette.categorical.map(parseColor);
      const ramp = palette.sequential.map(parseColor);
      const lowContrast = [...series, ramp.at(-1)!].some((rgb) =>
        surfaces.some((surface) => contrast(rgb, surface) < CHART_MIN_CONTRAST),
      );
      const seriesDeltaE = Math.min(...smallestDeltaE(allPairs(series)));
      const rampDeltaE = Math.min(...smallestDeltaE(adjacent(ramp)));
      const lightness = palette.sequential.map((value) => parseOklch(value)!.l);
      const monotonic = adjacent(lightness).every(([a, b]) => (mode === 'light' ? b < a : b > a));
      const outOfGamut = [...palette.categorical, ...palette.sequential].some(
        (value) => !inSrgbGamut(parseOklch(value)!),
      );
      worstSeries = Math.min(worstSeries, seriesDeltaE);
      if (
        lowContrast ||
        outOfGamut ||
        !monotonic ||
        seriesDeltaE < MIN_SERIES_DELTA_E ||
        rampDeltaE < MIN_RAMP_DELTA_E
      ) {
        failures.push(`${hue}°: series ΔE ${seriesDeltaE.toFixed(1)}, ramp ΔE ${rampDeltaE.toFixed(1)}`);
      }
    }
    expect(failures).toEqual([]);
    // The worst case of the prototype behind ADR-022 was 13.5 (light) and 13.9 (dark): a regression below it shows here.
    expect(worstSeries).toBeGreaterThanOrEqual(mode === 'light' ? 13.5 : 13.9);
  });
});
