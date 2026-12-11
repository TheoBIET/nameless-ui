import type { ComponentProps } from 'react';

import { Slot } from '../../primitives/slot/slot.tsx';
import { cx } from '../../utils/cx.ts';

/*
 * Every part is server-safe: no state, no effects, no `"use client"`. Each one renders a single element and takes
 * `asChild` to render its child instead (a `<section>`, an `<h2>`, a router link).
 */

export type CardVariant = 'outline' | 'elevated' | 'filled';
export type CardSize = 'sm' | 'md' | 'lg';

export interface CardProps extends ComponentProps<'div'> {
  /** Visual weight: a hairline border, a border with a shadow, or a tinted fill. */
  variant?: CardVariant | undefined;
  /** Padding, gap and title size. */
  size?: CardSize | undefined;
  /** Render the single child element instead of a `<div>`, e.g. an `<article>` or a `<li>`. */
  asChild?: boolean | undefined;
}

/**
 * A surface that groups the content and actions about one subject. To make the whole card clickable, put a
 * `CardLink` in it (usually inside the `CardTitle`): its hit area stretches over the card, with no nested
 * interactive elements.
 */
export function Card({ variant = 'outline', size = 'md', asChild = false, className, ...props }: CardProps) {
  const Comp = asChild ? Slot : 'div';
  return <Comp {...props} className={cx('nt-card', className)} data-variant={variant} data-size={size} />;
}

export interface CardHeaderProps extends ComponentProps<'div'> {
  /** Render the single child element instead of a `<div>`, e.g. a `<header>`. */
  asChild?: boolean | undefined;
}

/** Groups the title and the description at the top of the card. */
export function CardHeader({ asChild = false, className, ...props }: CardHeaderProps) {
  const Comp = asChild ? Slot : 'div';
  return <Comp {...props} className={cx('nt-card-header', className)} />;
}

export interface CardTitleProps extends ComponentProps<'h3'> {
  /** Render the single child element instead of an `<h3>`: pass the heading level that fits the page outline. */
  asChild?: boolean | undefined;
}

/** The card's heading. An `<h3>` by default; use `asChild` with another heading level to fit the page outline. */
export function CardTitle({ asChild = false, className, ...props }: CardTitleProps) {
  const Comp = asChild ? Slot : 'h3';
  return <Comp {...props} className={cx('nt-card-title', className)} />;
}

export interface CardDescriptionProps extends ComponentProps<'p'> {
  /** Render the single child element instead of a `<p>`. */
  asChild?: boolean | undefined;
}

/** Secondary text under the title, in the muted text colour. */
export function CardDescription({ asChild = false, className, ...props }: CardDescriptionProps) {
  const Comp = asChild ? Slot : 'p';
  return <Comp {...props} className={cx('nt-card-description', className)} />;
}

export interface CardContentProps extends ComponentProps<'div'> {
  /** Render the single child element instead of a `<div>`. */
  asChild?: boolean | undefined;
}

/** The main content of the card. */
export function CardContent({ asChild = false, className, ...props }: CardContentProps) {
  const Comp = asChild ? Slot : 'div';
  return <Comp {...props} className={cx('nt-card-content', className)} />;
}

export interface CardFooterProps extends ComponentProps<'div'> {
  /** Render the single child element instead of a `<div>`, e.g. a `<footer>`. */
  asChild?: boolean | undefined;
}

/** Actions or meta at the bottom of the card, in a row that wraps; pushed to the bottom in a grid of cards. */
export function CardFooter({ asChild = false, className, ...props }: CardFooterProps) {
  const Comp = asChild ? Slot : 'div';
  return <Comp {...props} className={cx('nt-card-footer', className)} />;
}

export interface CardLinkProps extends ComponentProps<'a'> {
  /** Render the single child element instead of an `<a>`, e.g. a router's link component. */
  asChild?: boolean | undefined;
}

/**
 * The card's one primary link. Its hit area stretches over the whole card (a pseudo-element), so the card is
 * clickable without wrapping it in a link: the accessible name stays the link text, and other buttons or links in
 * the card stay separate tab stops above it. The focus ring is drawn around the card. Put it in the `CardTitle`.
 */
export function CardLink({ asChild = false, className, ...props }: CardLinkProps) {
  const Comp = asChild ? Slot : 'a';
  return <Comp {...props} className={cx('nt-card-link', className)} />;
}
