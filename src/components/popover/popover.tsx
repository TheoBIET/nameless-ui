'use client';

import {
  PopoverAnchor as PopoverAnchorPrimitive,
  PopoverArrow as PopoverArrowPrimitive,
  PopoverClose as PopoverClosePrimitive,
  PopoverContent as PopoverContentPrimitive,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger as PopoverTriggerPrimitive,
  type PopoverAnchorPrimitiveProps,
  type PopoverArrowPrimitiveProps,
  type PopoverClosePrimitiveProps,
  type PopoverContentPrimitiveProps,
  type PopoverRootPrimitiveProps,
  type PopoverTriggerPrimitiveProps,
} from '../../primitives/popover/popover.tsx';
import { cx } from '../../utils/cx.ts';

/* ---------------------------------------------------------------------------------------------- Popover */

export interface PopoverProps extends PopoverRootPrimitiveProps {}

/**
 * Rich, interactive content in a panel anchored to a trigger. Compose `PopoverTrigger` and `PopoverContent`;
 * controlled with `open` / `onOpenChange` or uncontrolled with `defaultOpen`. Renders no element itself.
 */
export function Popover(props: PopoverProps) {
  return <PopoverRoot {...props} />;
}

/* ---------------------------------------------------------------------------------------------- Trigger */

export interface PopoverTriggerProps extends PopoverTriggerPrimitiveProps {}

/** Toggles the popover. Unstyled: use `asChild` with a `Button` or `IconButton`. */
export function PopoverTrigger(props: PopoverTriggerProps) {
  return <PopoverTriggerPrimitive {...props} />;
}

/* ---------------------------------------------------------------------------------------------- Anchor */

export interface PopoverAnchorProps extends PopoverAnchorPrimitiveProps {}

/** Positions the content against this element instead of the trigger (e.g. a whole input group). */
export function PopoverAnchor(props: PopoverAnchorProps) {
  return <PopoverAnchorPrimitive {...props} />;
}

/* ---------------------------------------------------------------------------------------------- Content */

export interface PopoverContentProps extends PopoverContentPrimitiveProps {
  /** Portal target. Defaults to `document.body`; pass an element inside a themed scope to inherit its theme. */
  container?: Element | DocumentFragment | null | undefined;
}

/** The styled panel, portaled and positioned. Name it with `aria-label` or `aria-labelledby`. */
export function PopoverContent({ container, className, sideOffset = 8, ...props }: PopoverContentProps) {
  return (
    <PopoverPortal container={container}>
      <PopoverContentPrimitive {...props} sideOffset={sideOffset} className={cx('nt-popover-content', className)} />
    </PopoverPortal>
  );
}

/* ---------------------------------------------------------------------------------------------- Close */

export interface PopoverCloseProps extends PopoverClosePrimitiveProps {}

/** Closes the popover and returns focus to the trigger. Unstyled: use `asChild` with a `Button` or `IconButton`. */
export function PopoverClose(props: PopoverCloseProps) {
  return <PopoverClosePrimitive {...props} />;
}

/* ---------------------------------------------------------------------------------------------- Arrow */

export interface PopoverArrowProps extends PopoverArrowPrimitiveProps {}

/**
 * Arrow pointing at the anchor: filled with the panel background and outlined with its border on the two outer
 * edges, so it reads on any page colour. Render inside `PopoverContent`.
 */
export function PopoverArrow({ className, width = 14, height = 7, asChild, children, ...props }: PopoverArrowProps) {
  return (
    <PopoverArrowPrimitive
      {...props}
      asChild
      width={width}
      height={height}
      className={cx('nt-popover-arrow', className)}
    >
      {asChild ? (
        children
      ) : (
        <svg>
          <polygon className="nt-popover-arrow-fill" points="0,0 30,0 15,10" />
          <polyline className="nt-popover-arrow-stroke" points="0,0 15,10 30,0" />
        </svg>
      )}
    </PopoverArrowPrimitive>
  );
}
