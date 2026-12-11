import type { ComponentProps } from 'react';

import { Slot } from '../../primitives/slot/slot.tsx';
import { cx } from '../../utils/cx.ts';
import { clampLines, withLineClamp } from '../../utils/line-clamp.ts';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
export type HeadingWeight = 'regular' | 'medium' | 'semibold' | 'bold';
export type HeadingTone = 'neutral' | 'muted' | 'subtle' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

/** Visual size of each level when `size` is left out. */
export const HEADING_SIZE_BY_LEVEL: Readonly<Record<HeadingLevel, HeadingSize>> = {
  1: '4xl',
  2: '3xl',
  3: '2xl',
  4: 'xl',
  5: 'lg',
  6: 'md',
};

export interface HeadingProps extends ComponentProps<'h2'> {
  /** Rank in the document outline: renders `<h1>`…`<h6>`. Pick it from the structure, never for the looks. */
  level?: HeadingLevel | undefined;
  /** Visual size on the type scale, independent of `level`. Defaults to the size of the level. */
  size?: HeadingSize | undefined;
  /** Defaults to the theme's heading weight (`--nt-font-weight-heading`). */
  weight?: HeadingWeight | undefined;
  /** Colour from the semantic text tokens. Inherits the surrounding colour when left out. */
  tone?: HeadingTone | undefined;
  /** Keep to one line and end with an ellipsis. The full text stays in the DOM for assistive technology. */
  truncate?: boolean | undefined;
  /** Clamp to this many lines and end with an ellipsis. Takes precedence over `truncate`. */
  lineClamp?: number | undefined;
  /**
   * Render the single child element with the heading styles instead of `<h{level}>`. The child sets the semantics
   * (e.g. a `DialogTitle`, or an `<h2>` from a CMS), so `level` only picks the default size.
   */
  asChild?: boolean | undefined;
}

/**
 * A section heading. `level` sets the semantics (`<h1>`…`<h6>`), `size` the look, so the outline stays correct
 * whatever the design asks for. Server-safe: no state, no effects.
 */
export function Heading({
  level = 2,
  size,
  weight,
  tone,
  truncate = false,
  lineClamp,
  asChild = false,
  className,
  style,
  ...props
}: HeadingProps) {
  // A level outside 1-6 (from untyped code) falls back to 2 rather than rendering an unknown element.
  const rank: HeadingLevel = level in HEADING_SIZE_BY_LEVEL ? level : 2;
  const Comp = asChild ? Slot : (`h${rank}` as const);
  const lines = clampLines(lineClamp);

  return (
    <Comp
      {...props}
      className={cx('nt-heading', className)}
      style={withLineClamp(style, '--nt-heading-line-clamp', lines)}
      data-level={rank}
      data-size={size ?? HEADING_SIZE_BY_LEVEL[rank]}
      data-weight={weight}
      data-tone={tone}
      data-truncate={truncate && lines === undefined ? '' : undefined}
      data-line-clamp={lines === undefined ? undefined : ''}
    />
  );
}
