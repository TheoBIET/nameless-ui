import { describe, expect, it } from 'vitest';

import { allTokens } from '../tokens/definitions.ts';
import { themes } from './index.ts';

/* A deliberately small CSS colour evaluator: it understands exactly what the token definitions use
 * (hex, rgb(), var(), light-dark(), color-mix() in oklab or srgb) and throws on anything else, so a new syntax
 * cannot silently skip the accessibility gate. */

type Mode = 'light' | 'dark';
type Rgb = [number, number, number]; // sRGB, 0..1, gamma-encoded

const clamp = (value: number): number => Math.min(1, Math.max(0, value));

function splitArguments(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of input) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else current += char;
  }
  parts.push(current.trim());
  return parts;
}

function functionArguments(value: string, name: string): string | undefined {
  if (!value.startsWith(`${name}(`) || !value.endsWith(')')) return undefined;
  return value.slice(name.length + 1, -1);
}

const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c: number): number => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function toOklab([r, g, b]: Rgb): Rgb {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function fromOklab([L, a, b]: Rgb): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear: Rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return linear.map((c) => clamp(fromLinear(clamp(c)))) as Rgb;
}

function parseHex(hex: string): Rgb {
  const digits = hex.slice(1);
  const full = digits.length === 3 ? [...digits].map((d) => d + d).join('') : digits;
  if (full.length !== 6) throw new Error(`Unsupported hex colour: ${hex}`);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as Rgb;
}

function mixColors(space: string, a: Rgb, weightA: number, b: Rgb): Rgb {
  const weightB = 1 - weightA;
  if (space === 'srgb') return a.map((c, i) => c * weightA + b[i]! * weightB) as Rgb;
  if (space === 'oklab') {
    const [la, lb] = [toOklab(a), toOklab(b)];
    return fromOklab(la.map((c, i) => c * weightA + lb[i]! * weightB) as Rgb);
  }
  throw new Error(`Unsupported colour space: ${space}`);
}

function resolveColor(value: string, mode: Mode, tokens: Map<string, string>, trail: string[] = []): Rgb {
  const input = value.trim();
  if (input.startsWith('#')) return parseHex(input);

  const variable = functionArguments(input, 'var');
  if (variable !== undefined) {
    const name = variable.trim().replace(/^--nt-/, '');
    if (trail.includes(name)) throw new Error(`Circular token reference: ${[...trail, name].join(' -> ')}`);
    const target = tokens.get(name);
    if (target === undefined) throw new Error(`Unknown token reference: ${name}`);
    return resolveColor(target, mode, tokens, [...trail, name]);
  }

  const lightDark = functionArguments(input, 'light-dark');
  if (lightDark !== undefined) {
    const [light, dark] = splitArguments(lightDark);
    return resolveColor(mode === 'light' ? light! : dark!, mode, tokens, trail);
  }

  const colorMix = functionArguments(input, 'color-mix');
  if (colorMix !== undefined) {
    const [space, first, second] = splitArguments(colorMix);
    const match = /^in (oklab|srgb)$/.exec(space!);
    if (!match) throw new Error(`Unsupported color-mix: ${input}`);
    const [firstColor, firstPercent] = splitPercent(first!);
    const [secondColor, secondPercent] = splitPercent(second!);
    const weight = firstPercent ?? (secondPercent === undefined ? 0.5 : 1 - secondPercent);
    return mixColors(
      match[1]!,
      resolveColor(firstColor, mode, tokens, trail),
      weight,
      resolveColor(secondColor, mode, tokens, trail),
    );
  }

  const rgb = functionArguments(input, 'rgb');
  if (rgb !== undefined) {
    const [r, g, b] = rgb.split(/[\s,/]+/).map((part) => Number(part) / 255);
    return [r!, g!, b!];
  }
  throw new Error(`Unsupported colour: ${input}`);
}

/** Splits `<color> <percentage>?` (percentage may be a `calc()` of plain numbers and `var()`s). */
function splitPercent(input: string): [string, number | undefined] {
  const match = /^(.*?)\s+(-?[\d.]+)%$/.exec(input.trim());
  if (match) return [match[1]!, Number(match[2]) / 100];
  if (/\scalc\(/.test(input)) throw new Error(`Percentages with calc() are not supported on colours: ${input}`);
  return [input.trim(), undefined];
}

const luminance = (rgb: Rgb): number => {
  const [r, g, b] = rgb.map(toLinear) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const TONES = ['primary', 'success', 'warning', 'danger', 'info'] as const;
const TEXTS = ['text', 'text-muted', 'text-subtle'] as const;
const SURFACES = ['background', 'surface-subtle', 'surface-raised'] as const;

describe.each(themes)('contrast of the $name theme', (theme) => {
  describe.each(['light', 'dark'] as const)('%s mode', (mode) => {
    const tokens = new Map(allTokens.map((token) => [token.name, theme.tokens[token.name] ?? token.value]));
    const color = (name: string): Rgb => resolveColor(`var(--nt-${name})`, mode, tokens, []);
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
    ];

    it.each(pairs)('%s on %s is at least %s:1', (foreground, background, minimum) => {
      expect(ratio(foreground, background)).toBeGreaterThanOrEqual(minimum);
    });
  });
});
