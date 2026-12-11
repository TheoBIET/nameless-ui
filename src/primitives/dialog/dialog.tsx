'use client';

import {
  createContext as createReactContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';

import { composeEventHandlers } from '../../utils/compose-event-handlers.ts';
import { useComposedRefs } from '../../utils/compose-refs.ts';
import { createContext } from '../../utils/create-context.ts';
import { devError } from '../../utils/deprecation.ts';
import { hideOthers } from '../../utils/hide-others.ts';
import { useScrollLock } from '../../utils/scroll-lock.ts';
import { focusElement, getTabbables } from '../../utils/tabbable.ts';
import { useControllableState } from '../../utils/use-controllable-state.ts';
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';
import { DismissableLayer, type DismissEvent } from '../dismissable-layer/dismissable-layer.tsx';
import { FocusScope, type FocusScopeAutoFocusEvent } from '../focus-scope/focus-scope.tsx';
import { Portal } from '../portal/portal.tsx';
import { Presence } from '../presence/presence.tsx';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

/* ---------------------------------------------------------------------------------------------- Root */

interface DialogContext {
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentId: string;
  titleId: string;
  descriptionId: string;
  hasTitle: boolean;
  hasDescription: boolean;
  onTitleChange: (present: boolean) => void;
  onDescriptionChange: (present: boolean) => void;
  open: boolean;
  /** The latest open state, for callbacks that run after a render (focus restore timers). */
  openRef: RefObject<boolean>;
  onOpenChange: (open: boolean) => void;
  onOpenToggle: () => void;
  modal: boolean;
}

const [DialogContextProvider, useDialogContext] = createContext<DialogContext>('Dialog');

export interface DialogRootPrimitiveProps {
  children?: ReactNode;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /**
   * Modal (default): focus is trapped, the rest of the page is hidden from assistive technology, inert to the pointer
   * and does not scroll. Non-modal: the page stays interactive; interacting outside closes the dialog.
   */
  modal?: boolean | undefined;
}

/** A window over the page that the user deals with before going back to it (WAI-ARIA dialog, modal by default). */
export function DialogRoot({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  modal = true,
}: DialogRootPrimitiveProps) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentId = useId();
  const titleId = useId();
  const descriptionId = useId();
  const [hasTitle, setHasTitle] = useState(false);
  const [hasDescription, setHasDescription] = useState(false);
  const [open, setOpen] = useControllableState({ prop: openProp, defaultProp: defaultOpen, onChange: onOpenChange });
  const openRef = useRef(open);
  useIsomorphicLayoutEffect(() => {
    openRef.current = open;
  }, [open]);

  return (
    <DialogContextProvider
      value={{
        triggerRef,
        contentId,
        titleId,
        descriptionId,
        hasTitle,
        hasDescription,
        onTitleChange: setHasTitle,
        onDescriptionChange: setHasDescription,
        open,
        openRef,
        onOpenChange: setOpen,
        onOpenToggle: () => setOpen((previous) => !previous),
        modal,
      }}
    >
      {children}
    </DialogContextProvider>
  );
}

/* ---------------------------------------------------------------------------------------------- Trigger */

export interface DialogTriggerPrimitiveProps extends PrimitiveProps<'button'> {}

/** Opens the dialog. Exposes `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`. */
export function DialogTrigger({ ref, onClick, ...props }: DialogTriggerPrimitiveProps) {
  const context = useDialogContext('DialogTrigger');
  const composedRef = useComposedRefs(ref, context.triggerRef);
  return (
    <Primitive.button
      {...(props.asChild ? {} : { type: 'button' as const })}
      aria-haspopup="dialog"
      aria-expanded={context.open}
      // Only while open: the content is not in the DOM when closed.
      aria-controls={context.open ? context.contentId : undefined}
      data-state={getState(context.open)}
      {...props}
      ref={composedRef}
      onClick={composeEventHandlers(onClick, context.onOpenToggle)}
    />
  );
}

/* ---------------------------------------------------------------------------------------------- Portal */

const PortalContext = createReactContext<{ forceMount?: boolean | undefined }>({});

export interface DialogPortalPrimitiveProps {
  children?: ReactNode;
  /** Where to render. Defaults to `document.body`. */
  container?: Element | DocumentFragment | null | undefined;
  /** Keep the overlay and content mounted while closed (passed down to both). */
  forceMount?: boolean | undefined;
}

/** Renders the overlay and content into `document.body` (or `container`), above every stacking context. */
export function DialogPortal({ children, container, forceMount }: DialogPortalPrimitiveProps) {
  return (
    <PortalContext value={{ forceMount }}>
      <Portal container={container}>{children}</Portal>
    </PortalContext>
  );
}

/* ---------------------------------------------------------------------------------------------- Overlay */

export interface DialogOverlayPrimitiveProps extends PrimitiveProps<'div'> {
  /** Keep mounted while closed, e.g. to animate with a JavaScript library. */
  forceMount?: boolean | undefined;
}

/**
 * The backdrop behind a modal dialog. Renders nothing when the dialog is not modal. A pointer down on it is a pointer
 * down outside the content, which closes the dialog.
 */
export function DialogOverlay({ forceMount, style, ...props }: DialogOverlayPrimitiveProps) {
  const portal = useContext(PortalContext);
  const context = useDialogContext('DialogOverlay');
  if (!context.modal) return null;
  return (
    <Presence present={(forceMount ?? portal.forceMount) || context.open}>
      <Primitive.div
        data-state={getState(context.open)}
        {...props}
        // Interactive while the modal content blocks pointer events on the body, so it receives the outside click.
        // Click-through once closed: during the exit animation, and while force-mounted.
        style={{ pointerEvents: context.open ? 'auto' : 'none', ...style }}
      />
    </Presence>
  );
}

/* ---------------------------------------------------------------------------------------------- Content */

export interface DialogContentPrimitiveProps extends PrimitiveProps<'div'> {
  /**
   * Keep mounted while closed, for JavaScript animation libraries that unmount it themselves. While closed and
   * mounted the content does not take focus, but its layer still catches Escape: unmount it once the exit is done.
   */
  forceMount?: boolean | undefined;
  /** Before focus moves into the content on open. `preventDefault()` to focus something else yourself. */
  onOpenAutoFocus?: ((event: FocusScopeAutoFocusEvent) => void) | undefined;
  /** Before focus returns to the trigger on close. `preventDefault()` to handle it yourself. */
  onCloseAutoFocus?: ((event: FocusScopeAutoFocusEvent) => void) | undefined;
  /** Escape was pressed. `preventDefault()` keeps the dialog open. */
  onEscapeKeyDown?: ((event: DismissEvent<KeyboardEvent>) => void) | undefined;
  /** A pointer went down outside (on the overlay, for a modal dialog). `preventDefault()` keeps the dialog open. */
  onPointerDownOutside?: ((event: DismissEvent<PointerEvent>) => void) | undefined;
  /** Focus moved outside (non-modal dialogs only). `preventDefault()` keeps the dialog open. */
  onFocusOutside?: ((event: DismissEvent<FocusEvent>) => void) | undefined;
  /** A pointer down or focus outside. `preventDefault()` keeps the dialog open. */
  onInteractOutside?: ((event: DismissEvent<PointerEvent | FocusEvent>) => void) | undefined;
}

/**
 * The window (`role="dialog"`). Named by `DialogTitle` and described by `DialogDescription` automatically. Focus moves
 * in on open and back to the trigger on close; Escape and a click outside close it.
 */
export function DialogContent({ forceMount, ...props }: DialogContentPrimitiveProps) {
  const portal = useContext(PortalContext);
  const context = useDialogContext('DialogContent');
  const forceMounted = (forceMount ?? portal.forceMount) === true;
  return (
    <Presence present={forceMounted || context.open}>
      {context.modal ? (
        <DialogContentModal {...props} forceMounted={forceMounted} />
      ) : (
        <DialogContentNonModal {...props} forceMounted={forceMounted} />
      )}
    </Presence>
  );
}

type ContentTypeProps = Omit<DialogContentPrimitiveProps, 'forceMount'> & { forceMounted: boolean };

function DialogContentModal({
  ref,
  onCloseAutoFocus,
  onPointerDownOutside,
  onFocusOutside,
  ...props
}: ContentTypeProps) {
  const context = useDialogContext('DialogContent');
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const composedRef = useComposedRefs(ref, setNode);

  // Everything else is hidden from assistive technology while the dialog is open. Gated on `open`: with
  // `forceMount` the content stays mounted while closed and must not hold the page.
  useEffect(() => (node && context.open ? hideOthers(node) : undefined), [node, context.open]);
  useScrollLock(context.open);

  return (
    <DialogContentImpl
      {...props}
      ref={composedRef}
      aria-modal
      trapFocus={context.open}
      disableOutsidePointerEvents={context.open}
      onCloseAutoFocus={composeEventHandlers(onCloseAutoFocus, (event) => {
        // Without a trigger (opened programmatically), FocusScope restores focus to where it was before opening.
        if (!context.triggerRef.current) return;
        event.preventDefault();
        context.triggerRef.current.focus();
      })}
      onPointerDownOutside={composeEventHandlers(
        onPointerDownOutside,
        (event) => {
          const original = event.originalEvent;
          // A right click (or Ctrl+click on macOS) outside opens a context menu: it must not close the dialog.
          if (original.button === 2 || (original.button === 0 && original.ctrlKey)) event.preventDefault();
        },
        { checkForDefaultPrevented: false },
      )}
      // Focus is trapped: it never legitimately leaves.
      onFocusOutside={composeEventHandlers(onFocusOutside, (event) => event.preventDefault())}
    />
  );
}

function DialogContentNonModal({ onCloseAutoFocus, onInteractOutside, ...props }: ContentTypeProps) {
  const context = useDialogContext('DialogContent');
  const hasInteractedOutside = useRef(false);
  const hasPointerDownOutside = useRef(false);

  return (
    <DialogContentImpl
      {...props}
      trapFocus={false}
      disableOutsidePointerEvents={false}
      onCloseAutoFocus={(event) => {
        onCloseAutoFocus?.(event);
        if (!event.defaultPrevented) {
          // Clicking another control outside keeps focus there; otherwise focus returns to the trigger.
          if (!hasInteractedOutside.current) context.triggerRef.current?.focus();
          if (context.triggerRef.current || hasInteractedOutside.current) event.preventDefault();
        }
        hasInteractedOutside.current = false;
        hasPointerDownOutside.current = false;
      }}
      onInteractOutside={(event) => {
        onInteractOutside?.(event);
        if (!event.defaultPrevented) {
          hasInteractedOutside.current = true;
          if (event.originalEvent.type === 'pointerdown') hasPointerDownOutside.current = true;
        }
        // The trigger toggles on click: dismissing on its pointer down would close then immediately reopen.
        const target = event.originalEvent.target;
        if (target instanceof Node && context.triggerRef.current?.contains(target)) event.preventDefault();
        // Safari and others fire focusin after pointerdown on a button outside: already handled by the pointer down.
        if (event.originalEvent.type === 'focusin' && hasPointerDownOutside.current) event.preventDefault();
      }}
    />
  );
}

interface ContentImplProps extends ContentTypeProps {
  trapFocus: boolean;
  disableOutsidePointerEvents: boolean;
}

function DialogContentImpl({
  ref,
  forceMounted,
  trapFocus,
  disableOutsidePointerEvents,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onEscapeKeyDown,
  onPointerDownOutside,
  onFocusOutside,
  onInteractOutside,
  ...props
}: ContentImplProps) {
  const context = useDialogContext('DialogContent');
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const composedRef = useComposedRefs(ref, setNode);
  const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined;

  // A force-mounted content stays mounted across open / close, so FocusScope's mount and unmount focus never run:
  // move focus in on open and back to the trigger on close here.
  const wasOpen = useRef(context.open);
  useEffect(() => {
    if (!forceMounted || !node || wasOpen.current === context.open) return;
    wasOpen.current = context.open;
    const active = node.ownerDocument.activeElement;
    if (context.open && !node.contains(active)) {
      if (!focusElement(getTabbables(node)[0], { select: true })) focusElement(node);
    } else if (!context.open && node.contains(active)) {
      focusElement(context.triggerRef.current);
    }
  }, [forceMounted, node, context.open, context.triggerRef]);

  useEffect(() => {
    if (!node || named) return;
    // Queried inside the content: the title belongs there, and a shadow-root container has no getElementById.
    if (!node.querySelector(`[id="${context.titleId}"]`)) {
      devError(
        'DialogContent has no accessible name: render a DialogTitle inside it (hide it with VisuallyHidden if it ' +
          'must not show), or pass aria-label / aria-labelledby. https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/',
      );
    }
  }, [node, named, context.titleId]);

  return (
    <FocusScope
      asChild
      loop
      trapped={trapFocus}
      onMountAutoFocus={(event) => {
        // Force-mounted while closed: do not take focus from the page.
        if (!context.openRef.current) event.preventDefault();
        else onOpenAutoFocus?.(event);
      }}
      onUnmountAutoFocus={(event) => {
        // Still open: the content is being swapped (e.g. `modal` toggled), the new one keeps focus.
        if (context.openRef.current) event.preventDefault();
        else onCloseAutoFocus?.(event);
      }}
    >
      <DismissableLayer
        asChild
        disableOutsidePointerEvents={disableOutsidePointerEvents}
        onEscapeKeyDown={onEscapeKeyDown}
        onPointerDownOutside={onPointerDownOutside}
        onFocusOutside={onFocusOutside}
        onInteractOutside={onInteractOutside}
        onDismiss={() => context.onOpenChange(false)}
      >
        <Primitive.div
          role="dialog"
          aria-labelledby={context.hasTitle ? context.titleId : undefined}
          aria-describedby={context.hasDescription ? context.descriptionId : undefined}
          data-state={getState(context.open)}
          {...props}
          ref={composedRef}
          id={context.contentId}
        />
      </DismissableLayer>
    </FocusScope>
  );
}

/* ---------------------------------------------------------------------------------------------- Title */

export interface DialogTitlePrimitiveProps extends PrimitiveProps<'h2'> {}

/** Names the dialog (`aria-labelledby`). Required: hide it with `VisuallyHidden` rather than leaving it out. */
export function DialogTitle(props: DialogTitlePrimitiveProps) {
  const context = useDialogContext('DialogTitle');
  const { onTitleChange } = context;
  useIsomorphicLayoutEffect(() => {
    onTitleChange(true);
    return () => onTitleChange(false);
  }, [onTitleChange]);
  return <Primitive.h2 {...props} id={context.titleId} />;
}

/* ---------------------------------------------------------------------------------------------- Description */

export interface DialogDescriptionPrimitiveProps extends PrimitiveProps<'p'> {}

/** Describes the dialog (`aria-describedby`): what it is about, or what the decision involves. */
export function DialogDescription(props: DialogDescriptionPrimitiveProps) {
  const context = useDialogContext('DialogDescription');
  const { onDescriptionChange } = context;
  useIsomorphicLayoutEffect(() => {
    onDescriptionChange(true);
    return () => onDescriptionChange(false);
  }, [onDescriptionChange]);
  return <Primitive.p {...props} id={context.descriptionId} />;
}

/* ---------------------------------------------------------------------------------------------- Close */

export interface DialogClosePrimitiveProps extends PrimitiveProps<'button'> {}

/** Closes the dialog; focus returns to the trigger. */
export function DialogClose({ onClick, ...props }: DialogClosePrimitiveProps) {
  const context = useDialogContext('DialogClose');
  return (
    <Primitive.button
      {...(props.asChild ? {} : { type: 'button' as const })}
      {...props}
      onClick={composeEventHandlers(onClick, () => context.onOpenChange(false))}
    />
  );
}

function getState(open: boolean): 'open' | 'closed' {
  return open ? 'open' : 'closed';
}
