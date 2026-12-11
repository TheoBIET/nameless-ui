import type { CSSProperties } from 'react';

/** Normalises a `lineClamp` prop to a positive integer, or `undefined` when it should not clamp. */
export function clampLines(lineClamp: number | undefined): number | undefined {
  if (lineClamp === undefined || !Number.isFinite(lineClamp)) return undefined;
  const lines = Math.floor(lineClamp);
  return lines >= 1 ? lines : undefined;
}

/** Adds the line count to `style` as the given custom property, or returns `style` untouched without one. */
export function withLineClamp(
  style: CSSProperties | undefined,
  variable: `--${string}`,
  lines: number | undefined,
): CSSProperties | undefined {
  return lines === undefined ? style : { ...style, [variable]: lines };
}
