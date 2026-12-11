'use client';

import {
  createContext as createReactContext,
  useCallback,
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
import { hideOthers } from '../../utils/hide-others.ts';
import { useScrollLock } from '../../utils/scroll-lock.ts';
import { useControllableState } from '../../utils/use-controllable-state.ts';
import { DismissableLayer, type DismissEvent } from '../dismissable-layer/dismissable-layer.tsx';
import { FocusScope, type FocusScopeAutoFocusEvent } from '../focus-scope/focus-scope.tsx';
import {
  Popper,
  PopperAnchor,
  PopperArrow,
  PopperContent,
  type PopperAnchorProps,
  type PopperArrowProps,
  type PopperContentProps,
} from '../popper/popper.tsx';
import { Portal } from '../portal/portal.tsx';
import { Presence } from '../presence/presence.tsx';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

/* ---------------------------------------------------------------------------------------------- Root */

interface PopoverContext {
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenToggle: () => void;
  modal: boolean;
  hasCustomAnchor: boolean;
  onCustomAnchorAdd: () => void;
  onCustomAnchorRemove: () => void;
}

const [PopoverContextProvider, usePopoverContext] = createContext<PopoverContext>('Popover');

export interface PopoverRootPrimitiveProps {
  children?: ReactNode;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /**
   * Modal: focus is trapped, the rest of the page is hidden from assistive technology, inert to the pointer and does
   * not scroll. Non-modal (default): focus moves in but can leave, which closes the popover.
   */
  modal?: boolean | undefined;
}

/** Rich content in a floating panel anchored to a trigger (WAI-ARIA dialog, non-modal by default). */
export function PopoverRoot({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  modal = false,
}: PopoverRootPrimitiveProps) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentId = useId();
  const [hasCustomAnchor, setHasCustomAnchor] = useState(false);
  const [open, setOpen] = useControllableState({ prop: openProp, defaultProp: defaultOpen, onChange: onOpenChange });

  return (
    <Popper>
      <PopoverContextProvider
        value={{
          triggerRef,
          contentId,
          open,
          onOpenChange: setOpen,
          onOpenToggle: () => setOpen((previous) => !previous),
          modal,
          hasCustomAnchor,
          onCustomAnchorAdd: () => setHasCustomAnchor(true),
          onCustomAnchorRemove: () => setHasCustomAnchor(false),
        }}
      >
        {children}
      </PopoverContextProvider>
    </Popper>
  );
}

/* ---------------------------------------------------------------------------------------------- Anchor */

export interface PopoverAnchorPrimitiveProps extends PopperAnchorProps {}

/** Positions the content against this element instead of the trigger. */
export function PopoverAnchor(props: PopoverAnchorPrimitiveProps) {
  const { onCustomAnchorAdd, onCustomAnchorRemove } = usePopoverContext('PopoverAnchor');
  useEffect(() => {
    onCustomAnchorAdd();
    return onCustomAnchorRemove;
    // oxlint-disable-next-line react/exhaustive-deps -- register once; the callbacks only flip a boolean
  }, []);
  return <PopperAnchor {...props} />;
}

/* ---------------------------------------------------------------------------------------------- Trigger */

export interface PopoverTriggerPrimitiveProps extends PrimitiveProps<'button'> {}

/** Toggles the popover. Exposes `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`. */
export function PopoverTrigger({ ref, onClick, ...props }: PopoverTriggerPrimitiveProps) {
  const context = usePopoverContext('PopoverTrigger');
  const composedRef = useComposedRefs(ref, context.triggerRef);
  const trigger = (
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
  return context.hasCustomAnchor ? trigger : <PopperAnchor asChild>{trigger}</PopperAnchor>;
}

/* ---------------------------------------------------------------------------------------------- Portal */

const PortalContext = createReactContext<{ forceMount?: boolean | undefined }>({});

export interface PopoverPortalPrimitiveProps {
  children?: ReactNode;
  /** Where to render. Defaults to `document.body`. */
  container?: Element | DocumentFragment | null | undefined;
  /** Keep the content mounted while closed (passed down to `PopoverContent`). */
  forceMount?: boolean | undefined;
}

/** Renders the content into `document.body` (or `container`), above clipping and stacking contexts. */
export function PopoverPortal({ children, container, forceMount }: PopoverPortalPrimitiveProps) {
  return (
    <PortalContext value={{ forceMount }}>
      <Portal container={container}>{children}</Portal>
    </PortalContext>
  );
}

/* ---------------------------------------------------------------------------------------------- Content */

export interface PopoverContentPrimitiveProps extends PopperContentProps {
  /** Keep mounted while closed, e.g. to animate with a JavaScript library. */
  forceMount?: boolean | undefined;
  /** Before focus moves into the content on open. `preventDefault()` to focus something else yourself. */
  onOpenAutoFocus?: ((event: FocusScopeAutoFocusEvent) => void) | undefined;
  /** Before focus returns to the trigger on close. `preventDefault()` to handle it yourself. */
  onCloseAutoFocus?: ((event: FocusScopeAutoFocusEvent) => void) | undefined;
  onEscapeKeyDown?: ((event: DismissEvent<KeyboardEvent>) => void) | undefined;
  onPointerDownOutside?: ((event: DismissEvent<PointerEvent>) => void) | undefined;
  onFocusOutside?: ((event: DismissEvent<FocusEvent>) => void) | undefined;
  onInteractOutside?: ((event: DismissEvent<PointerEvent | FocusEvent>) => void) | undefined;
}

/**
 * The panel (`role="dialog"`). Focus moves in on open and back to the trigger on close; Escape, a click outside and
 * focus leaving close it. Give it an accessible name with `aria-label` or `aria-labelledby`.
 */
export function PopoverContent({ forceMount, ...props }: PopoverContentPrimitiveProps) {
  const portal = useContext(PortalContext);
  const context = usePopoverContext('PopoverContent');
  return (
    <Presence present={(forceMount ?? portal.forceMount) || context.open}>
      {context.modal ? <PopoverContentModal {...props} /> : <PopoverContentNonModal {...props} />}
    </Presence>
  );
}

type ContentTypeProps = Omit<PopoverContentPrimitiveProps, 'forceMount'>;

function PopoverContentModal({
  ref,
  onCloseAutoFocus,
  onPointerDownOutside,
  onFocusOutside,
  ...props
}: ContentTypeProps) {
  const context = usePopoverContext('PopoverContent');
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const composedRef = useComposedRefs(ref, setNode);
  const isRightClickOutside = useRef(false);

  // Everything else is hidden from assistive technology while the modal popover is open.
  useEffect(() => (node ? hideOthers(node) : undefined), [node]);
  useScrollLock(true);

  return (
    <PopoverContentImpl
      {...props}
      ref={composedRef}
      trapFocus
      disableOutsidePointerEvents
      onCloseAutoFocus={composeEventHandlers(onCloseAutoFocus, (event) => {
        event.preventDefault();
        // A right click outside opens a context menu there: do not steal focus back.
        if (!isRightClickOutside.current) context.triggerRef.current?.focus();
      })}
      onPointerDownOutside={composeEventHandlers(
        onPointerDownOutside,
        (event) => {
          const original = event.originalEvent;
          const ctrlLeftClick = original.button === 0 && original.ctrlKey;
          isRightClickOutside.current = original.button === 2 || ctrlLeftClick;
        },
        { checkForDefaultPrevented: false },
      )}
      // Focus is trapped: it never legitimately leaves.
      onFocusOutside={composeEventHandlers(onFocusOutside, (event) => event.preventDefault())}
    />
  );
}

function PopoverContentNonModal({ onCloseAutoFocus, onInteractOutside, ...props }: ContentTypeProps) {
  const context = usePopoverContext('PopoverContent');
  const hasInteractedOutside = useRef(false);
  const hasPointerDownOutside = useRef(false);

  const handleCloseAutoFocus = useCallback(
    (event: FocusScopeAutoFocusEvent) => {
      onCloseAutoFocus?.(event);
      if (!event.defaultPrevented) {
        // Clicking another control outside keeps focus there; otherwise focus returns to the trigger.
        if (!hasInteractedOutside.current) context.triggerRef.current?.focus();
        event.preventDefault();
      }
      hasInteractedOutside.current = false;
      hasPointerDownOutside.current = false;
    },
    [onCloseAutoFocus, context.triggerRef],
  );

  const handleInteractOutside = (event: DismissEvent<PointerEvent | FocusEvent>) => {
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
  };

  return (
    <PopoverContentImpl
      {...props}
      trapFocus={false}
      disableOutsidePointerEvents={false}
      onCloseAutoFocus={handleCloseAutoFocus}
      onInteractOutside={handleInteractOutside}
    />
  );
}

interface ContentImplProps extends ContentTypeProps {
  trapFocus: boolean;
  disableOutsidePointerEvents: boolean;
}

function PopoverContentImpl({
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
  const context = usePopoverContext('PopoverContent');
  return (
    <FocusScope
      asChild
      loop
      trapped={trapFocus}
      onMountAutoFocus={onOpenAutoFocus}
      onUnmountAutoFocus={onCloseAutoFocus}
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
        <PopperContent role="dialog" data-state={getState(context.open)} {...props} id={context.contentId} />
      </DismissableLayer>
    </FocusScope>
  );
}

/* ---------------------------------------------------------------------------------------------- Close */

export interface PopoverClosePrimitiveProps extends PrimitiveProps<'button'> {}

/** Closes the popover; focus returns to the trigger. */
export function PopoverClose({ onClick, ...props }: PopoverClosePrimitiveProps) {
  const context = usePopoverContext('PopoverClose');
  return (
    <Primitive.button
      {...(props.asChild ? {} : { type: 'button' as const })}
      {...props}
      onClick={composeEventHandlers(onClick, () => context.onOpenChange(false))}
    />
  );
}

/* ---------------------------------------------------------------------------------------------- Arrow */

export interface PopoverArrowPrimitiveProps extends PopperArrowProps {}

/** An arrow pointing at the anchor. Render inside `PopoverContent`. */
export function PopoverArrow(props: PopoverArrowPrimitiveProps) {
  return <PopperArrow {...props} />;
}

function getState(open: boolean): 'open' | 'closed' {
  return open ? 'open' : 'closed';
}
