import type { ComponentProps, ReactNode } from 'react';

import { VisuallyHidden } from '../../primitives/visually-hidden/visually-hidden.tsx';
import { cx } from '../../utils/cx.ts';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps extends Omit<ComponentProps<'span'>, 'children'> {
  /**
   * What is loading, read by assistive technology: "Loading results". Hidden from sight. `null` makes the spinner
   * decorative (`aria-hidden`), for when visible text next to it already says the same.
   */
  label?: ReactNode;
  size?: SpinnerSize | undefined;
}

/**
 * A small rotating ring for work of unknown length. A `role="status"` region carries a visually hidden label; the
 * ring itself is hidden from assistive technology. It takes the current text colour. Server-safe: no state, no
 * effects.
 */
export function Spinner({ label = 'Loading', size = 'md', className, ...props }: SpinnerProps) {
  const decorative = label === null || label === false || label === '';

  return (
    <span
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative ? true : undefined}
      {...props}
      className={cx('nt-spinner', className)}
      data-size={size}
    >
      <span className="nt-spinner-ring" aria-hidden="true" />
      {!decorative && <VisuallyHidden>{label}</VisuallyHidden>}
    </span>
  );
}
