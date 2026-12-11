import type { ComponentProps, ReactNode } from 'react';

import { Slot, Slottable } from '../../primitives/slot/slot.tsx';
import { VisuallyHidden } from '../../primitives/visually-hidden/visually-hidden.tsx';
import { cx } from '../../utils/cx.ts';

export type LinkTone = 'primary' | 'neutral' | 'inherit';
export type LinkUnderline = 'always' | 'hover';

export interface LinkProps extends ComponentProps<'a'> {
  /** Colour. `inherit` takes the colour of the surrounding text (the underline then carries the affordance). */
  tone?: LinkTone | undefined;
  /**
   * `always` (default) keeps links in running text distinguishable without relying on colour. `hover` suits
   * navigation lists and footers, where the context already says these are links.
   */
  underline?: LinkUnderline | undefined;
  /**
   * The link leaves the site and opens in a new tab: sets `target="_blank"` and `rel="noopener noreferrer"` (unless
   * given), appends an arrow icon and tells assistive technology with `externalLabel`.
   */
  external?: boolean | undefined;
  /** Hidden text appended to the accessible name of an `external` link. Translate it with the rest of the app. */
  externalLabel?: ReactNode;
  /** Render the single child (a router link, e.g. `<NextLink>`) with the link styles and behaviour. */
  asChild?: boolean | undefined;
}

/**
 * A text link. Use `asChild` to keep the router's own link component, `external` for a link that opens in a new
 * tab. For an action that does not navigate, use a Button (`variant="link"` for the same look). Server-safe: no
 * state, no effects.
 */
export function Link({
  tone = 'primary',
  underline = 'always',
  external = false,
  externalLabel = '(opens in a new tab)',
  asChild = false,
  target,
  rel,
  className,
  children,
  ...props
}: LinkProps) {
  const Comp = asChild ? Slot : 'a';
  const newTab = external ? (target ?? '_blank') : target;

  return (
    <Comp
      {...props}
      target={newTab}
      rel={external && rel === undefined ? 'noopener noreferrer' : rel}
      className={cx('nt-link', className)}
      data-tone={tone}
      data-underline={underline}
      data-external={external ? '' : undefined}
    >
      {asChild ? <Slottable>{children}</Slottable> : children}
      {external && (
        <>
          {/*
           * The icon must never wrap alone onto a new line. An atomic inline (the svg) is always a break opportunity,
           * so the svg is positioned in the padding of a plain inline span whose only text is a word joiner (U+2060),
           * which forbids a break after the last word.
           */}
          <span className="nt-link-external" aria-hidden="true">
            {'\u2060'}
            <svg className="nt-link-external-icon" viewBox="0 0 16 16" fill="none" focusable="false">
              <path
                d="M6 4h6v6M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <VisuallyHidden> {externalLabel}</VisuallyHidden>
        </>
      )}
    </Comp>
  );
}
