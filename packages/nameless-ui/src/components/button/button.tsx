'use client';

import type { ComponentProps, MouseEvent, ReactNode } from 'react';

import { Slot, Slottable } from '../../primitives/slot/slot.tsx';
import { cx } from '../../utils/cx.ts';

export type ButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost' | 'link';
export type ButtonTone = 'primary' | 'neutral' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ComponentProps<'button'> {
  /** Visual weight. */
  variant?: ButtonVariant | undefined;
  /** Colour intent. */
  tone?: ButtonTone | undefined;
  size?: ButtonSize | undefined;
  /** Shows a spinner, keeps the width and the accessible name, and ignores clicks while focus stays put. */
  loading?: boolean | undefined;
  /** Icon or element before the label. Decorative: hidden from assistive technology. */
  startIcon?: ReactNode;
  /** Icon or element after the label. Decorative: hidden from assistive technology. */
  endIcon?: ReactNode;
  /** Stretch to the width of the container. */
  fullWidth?: boolean | undefined;
  /**
   * Keep the button focusable while disabled (`aria-disabled` instead of the native attribute), so keyboard and
   * screen-reader users can still discover it, e.g. with a tooltip explaining why.
   */
  focusableWhenDisabled?: boolean | undefined;
  /** Render the single child (e.g. a link) as the button, merging styles and behaviour onto it. */
  asChild?: boolean | undefined;
}

/** Triggers an action. Use a link (`asChild` with `<a>`) when it navigates. */
export function Button({
  variant = 'solid',
  tone = 'primary',
  size = 'md',
  loading = false,
  startIcon,
  endIcon,
  fullWidth = false,
  focusableWhenDisabled = false,
  asChild = false,
  disabled = false,
  type,
  className,
  children,
  onClick,
  ...props
}: ButtonProps) {
  const inert = disabled || loading;
  const softDisabled = loading || (disabled && focusableWhenDisabled);
  const Comp = asChild ? Slot : 'button';

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (inert) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

  return (
    <Comp
      // A <button> inside a <form> submits by default; make the safe choice explicit unless asked otherwise.
      {...(asChild ? {} : { type: type ?? 'button' })}
      {...props}
      className={cx('nl-button', className)}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-loading={loading ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-full-width={fullWidth ? '' : undefined}
      disabled={asChild ? undefined : disabled && !softDisabled}
      aria-disabled={softDisabled || (asChild && disabled) ? true : undefined}
      aria-busy={loading ? true : undefined}
      onClick={handleClick}
    >
      {loading && <span className="nl-button-spinner" aria-hidden="true" />}
      {startIcon !== undefined && (
        <span className="nl-button-icon" aria-hidden="true">
          {startIcon}
        </span>
      )}
      {asChild ? <Slottable>{children}</Slottable> : children}
      {endIcon !== undefined && (
        <span className="nl-button-icon" aria-hidden="true">
          {endIcon}
        </span>
      )}
    </Comp>
  );
}
