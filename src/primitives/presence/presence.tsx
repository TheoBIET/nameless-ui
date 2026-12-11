'use client';

import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useRef,
  useState,
  type ReactElement,
  type Ref,
} from 'react';

import { useComposedRefs } from '../../utils/compose-refs.ts';
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';

type Status = 'mounted' | 'unmountSuspended' | 'unmounted';

function hasRunningExitAnimation(node: HTMLElement): boolean {
  const style = getComputedStyle(node);
  if (!style.animationName || style.animationName === 'none') return false;
  // Reduced motion collapses durations to 0s: nothing to wait for.
  return style.animationDuration.split(',').some((duration) => Number.parseFloat(duration) > 0);
}

/**
 * Tracks whether an element should be in the DOM, keeping it mounted while its exit animation (a CSS `@keyframes`
 * animation started by `data-state="closed"`) runs.
 */
export function usePresence(present: boolean): { isPresent: boolean; ref: (node: HTMLElement | null) => void } {
  const [status, setStatus] = useState<Status>(present ? 'mounted' : 'unmounted');
  const [node, setNode] = useState<HTMLElement | null>(null);
  const prevPresent = useRef(present);

  useIsomorphicLayoutEffect(() => {
    if (prevPresent.current === present) return;
    prevPresent.current = present;
    if (present) setStatus('mounted');
    else if (node && hasRunningExitAnimation(node)) setStatus('unmountSuspended');
    else setStatus('unmounted');
  }, [present, node]);

  useIsomorphicLayoutEffect(() => {
    if (!node || status !== 'unmountSuspended') return;
    const done = (event: AnimationEvent) => {
      if (event.target === node) setStatus('unmounted');
    };
    node.addEventListener('animationend', done);
    node.addEventListener('animationcancel', done);
    return () => {
      node.removeEventListener('animationend', done);
      node.removeEventListener('animationcancel', done);
    };
  }, [node, status]);

  const ref = useCallback((el: HTMLElement | null) => setNode(el), []);
  return { isPresent: status !== 'unmounted', ref };
}

export interface PresenceProps {
  present: boolean;
  /** A single element (its ref is composed) or a render function receiving `{ present }`. */
  children: ReactElement<{ ref?: Ref<HTMLElement> }> | ((state: { present: boolean }) => ReactElement);
  /** Keep the child mounted even when not present (e.g. to animate with a JS library). */
  forceMount?: boolean | undefined;
}

export function Presence({ present, children, forceMount }: PresenceProps) {
  const presence = usePresence(present);
  const child =
    typeof children === 'function'
      ? children({ present: presence.isPresent })
      : (Children.only(children) as ReactElement<{ ref?: Ref<HTMLElement> }>);
  const childRef = isValidElement<{ ref?: Ref<HTMLElement> }>(child) ? child.props.ref : undefined;
  const ref = useComposedRefs(presence.ref, childRef);
  const shouldRender = forceMount || typeof children === 'function' || presence.isPresent;
  return shouldRender ? cloneElement(child as ReactElement<{ ref?: Ref<HTMLElement> }>, { ref }) : null;
}
