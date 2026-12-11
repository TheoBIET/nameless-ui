'use client';

import { useRef, useState, type ComponentProps } from 'react';

import {
  DialogClose as DialogClosePrimitive,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  DialogOverlay as DialogOverlayPrimitive,
  DialogPortal,
  DialogRoot,
  DialogTitle as DialogTitlePrimitive,
  DialogTrigger as DialogTriggerPrimitive,
  type DialogClosePrimitiveProps,
  type DialogContentPrimitiveProps,
  type DialogDescriptionPrimitiveProps,
  type DialogRootPrimitiveProps,
  type DialogTitlePrimitiveProps,
  type DialogTriggerPrimitiveProps,
} from '../../primitives/dialog/dialog.tsx';
import { composeRefs } from '../../utils/compose-refs.ts';
import { cx } from '../../utils/cx.ts';
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';

/* ---------------------------------------------------------------------------------------------- Dialog */

export interface DialogProps extends DialogRootPrimitiveProps {}

/**
 * A window over the page for a task or a decision the user deals with before going back to it. Compose
 * `DialogTrigger` and `DialogContent`; controlled with `open` / `onOpenChange` or uncontrolled with `defaultOpen`.
 * Modal by default. Renders no element itself.
 */
export function Dialog(props: DialogProps) {
  return <DialogRoot {...props} />;
}

/* ---------------------------------------------------------------------------------------------- Trigger */

export interface DialogTriggerProps extends DialogTriggerPrimitiveProps {}

/** Opens the dialog. Unstyled: use `asChild` with a `Button` or `IconButton`. */
export function DialogTrigger(props: DialogTriggerProps) {
  return <DialogTriggerPrimitive {...props} />;
}

/* ---------------------------------------------------------------------------------------------- Content */

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface DialogContentProps extends DialogContentPrimitiveProps {
  /** Width: `sm` 24rem, `md` 32rem, `lg` 44rem, `xl` 56rem, `full` the whole viewport less a margin. */
  size?: DialogSize | undefined;
  /** On narrow viewports (under 40rem): take the whole screen, or stay a centered window. */
  mobileLayout?: 'fullscreen' | 'centered' | undefined;
  /** Portal target. Defaults to `document.body`; pass an element inside a themed scope to inherit its theme. */
  container?: Element | DocumentFragment | null | undefined;
  /** Class of the backdrop rendered behind a modal dialog. */
  overlayClassName?: string | undefined;
}

/** The styled window with its backdrop, portaled above the page. Put a `DialogTitle` inside. */
export function DialogContent({
  size = 'md',
  mobileLayout = 'fullscreen',
  container,
  overlayClassName,
  forceMount,
  className,
  ...props
}: DialogContentProps) {
  return (
    <DialogPortal container={container} forceMount={forceMount}>
      <DialogOverlayPrimitive className={cx('nt-dialog-overlay', overlayClassName)} />
      <DialogContentPrimitive
        data-size={size}
        data-mobile-layout={mobileLayout}
        {...props}
        className={cx('nt-dialog-content', className)}
      />
    </DialogPortal>
  );
}

/* ---------------------------------------------------------------------------------------------- Layout */

export interface DialogHeaderProps extends ComponentProps<'div'> {}

/** Groups the title and description at the top. */
export function DialogHeader({ className, ...props }: DialogHeaderProps) {
  return <div {...props} className={cx('nt-dialog-header', className)} />;
}

export interface DialogBodyProps extends ComponentProps<'div'> {}

/**
 * The main content. Scrolls when the dialog is taller than the viewport, keeping header and footer in view; while it
 * overflows it takes focus, so keyboard users can scroll it even when it holds nothing focusable (WCAG 2.1.1).
 */
export function DialogBody({ className, ref, tabIndex, ...props }: DialogBodyProps) {
  const body = useRef<HTMLDivElement>(null);
  const [overflowing, setOverflowing] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const element = body.current;
    if (!element) return;
    const measure = () => setOverflowing(element.scrollHeight > element.clientHeight);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    // The box and its children: content that grows changes the children's size, not the box's.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      {...props}
      ref={composeRefs(ref, body)}
      tabIndex={tabIndex ?? (overflowing ? 0 : undefined)}
      className={cx('nt-dialog-body', className)}
    />
  );
}

export interface DialogFooterProps extends ComponentProps<'div'> {}

/** The actions, aligned to the end; stacked full-width on narrow viewports with the primary action on top. */
export function DialogFooter({ className, ...props }: DialogFooterProps) {
  return <div {...props} className={cx('nt-dialog-footer', className)} />;
}

/* ---------------------------------------------------------------------------------------------- Title */

export interface DialogTitleProps extends DialogTitlePrimitiveProps {}

/** Names the dialog. Required: wrap it in `VisuallyHidden` if it must not show. */
export function DialogTitle({ className, ...props }: DialogTitleProps) {
  return <DialogTitlePrimitive {...props} className={cx('nt-dialog-title', className)} />;
}

/* ---------------------------------------------------------------------------------------------- Description */

export interface DialogDescriptionProps extends DialogDescriptionPrimitiveProps {}

/** Describes the dialog to assistive technology and the eye. */
export function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return <DialogDescriptionPrimitive {...props} className={cx('nt-dialog-description', className)} />;
}

/* ---------------------------------------------------------------------------------------------- Close */

export interface DialogCloseProps extends DialogClosePrimitiveProps {}

/** Closes the dialog and returns focus to the trigger. Unstyled: use `asChild` with a `Button` or `IconButton`. */
export function DialogClose(props: DialogCloseProps) {
  return <DialogClosePrimitive {...props} />;
}
