'use client';

import { cx } from '../../utils/cx.ts';
import { Button, type ButtonProps } from '../button/button.tsx';

/** An icon-only button has no visible text: it must be named by `aria-label` or `aria-labelledby`. */
type IconButtonLabel =
  | {
      /** Accessible name, announced by screen readers and shown by tooltips. Required unless `aria-labelledby` is set. */
      'aria-label': string;
      'aria-labelledby'?: string | undefined;
    }
  | {
      'aria-label'?: string | undefined;
      /** Id of the element that names the button. */
      'aria-labelledby': string;
    };

export type IconButtonProps = Omit<
  ButtonProps,
  'startIcon' | 'endIcon' | 'fullWidth' | 'aria-label' | 'aria-labelledby'
> &
  IconButtonLabel;

/**
 * A square {@link Button} for a single icon, passed as `children`. Variants, tones, sizes, loading and disabled states
 * are those of Button. The icon is decorative; the accessible name comes from `aria-label` / `aria-labelledby`.
 */
export function IconButton({ className, children, ...props }: IconButtonProps) {
  return (
    <Button {...props} className={cx('nt-icon-button', className)} data-icon-only="">
      {children}
    </Button>
  );
}
