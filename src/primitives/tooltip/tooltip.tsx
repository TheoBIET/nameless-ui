'use client';

import {
  cloneElement,
  createContext as createReactContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';

import { composeEventHandlers } from '../../utils/compose-event-handlers.ts';
import { useComposedRefs } from '../../utils/compose-refs.ts';
import { createContext } from '../../utils/create-context.ts';
import { useControllableState } from '../../utils/use-controllable-state.ts';
import { DismissableLayer, type DismissEvent } from '../dismissable-layer/dismissable-layer.tsx';
import {
  Popper,
  PopperAnchor,
  PopperArrow,
  PopperContent,
  type PopperArrowProps,
  type PopperContentProps,
} from '../popper/popper.tsx';
import { Portal } from '../portal/portal.tsx';
import { Presence } from '../presence/presence.tsx';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';
import { VisuallyHidden } from '../visually-hidden/visually-hidden.tsx';

/** Dispatched on `document` when a tooltip opens, so any other open tooltip closes. */
const TOOLTIP_OPEN = 'nt-tooltip.open';

/* ---------------------------------------------------------------------------------------------- Provider */

interface ProviderContext {
  delayDuration: number;
  disableHoverableContent: boolean;
  /** True when the next tooltip must wait for the delay; false right after one closed (skip delay). */
  isOpenDelayedRef: RefObject<boolean>;
  /** True while the pointer travels from a trigger to its content: other triggers must not open. */
  isPointerInTransitRef: RefObject<boolean>;
  onOpen: () => void;
  onClose: () => void;
}

const ProviderContextValue = createReactContext<ProviderContext | null>(null);

export interface TooltipProviderPrimitiveProps {
  children?: ReactNode;
  /** Hover time before a tooltip opens, in ms. */
  delayDuration?: number | undefined;
  /** After a tooltip closes, how long moving onto another trigger opens it instantly, in ms. */
  skipDelayDuration?: number | undefined;
  /** Close as soon as the pointer leaves the trigger instead of letting it move onto the content. */
  disableHoverableContent?: boolean | undefined;
}

/**
 * Shares delays between tooltips: once one is open, moving to the next trigger opens it without waiting. Optional:
 * a `TooltipRoot` outside any provider gets its own.
 */
export function TooltipProvider({
  children,
  delayDuration = 600,
  skipDelayDuration = 300,
  disableHoverableContent = false,
}: TooltipProviderPrimitiveProps) {
  const isOpenDelayedRef = useRef(true);
  const isPointerInTransitRef = useRef(false);
  const skipTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(skipTimer.current), []);

  const value = useMemo<ProviderContext>(
    () => ({
      delayDuration,
      disableHoverableContent,
      isOpenDelayedRef,
      isPointerInTransitRef,
      onOpen: () => {
        clearTimeout(skipTimer.current);
        isOpenDelayedRef.current = false;
      },
      onClose: () => {
        clearTimeout(skipTimer.current);
        skipTimer.current = setTimeout(() => {
          isOpenDelayedRef.current = true;
        }, skipDelayDuration);
      },
    }),
    [delayDuration, skipDelayDuration, disableHoverableContent],
  );

  return <ProviderContextValue value={value}>{children}</ProviderContextValue>;
}

/* ---------------------------------------------------------------------------------------------- Root */

type TooltipState = 'closed' | 'delayed-open' | 'instant-open';

interface TooltipContext {
  contentId: string;
  open: boolean;
  state: TooltipState;
  trigger: HTMLElement | null;
  onTriggerChange: (node: HTMLElement | null) => void;
  onTriggerEnter: () => void;
  onTriggerLeave: () => void;
  onOpen: () => void;
  onClose: () => void;
  disableHoverableContent: boolean;
  isPointerInTransitRef: RefObject<boolean>;
}

const [TooltipContextProvider, useTooltipContext] = createContext<TooltipContext>('Tooltip');

export interface TooltipRootPrimitiveProps {
  children?: ReactNode;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Overrides the provider's hover delay for this tooltip, in ms. */
  delayDuration?: number | undefined;
  /** Overrides the provider: close as soon as the pointer leaves the trigger. */
  disableHoverableContent?: boolean | undefined;
}

/** A short description shown when the trigger is hovered or focused (WAI-ARIA Tooltip pattern). */
export function TooltipRoot(props: TooltipRootPrimitiveProps) {
  const provider = useContext(ProviderContextValue);
  if (provider) return <TooltipRootImpl {...props} provider={provider} />;
  return (
    <TooltipProvider>
      <TooltipRoot {...props} />
    </TooltipProvider>
  );
}

function TooltipRootImpl({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  delayDuration: delayProp,
  disableHoverableContent: disableHoverableProp,
  provider,
}: TooltipRootPrimitiveProps & { provider: ProviderContext }) {
  const contentId = useId();
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const wasOpenDelayed = useRef(false);
  const delayDuration = delayProp ?? provider.delayDuration;
  const disableHoverableContent = disableHoverableProp ?? provider.disableHoverableContent;

  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: (next: boolean) => {
      if (next) {
        provider.onOpen();
        // Every other open tooltip closes; the detail lets a force-mounted content ignore its own event.
        document.dispatchEvent(new CustomEvent(TOOLTIP_OPEN, { detail: contentId }));
      } else {
        provider.onClose();
      }
      onOpenChange?.(next);
    },
  });

  useEffect(() => () => clearTimeout(openTimer.current), []);

  const onOpen = useCallback(() => {
    clearTimeout(openTimer.current);
    wasOpenDelayed.current = false;
    setOpen(true);
  }, [setOpen]);

  const onClose = useCallback(() => {
    clearTimeout(openTimer.current);
    setOpen(false);
  }, [setOpen]);

  const onDelayedOpen = useCallback(() => {
    clearTimeout(openTimer.current);
    openTimer.current = setTimeout(() => {
      wasOpenDelayed.current = true;
      setOpen(true);
    }, delayDuration);
  }, [delayDuration, setOpen]);

  let state: TooltipState = 'closed';
  if (open) state = wasOpenDelayed.current ? 'delayed-open' : 'instant-open';

  const context: TooltipContext = {
    contentId,
    open,
    state,
    trigger,
    onTriggerChange: setTrigger,
    onTriggerEnter: () => {
      if (provider.isOpenDelayedRef.current) onDelayedOpen();
      else onOpen();
    },
    onTriggerLeave: () => {
      // With hoverable content, the content decides (grace area); otherwise leaving closes.
      if (disableHoverableContent) onClose();
      else clearTimeout(openTimer.current);
    },
    onOpen,
    onClose,
    disableHoverableContent,
    isPointerInTransitRef: provider.isPointerInTransitRef,
  };

  return (
    <Popper>
      <TooltipContextProvider value={context}>{children}</TooltipContextProvider>
    </Popper>
  );
}

/* ---------------------------------------------------------------------------------------------- Trigger */

export interface TooltipTriggerPrimitiveProps extends PrimitiveProps<'button'> {}

/**
 * The element the tooltip describes. Opens after the delay on hover and immediately on keyboard focus; closes on
 * blur, click, pointer down and Escape. Touch never opens it.
 */
export function TooltipTrigger({
  ref,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  onFocus,
  onBlur,
  onClick,
  ...props
}: TooltipTriggerPrimitiveProps) {
  const context = useTooltipContext('TooltipTrigger');
  const composedRef = useComposedRefs(ref, context.onTriggerChange);
  const isPointerDown = useRef(false);
  const hasPointerMoveOpened = useRef(false);
  const handlePointerUp = useCallback(() => {
    isPointerDown.current = false;
  }, []);

  useEffect(() => () => document.removeEventListener('pointerup', handlePointerUp), [handlePointerUp]);

  // With asChild the child's own aria-describedby would win the prop merge: combine both onto the child.
  const child =
    props.asChild && isValidElement<{ 'aria-describedby'?: string }>(props.children) ? props.children : null;
  const describedBy =
    [props['aria-describedby'], child?.props['aria-describedby'], context.open ? context.contentId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <PopperAnchor asChild>
      <Primitive.button
        {...(props.asChild ? {} : { type: 'button' as const })}
        data-state={context.state}
        {...props}
        // Only while open: a closed tooltip must not leave a dangling reference.
        aria-describedby={describedBy}
        ref={composedRef}
        onPointerMove={composeEventHandlers(onPointerMove, (event) => {
          // Touch "hover" is emulated by a press: never open from it.
          if (event.pointerType === 'touch') return;
          if (!hasPointerMoveOpened.current && !context.isPointerInTransitRef.current) {
            context.onTriggerEnter();
            hasPointerMoveOpened.current = true;
          }
        })}
        onPointerLeave={composeEventHandlers(onPointerLeave, () => {
          context.onTriggerLeave();
          hasPointerMoveOpened.current = false;
        })}
        onPointerDown={composeEventHandlers(onPointerDown, () => {
          if (context.open) context.onClose();
          isPointerDown.current = true;
          document.addEventListener('pointerup', handlePointerUp, { once: true });
        })}
        onFocus={composeEventHandlers(onFocus, () => {
          // Focus that comes from a press (mouse or touch) is not keyboard focus.
          if (!isPointerDown.current) context.onOpen();
        })}
        onBlur={composeEventHandlers(onBlur, context.onClose)}
        onClick={composeEventHandlers(onClick, context.onClose)}
      >
        {child ? cloneElement(child, { 'aria-describedby': describedBy }) : props.children}
      </Primitive.button>
    </PopperAnchor>
  );
}

/* ---------------------------------------------------------------------------------------------- Portal */

const PortalContext = createReactContext<{ forceMount?: boolean | undefined }>({});

export interface TooltipPortalPrimitiveProps {
  children?: ReactNode;
  /** Where to render. Defaults to `document.body`. */
  container?: Element | DocumentFragment | null | undefined;
  /** Keep the content mounted while closed (passed down to `TooltipContent`). */
  forceMount?: boolean | undefined;
}

/** Renders the content into `document.body` (or `container`), above clipping and stacking contexts. */
export function TooltipPortal({ children, container, forceMount }: TooltipPortalPrimitiveProps) {
  return (
    <PortalContext value={{ forceMount }}>
      <Portal container={container}>{children}</Portal>
    </PortalContext>
  );
}

/* ---------------------------------------------------------------------------------------------- Content */

export interface TooltipContentPrimitiveProps extends PopperContentProps {
  /** Keep mounted while closed, e.g. to animate with a JavaScript library. */
  forceMount?: boolean | undefined;
  /**
   * Text announced instead of the visible content (which stays the visual tooltip). Use it when the content is not
   * plain text, e.g. a keyboard shortcut rendered with icons.
   */
  'aria-label'?: string | undefined;
  onEscapeKeyDown?: ((event: DismissEvent<KeyboardEvent>) => void) | undefined;
  onPointerDownOutside?: ((event: DismissEvent<PointerEvent>) => void) | undefined;
}

/** The tooltip itself (`role="tooltip"`), positioned next to the trigger. Not focusable, never interactive. */
export function TooltipContent({ forceMount, side = 'top', ...props }: TooltipContentPrimitiveProps) {
  const portal = useContext(PortalContext);
  const context = useTooltipContext('TooltipContent');
  return (
    <Presence present={(forceMount ?? portal.forceMount) || context.open}>
      {context.disableHoverableContent ? (
        <TooltipContentImpl side={side} {...props} />
      ) : (
        <TooltipContentHoverable side={side} {...props} />
      )}
    </Presence>
  );
}

type ContentImplProps = Omit<TooltipContentPrimitiveProps, 'forceMount'>;

function TooltipContentHoverable({ ref, ...props }: ContentImplProps) {
  const context = useTooltipContext('TooltipContent');
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const composedRef = useComposedRefs(ref, setContent);
  const [graceArea, setGraceArea] = useState<Polygon | null>(null);
  const { trigger, onClose, isPointerInTransitRef } = context;

  const removeGraceArea = useCallback(() => {
    setGraceArea(null);
    isPointerInTransitRef.current = false;
  }, [isPointerInTransitRef]);

  const createGraceArea = useCallback(
    (event: PointerEvent, hoverTarget: HTMLElement) => {
      const from = event.currentTarget;
      if (!(from instanceof HTMLElement)) return;
      const exitPoint = { x: event.clientX, y: event.clientY };
      const exitSide = getExitSide(exitPoint, from.getBoundingClientRect());
      const area = getHull([...getPaddedExitPoints(exitPoint, exitSide), ...getRectPoints(hoverTarget)]);
      setGraceArea(area);
      isPointerInTransitRef.current = true;
    },
    [isPointerInTransitRef],
  );

  useEffect(() => removeGraceArea, [removeGraceArea]);

  useEffect(() => {
    if (!trigger || !content) return;
    const onTriggerLeave = (event: PointerEvent) => createGraceArea(event, content);
    const onContentLeave = (event: PointerEvent) => createGraceArea(event, trigger);
    trigger.addEventListener('pointerleave', onTriggerLeave);
    content.addEventListener('pointerleave', onContentLeave);
    return () => {
      trigger.removeEventListener('pointerleave', onTriggerLeave);
      content.removeEventListener('pointerleave', onContentLeave);
    };
  }, [trigger, content, createGraceArea]);

  useEffect(() => {
    if (!graceArea) return;
    const onPointerMove = (event: PointerEvent) => {
      const target = event.target;
      const entered = target instanceof Node && (trigger?.contains(target) || content?.contains(target));
      if (entered) removeGraceArea();
      else if (!isPointInPolygon({ x: event.clientX, y: event.clientY }, graceArea)) {
        removeGraceArea();
        onClose();
      }
    };
    document.addEventListener('pointermove', onPointerMove);
    return () => document.removeEventListener('pointermove', onPointerMove);
  }, [graceArea, trigger, content, onClose, removeGraceArea]);

  return <TooltipContentImpl {...props} ref={composedRef} />;
}

function TooltipContentImpl({
  onEscapeKeyDown,
  onPointerDownOutside,
  'aria-label': ariaLabel,
  children,
  ...props
}: ContentImplProps) {
  const context = useTooltipContext('TooltipContent');
  const { onClose, trigger, contentId } = context;

  // Another tooltip opening closes this one.
  useEffect(() => {
    const onOtherOpen = (event: Event) => {
      if (!(event instanceof CustomEvent) || event.detail !== contentId) onClose();
    };
    document.addEventListener(TOOLTIP_OPEN, onOtherOpen);
    return () => document.removeEventListener(TOOLTIP_OPEN, onOtherOpen);
  }, [onClose, contentId]);

  // The trigger scrolling away would leave the tooltip floating over unrelated content.
  useEffect(() => {
    if (!trigger) return;
    const onScroll = (event: Event) => {
      if (event.target instanceof Node && event.target.contains(trigger)) onClose();
    };
    window.addEventListener('scroll', onScroll, { capture: true });
    return () => window.removeEventListener('scroll', onScroll, { capture: true });
  }, [trigger, onClose]);

  return (
    <DismissableLayer
      asChild
      onEscapeKeyDown={onEscapeKeyDown}
      onPointerDownOutside={onPointerDownOutside}
      // Focus moving elsewhere already closes it through the trigger's blur.
      onFocusOutside={(event) => event.preventDefault()}
      onDismiss={onClose}
    >
      <PopperContent data-state={context.state} {...props} role="tooltip" id={contentId} aria-label={ariaLabel}>
        {ariaLabel ? (
          <>
            {/* The description is computed from text, not from aria-label, by some engines: provide both. */}
            <VisuallyHidden>{ariaLabel}</VisuallyHidden>
            <span aria-hidden="true" style={{ display: 'contents' }}>
              {children}
            </span>
          </>
        ) : (
          children
        )}
      </PopperContent>
    </DismissableLayer>
  );
}

/* ---------------------------------------------------------------------------------------------- Arrow */

export interface TooltipArrowPrimitiveProps extends PopperArrowProps {}

/** An arrow pointing at the trigger. Render inside `TooltipContent`. */
export function TooltipArrow(props: TooltipArrowPrimitiveProps) {
  return <PopperArrow {...props} />;
}

/* ---------------------------------------------------------------------------------------------- Grace area */

interface Point {
  x: number;
  y: number;
}
type Polygon = Point[];
type ExitSide = 'top' | 'right' | 'bottom' | 'left';

function getExitSide(point: Point, rect: DOMRect): ExitSide {
  const distances: Array<[ExitSide, number]> = [
    ['top', Math.abs(rect.top - point.y)],
    ['bottom', Math.abs(rect.bottom - point.y)],
    ['right', Math.abs(rect.right - point.x)],
    ['left', Math.abs(rect.left - point.x)],
  ];
  return distances.reduce((closest, entry) => (entry[1] < closest[1] ? entry : closest))[0];
}

/** Two points just behind the exit point, so the pointer has a little slack when it starts moving. */
function getPaddedExitPoints(exit: Point, side: ExitSide, padding = 5): Point[] {
  if (side === 'top' || side === 'bottom') {
    const y = side === 'top' ? exit.y + padding : exit.y - padding;
    return [
      { x: exit.x - padding, y },
      { x: exit.x + padding, y },
    ];
  }
  const x = side === 'left' ? exit.x + padding : exit.x - padding;
  return [
    { x, y: exit.y - padding },
    { x, y: exit.y + padding },
  ];
}

function getRectPoints(element: Element): Point[] {
  const { top, right, bottom, left } = element.getBoundingClientRect();
  return [
    { x: left, y: top },
    { x: right, y: top },
    { x: right, y: bottom },
    { x: left, y: bottom },
  ];
}

/** Ray casting. */
function isPointInPolygon(point: Point, polygon: Polygon): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if (!a || !b) continue;
    const crosses = a.y > point.y !== b.y > point.y && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x;
    if (crosses) inside = !inside;
  }
  return inside;
}

/** Convex hull (Andrew's monotone chain): the smallest polygon around the exit point and the target. */
function getHull(points: Point[]): Polygon {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (sorted.length <= 1) return sorted;
  const cross = (o: Point, a: Point, b: Point) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const half = (input: Point[]) => {
    const hull: Point[] = [];
    for (const point of input) {
      while (hull.length >= 2) {
        const a = hull.at(-2);
        const b = hull.at(-1);
        if (!a || !b || cross(a, b, point) > 0) break;
        hull.pop();
      }
      hull.push(point);
    }
    hull.pop();
    return hull;
  };
  return [...half(sorted), ...half([...sorted].reverse())];
}
