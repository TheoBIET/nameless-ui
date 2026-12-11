'use client';

import { useId, type KeyboardEvent, type MouseEvent } from 'react';

import { composeEventHandlers } from '../../utils/compose-event-handlers.ts';
import { createContext } from '../../utils/create-context.ts';
import { useDirection, type Direction } from '../../utils/direction.tsx';
import { useControllableState } from '../../utils/use-controllable-state.ts';
import { Presence } from '../presence/presence.tsx';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';
import { RovingFocusGroup, RovingFocusItem, type Orientation } from '../roving-focus/roving-focus.tsx';

export type TabsActivationMode = 'automatic' | 'manual';

interface TabsContext {
  baseId: string;
  value: string | undefined;
  onValueChange: (value: string) => void;
  orientation: Orientation;
  dir: Direction;
  activationMode: TabsActivationMode;
}

const [TabsProvider, useTabsContext] = createContext<TabsContext>('Tabs');

/** Stable, valid ids for the trigger / panel pair of a value (values may contain spaces). */
function makeId(baseId: string, part: 'trigger' | 'content', value: string): string {
  return `${baseId}-${part}-${value.replace(/\s+/g, '-')}`;
}

/* ---------------------------------------------------------------------------------------------- Root */

export interface TabsRootPrimitiveProps extends Omit<PrimitiveProps<'div'>, 'defaultValue' | 'dir'> {
  /** Selected tab (controlled). */
  value?: string | undefined;
  /** Initially selected tab (uncontrolled). */
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  /** Which arrow keys move between tabs and how the list is announced. */
  orientation?: Orientation | undefined;
  /** Reading direction: mirrors Left / Right arrows in `rtl`. Inherits from `DirectionProvider`. */
  dir?: Direction | undefined;
  /**
   * `automatic` selects a tab as soon as it receives focus; `manual` only on Enter, Space or click. Use `manual`
   * when showing a panel is expensive.
   */
  activationMode?: TabsActivationMode | undefined;
}

/** A set of layered panels, one visible at a time (WAI-ARIA Tabs pattern). */
export function TabsRoot({
  value: valueProp,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  dir,
  activationMode = 'automatic',
  ...props
}: TabsRootPrimitiveProps) {
  const baseId = useId();
  const direction = useDirection(dir);
  const [value, setValue] = useControllableState<string | undefined>({
    prop: valueProp,
    defaultProp: defaultValue,
    onChange: (next) => {
      if (next !== undefined) onValueChange?.(next);
    },
  });

  return (
    <TabsProvider
      value={{
        baseId,
        value,
        onValueChange: setValue,
        orientation,
        dir: direction,
        activationMode,
      }}
    >
      <Primitive.div dir={direction} data-orientation={orientation} {...props} />
    </TabsProvider>
  );
}

/* ---------------------------------------------------------------------------------------------- List */

export interface TabsListPrimitiveProps extends PrimitiveProps<'div'> {
  /** Arrow keys wrap from the last tab to the first and back. */
  loop?: boolean | undefined;
}

/** The `tablist`: one tab stop, arrow keys between tabs, Home / End to the first / last. */
export function TabsList({ loop = true, ...props }: TabsListPrimitiveProps) {
  const context = useTabsContext('TabsList');
  return (
    <RovingFocusGroup
      asChild
      orientation={context.orientation}
      dir={context.dir}
      loop={loop}
      // Server render and first paint: the selected tab is the tab stop.
      defaultCurrentTabStopId={context.value}
    >
      <Primitive.div role="tablist" aria-orientation={context.orientation} {...props} />
    </RovingFocusGroup>
  );
}

/* ---------------------------------------------------------------------------------------------- Trigger */

export interface TabsTriggerPrimitiveProps extends Omit<PrimitiveProps<'button'>, 'value'> {
  /** Value this tab selects; matches a `TabsContent` value. */
  value: string;
}

/** A `tab`: selects its panel on click, Enter or Space, and on focus in automatic mode. */
export function TabsTrigger({
  value,
  disabled = false,
  onMouseDown,
  onKeyDown,
  onFocus,
  ...props
}: TabsTriggerPrimitiveProps) {
  const context = useTabsContext('TabsTrigger');
  const triggerId = makeId(context.baseId, 'trigger', value);
  const contentId = makeId(context.baseId, 'content', value);
  const selected = context.value === value;

  const handleMouseDown = (event: MouseEvent<HTMLButtonElement>) => {
    // Primary button without Ctrl selects; other clicks (context menu, Ctrl+click on macOS) must not move focus.
    if (!disabled && event.button === 0 && !event.ctrlKey) context.onValueChange(value);
    else event.preventDefault();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!disabled && (event.key === ' ' || event.key === 'Enter')) context.onValueChange(value);
  };

  const handleFocus = () => {
    // Automatic activation: arrow keys (or programmatic focus) select the tab they land on.
    if (!selected && !disabled && context.activationMode === 'automatic') context.onValueChange(value);
  };

  return (
    <RovingFocusItem asChild tabStopId={value} focusable={!disabled} active={selected}>
      <Primitive.button
        type="button"
        data-orientation={context.orientation}
        {...props}
        // Managed: the tab / panel pairing and the selection state must stay consistent.
        role="tab"
        id={triggerId}
        aria-selected={selected}
        aria-controls={contentId}
        data-state={selected ? 'active' : 'inactive'}
        data-disabled={disabled ? '' : undefined}
        disabled={disabled}
        onMouseDown={composeEventHandlers(onMouseDown, handleMouseDown)}
        onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
        onFocus={composeEventHandlers(onFocus, handleFocus)}
      />
    </RovingFocusItem>
  );
}

/* ---------------------------------------------------------------------------------------------- Content */

export interface TabsContentPrimitiveProps extends PrimitiveProps<'div'> {
  /** Value of the tab that shows this panel. */
  value: string;
  /** Keep the children mounted (hidden) while the panel is inactive, e.g. to preserve form state. */
  forceMount?: boolean | undefined;
}

/**
 * A `tabpanel`, labelled by its tab. Inactive panels render as an empty `hidden` element: children unmount unless
 * `forceMount` keeps them (hidden) to preserve their state. A CSS exit animation keyed on `data-state="inactive"` is
 * awaited before hiding.
 */
export function TabsContent({ value, forceMount = false, children, ...props }: TabsContentPrimitiveProps) {
  const context = useTabsContext('TabsContent');
  const contentId = makeId(context.baseId, 'content', value);
  const triggerId = makeId(context.baseId, 'trigger', value);
  const selected = context.value === value;

  return (
    <Presence present={selected}>
      {({ present }) => (
        <Primitive.div
          // Focusable so keyboard users can reach panels that contain no focusable element.
          tabIndex={0}
          data-orientation={context.orientation}
          {...props}
          role="tabpanel"
          id={contentId}
          aria-labelledby={triggerId}
          hidden={!present}
          data-state={selected ? 'active' : 'inactive'}
        >
          {(present || forceMount) && children}
        </Primitive.div>
      )}
    </Presence>
  );
}
