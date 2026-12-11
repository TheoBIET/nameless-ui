/* Chart colours (ADR-022 §3): a categorical palette and a sequential ramp computed from the accent at build time. */
import {
  contrast,
  formatOklch,
  inSrgbGamut,
  type Mode,
  type Oklch,
  oklchToRgb,
  parseColor,
  resolveColor,
  type Rgb,
  rgbToOklab,
  rgbToOklch,
  visionDeltaE,
  visionLabs,
} from './color.ts';
import type { ThemeDefinition, TokenDefinition } from './types.ts';

/** Series in the categorical palette (`--nt-chart-1…5`) and steps in the sequential ramp. */
export const CHART_SERIES = 5;
export const CHART_SEQUENTIAL_STEPS = 5;

/** Every chart colour is a graphical object: WCAG 1.4.11 asks for 3:1 on what it sits on. */
export const CHART_MIN_CONTRAST = 3;

/** Under this chroma the anchor has no usable hue, and the seed hue comes from `hue`. */
export const CHART_ACHROMATIC = 0.03;

/** Seed hue of the default tokens, whose accent is grey ink. Neutral sets the same `chartHue`. */
export const DEFAULT_CHART_HUE = 255;

/** The surfaces chart tokens are validated on. */
export const CHART_SURFACES = ['background', 'surface-subtle', 'surface-raised'] as const;

/* The grid series 2 to 5 are picked from: twelve hues 30° apart from the seed, eight lightness steps per mode and three
 * chroma levels. Chroma is lowered until the colour is inside sRGB. */
const HUE_STEP = 30;
const LIGHTNESS: Record<Mode, readonly number[]> = {
  light: [0.32, 0.37, 0.42, 0.47, 0.52, 0.57, 0.62, 0.67],
  dark: [0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95],
};
const CHROMA = [0.06, 0.12, 0.18] as const;

/** The sequential ramp: the seed hue from faint to strong, chroma rising with the step. */
const SEQUENTIAL: Record<Mode, { lightness: readonly [number, number]; chroma: readonly [number, number] }> = {
  light: { lightness: [0.92, 0.4], chroma: [0.03, 0.15] },
  dark: { lightness: [0.3, 0.82], chroma: [0.05, 0.15] },
};

export interface ChartPaletteOptions {
  /** The accent, a CSS colour (hex, `rgb()` or `oklch()`): it becomes series 1. */
  anchor: string;
  /** Seed hue in degrees, used when the anchor is achromatic (chroma under 0.03), as Neutral's grey ink is. */
  hue?: number;
  /** The surfaces the chart sits on (hex, `rgb()` or `oklch()`), all light or all dark: the mode follows them. */
  surfaces: readonly string[];
}

export interface ChartPalette {
  /** The mode the surfaces belong to. */
  mode: 'light' | 'dark';
  /** `oklch()` literals: series 1 is the accent, series 2 to 5 stay apart under colour-vision deficiencies. */
  categorical: string[];
  /** `oklch()` literals of one hue, from the faintest step to the strongest. */
  sequential: string[];
}

const round = (value: number, digits: number): number => Number(value.toFixed(digits));
const normalizeHue = (hue: number): number => round(((hue % 360) + 360) % 360, 1);

/** Rounds to the precision of the emitted literal, then lowers chroma by 0.001 until the colour is inside sRGB. */
function fitGamut({ l, c, h }: Oklch): Oklch {
  const color = { l: round(l, 3), c: Math.max(0, Math.floor(round(c, 6) * 1000) / 1000), h: normalizeHue(h) };
  while (color.c > 0 && !inSrgbGamut(color)) color.c = round(color.c - 0.001, 3);
  return color;
}

/** The mode of a set of surfaces; throws when they are not all light or all dark. */
function modeOf(surfaces: readonly Rgb[]): Mode {
  if (surfaces.length === 0) throw new Error('chartPalette: give at least one surface');
  const light = surfaces.map((surface) => rgbToOklab(surface)[0] >= 0.5);
  if (light.every(Boolean)) return 'light';
  if (light.every((value) => !value)) return 'dark';
  throw new Error('chartPalette: the surfaces mix light and dark colours; compute each mode on its own');
}

/** {@link chartPalette} on parsed colours. */
export function chartPaletteOf(anchor: Rgb, surfaces: readonly Rgb[], hue?: number): ChartPalette {
  const mode = modeOf(surfaces);
  const passes = (color: Oklch): boolean =>
    surfaces.every((surface) => contrast(oklchToRgb(color), surface) >= CHART_MIN_CONTRAST);

  const accent = rgbToOklch(anchor);
  const seed = accent.c >= CHART_ACHROMATIC ? normalizeHue(accent.h) : hue;
  if (seed === undefined || !Number.isFinite(seed)) {
    throw new Error('chartPalette: the anchor is achromatic, so give the seed hue with `hue`');
  }

  // Series 1: the accent, its lightness moved away from the surfaces only if it is under 3:1.
  let first = fitGamut(accent);
  const direction = mode === 'light' ? -0.005 : 0.005;
  while (!passes(first)) {
    const l = round(first.l + direction, 3);
    if (l < 0 || l > 1) throw new Error('chartPalette: no lightness of the anchor reaches 3:1 on these surfaces');
    first = fitGamut({ ...accent, l, h: first.h });
  }

  // Series 2 to 5: greedy over the grid, each pick maximising its smallest colour-vision ΔE to the series so far.
  const candidates: Array<{ color: Oklch; labs: ReturnType<typeof visionLabs> }> = [];
  const seen = new Set<string>();
  for (let k = 0; k < 360 / HUE_STEP; k++) {
    for (const l of LIGHTNESS[mode]) {
      for (const c of CHROMA) {
        const color = fitGamut({ l, c, h: seed + k * HUE_STEP });
        const key = formatOklch(color);
        if (seen.has(key) || !passes(color)) continue;
        seen.add(key);
        candidates.push({ color, labs: visionLabs(oklchToRgb(color)) });
      }
    }
  }
  const chosen = [{ color: first, labs: visionLabs(oklchToRgb(first)) }];
  while (chosen.length < CHART_SERIES) {
    let best: (typeof candidates)[number] | undefined;
    let bestScore = -1;
    for (const candidate of candidates) {
      const score = Math.min(...chosen.map((series) => visionDeltaE(candidate.labs, series.labs)));
      if (score > bestScore) [best, bestScore] = [candidate, score];
    }
    if (!best) throw new Error('chartPalette: no colour of the grid reaches 3:1 on these surfaces');
    chosen.push(best);
  }

  const ramp = SEQUENTIAL[mode];
  const sequential = Array.from({ length: CHART_SEQUENTIAL_STEPS }, (_, step) => {
    const t = step / (CHART_SEQUENTIAL_STEPS - 1);
    const lerp = ([from, to]: readonly [number, number]): number => from + (to - from) * t;
    return formatOklch(fitGamut({ l: lerp(ramp.lightness), c: lerp(ramp.chroma), h: seed }));
  });

  return { mode, categorical: chosen.map((series) => formatOklch(series.color)), sequential };
}

/**
 * The chart colours of one mode, from an accent and the surfaces charts sit on (ADR-022 §3). Pure and deterministic:
 * the build runs it for every theme, and a theme builder can run it for a custom accent. Call it once per mode and
 * pair the results with `light-dark()`.
 */
export function chartPalette({ anchor, hue, surfaces }: ChartPaletteOptions): ChartPalette {
  return chartPaletteOf(parseColor(anchor), surfaces.map(parseColor), hue);
}

/* ----------------------------------------------------------------------------------- Tokens of a theme's charts */

export const chartTokenNames = (): string[] => [
  ...Array.from({ length: CHART_SERIES }, (_, i) => `chart-${i + 1}`),
  ...Array.from({ length: CHART_SEQUENTIAL_STEPS }, (_, i) => `chart-sequential-${i + 1}`),
];

/** Value of every token by name: the definitions, under `overrides` (a theme's tokens). */
export function tokenValues(
  tokens: readonly TokenDefinition[],
  overrides: Readonly<Record<string, string>> = {},
): Map<string, string> {
  return new Map(tokens.map((token) => [token.name, overrides[token.name] ?? token.value]));
}

/** The chart tokens of a set of token values, each a `light-dark()` of two `oklch()` literals. */
export function chartTokens(values: ReadonlyMap<string, string>, hue?: number): Record<string, string> {
  const palettes = (['light', 'dark'] as const).map((mode) => {
    const color = (name: string): Rgb => resolveColor(`var(--nt-${name})`, mode, values);
    return chartPaletteOf(color('primary'), CHART_SURFACES.map(color), hue);
  });
  const [light, dark] = palettes.map((palette) => [...palette.categorical, ...palette.sequential]);
  return Object.fromEntries(
    chartTokenNames().map((name, i) => [name, `light-dark(${light?.[i] ?? ''}, ${dark?.[i] ?? ''})`]),
  );
}

/**
 * A theme with its chart tokens generated from its accent and surfaces: only those that differ from the defaults in
 * `tokens`, and never over a chart token the theme sets itself.
 */
export function themeWithChartTokens(theme: ThemeDefinition, tokens: readonly TokenDefinition[]): ThemeDefinition {
  const defaults = tokenValues(tokens);
  const generated = chartTokens(tokenValues(tokens, theme.tokens), theme.chartHue);
  const overrides = Object.entries(generated).filter(
    ([name, value]) => !(name in theme.tokens) && value !== defaults.get(name),
  );
  return overrides.length === 0 ? theme : { ...theme, tokens: { ...theme.tokens, ...Object.fromEntries(overrides) } };
}
