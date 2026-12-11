'use client';

import type { ComponentProps, MouseEvent } from 'react';

import { cx } from '../../utils/cx.ts';

export interface LabelProps extends ComponentProps<'label'> {
  /** Shows a decorative asterisk. The control itself must carry `required` (a `Field` does it for you). */
  required?: boolean | undefined;
  /** Dims the label to match a disabled control. */
  disabled?: boolean | undefined;
}

/** A native `<label>`: associate it with `htmlFor` or wrap the control. Inside a `Field`, use `FieldLabel`. */
export function Label({ required = false, disabled = false, className, onMouseDown, ...props }: LabelProps) {
  const handleMouseDown = (event: MouseEvent<HTMLLabelElement>) => {
    onMouseDown?.(event);
    // Double-clicking the label text would select it: prevent that, but never inside the labelled control itself.
    const inControl = event.target instanceof Element && event.target.closest('button, input, select, textarea');
    if (!event.defaultPrevented && event.detail > 1 && !inControl) event.preventDefault();
  };

  return (
    <label
      {...props}
      className={cx('nt-label', className)}
      data-required={required ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      onMouseDown={handleMouseDown}
    />
  );
}
