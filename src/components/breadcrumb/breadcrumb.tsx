import type { ComponentProps, ReactNode } from 'react';

import { Slot } from '../../primitives/slot/slot.tsx';
import { VisuallyHidden } from '../../primitives/visually-hidden/visually-hidden.tsx';
import { cx } from '../../utils/cx.ts';

// Every part is server-safe: no state, no effects, no event handlers, no `'use client'`.

export interface BreadcrumbProps extends ComponentProps<'nav'> {
  /** Accessible name of the landmark. Translate it; keep it distinct from other navigation landmarks. */
  'aria-label'?: string | undefined;
}

/** The breadcrumb landmark: a `<nav>` named "Breadcrumb" that holds a `BreadcrumbList`. */
export function Breadcrumb({ 'aria-label': ariaLabel = 'Breadcrumb', className, ...props }: BreadcrumbProps) {
  return <nav {...props} aria-label={ariaLabel} className={cx('nt-breadcrumb', className)} />;
}

export type BreadcrumbListProps = ComponentProps<'ol'>;

/** The ordered list of the trail, from the root to the current page. */
export function BreadcrumbList({ className, ...props }: BreadcrumbListProps) {
  return <ol {...props} className={cx('nt-breadcrumb-list', className)} />;
}

export type BreadcrumbItemProps = ComponentProps<'li'>;

/** One step of the trail. Holds a `BreadcrumbLink`, a `BreadcrumbPage` or a `BreadcrumbEllipsis`. */
export function BreadcrumbItem({ className, ...props }: BreadcrumbItemProps) {
  return <li {...props} className={cx('nt-breadcrumb-item', className)} />;
}

export interface BreadcrumbLinkProps extends ComponentProps<'a'> {
  /** Render the single child element (a router link) instead of an `<a>`. */
  asChild?: boolean | undefined;
}

/** A link to an ancestor page. Link-agnostic: pass your router's link with `asChild`. */
export function BreadcrumbLink({ asChild = false, className, ...props }: BreadcrumbLinkProps) {
  const Comp = asChild ? Slot : 'a';
  return <Comp {...props} className={cx('nt-breadcrumb-link', className)} />;
}

export interface BreadcrumbPageProps extends ComponentProps<'span'> {
  /** Render the single child element instead of a `<span>`, e.g. a link to the current page. */
  asChild?: boolean | undefined;
}

/** The current page: the last step, marked `aria-current="page"`. Plain text by default. */
export function BreadcrumbPage({ asChild = false, className, ...props }: BreadcrumbPageProps) {
  const Comp = asChild ? Slot : 'span';
  return <Comp aria-current="page" {...props} className={cx('nt-breadcrumb-page', className)} />;
}

export interface BreadcrumbSeparatorProps extends ComponentProps<'li'> {
  /** Replaces the default chevron, e.g. `/`. Decorative: hidden from assistive technology. */
  children?: ReactNode;
}

/** The mark between two steps. Decorative: the list already tells the order. */
export function BreadcrumbSeparator({ className, children, ...props }: BreadcrumbSeparatorProps) {
  return (
    <li {...props} role="presentation" aria-hidden="true" className={cx('nt-breadcrumb-separator', className)}>
      {children ?? <ChevronIcon />}
    </li>
  );
}

export interface BreadcrumbEllipsisProps extends ComponentProps<'span'> {
  /** Text read by assistive technology in place of the dots. */
  label?: string | undefined;
}

/** Stands for steps left out of a long trail. Pair it with a menu of the hidden steps when one is available. */
export function BreadcrumbEllipsis({ label = 'More pages', className, ...props }: BreadcrumbEllipsisProps) {
  return (
    <span {...props} className={cx('nt-breadcrumb-ellipsis', className)}>
      <DotsIcon />
      <VisuallyHidden>{label}</VisuallyHidden>
    </span>
  );
}

function ChevronIcon() {
  return (
    <svg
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

function DotsIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
      <circle cx="3" cy="8" r="1.25" />
      <circle cx="8" cy="8" r="1.25" />
      <circle cx="13" cy="8" r="1.25" />
    </svg>
  );
}
