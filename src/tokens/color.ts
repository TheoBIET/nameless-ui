/* Colour maths shared by the token generator and its accessibility gate (src/themes/contrast.test.ts).
 *
 * The evaluator is deliberately small: it understands exactly what the token definitions use (hex, rgb(), oklch(),
 * var(), light-dark(), color-mix() in oklab or srgb) and throws on anything else, so a new syntax cannot silently skip
 * the gate. On top of it: OKLab and OKLCH, WCAG contrast, CIEDE2000 and the Machado 2009 colour-vision simulations. */

export type Mode = 'light' | 'dark';

/** Gamma-encoded sRGB, each channel 0..1. */
export type Rgb = readonly [number, number, number];

/** OKLCH: lightness 0..1, chroma, hue in degrees. */
export interface Oklch {
  l: number;
  c: number;
  h: number;
}

type Vector = readonly [number, number, number];
type Matrix = readonly [Vector, Vector, Vector];

const multiply = (m: Matrix, [x, y, z]: Vector): Vector => [
  m[0][0] * x + m[0][1] * y + m[0][2] * z,
  m[1][0] * x + m[1][1] * y + m[1][2] * z,
  m[2][0] * x + m[2][1] * y + m[2][2] * z,
];

const clamp = (value: number): number => Math.min(1, Math.max(0, value));

const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c: number): number => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

const linearize = (rgb: Rgb): Vector => [toLinear(rgb[0]), toLinear(rgb[1]), toLinear(rgb[2])];
const encode = (linear: Vector): Rgb => [
  clamp(fromLinear(clamp(linear[0]))),
  clamp(fromLinear(clamp(linear[1]))),
  clamp(fromLinear(clamp(linear[2]))),
];

/* ---------------------------------------------------------------------------------------------- OKLab and OKLCH */

const LMS_FROM_LINEAR: Matrix = [
  [0.4122214708, 0.5363325363, 0.0514459929],
  [0.2119034982, 0.6806995451, 0.1073969566],
  [0.0883024619, 0.2817188376, 0.6299787005],
];
const OKLAB_FROM_LMS: Matrix = [
  [0.2104542553, 0.793617785, -0.0040720468],
  [1.9779984951, -2.428592205, 0.4505937099],
  [0.0259040371, 0.7827717662, -0.808675766],
];
const LMS_FROM_OKLAB: Matrix = [
  [1, 0.3963377774, 0.2158037573],
  [1, -0.1055613458, -0.0638541728],
  [1, -0.0894841775, -1.291485548],
];
const LINEAR_FROM_LMS: Matrix = [
  [4.0767416621, -3.3077115913, 0.2309699292],
  [-1.2684380046, 2.6097574011, -0.3413193965],
  [-0.0041960863, -0.7034186147, 1.707614701],
];

export function rgbToOklab(rgb: Rgb): Vector {
  const [l, m, s] = multiply(LMS_FROM_LINEAR, linearize(rgb));
  return multiply(OKLAB_FROM_LMS, [Math.cbrt(l), Math.cbrt(m), Math.cbrt(s)]);
}

function oklabToLinear(lab: Vector): Vector {
  const [l, m, s] = multiply(LMS_FROM_OKLAB, lab);
  return multiply(LINEAR_FROM_LMS, [l ** 3, m ** 3, s ** 3]);
}

/** OKLab to sRGB, clipped to the gamut (what color-mix() and an out-of-gamut value would show). */
export function oklabToRgb(lab: Vector): Rgb {
  return encode(oklabToLinear(lab));
}

function oklchToOklab({ l, c, h }: Oklch): Vector {
  const radians = (h * Math.PI) / 180;
  return [l, c * Math.cos(radians), c * Math.sin(radians)];
}

export function oklchToRgb(color: Oklch): Rgb {
  return oklabToRgb(oklchToOklab(color));
}

export function rgbToOklch(rgb: Rgb): Oklch {
  const [l, a, b] = rgbToOklab(rgb);
  const hue = (Math.atan2(b, a) * 180) / Math.PI;
  return { l, c: Math.hypot(a, b), h: hue < 0 ? hue + 360 : hue };
}

/** Whether an OKLCH colour is inside the sRGB gamut, so no browser gamut-maps it. */
export function inSrgbGamut(color: Oklch, epsilon = 1e-6): boolean {
  return oklabToLinear(oklchToOklab(color)).every((channel) => channel >= -epsilon && channel <= 1 + epsilon);
}

/** `oklch(L C H)` with three decimals of lightness and chroma, one of hue. */
export function formatOklch({ l, c, h }: Oklch): string {
  const number = (value: number, digits: number): string => String(Number(value.toFixed(digits)));
  return `oklch(${number(l, 3)} ${number(c, 3)} ${number(h, 1)})`;
}

/* ---------------------------------------------------------------------------------------------------- Parsing */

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

function parseHex(hex: string): Rgb {
  const digits = hex.slice(1);
  const full = digits.length === 3 ? [...digits].map((d) => d + d).join('') : digits;
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`Unsupported hex colour: ${hex}`);
  const channel = (i: number): number => parseInt(full.slice(i, i + 2), 16) / 255;
  return [channel(0), channel(2), channel(4)];
}

function parseNumbers(input: string, count: number, source: string): string[] {
  const parts = input.trim().split(/[\s,]+/);
  if (parts.length !== count || input.includes('/')) throw new Error(`Unsupported colour: ${source}`);
  return parts;
}

function parseNumber(part: string, source: string): number {
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(part)) throw new Error(`Unsupported colour: ${source}`);
  return Number(part);
}

/** Parses `oklch(L C H)`: L a number or a percentage, H a number or `<n>deg`; no alpha, no `none`. */
export function parseOklch(input: string): Oklch | undefined {
  const body = functionArguments(input.trim(), 'oklch');
  if (body === undefined) return undefined;
  const [l = '', c = '', h = ''] = parseNumbers(body, 3, input);
  return {
    l: l.endsWith('%') ? parseNumber(l.slice(0, -1), input) / 100 : parseNumber(l, input),
    c: parseNumber(c, input),
    h: parseNumber(h.replace(/deg$/, ''), input),
  };
}

/** A literal colour: hex, `rgb(r g b)` or `oklch(L C H)`. Throws on anything else. */
export function parseColor(input: string): Rgb {
  const value = input.trim();
  if (value.startsWith('#')) return parseHex(value);
  const oklch = parseOklch(value);
  if (oklch) return oklchToRgb(oklch);
  const rgb = functionArguments(value, 'rgb');
  if (rgb !== undefined) {
    // The overlay token carries an alpha (`rgb(0 0 0 / 0.4)`): the channels are read, the alpha ignored.
    const [r, g, b, extra] = (rgb.split('/')[0] ?? '').trim().split(/[\s,]+/);
    if (r === undefined || g === undefined || b === undefined || extra !== undefined) {
      throw new Error(`Unsupported colour: ${input}`);
    }
    return [parseNumber(r, input) / 255, parseNumber(g, input) / 255, parseNumber(b, input) / 255];
  }
  throw new Error(`Unsupported colour: ${input}`);
}

/** Splits `<color> <percentage>?`; a percentage computed with calc() is refused. */
function splitPercent(input: string): [string, number | undefined] {
  const match = /^(.*?)\s+(-?[\d.]+)%$/.exec(input.trim());
  if (match?.[1] !== undefined) return [match[1], Number(match[2]) / 100];
  if (/\scalc\(/.test(input)) throw new Error(`Percentages with calc() are not supported on colours: ${input}`);
  return [input.trim(), undefined];
}

function mixColors(space: string, a: Rgb, weightA: number, b: Rgb): Rgb {
  const weightB = 1 - weightA;
  const mix = (x: Vector, y: Vector): Vector => [
    x[0] * weightA + y[0] * weightB,
    x[1] * weightA + y[1] * weightB,
    x[2] * weightA + y[2] * weightB,
  ];
  if (space === 'srgb') return mix(a, b);
  if (space === 'oklab') return oklabToRgb(mix(rgbToOklab(a), rgbToOklab(b)));
  throw new Error(`Unsupported colour space: ${space}`);
}

/** Resolves a token value to sRGB in one mode, following `var(--nt-…)` through `tokens` (name without prefix). */
export function resolveColor(
  value: string,
  mode: Mode,
  tokens: ReadonlyMap<string, string>,
  trail: string[] = [],
): Rgb {
  const input = value.trim();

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
    const [light, dark, extra] = splitArguments(lightDark);
    if (light === undefined || dark === undefined || extra !== undefined)
      throw new Error(`Unsupported colour: ${input}`);
    return resolveColor(mode === 'light' ? light : dark, mode, tokens, trail);
  }

  const colorMix = functionArguments(input, 'color-mix');
  if (colorMix !== undefined) {
    const [space = '', first, second, extra] = splitArguments(colorMix);
    const colorSpace = /^in (oklab|srgb)$/.exec(space)?.[1];
    if (!colorSpace || first === undefined || second === undefined || extra !== undefined) {
      throw new Error(`Unsupported color-mix: ${input}`);
    }
    const [firstColor, firstPercent] = splitPercent(first);
    const [secondColor, secondPercent] = splitPercent(second);
    const weight = firstPercent ?? (secondPercent === undefined ? 0.5 : 1 - secondPercent);
    return mixColors(
      colorSpace,
      resolveColor(firstColor, mode, tokens, trail),
      weight,
      resolveColor(secondColor, mode, tokens, trail),
    );
  }

  return parseColor(input);
}

/* --------------------------------------------------------------------------------------------- WCAG contrast */

export function luminance(rgb: Rgb): number {
  const [r, g, b] = linearize(rgb);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: Rgb, b: Rgb): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/* ------------------------------------------------------------------------------------------ CIELAB, CIEDE2000 */

const XYZ_FROM_LINEAR: Matrix = [
  [0.4124564, 0.3575761, 0.1804375],
  [0.2126729, 0.7151522, 0.072175],
  [0.0193339, 0.119192, 0.9503041],
];
const D65: Vector = [0.95047, 1, 1.08883];

/** CIELAB (D65) of an sRGB colour. */
export function rgbToLab(rgb: Rgb): Vector {
  const xyz = multiply(XYZ_FROM_LINEAR, linearize(rgb));
  const f = (t: number): number => (t > (6 / 29) ** 3 ? Math.cbrt(t) : t / (3 * (6 / 29) ** 2) + 4 / 29);
  const [fx, fy, fz] = [f(xyz[0] / D65[0]), f(xyz[1] / D65[1]), f(xyz[2] / D65[2])];
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

const degrees = (radians: number): number => {
  const value = (radians * 180) / Math.PI;
  return value < 0 ? value + 360 : value;
};
const radians = (value: number): number => (value * Math.PI) / 180;

/** CIEDE2000 colour difference between two CIELAB colours (Sharma, Wu and Dalal, 2005). */
export function deltaE2000([l1, a1, b1]: Vector, [l2, a2, b2]: Vector): number {
  const meanC = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const g = 0.5 * (1 - Math.sqrt(meanC ** 7 / (meanC ** 7 + 25 ** 7)));
  const [ap1, ap2] = [(1 + g) * a1, (1 + g) * a2];
  const [cp1, cp2] = [Math.hypot(ap1, b1), Math.hypot(ap2, b2)];
  const hp1 = cp1 === 0 ? 0 : degrees(Math.atan2(b1, ap1));
  const hp2 = cp2 === 0 ? 0 : degrees(Math.atan2(b2, ap2));

  const deltaL = l2 - l1;
  const deltaC = cp2 - cp1;
  let deltaH = 0;
  if (cp1 * cp2 !== 0) {
    deltaH = hp2 - hp1;
    if (deltaH > 180) deltaH -= 360;
    else if (deltaH < -180) deltaH += 360;
  }
  const deltaBigH = 2 * Math.sqrt(cp1 * cp2) * Math.sin(radians(deltaH / 2));

  const meanL = (l1 + l2) / 2;
  const meanCp = (cp1 + cp2) / 2;
  let meanH = hp1 + hp2;
  if (cp1 * cp2 !== 0) {
    if (Math.abs(hp1 - hp2) <= 180) meanH = (hp1 + hp2) / 2;
    else meanH = hp1 + hp2 < 360 ? (hp1 + hp2 + 360) / 2 : (hp1 + hp2 - 360) / 2;
  }
  const t =
    1 -
    0.17 * Math.cos(radians(meanH - 30)) +
    0.24 * Math.cos(radians(2 * meanH)) +
    0.32 * Math.cos(radians(3 * meanH + 6)) -
    0.2 * Math.cos(radians(4 * meanH - 63));
  const deltaTheta = 30 * Math.exp(-(((meanH - 275) / 25) ** 2));
  const rc = 2 * Math.sqrt(meanCp ** 7 / (meanCp ** 7 + 25 ** 7));
  const sl = 1 + (0.015 * (meanL - 50) ** 2) / Math.sqrt(20 + (meanL - 50) ** 2);
  const sc = 1 + 0.045 * meanCp;
  const sh = 1 + 0.015 * meanCp * t;
  const rt = -Math.sin(radians(2 * deltaTheta)) * rc;
  return Math.sqrt(
    (deltaL / sl) ** 2 + (deltaC / sc) ** 2 + (deltaBigH / sh) ** 2 + rt * (deltaC / sc) * (deltaBigH / sh),
  );
}

/* ------------------------------------------------------------------------------- Colour-vision deficiencies */

export const VISIONS = ['normal', 'protanopia', 'deuteranopia', 'tritanopia'] as const;
export type Vision = (typeof VISIONS)[number];

/** Machado, Oliveira and Fernandes (2009), severity 1, applied to linear sRGB. */
const MACHADO: Record<Exclude<Vision, 'normal'>, Matrix> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

/** How a colour looks under a colour-vision deficiency. */
export function simulate(rgb: Rgb, vision: Vision): Rgb {
  return vision === 'normal' ? rgb : encode(multiply(MACHADO[vision], linearize(rgb)));
}

/** CIELAB of a colour under each of the four visions, in the order of VISIONS. */
export function visionLabs(rgb: Rgb): Vector[] {
  return VISIONS.map((vision) => rgbToLab(simulate(rgb, vision)));
}

/** The smallest CIEDE2000 between two colours over the four visions (inputs from visionLabs). */
export function visionDeltaE(a: readonly Vector[], b: readonly Vector[]): number {
  return Math.min(...a.map((lab, i) => deltaE2000(lab, b[i] ?? lab)));
}
