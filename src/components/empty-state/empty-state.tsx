import type { ComponentProps } from 'react';

import { Slot } from '../../primitives/slot/slot.tsx';
import { cx } from '../../utils/cx.ts';

/*
 * Every part is server-safe: no state, no effects, no context, no `"use client"`. Each one renders a single element
 * and takes `asChild` to render its child instead. The parts read the variant from the root through CSS only.
 *
 * No live region: an empty state is content, not a status message. When results become empty after a user action
 * (a filter, a search), the consumer announces it, e.g. with `announce()`.
 */

export type EmptyStateVariant = 'inline' | 'page';
export type EmptyStateTitleLevel = 1 | 2 | 3 | 4 | 5 | 6;

const LEVELS: readonly EmptyStateTitleLevel[] = [1, 2, 3, 4, 5, 6];

export interface EmptyStateProps extends ComponentProps<'div'> {
  /**
   * `inline`: compact, inside a table, a list or a chart's plot area. `page`: the whole content area of a page is
   * empty, with more room and a larger title.
   */
  variant?: EmptyStateVariant | undefined;
  /** Render the single child element instead of a `<div>`, e.g. a `<section>` or a `<li>`. */
  asChild?: boolean | undefined;
}

/**
 * Says that there is nothing to show yet, why, and what to do next: an icon on a soft tile, a title, one line of
 * text and up to two actions, centred in the space it fills.
 */
export function EmptyState({ variant = 'inline', asChild = false, className, ...props }: EmptyStateProps) {
  const Comp = asChild ? Slot : 'div';
  return <Comp {...props} className={cx('nt-empty-state', className)} data-variant={variant} />;
}

export interface EmptyStateIconProps extends ComponentProps<'div'> {
  /** Render the single child element instead of a `<div>`. */
  asChild?: boolean | undefined;
}

/**
 * A soft tile around one icon. Decorative: hidden from assistive technology, as the title carries the meaning. Any
 * SVG child is sized to the tile's icon size.
 */
export function EmptyStateIcon({ asChild = false, className, ...props }: EmptyStateIconProps) {
  const Comp = asChild ? Slot : 'div';
  return <Comp aria-hidden {...props} className={cx('nt-empty-state-icon', className)} />;
}

export interface EmptyStateTitleProps extends ComponentProps<'h2'> {
  /**
   * Rank in the document outline: renders `<h1>`…`<h6>`. Pick it from the structure around the empty state, e.g. 2
   * under the page's `<h1>`, 3 inside a section.
   */
  level?: EmptyStateTitleLevel | undefined;
  /** Render the single child element instead of a heading, e.g. a `<p>` where a heading would clutter the outline. */
  asChild?: boolean | undefined;
}

/** What is empty, in a few words: "No invoices yet", "No results for “atlas”". */
export function EmptyStateTitle({ level = 2, asChild = false, className, ...props }: EmptyStateTitleProps) {
  // A level outside 1-6 (from untyped code) falls back to 2 rather than rendering an unknown element.
  const rank = LEVELS.includes(level) ? level : 2;
  const Comp = asChild ? Slot : (`h${rank}` as const);
  return <Comp {...props} className={cx('nt-empty-state-title', className)} />;
}

export interface EmptyStateDescriptionProps extends ComponentProps<'p'> {
  /** Render the single child element instead of a `<p>`. */
  asChild?: boolean | undefined;
}

/** One line on why it is empty or what to do, in the muted text colour. */
export function EmptyStateDescription({ asChild = false, className, ...props }: EmptyStateDescriptionProps) {
  const Comp = asChild ? Slot : 'p';
  return <Comp {...props} className={cx('nt-empty-state-description', className)} />;
}

export interface EmptyStateActionsProps extends ComponentProps<'div'> {
  /** Render the single child element instead of a `<div>`. */
  asChild?: boolean | undefined;
}

/** Up to two actions, the primary one first, in a centred row that wraps. */
export function EmptyStateActions({ asChild = false, className, ...props }: EmptyStateActionsProps) {
  const Comp = asChild ? Slot : 'div';
  return <Comp {...props} className={cx('nt-empty-state-actions', className)} />;
}
