'use client';

import { useEffect, useState } from 'react';

import { useComposedRefs } from '../../utils/compose-refs.ts';
import { shared } from '../../utils/shared.ts';
import { useCallbackRef } from '../../utils/use-callback-ref.ts';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

/** Cancelable wrapper around the native event that would dismiss the layer. */
export interface DismissEvent<E extends Event = Event> {
  originalEvent: E;
  defaultPrevented: boolean;
  preventDefault(): void;
}

function createDismissEvent<E extends Event>(originalEvent: E): DismissEvent<E> {
  return {
    originalEvent,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
  };
}

interface Layer {
  node: HTMLElement;
  disableOutsidePointerEvents: boolean;
}

/** Mounted layers, bottom to top. Only the top layer reacts to Escape; outside clicks ignore layers above. */
const layers = shared('layers.v1', (): Layer[] => []);
const body = shared('body-pointer-events.v1', () => ({ original: null as string | null }));

function syncBodyPointerEvents() {
  const blocking = layers.some((layer) => layer.disableOutsidePointerEvents);
  if (blocking && body.original === null) {
    body.original = document.body.style.pointerEvents;
    document.body.style.pointerEvents = 'none';
  } else if (!blocking && body.original !== null) {
    document.body.style.pointerEvents = body.original;
    body.original = null;
  }
}

/** True when `target` is inside this layer or any layer mounted after it (nested popovers, menus…). */
function isInsideLayerOrAbove(layer: Layer, target: Node): boolean {
  const index = layers.indexOf(layer);
  return layers.slice(index).some((entry) => entry.node.contains(target));
}

export interface DismissableLayerProps extends PrimitiveProps<'div'> {
  /** Block pointer interaction outside the layer (modal behaviour). */
  disableOutsidePointerEvents?: boolean | undefined;
  onEscapeKeyDown?: ((event: DismissEvent<KeyboardEvent>) => void) | undefined;
  onPointerDownOutside?: ((event: DismissEvent<PointerEvent>) => void) | undefined;
  onFocusOutside?: ((event: DismissEvent<FocusEvent>) => void) | undefined;
  /** Called for both outside pointer and outside focus. */
  onInteractOutside?: ((event: DismissEvent<PointerEvent | FocusEvent>) => void) | undefined;
  /** Called when the layer should close, unless a handler above called `preventDefault()`. */
  onDismiss?: (() => void) | undefined;
}

/**
 * A layer that closes on Escape, outside pointer down and focus moving outside. Layers stack: nested layers close
 * one at a time, top first.
 */
export function DismissableLayer({
  disableOutsidePointerEvents = false,
  onEscapeKeyDown,
  onPointerDownOutside,
  onFocusOutside,
  onInteractOutside,
  onDismiss,
  ref,
  style,
  ...props
}: DismissableLayerProps) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const composedRef = useComposedRefs(ref, setNode);
  const handleEscape = useCallbackRef(onEscapeKeyDown);
  const handlePointerOutside = useCallbackRef(onPointerDownOutside);
  const handleFocusOutside = useCallbackRef(onFocusOutside);
  const handleInteractOutside = useCallbackRef(onInteractOutside);
  const handleDismiss = useCallbackRef(onDismiss);

  useEffect(() => {
    if (!node) return;
    const layer: Layer = { node, disableOutsidePointerEvents };
    // Effects run children first: an ancestor mounting in the same commit goes below its nested layers.
    const firstNested = layers.findIndex((entry) => node.contains(entry.node));
    if (firstNested === -1) layers.push(layer);
    else layers.splice(firstNested, 0, layer);
    syncBodyPointerEvents();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || layers.at(-1) !== layer) return;
      const dismissEvent = createDismissEvent(event);
      handleEscape(dismissEvent);
      if (!dismissEvent.defaultPrevented) {
        event.preventDefault();
        handleDismiss();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || isInsideLayerOrAbove(layer, target)) return;
      // A blocking layer above this one swallows outside clicks for the layers below it.
      const index = layers.indexOf(layer);
      if (layers.slice(index + 1).some((entry) => entry.disableOutsidePointerEvents)) return;
      const dismissEvent = createDismissEvent(event);
      handlePointerOutside(dismissEvent);
      handleInteractOutside(dismissEvent);
      if (!dismissEvent.defaultPrevented) handleDismiss();
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || isInsideLayerOrAbove(layer, target)) return;
      const dismissEvent = createDismissEvent(event);
      handleFocusOutside(dismissEvent);
      handleInteractOutside(dismissEvent);
      if (!dismissEvent.defaultPrevented) handleDismiss();
    };

    document.addEventListener('keydown', onKeyDown);
    // Registered on the next tick so the pointer down that opened the layer does not close it.
    const timer = setTimeout(() => {
      document.addEventListener('pointerdown', onPointerDown, true);
      document.addEventListener('focusin', onFocusIn);
    }, 0);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('focusin', onFocusIn);
      const index = layers.indexOf(layer);
      if (index !== -1) layers.splice(index, 1);
      syncBodyPointerEvents();
    };
  }, [
    node,
    disableOutsidePointerEvents,
    handleEscape,
    handlePointerOutside,
    handleFocusOutside,
    handleInteractOutside,
    handleDismiss,
  ]);

  // Layers stay interactive while a modal layer sets `pointer-events: none` on the body.
  return <Primitive.div {...props} ref={composedRef} style={{ pointerEvents: 'auto', ...style }} />;
}
