'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

import { composeEventHandlers } from '../../utils/compose-event-handlers.ts';
import { useComposedRefs } from '../../utils/compose-refs.ts';
import { shared } from '../../utils/shared.ts';
import { focusElement, getTabbables } from '../../utils/tabbable.ts';
import { useCallbackRef } from '../../utils/use-callback-ref.ts';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

/** Cancelable event passed to auto-focus callbacks. */
export interface FocusScopeAutoFocusEvent {
  defaultPrevented: boolean;
  preventDefault(): void;
}

function createAutoFocusEvent(): FocusScopeAutoFocusEvent {
  return {
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
  };
}

interface ScopeEntry {
  paused: boolean;
}

/** Only the most recently mounted trapped scope is active; the ones below it pause. */
const scopeStack = shared('focus-scopes.v1', (): ScopeEntry[] => []);

function activate(scope: ScopeEntry) {
  const top = scopeStack.at(-1);
  if (top && top !== scope) top.paused = true;
  scopeStack.push(scope);
  scope.paused = false;
}

function deactivate(scope: ScopeEntry) {
  const index = scopeStack.indexOf(scope);
  if (index !== -1) scopeStack.splice(index, 1);
  const top = scopeStack.at(-1);
  if (top) top.paused = false;
}

export interface FocusScopeProps extends PrimitiveProps<'div'> {
  /** Keep focus inside: Tab cycles and focus cannot leave with the mouse or programmatically. */
  trapped?: boolean | undefined;
  /** Tab from the last tabbable goes to the first, Shift+Tab from the first to the last. */
  loop?: boolean | undefined;
  /** Called before focus moves in on mount. `preventDefault()` to handle it yourself. */
  onMountAutoFocus?: ((event: FocusScopeAutoFocusEvent) => void) | undefined;
  /** Called before focus is restored on unmount. `preventDefault()` to handle it yourself. */
  onUnmountAutoFocus?: ((event: FocusScopeAutoFocusEvent) => void) | undefined;
}

/**
 * Manages focus inside a region: moves focus in on mount, optionally traps and loops it, and restores it to the
 * previously focused element on unmount.
 */
export function FocusScope({
  trapped = false,
  loop = false,
  onMountAutoFocus,
  onUnmountAutoFocus,
  ref,
  onKeyDown,
  ...props
}: FocusScopeProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const composedRef = useComposedRefs(ref, setContainer);
  const lastFocused = useRef<HTMLElement | null>(null);
  const scope = useRef<ScopeEntry>({ paused: false }).current;
  const handleMountAutoFocus = useCallbackRef(onMountAutoFocus);
  const handleUnmountAutoFocus = useCallbackRef(onUnmountAutoFocus);

  // Trap: pull focus back when it escapes.
  useEffect(() => {
    if (!trapped || !container) return;
    const onFocusIn = (event: FocusEvent) => {
      if (scope.paused) return;
      const target = event.target;
      if (target instanceof HTMLElement && container.contains(target)) lastFocused.current = target;
      else focusElement(lastFocused.current ?? getTabbables(container)[0] ?? container);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (scope.paused) return;
      const next = event.relatedTarget;
      // relatedTarget null: focus went to the body (element removed or click on nothing). Keep it inside.
      if (!(next instanceof Node)) return;
      if (!container.contains(next)) focusElement(lastFocused.current ?? container);
    };
    // Focus lost because the focused element was removed from the DOM.
    const observer = new MutationObserver(() => {
      if (!scope.paused && document.activeElement === document.body) focusElement(container);
    });
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    observer.observe(container, { childList: true, subtree: true });
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      observer.disconnect();
    };
  }, [trapped, container, scope]);

  // Auto focus on mount, restore on unmount.
  useEffect(() => {
    if (!container) return;
    activate(scope);
    const active = document.activeElement;
    const previouslyFocused = active instanceof HTMLElement ? active : null;
    if (!container.contains(previouslyFocused)) {
      const event = createAutoFocusEvent();
      handleMountAutoFocus(event);
      if (!event.defaultPrevented) {
        const first = getTabbables(container)[0];
        if (!focusElement(first, { select: true })) focusElement(container);
      }
    }
    return () => {
      deactivate(scope);
      // Restore after React finishes unmounting so the target is focusable again.
      setTimeout(() => {
        const event = createAutoFocusEvent();
        handleUnmountAutoFocus(event);
        if (event.defaultPrevented) return;
        if (previouslyFocused?.isConnected) focusElement(previouslyFocused);
        // The element is gone. Whoever removed it may have focused its replacement (Feed does): leave that focus be.
        else if (!document.activeElement || document.activeElement === document.body) focusElement(document.body);
      }, 0);
    };
  }, [container, scope, handleMountAutoFocus, handleUnmountAutoFocus]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((!loop && !trapped) || scope.paused) return;
    if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
    const tabbables = getTabbables(event.currentTarget);
    const first = tabbables[0];
    const last = tabbables.at(-1);
    const focused = document.activeElement;
    if (!first || !last) {
      if (focused === event.currentTarget) event.preventDefault();
      return;
    }
    if (!event.shiftKey && focused === last) {
      event.preventDefault();
      if (loop) focusElement(first, { select: true });
    } else if (event.shiftKey && (focused === first || focused === event.currentTarget)) {
      event.preventDefault();
      if (loop) focusElement(last, { select: true });
    }
  };

  return (
    <Primitive.div
      tabIndex={-1}
      {...props}
      ref={composedRef}
      onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
    />
  );
}
