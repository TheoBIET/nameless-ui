'use client';

import type { ReactElement, ReactNode } from 'react';

import {
  TooltipArrow as TooltipArrowPrimitive,
  TooltipContent as TooltipContentPrimitive,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  type TooltipArrowPrimitiveProps,
  type TooltipContentPrimitiveProps,
  type TooltipProviderPrimitiveProps,
  type TooltipRootPrimitiveProps,
  type TooltipTriggerPrimitiveProps,
} from '../../primitives/tooltip/tooltip.tsx';
import { cx } from '../../utils/cx.ts';

export { TooltipProvider, TooltipRoot, TooltipTrigger };

export interface TooltipProviderProps extends TooltipProviderPrimitiveProps {}
export interface TooltipRootProps extends TooltipRootPrimitiveProps {}
export interface TooltipTriggerProps extends TooltipTriggerPrimitiveProps {}

/* ---------------------------------------------------------------------------------------------- Content */

export interface TooltipContentProps extends TooltipContentPrimitiveProps {
  /** Portal target. Defaults to `document.body`; pass an element inside a themed scope to inherit its theme. */
  container?: Element | DocumentFragment | null | undefined;
}

/** The styled tooltip bubble, portaled. Compose with `TooltipRoot` and `TooltipTrigger`, or use `Tooltip`. */
export function TooltipContent({ container, className, sideOffset = 6, ...props }: TooltipContentProps) {
  return (
    <TooltipPortal container={container}>
      <TooltipContentPrimitive {...props} sideOffset={sideOffset} className={cx('nt-tooltip-content', className)} />
    </TooltipPortal>
  );
}

/* ---------------------------------------------------------------------------------------------- Arrow */

export interface TooltipArrowProps extends TooltipArrowPrimitiveProps {}

/** Arrow pointing at the trigger. Render inside `TooltipContent`. */
export function TooltipArrow({ className, width = 10, height = 5, ...props }: TooltipArrowProps) {
  return (
    <TooltipArrowPrimitive {...props} width={width} height={height} className={cx('nt-tooltip-arrow', className)} />
  );
}

/* ---------------------------------------------------------------------------------------------- Tooltip */

export interface TooltipProps
  extends Omit<TooltipContentProps, 'content' | 'children'>, Omit<TooltipRootProps, 'children'> {
  /** What the tooltip says. Nothing is rendered around the trigger when empty. */
  content: ReactNode;
  /** The trigger: a single focusable element (e.g. an `IconButton`). Its props and ref are kept. */
  children: ReactElement;
  /** Show the arrow pointing at the trigger. */
  arrow?: boolean | undefined;
}

/**
 * One-liner tooltip: `<Tooltip content="Save">{trigger}</Tooltip>`. The tooltip describes the trigger
 * (`aria-describedby`); it never replaces its accessible name.
 */
export function Tooltip({
  content,
  children,
  arrow = true,
  open,
  defaultOpen,
  onOpenChange,
  delayDuration,
  disableHoverableContent,
  ...contentProps
}: TooltipProps) {
  if (content === null || content === undefined || content === false || content === '') return children;
  return (
    <TooltipRoot
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      delayDuration={delayDuration}
      disableHoverableContent={disableHoverableContent}
    >
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent {...contentProps}>
        {content}
        {arrow && <TooltipArrow />}
      </TooltipContent>
    </TooltipRoot>
  );
}
