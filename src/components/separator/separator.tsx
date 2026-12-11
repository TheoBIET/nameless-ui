import type { ReactNode } from 'react';

import {
  Separator as SeparatorPrimitive,
  type SeparatorOrientation,
  type SeparatorProps as SeparatorPrimitiveProps,
} from '../../primitives/separator/separator.tsx';
import { cx } from '../../utils/cx.ts';

export type { SeparatorOrientation };

export interface SeparatorProps extends SeparatorPrimitiveProps {
  /**
   * Visible text centred between two lines ("or", "Today"). With a label the separator is always rendered as a
   * plain wrapper and `decorative` is ignored, see the comment in the implementation.
   */
  label?: ReactNode;
}

/**
 * A line that divides content, optionally carrying a label. Server-safe.
 *
 * Why the label is plain text and not an `aria-label`: `role="separator"` has presentational children, so a screen
 * reader would drop any text inside it, and an `aria-label` would be invisible to sighted users and unreachable for
 * translation tooling. Instead the label is ordinary visible text that every user perceives, and the two lines are
 * CSS pseudo-elements, which assistive technology never sees. The wrapper is therefore `role="none"`: the content
 * around it already conveys the break, and the label says what it is.
 */
export function Separator({
  orientation = 'horizontal',
  decorative = true,
  label,
  className,
  children,
  ...props
}: SeparatorProps) {
  const labelled = label !== undefined && label !== null && label !== false && label !== '';

  return (
    <SeparatorPrimitive
      {...props}
      orientation={orientation}
      decorative={labelled ? true : decorative}
      className={cx('nt-separator', className)}
      data-labelled={labelled ? '' : undefined}
    >
      {labelled ? <span className="nt-separator-label">{label}</span> : children}
    </SeparatorPrimitive>
  );
}
