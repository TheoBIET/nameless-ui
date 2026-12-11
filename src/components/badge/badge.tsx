import type { ComponentProps } from 'react';

import { Slot } from '../../primitives/slot/slot.tsx';
import { cx } from '../../utils/cx.ts';

export type BadgeVariant = 'solid' | 'soft' | 'outline';
export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends ComponentProps<'span'> {
  /** Visual weight. */
  variant?: BadgeVariant | undefined;
  /** Colour intent. Never rely on colour alone: the label must carry the meaning. */
  tone?: BadgeTone | undefined;
  size?: BadgeSize | undefined;
  /** Leading coloured dot. Decorative: hidden from assistive technology. */
  dot?: boolean | undefined;
  /** Render the single child element instead of a `<span>`. */
  asChild?: boolean | undefined;
}

/**
 * A small non-interactive label for a status, a count or a category. Server-safe: no state, no effects. For an
 * interactive chip use a Button; for transient messages use a live region.
 */
export function Badge({
  variant = 'soft',
  tone = 'neutral',
  size = 'md',
  dot = false,
  asChild = false,
  className,
  children,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot : 'span';
  const content = asChild ? (
    children
  ) : (
    <>
      {dot && <span className="nt-badge-dot" aria-hidden="true" />}
      {children}
    </>
  );

  return (
    <Comp
      {...props}
      className={cx('nt-badge', className)}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-dot={dot ? '' : undefined}
    >
      {content}
    </Comp>
  );
}
