'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { composeEventHandlers } from '../../utils/compose-event-handlers.ts';
import { useComposedRefs } from '../../utils/compose-refs.ts';
import { createContext } from '../../utils/create-context.ts';
import { useCallbackRef } from '../../utils/use-callback-ref.ts';
import { useControllableState } from '../../utils/use-controllable-state.ts';
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';
import { usePresence } from '../presence/presence.tsx';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

interface CollapsibleContext {
  contentId: string;
  open: boolean;
  disabled: boolean;
  onOpenChange: (open: boolean) => void;
}

const [CollapsibleProvider, useCollapsibleContext] = createContext<CollapsibleContext>('Collapsible');

const stateOf = (open: boolean): 'open' | 'closed' => (open ? 'open' : 'closed');

/* ---------------------------------------------------------------------------------------------- Root */

export interface CollapsibleRootPrimitiveProps extends PrimitiveProps<'div'> {
  /** Whether the content is shown (controlled). */
  open?: boolean | undefined;
  /** Whether the content is shown initially (uncontrolled). */
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** The trigger no longer toggles the content, and find-in-page no longer opens it. */
  disabled?: boolean | undefined;
}

/** A section a button shows and hides (WAI-ARIA Disclosure pattern). */
export function CollapsibleRoot({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  ...props
}: CollapsibleRootPrimitiveProps) {
  const contentId = useId();
  const [open, setOpen] = useControllableState({ prop: openProp, defaultProp: defaultOpen, onChange: onOpenChange });

  return (
    <CollapsibleProvider value={{ contentId, open, disabled, onOpenChange: setOpen }}>
      <Primitive.div {...props} data-state={stateOf(open)} data-disabled={disabled ? '' : undefined} />
    </CollapsibleProvider>
  );
}

/* ---------------------------------------------------------------------------------------------- Trigger */

export interface CollapsibleTriggerPrimitiveProps extends PrimitiveProps<'button'> {}

/** The button that shows and hides the content. `aria-expanded` and `aria-controls` are managed. */
export function CollapsibleTrigger({ disabled: disabledProp, onClick, ...props }: CollapsibleTriggerPrimitiveProps) {
  const context = useCollapsibleContext('CollapsibleTrigger');
  const disabled = context.disabled || disabledProp === true;

  return (
    <Primitive.button
      type="button"
      {...props}
      aria-expanded={context.open}
      aria-controls={context.contentId}
      data-state={stateOf(context.open)}
      data-disabled={disabled ? '' : undefined}
      disabled={disabled}
      onClick={composeEventHandlers(onClick, () => {
        // `asChild` may render an element the native `disabled` attribute does not stop.
        if (!disabled) context.onOpenChange(!context.open);
      })}
    />
  );
}

/* ---------------------------------------------------------------------------------------------- Content */

export interface CollapsibleContentPrimitiveProps extends PrimitiveProps<'div'> {
  /**
   * Unmount the children while closed, for content that is expensive to keep. Their state is lost, and the browser's
   * find-in-page no longer finds them.
   */
  unmountOnClose?: boolean | undefined;
}

/**
 * The collapsible section. Like a native `<details>`, it keeps its children in the DOM while closed, and browsers that
 * support `hidden="until-found"` open it when find-in-page or a link to a fragment lands inside.
 *
 * To animate the height, key CSS `@keyframes` on `data-state`: make the content a grid, animate `grid-template-rows`
 * between `0fr` and `1fr`, and give its child `min-height: 0; overflow: hidden`. The closing animation is awaited
 * before hiding. Skip both under `data-instant`, set when the content did not open or close on a user's toggle (first
 * render, find-in-page).
 */
export function CollapsibleContent({
  unmountOnClose = false,
  ref,
  children,
  ...props
}: CollapsibleContentPrimitiveProps) {
  const { contentId, open, disabled, onOpenChange } = useCollapsibleContext('CollapsibleContent');
  const { isPresent, ref: presenceRef } = usePresence(open);
  const nodeRef = useRef<HTMLDivElement>(null);
  const composedRef = useComposedRefs(ref, presenceRef, nodeRef);

  // `open` as last rendered, and whether it got there without an animation. Updated while rendering, so the attribute
  // changes in the same commit as `data-state`.
  const [motion, setMotion] = useState({ open, instant: true });
  if (motion.open !== open) setMotion({ open, instant: false });

  const hidden = !isPresent;
  const findable = !unmountOnClose && !disabled;
  useIsomorphicLayoutEffect(() => {
    const node = nodeRef.current;
    // React only writes `hidden=""`, so the value is set here. Without support it would mean nothing to the browser,
    // and style sheets would have to tell the two apart: keep the plain attribute.
    if (hidden) node?.setAttribute('hidden', findable && 'onbeforematch' in node ? 'until-found' : '');
  }, [hidden, findable]);

  const reveal = useCallbackRef(() => {
    setMotion({ open: true, instant: true });
    onOpenChange(true);
  });
  useEffect(() => {
    const node = nodeRef.current;
    // Each hidden ancestor of the match gets its own event, and they bubble: ignore those of nested collapsibles.
    const onBeforeMatch = (event: Event) => {
      // The browser scrolls to the match right after this event: the content must be laid out by then.
      if (event.target === node) flushSync(reveal);
    };
    node?.addEventListener('beforematch', onBeforeMatch);
    return () => node?.removeEventListener('beforematch', onBeforeMatch);
  }, [reveal]);

  return (
    <Primitive.div
      {...props}
      ref={composedRef}
      id={contentId}
      hidden={hidden}
      data-state={stateOf(open)}
      data-instant={motion.instant ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
    >
      {(isPresent || !unmountOnClose) && children}
    </Primitive.div>
  );
}
