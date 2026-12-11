'use client';

import { useId, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from 'react';

import { queryCollection } from '../../utils/collection.ts';
import { composeEventHandlers } from '../../utils/compose-event-handlers.ts';
import { useComposedRefs } from '../../utils/compose-refs.ts';
import { createContext } from '../../utils/create-context.ts';
import { useDirection, type Direction } from '../../utils/direction.tsx';
import { useControllableState } from '../../utils/use-controllable-state.ts';
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

const GROUP_ATTR = 'data-nt-roving-group';
const ITEM_ATTR = 'data-nt-roving-item';
const ID_ATTR = 'data-nt-roving-id';

const itemId = (item: Element): string | null => item.getAttribute(ID_ATTR);

export type Orientation = 'horizontal' | 'vertical';

interface RovingContext {
  orientation: Orientation | undefined;
  dir: Direction;
  loop: boolean;
  currentTabStopId: string | undefined;
  onItemFocus: (id: string) => void;
}

const [RovingProvider, useRovingContext] = createContext<RovingContext>('RovingFocusGroup');

export interface RovingFocusGroupProps extends PrimitiveProps<'div'> {
  /** Which arrow keys move focus. Both pairs when undefined. */
  orientation?: Orientation | undefined;
  dir?: Direction | undefined;
  /** Wrap from the last item to the first and back. */
  loop?: boolean | undefined;
  currentTabStopId?: string | undefined;
  defaultCurrentTabStopId?: string | undefined;
  onCurrentTabStopIdChange?: ((id: string | undefined) => void) | undefined;
}

/**
 * One tab stop for a group of items, arrow keys between them (WAI-ARIA "roving tabindex"). Used by Tabs, toolbars,
 * radio groups, menus.
 */
export function RovingFocusGroup({
  orientation,
  dir,
  loop = true,
  currentTabStopId: currentProp,
  defaultCurrentTabStopId,
  onCurrentTabStopIdChange,
  ref,
  onFocus,
  ...props
}: RovingFocusGroupProps) {
  const direction = useDirection(dir);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const composedRef = useComposedRefs(ref, setNode);
  const [current, setCurrent] = useControllableState<string | undefined>({
    prop: currentProp,
    defaultProp: defaultCurrentTabStopId,
    onChange: onCurrentTabStopIdChange,
  });

  // Without a valid tab stop, the active (or first focusable) item becomes it.
  useIsomorphicLayoutEffect(() => {
    if (!node) return;
    const items = focusableItems(node);
    if (items.some((item) => itemId(item) === current)) return;
    const fallback = items.find((item) => item.hasAttribute('data-active')) ?? items[0];
    const fallbackId = fallback ? itemId(fallback) : null;
    if (fallbackId) setCurrent(fallbackId);
  });

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    // Before hydration the group itself is the tab stop; forward focus to the right item.
    if (event.target !== event.currentTarget) return;
    const items = focusableItems(event.currentTarget);
    (
      items.find((item) => itemId(item) === current) ??
      items.find((item) => item.hasAttribute('data-active')) ??
      items[0]
    )?.focus();
  };

  return (
    <RovingProvider value={{ orientation, dir: direction, loop, currentTabStopId: current, onItemFocus: setCurrent }}>
      <Primitive.div
        {...{ [GROUP_ATTR]: '' }}
        tabIndex={current === undefined ? 0 : -1}
        data-orientation={orientation}
        dir={direction}
        {...props}
        ref={composedRef}
        style={{ outline: 'none', ...props.style }}
        onFocus={composeEventHandlers(onFocus, handleFocus)}
      />
    </RovingProvider>
  );
}

function focusableItems(group: Element): HTMLElement[] {
  return queryCollection(group, ITEM_ATTR, GROUP_ATTR).filter((item) => !item.hasAttribute('data-nt-roving-skip'));
}

const KEY_TO_INTENT: Record<string, 'prev' | 'next' | 'first' | 'last'> = {
  ArrowLeft: 'prev',
  ArrowUp: 'prev',
  ArrowRight: 'next',
  ArrowDown: 'next',
  PageUp: 'first',
  Home: 'first',
  PageDown: 'last',
  End: 'last',
};

function getIntent(event: KeyboardEvent, orientation: Orientation | undefined, dir: Direction) {
  let key = event.key;
  if (dir === 'rtl' && (key === 'ArrowLeft' || key === 'ArrowRight'))
    key = key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
  if (orientation === 'vertical' && (key === 'ArrowLeft' || key === 'ArrowRight')) return undefined;
  if (orientation === 'horizontal' && (key === 'ArrowUp' || key === 'ArrowDown')) return undefined;
  return KEY_TO_INTENT[key];
}

export interface RovingFocusItemProps extends PrimitiveProps<'span'> {
  /** Stable id of the item; generated when omitted. */
  tabStopId?: string | undefined;
  /** `false` keeps the item visible but skipped by arrow keys (disabled items). */
  focusable?: boolean | undefined;
  /** Preferred initial tab stop (e.g. the selected tab). */
  active?: boolean | undefined;
}

export function RovingFocusItem({
  tabStopId,
  focusable = true,
  active = false,
  onFocus,
  onKeyDown,
  onMouseDown,
  ...props
}: RovingFocusItemProps) {
  const generatedId = useId();
  const id = tabStopId ?? generatedId;
  const context = useRovingContext('RovingFocusItem');
  const isTabStop = context.currentTabStopId === id;

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const intent = getIntent(event, context.orientation, context.dir);
    if (!intent) return;
    const group = event.currentTarget.closest(`[${GROUP_ATTR}]`);
    if (!group) return;
    event.preventDefault();
    const items = focusableItems(group);
    const index = items.indexOf(event.currentTarget);
    let target: HTMLElement | undefined;
    if (intent === 'first') target = items[0];
    else if (intent === 'last') target = items.at(-1);
    else {
      const step = intent === 'next' ? 1 : -1;
      const nextIndex = index + step;
      target = context.loop ? items.at(nextIndex % items.length) : items[nextIndex];
    }
    target?.focus();
  };

  const handleMouseDown = (event: MouseEvent<HTMLSpanElement>) => {
    // Unfocusable items must not steal focus on click.
    if (!focusable) event.preventDefault();
  };

  return (
    <Primitive.span
      {...{ [ITEM_ATTR]: '' }}
      {...(focusable ? {} : { 'data-nt-roving-skip': '' })}
      {...(active ? { 'data-active': '' } : {})}
      tabIndex={isTabStop && focusable ? 0 : -1}
      data-orientation={context.orientation}
      {...{ [ID_ATTR]: id }}
      {...props}
      onFocus={composeEventHandlers(onFocus, () => context.onItemFocus(id))}
      onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
      onMouseDown={composeEventHandlers(onMouseDown, handleMouseDown)}
    />
  );
}
