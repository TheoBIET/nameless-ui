'use client';

import { createContext, useContext, useState, type CSSProperties } from 'react';

import {
  TabsContent as TabsContentPrimitive,
  TabsList as TabsListPrimitive,
  TabsRoot,
  TabsTrigger as TabsTriggerPrimitive,
  type TabsContentPrimitiveProps,
  type TabsListPrimitiveProps,
  type TabsRootPrimitiveProps,
  type TabsTriggerPrimitiveProps,
} from '../../primitives/tabs/tabs.tsx';
import { useComposedRefs } from '../../utils/compose-refs.ts';
import { cx } from '../../utils/cx.ts';
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';

export type TabsVariant = 'underline' | 'pills' | 'enclosed';
export type TabsSize = 'sm' | 'md';

interface TabsStyle {
  variant: TabsVariant;
  size: TabsSize;
}

const TabsStyleContext = createContext<TabsStyle>({ variant: 'underline', size: 'md' });

/* ---------------------------------------------------------------------------------------------- Tabs */

export interface TabsProps extends TabsRootPrimitiveProps {
  /** Visual style of the list and of the active indicator. */
  variant?: TabsVariant | undefined;
  size?: TabsSize | undefined;
}

/**
 * Layered panels, one visible at a time. Compose `TabsList` > `TabsTrigger` and `TabsContent`; controlled with
 * `value` / `onValueChange` or uncontrolled with `defaultValue`.
 */
export function Tabs({ variant = 'underline', size = 'md', className, ...props }: TabsProps) {
  return (
    <TabsStyleContext value={{ variant, size }}>
      <TabsRoot {...props} className={cx('nt-tabs', className)} data-variant={variant} data-size={size} />
    </TabsStyleContext>
  );
}

/* ---------------------------------------------------------------------------------------------- List */

export interface TabsListProps extends TabsListPrimitiveProps {}

interface IndicatorStyle extends CSSProperties {
  '--nt-tabs-indicator-left': string;
  '--nt-tabs-indicator-top': string;
  '--nt-tabs-indicator-width': string;
  '--nt-tabs-indicator-height': string;
}

interface IndicatorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Measures the active tab so a single indicator can slide between tabs. */
function useIndicator(list: HTMLElement | null): IndicatorRect | null {
  const [rect, setRect] = useState<IndicatorRect | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (!list) return;
    const measure = () => {
      const active = [...list.querySelectorAll<HTMLElement>('[role="tab"][data-state="active"]')].find(
        (tab) => tab.closest('[role="tablist"]') === list,
      );
      const next = active
        ? { left: active.offsetLeft, top: active.offsetTop, width: active.offsetWidth, height: active.offsetHeight }
        : null;
      setRect((prev) =>
        prev &&
        next &&
        prev.left === next.left &&
        prev.top === next.top &&
        prev.width === next.width &&
        prev.height === next.height
          ? prev
          : next,
      );
    };
    measure();
    // Selection changes flip `data-state`; size changes come from fonts, density, wrapping or the container.
    const mutations = new MutationObserver(measure);
    mutations.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-state'] });
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    resize?.observe(list);
    for (const tab of list.querySelectorAll('[role="tab"]')) resize?.observe(tab);
    return () => {
      mutations.disconnect();
      resize?.disconnect();
    };
  }, [list]);

  return rect;
}

/** The row (or column) of tabs, with the animated active indicator. */
export function TabsList({ className, children, ref, ...props }: TabsListProps) {
  const { variant, size } = useContext(TabsStyleContext);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const composedRef = useComposedRefs(ref, setNode);
  const rect = useIndicator(node);
  const indicatorStyle: IndicatorStyle | undefined = rect
    ? {
        '--nt-tabs-indicator-left': `${rect.left}px`,
        '--nt-tabs-indicator-top': `${rect.top}px`,
        '--nt-tabs-indicator-width': `${rect.width}px`,
        '--nt-tabs-indicator-height': `${rect.height}px`,
      }
    : undefined;

  return (
    <TabsListPrimitive
      {...props}
      ref={composedRef}
      className={cx('nt-tabs-list', className)}
      data-variant={variant}
      data-size={size}
      data-indicator={rect ? '' : undefined}
    >
      {children}
      {indicatorStyle && <span className="nt-tabs-indicator" aria-hidden="true" style={indicatorStyle} />}
    </TabsListPrimitive>
  );
}

/* ---------------------------------------------------------------------------------------------- Trigger */

export interface TabsTriggerProps extends TabsTriggerPrimitiveProps {}

/** One tab. Its label is the accessible name of its panel. */
export function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  const { variant, size } = useContext(TabsStyleContext);
  return (
    <TabsTriggerPrimitive
      {...props}
      className={cx('nt-tabs-trigger', className)}
      data-variant={variant}
      data-size={size}
    />
  );
}

/* ---------------------------------------------------------------------------------------------- Content */

export interface TabsContentProps extends TabsContentPrimitiveProps {}

/** The panel of one tab. */
export function TabsContent({ className, ...props }: TabsContentProps) {
  return <TabsContentPrimitive {...props} className={cx('nt-tabs-content', className)} />;
}
