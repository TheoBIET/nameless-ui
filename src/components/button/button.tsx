'use client';

import { useEffect, useId, useRef, type ComponentProps, type MouseEvent, type ReactNode } from 'react';

import { Slot, Slottable } from '../../primitives/slot/slot.tsx';
import { announce } from '../../utils/announce.ts';
import { useComposedRefs } from '../../utils/compose-refs.ts';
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
  /**
   * Announced when `loading` turns on while the button has focus (`aria-busy` alone is not spoken). When it turns off,
   * the button's name is announced. Translate it with the rest of the interface.
   */
  loadingLabel?: string | undefined;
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
  loadingLabel = 'Loading',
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
  ref,
  ...props
}: ButtonProps) {
  const nodeRef = useRef<HTMLButtonElement>(null);
  const composedRef = useComposedRefs(ref, nodeRef);
  useLoadingAnnouncement(nodeRef, loading, loadingLabel);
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
      ref={composedRef}
      className={cx('nt-button', className)}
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
      {loading && <span className="nt-button-spinner" aria-hidden="true" />}
      {startIcon !== undefined && (
        <span className="nt-button-icon" aria-hidden="true">
          {startIcon}
        </span>
      )}
      {asChild ? <Slottable>{children}</Slottable> : children}
      {endIcon !== undefined && (
        <span className="nt-button-icon" aria-hidden="true">
          {endIcon}
        </span>
      )}
    </Comp>
  );
}

/**
 * Screen readers do not speak `aria-busy` on a button. When `loading` toggles while the button has focus, announce it:
 * `loadingLabel` when it starts, the button's name when it ends. Both share an id: when the load ends before
 * `loadingLabel` is spoken (still queued behind another message, or within the announcer's clear-to-set gap, 50 ms),
 * the name replaces it and is the only message. A longer load says both.
 */
function useLoadingAnnouncement(nodeRef: { current: HTMLElement | null }, loading: boolean, loadingLabel: string) {
  const id = useId();
  const previous = useRef(loading);
  useEffect(() => {
    if (previous.current === loading) return;
    previous.current = loading;
    const node = nodeRef.current;
    if (!node || node.ownerDocument.activeElement !== node) return;
    const message = loading ? loadingLabel : accessibleName(node);
    announce(message, { politeness: 'assertive', id: `nt-button-loading-${id}`, document: node.ownerDocument });
  }, [loading, loadingLabel, nodeRef, id]);
}

/**
 * A good-enough accessible name, in the order of the accessible name computation: `aria-labelledby`, then
 * `aria-label`, then the text not hidden with `aria-hidden`.
 */
function accessibleName(node: HTMLElement): string {
  const labelledBy = node.getAttribute('aria-labelledby');
  if (labelledBy) {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => node.ownerDocument.getElementById(id)?.textContent.trim() ?? '')
      .filter(Boolean)
      .join(' ');
    if (text) return text;
  }
  const label = node.getAttribute('aria-label')?.trim();
  if (label) return label;
  const parts: string[] = [];
  const walk = (parent: Node) => {
    for (const child of parent.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) parts.push(child.textContent ?? '');
      else if (isElement(child) && child.getAttribute('aria-hidden') !== 'true') walk(child);
    }
  };
  walk(node);
  return parts.join('').replace(/\s+/g, ' ').trim();
}

/** `nodeType`, not `instanceof`: a button inside an iframe has the iframe's `Element` class. */
function isElement(node: Node): node is Element {
  return node.nodeType === Node.ELEMENT_NODE;
}
