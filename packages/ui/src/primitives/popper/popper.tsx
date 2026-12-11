'use client';

import {
  arrow as arrowMiddleware,
  autoUpdate,
  computePosition,
  flip,
  hide,
  limitShift,
  offset,
  shift,
  size,
  type Boundary,
  type Middleware,
  type Placement,
} from '@floating-ui/dom';
import { useState, type CSSProperties, type ReactNode } from 'react';

import { useComposedRefs } from '../../utils/compose-refs.ts';
import { createContext } from '../../utils/create-context.ts';
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

export type Side = 'top' | 'right' | 'bottom' | 'left';
export type Align = 'start' | 'center' | 'end';

/** Anything with a bounding box: an element, or a virtual anchor such as a cursor position. */
export interface Measurable {
  getBoundingClientRect(): DOMRect;
}

/* ---------------------------------------------------------------------------------------------- Root */

interface PopperRootContext {
  anchor: Measurable | null;
  setAnchor: (anchor: Measurable | null) => void;
}

const [PopperRootProvider, usePopperRootContext] = createContext<PopperRootContext>('Popper');

/** Shares the anchor between `PopperAnchor` and `PopperContent`. */
export function Popper({ children }: { children?: ReactNode }) {
  const [anchor, setAnchor] = useState<Measurable | null>(null);
  return <PopperRootProvider value={{ anchor, setAnchor }}>{children}</PopperRootProvider>;
}

/* ---------------------------------------------------------------------------------------------- Anchor */

export interface PopperAnchorProps extends PrimitiveProps<'div'> {
  /** Position against this instead of the rendered element (e.g. a selection or the pointer). */
  virtualRef?: { current: Measurable | null } | undefined;
}

export function PopperAnchor({ virtualRef, ref, ...props }: PopperAnchorProps) {
  const context = usePopperRootContext('PopperAnchor');
  const composedRef = useComposedRefs<HTMLDivElement>(ref, (node) => {
    if (!virtualRef) context.setAnchor(node);
  });
  useIsomorphicLayoutEffect(() => {
    if (virtualRef?.current) context.setAnchor(virtualRef.current);
  });
  return virtualRef ? null : <Primitive.div {...props} ref={composedRef} />;
}

/* ---------------------------------------------------------------------------------------------- Content */

interface PopperContentContext {
  placedSide: Side;
  setArrow: (node: HTMLElement | null) => void;
  arrowX: number | undefined;
  arrowY: number | undefined;
  shouldHideArrow: boolean;
}

const [PopperContentProvider, usePopperContentContext] = createContext<PopperContentContext>('PopperContent');

export interface PopperContentProps extends PrimitiveProps<'div'> {
  side?: Side | undefined;
  /** Distance from the anchor, in px. */
  sideOffset?: number | undefined;
  align?: Align | undefined;
  alignOffset?: number | undefined;
  /** Flip and shift to stay in view. */
  avoidCollisions?: boolean | undefined;
  collisionPadding?: number | undefined;
  collisionBoundary?: Element | Element[] | undefined;
  /** `partial` lets the content leave the viewport once the anchor does; `always` keeps it in. */
  sticky?: 'partial' | 'always' | undefined;
  hideWhenDetached?: boolean | undefined;
  /** Minimum distance between the arrow and the content edge. */
  arrowPadding?: number | undefined;
  onPlaced?: (() => void) | undefined;
}

const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

function splitPlacement(placement: Placement): [Side, Align] {
  const [side, align = 'center'] = placement.split('-') as [Side, Align | undefined];
  return [side, align];
}

function transformOrigin(arrowWidth: number, arrowHeight: number): Middleware {
  return {
    name: 'transformOrigin',
    fn({ placement, rects, middlewareData }) {
      const [side, align] = splitPlacement(placement);
      const arrowData = middlewareData.arrow;
      const isArrowHidden = arrowData?.centerOffset !== 0;
      const noArrowAlign = { start: '0%', center: '50%', end: '100%' }[align];
      const arrowX = (arrowData?.x ?? 0) + arrowWidth / 2;
      const arrowY = (arrowData?.y ?? 0) + arrowHeight / 2;
      let x = '';
      let y = '';
      if (side === 'bottom' || side === 'top') {
        x = isArrowHidden ? noArrowAlign : `${arrowX}px`;
        y = side === 'bottom' ? `${-arrowHeight}px` : `${rects.floating.height + arrowHeight}px`;
      } else {
        x = side === 'right' ? `${-arrowHeight}px` : `${rects.floating.width + arrowHeight}px`;
        y = isArrowHidden ? noArrowAlign : `${arrowY}px`;
      }
      return { data: { x, y } };
    },
  };
}

function roundByDpr(value: number): number {
  const dpr = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
  return Math.round(value * dpr) / dpr;
}

interface Position {
  x: number;
  y: number;
  placement: Placement;
  arrowX: number | undefined;
  arrowY: number | undefined;
  arrowHidden: boolean;
  referenceHidden: boolean;
  origin: { x: string; y: string };
}

/**
 * Positions floating content next to its anchor with `@floating-ui/dom` (the library's only third-party runtime
 * dependency, kept behind this primitive). Exposes `data-side` / `data-align` and CSS variables:
 * `--nt-popper-transform-origin`, `--nt-popper-available-width|height`, `--nt-popper-anchor-width|height`.
 */
export function PopperContent({
  side = 'bottom',
  sideOffset = 0,
  align = 'center',
  alignOffset = 0,
  avoidCollisions = true,
  collisionPadding = 8,
  collisionBoundary,
  sticky = 'partial',
  hideWhenDetached = false,
  arrowPadding = 0,
  onPlaced,
  ref,
  style,
  ...props
}: PopperContentProps) {
  const { anchor } = usePopperRootContext('PopperContent');
  const [floating, setFloating] = useState<HTMLDivElement | null>(null);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const [arrow, setArrow] = useState<HTMLElement | null>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const [zIndex, setZIndex] = useState<string>();
  const composedRef = useComposedRefs(ref, setContent);

  const arrowWidth = arrow?.offsetWidth ?? 0;
  const arrowHeight = arrow?.offsetHeight ?? 0;
  const placement: Placement = align === 'center' ? side : `${side}-${align}`;

  useIsomorphicLayoutEffect(() => {
    if (content) setZIndex(getComputedStyle(content).zIndex);
  }, [content]);

  useIsomorphicLayoutEffect(() => {
    if (!anchor || !floating) return;
    const boundary: Boundary = collisionBoundary ?? 'clippingAncestors';
    const detect = { padding: collisionPadding, boundary };
    const middleware: Middleware[] = [
      offset({ mainAxis: sideOffset + arrowHeight, alignmentAxis: alignOffset }),
      ...(avoidCollisions
        ? [
            shift({
              mainAxis: true,
              crossAxis: false,
              limiter: sticky === 'partial' ? limitShift() : undefined,
              ...detect,
            }),
            flip(detect),
          ]
        : []),
      size({
        ...detect,
        apply({ availableWidth, availableHeight, rects, elements }) {
          const target = elements.floating.style;
          target.setProperty('--nt-popper-available-width', `${availableWidth}px`);
          target.setProperty('--nt-popper-available-height', `${availableHeight}px`);
          target.setProperty('--nt-popper-anchor-width', `${rects.reference.width}px`);
          target.setProperty('--nt-popper-anchor-height', `${rects.reference.height}px`);
        },
      }),
      ...(arrow ? [arrowMiddleware({ element: arrow, padding: arrowPadding })] : []),
      transformOrigin(arrowWidth, arrowHeight),
      ...(hideWhenDetached ? [hide({ strategy: 'referenceHidden', ...detect })] : []),
    ];

    let active = true;
    const update = () => {
      void computePosition(anchor, floating, { strategy: 'fixed', placement, middleware }).then((result) => {
        if (!active) return;
        const data = result.middlewareData;
        setPosition({
          x: roundByDpr(result.x),
          y: roundByDpr(result.y),
          placement: result.placement,
          arrowX: data.arrow?.x,
          arrowY: data.arrow?.y,
          arrowHidden: data.arrow?.centerOffset !== 0,
          referenceHidden: Boolean(data.hide?.referenceHidden),
          origin: (data.transformOrigin as { x: string; y: string } | undefined) ?? { x: '50%', y: '50%' },
        });
      });
    };
    const stop = autoUpdate(anchor, floating, update, { animationFrame: false });
    return () => {
      active = false;
      stop();
    };
  }, [
    anchor,
    floating,
    placement,
    sideOffset,
    alignOffset,
    avoidCollisions,
    collisionPadding,
    collisionBoundary,
    sticky,
    hideWhenDetached,
    arrow,
    arrowPadding,
    arrowWidth,
    arrowHeight,
  ]);

  const isPositioned = position !== null;
  useIsomorphicLayoutEffect(() => {
    if (isPositioned) onPlaced?.();
  }, [isPositioned]);

  const [placedSide, placedAlign] = position ? splitPlacement(position.placement) : [side, align];

  return (
    <div
      ref={setFloating}
      data-nt-popper-content-wrapper=""
      style={
        {
          position: 'fixed',
          left: 0,
          top: 0,
          // Off-screen until measured so the first frame never flashes at the wrong place.
          transform: isPositioned ? `translate(${position.x}px, ${position.y}px)` : 'translate(0, -200%)',
          minWidth: 'max-content',
          zIndex,
          '--nt-popper-transform-origin': position ? `${position.origin.x} ${position.origin.y}` : undefined,
          ...(position?.referenceHidden ? { visibility: 'hidden', pointerEvents: 'none' } : {}),
        } as CSSProperties
      }
      dir={props.dir}
    >
      <PopperContentProvider
        value={{
          placedSide,
          setArrow,
          arrowX: position?.arrowX,
          arrowY: position?.arrowY,
          shouldHideArrow: position?.arrowHidden ?? true,
        }}
      >
        <Primitive.div
          data-side={placedSide}
          data-align={placedAlign}
          {...props}
          ref={composedRef}
          style={{ ...style, ...(isPositioned ? {} : { animation: 'none' }) }}
        />
      </PopperContentProvider>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------- Arrow */

export interface PopperArrowProps extends PrimitiveProps<'svg'> {
  width?: number | undefined;
  height?: number | undefined;
}

export function PopperArrow({ width = 10, height = 5, ref, ...props }: PopperArrowProps) {
  const context = usePopperContentContext('PopperArrow');
  const baseSide = OPPOSITE[context.placedSide];
  // The svg points down: on top it must sit below the content edge, not over the content.
  const rotation = {
    top: 'translateY(100%)',
    right: 'translateY(50%) rotate(90deg) translateX(-50%)',
    bottom: 'rotate(180deg)',
    left: 'translateY(50%) rotate(-90deg) translateX(50%)',
  }[context.placedSide];
  return (
    <span
      ref={context.setArrow}
      style={{
        position: 'absolute',
        left: context.arrowX,
        top: context.arrowY,
        [baseSide]: 0,
        transformOrigin: { top: '', right: '0 0', bottom: 'center 0', left: '100% 0' }[context.placedSide],
        transform: rotation,
        visibility: context.shouldHideArrow ? 'hidden' : undefined,
        lineHeight: 0,
      }}
    >
      <Primitive.svg
        width={width}
        height={height}
        viewBox="0 0 30 10"
        preserveAspectRatio="none"
        aria-hidden="true"
        {...props}
        ref={ref}
        style={{ display: 'block', ...props.style }}
      >
        {props.asChild ? props.children : <polygon points="0,0 30,0 15,10" />}
      </Primitive.svg>
    </span>
  );
}
