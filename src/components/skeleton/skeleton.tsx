import { Fragment, isValidElement, type ComponentProps } from 'react';

import { Slot } from '../../primitives/slot/slot.tsx';
import { cx } from '../../utils/cx.ts';

export type SkeletonShape = 'rect' | 'text' | 'circle';

export interface SkeletonProps extends ComponentProps<'span'> {
  /**
   * While `true` the skeleton shows. With children it takes their exact size and hides them; once `false` it
   * renders the children untouched (and nothing without children).
   */
  loading?: boolean | undefined;
  /**
   * Outline of a skeleton without children: a block (`rect`), a line of text sized to the surrounding font (`text`),
   * or an avatar (`circle`). Set `width` and `height` with `style` or the `--nt-skeleton-*` tokens.
   */
  shape?: SkeletonShape | undefined;
}

/**
 * A placeholder shaped like content that is still loading. Purely visual: always `aria-hidden`, and the content it
 * wraps is `inert`, so nothing in it can be focused or read. Say that the region is loading elsewhere, for example
 * with `aria-busy` on it or a status message. Server-safe: no state, no effects.
 */
export function Skeleton({ loading = true, shape = 'rect', className, children, ...props }: SkeletonProps) {
  const hasContent = children !== undefined && children !== null && children !== false && children !== '';

  if (!loading) return hasContent ? <>{children}</> : null;

  const skeletonProps = {
    ...props,
    className: cx('nt-skeleton', className),
    'aria-hidden': true,
    'data-shape': hasContent ? undefined : shape,
    'data-content': hasContent ? '' : undefined,
  } as const;

  // A single element child becomes the skeleton itself, so it keeps its own box (display, size, radius).
  if (isValidElement(children) && children.type !== Fragment) {
    return (
      <Slot {...skeletonProps} inert>
        {children}
      </Slot>
    );
  }

  return (
    <span {...skeletonProps} inert={hasContent || undefined}>
      {children}
    </span>
  );
}
