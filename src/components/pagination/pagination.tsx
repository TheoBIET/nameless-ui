import type { ComponentProps, ReactNode } from 'react';

import { Slot, Slottable } from '../../primitives/slot/slot.tsx';
import { VisuallyHidden } from '../../primitives/visually-hidden/visually-hidden.tsx';
import { cx } from '../../utils/cx.ts';

// Every part is server-safe: no state, no effects, no event handlers, no `'use client'`. Pages are links: the URL
// carries the page, so it works without JavaScript and with any router through `asChild`.

export type PaginationSize = 'sm' | 'md' | 'lg';

export interface PaginationProps extends ComponentProps<'nav'> {
  /** Accessible name of the landmark. Translate it; keep it distinct from other navigation landmarks. */
  'aria-label'?: string | undefined;
  /** Height and font size of the links. */
  size?: PaginationSize | undefined;
}

/** The pagination landmark: a `<nav>` named "Pagination" that holds a `PaginationList`. */
export function Pagination({
  'aria-label': ariaLabel = 'Pagination',
  size = 'md',
  className,
  ...props
}: PaginationProps) {
  return <nav {...props} aria-label={ariaLabel} className={cx('nt-pagination', className)} data-size={size} />;
}

export type PaginationListProps = ComponentProps<'ul'>;

/** The list of page links, previous and next. */
export function PaginationList({ className, ...props }: PaginationListProps) {
  return <ul {...props} className={cx('nt-pagination-list', className)} />;
}

export type PaginationItemProps = ComponentProps<'li'>;

/** One entry of the list: a link or an ellipsis. */
export function PaginationItem({ className, ...props }: PaginationItemProps) {
  return <li {...props} className={cx('nt-pagination-item', className)} />;
}

export interface PaginationLinkProps extends ComponentProps<'a'> {
  /** The page on screen: sets `aria-current="page"`. */
  current?: boolean | undefined;
  /**
   * No destination (first or last page reached): the link loses its `href`, gets `aria-disabled` and leaves the tab
   * order. With `asChild`, leave the `href` off your router link as well.
   */
  disabled?: boolean | undefined;
  /** Render the single child element (a router link) instead of an `<a>`. */
  asChild?: boolean | undefined;
}

/** A link to one page. Link-agnostic: pass your router's link with `asChild`. */
export function PaginationLink({
  current = false,
  disabled = false,
  asChild = false,
  className,
  href,
  ...props
}: PaginationLinkProps) {
  const Comp = asChild ? Slot : 'a';
  return (
    <Comp
      aria-current={current ? 'page' : undefined}
      {...props}
      href={disabled ? undefined : href}
      role={disabled ? 'link' : props.role}
      aria-disabled={disabled ? true : props['aria-disabled']}
      tabIndex={disabled ? -1 : props.tabIndex}
      className={cx('nt-pagination-link', className)}
      data-current={current ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
    />
  );
}

export interface PaginationPreviousProps extends Omit<PaginationLinkProps, 'current'> {
  /** Visible label after the arrow. Translate it: it is the link's accessible name. Default "Previous". */
  children?: ReactNode;
}

export interface PaginationNextProps extends Omit<PaginationLinkProps, 'current'> {
  /** Visible label before the arrow. Translate it: it is the link's accessible name. Default "Next". */
  children?: ReactNode;
}

/** The link to the previous page: an arrow and a "Previous" label. Set `disabled` on the first page. */
export function PaginationPrevious({ children = 'Previous', className, asChild, ...props }: PaginationPreviousProps) {
  return (
    <PaginationLink {...props} asChild={asChild} className={cx('nt-pagination-step', className)} data-step="previous">
      <ArrowIcon />
      {asChild ? <Slottable>{children}</Slottable> : children}
    </PaginationLink>
  );
}

/** The link to the next page: a "Next" label and an arrow. Set `disabled` on the last page. */
export function PaginationNext({ children = 'Next', className, asChild, ...props }: PaginationNextProps) {
  return (
    <PaginationLink {...props} asChild={asChild} className={cx('nt-pagination-step', className)} data-step="next">
      {asChild ? <Slottable>{children}</Slottable> : children}
      <ArrowIcon />
    </PaginationLink>
  );
}

export interface PaginationEllipsisProps extends ComponentProps<'span'> {
  /** Text read by assistive technology in place of the dots. */
  label?: string | undefined;
}

/** Stands for the pages left out between two links. Not interactive. */
export function PaginationEllipsis({ label = 'More pages', className, ...props }: PaginationEllipsisProps) {
  return (
    <span {...props} className={cx('nt-pagination-ellipsis', className)}>
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
        <circle cx="3" cy="8" r="1.25" />
        <circle cx="8" cy="8" r="1.25" />
        <circle cx="13" cy="8" r="1.25" />
      </svg>
      <VisuallyHidden>{label}</VisuallyHidden>
    </span>
  );
}

function ArrowIcon() {
  return (
    <svg
      className="nt-pagination-step-icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m6 3.5 4.5 4.5L6 12.5" />
    </svg>
  );
}
