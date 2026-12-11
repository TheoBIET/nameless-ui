import type { ElementType, HTMLAttributes, Ref } from 'react';

import { Slot } from '../../primitives/slot/slot.tsx';
import { cx } from '../../utils/cx.ts';
import { clampLines, withLineClamp } from '../../utils/line-clamp.ts';

export type TextSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
export type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold';
export type TextTone = 'neutral' | 'muted' | 'subtle' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
export type TextElement = 'span' | 'p' | 'div';

export interface TextProps extends HTMLAttributes<HTMLElement> {
  ref?: Ref<HTMLElement> | undefined;
  /** Element to render. For any other element (`<label>`, `<strong>`, `<li>`…) use `asChild`. */
  as?: TextElement | undefined;
  /** A step of the type scale (`--nt-text-<size>`). Inherits the surrounding size when left out. */
  size?: TextSize | undefined;
  /** Inherits the surrounding weight when left out. */
  weight?: TextWeight | undefined;
  /** Colour from the semantic text tokens. Inherits the surrounding colour when left out. */
  tone?: TextTone | undefined;
  /** Keep to one line and end with an ellipsis. The full text stays in the DOM for assistive technology. */
  truncate?: boolean | undefined;
  /** Clamp to this many lines and end with an ellipsis. Takes precedence over `truncate`. */
  lineClamp?: number | undefined;
  /** Render the single child element with the text styles instead of `as`. */
  asChild?: boolean | undefined;
}

/**
 * Body text on the type scale: size, weight, tone, truncation. Every style prop is optional and inherits from the
 * surrounding text when left out, so a `Text` nests inside a heading, a link or another `Text`. Server-safe: no
 * state, no effects.
 */
export function Text({
  as = 'span',
  size,
  weight,
  tone,
  truncate = false,
  lineClamp,
  asChild = false,
  className,
  style,
  ref,
  ...props
}: TextProps) {
  // Widened on purpose: `ref` targets whichever element `as` picks, which no single element type describes.
  const Comp = (asChild ? Slot : as) as ElementType;
  const lines = clampLines(lineClamp);

  return (
    <Comp
      {...props}
      ref={ref}
      className={cx('nt-text', className)}
      style={withLineClamp(style, '--nt-typography-line-clamp', lines)}
      data-size={size}
      data-weight={weight}
      data-tone={tone}
      data-truncate={truncate && lines === undefined ? '' : undefined}
      data-line-clamp={lines === undefined ? undefined : ''}
    />
  );
}
