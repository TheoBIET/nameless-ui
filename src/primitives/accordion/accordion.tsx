'use client';

import { useId, type ComponentProps, type KeyboardEvent } from 'react';

import { queryCollection } from '../../utils/collection.ts';
import { composeEventHandlers } from '../../utils/compose-event-handlers.ts';
import { createContext } from '../../utils/create-context.ts';
import { useControllableState } from '../../utils/use-controllable-state.ts';
import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  type CollapsibleContentPrimitiveProps,
  type CollapsibleTriggerPrimitiveProps,
} from '../collapsible/collapsible.tsx';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';
import { Slot } from '../slot/slot.tsx';

const ROOT_ATTR = 'data-nt-accordion';
const TRIGGER_ATTR = 'data-nt-accordion-trigger';

interface AccordionContext {
  type: 'single' | 'multiple';
  collapsible: boolean;
  disabled: boolean;
  /** Values of the open items. */
  value: string[];
  onItemOpenChange: (value: string, open: boolean) => void;
}

const [AccordionProvider, useAccordionContext] = createContext<AccordionContext>('Accordion');

interface AccordionItemContext {
  triggerId: string;
  open: boolean;
}

const [AccordionItemProvider, useAccordionItemContext] = createContext<AccordionItemContext>('AccordionItem');

/* ---------------------------------------------------------------------------------------------- Root */

interface AccordionBaseProps extends Omit<PrimitiveProps<'div'>, 'value' | 'defaultValue'> {
  /** Disables every item. */
  disabled?: boolean | undefined;
}

export interface AccordionSinglePrimitiveProps extends AccordionBaseProps {
  /** `single`: opening an item closes the one that was open. `multiple`: items open and close on their own. */
  type?: 'single' | undefined;
  /** Open item (controlled); `''` when every item is closed. */
  value?: string | undefined;
  /** Initially open item (uncontrolled). */
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  /** `single` only: the open item can be closed. With `false`, one item always stays open once opened. */
  collapsible?: boolean | undefined;
}

export interface AccordionMultiplePrimitiveProps extends AccordionBaseProps {
  type: 'multiple';
  /** Open items (controlled). */
  value?: string[] | undefined;
  /** Initially open items (uncontrolled). */
  defaultValue?: string[] | undefined;
  onValueChange?: ((value: string[]) => void) | undefined;
  collapsible?: undefined;
}

export type AccordionRootPrimitiveProps = AccordionSinglePrimitiveProps | AccordionMultiplePrimitiveProps;

/** Stacked sections, each shown and hidden by its heading (WAI-ARIA Accordion pattern). */
export function AccordionRoot({
  type = 'single',
  value: valueProp,
  defaultValue,
  onValueChange,
  collapsible = true,
  disabled = false,
  onKeyDown,
  ...props
}: AccordionRootPrimitiveProps) {
  const [state, setState] = useControllableState<string | string[]>({
    prop: valueProp,
    defaultProp: defaultValue ?? (type === 'multiple' ? [] : ''),
    // The props are a union on `type`, which decides the shape of every value set below.
    onChange: onValueChange as ((value: string | string[]) => void) | undefined,
  });
  const value = [state].flat().filter((item) => item !== '');

  const onItemOpenChange = (item: string, open: boolean) => {
    if (type === 'single') setState(open ? item : '');
    else setState((previous) => (open ? [...previous, item] : [...previous].filter((other) => other !== item)));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const triggers = queryCollection(event.currentTarget, TRIGGER_ATTR, ROOT_ATTR).filter(
      (trigger) => !trigger.hasAttribute('data-disabled'),
    );
    // Only from a heading of this accordion: the same keys belong to the content, nested accordions included.
    const index = triggers.indexOf(event.target as HTMLElement);
    if (index === -1) return;
    const target = {
      ArrowDown: triggers[(index + 1) % triggers.length],
      ArrowUp: triggers.at(index - 1),
      Home: triggers[0],
      End: triggers.at(-1),
    }[event.key];
    if (!target) return;
    event.preventDefault();
    target.focus();
  };

  return (
    <AccordionProvider value={{ type, collapsible, disabled, value, onItemOpenChange }}>
      <Primitive.div
        {...props}
        {...{ [ROOT_ATTR]: '' }}
        data-disabled={disabled ? '' : undefined}
        onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
      />
    </AccordionProvider>
  );
}

/* ---------------------------------------------------------------------------------------------- Item */

export interface AccordionItemPrimitiveProps extends PrimitiveProps<'div'> {
  /** Identifies the item in the accordion's `value`. Unique, not empty. */
  value: string;
  disabled?: boolean | undefined;
}

/** One section: a header and its content. */
export function AccordionItem({ value, disabled = false, ...props }: AccordionItemPrimitiveProps) {
  const context = useAccordionContext('AccordionItem');
  const triggerId = useId();
  const open = context.value.includes(value);

  return (
    <AccordionItemProvider value={{ triggerId, open }}>
      <CollapsibleRoot
        {...props}
        open={open}
        onOpenChange={(next) => context.onItemOpenChange(value, next)}
        disabled={context.disabled || disabled}
      />
    </AccordionItemProvider>
  );
}

/* ---------------------------------------------------------------------------------------------- Header */

export type AccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface AccordionHeaderPrimitiveProps extends ComponentProps<'h3'> {
  /** Level of the heading in the page outline. */
  level?: AccordionHeadingLevel | undefined;
  /** Render the single child element instead of a heading. */
  asChild?: boolean | undefined;
}

/** The heading that holds the trigger, and nothing else. */
export function AccordionHeader({ level = 3, asChild = false, ...props }: AccordionHeaderPrimitiveProps) {
  const { open } = useAccordionItemContext('AccordionHeader');
  const Comp = asChild ? Slot : (`h${level}` as const);
  return <Comp {...props} data-state={open ? 'open' : 'closed'} />;
}

/* ---------------------------------------------------------------------------------------------- Trigger */

export interface AccordionTriggerPrimitiveProps extends CollapsibleTriggerPrimitiveProps {}

/** The button that shows and hides its item. Arrow Up / Down, Home and End move between the triggers. */
export function AccordionTrigger({ onClick, ...props }: AccordionTriggerPrimitiveProps) {
  const context = useAccordionContext('AccordionTrigger');
  const { triggerId, open } = useAccordionItemContext('AccordionTrigger');
  const locked = open && context.type === 'single' && !context.collapsible;

  return (
    <CollapsibleTrigger
      {...props}
      {...{ [TRIGGER_ATTR]: '' }}
      id={triggerId}
      // The open item that cannot be closed (APG): still focusable, announced as unavailable.
      aria-disabled={locked || undefined}
      onClick={composeEventHandlers(onClick, (event) => {
        if (locked) event.preventDefault();
      })}
    />
  );
}

/* ---------------------------------------------------------------------------------------------- Content */

export interface AccordionContentPrimitiveProps extends CollapsibleContentPrimitiveProps {}

/**
 * The content of an item, named by its trigger. A `region` landmark in a `single` accordion; a `group` in a `multiple`
 * one, where many open items would flood the landmarks (APG). Pass `role="region"` for a few important sections.
 */
export function AccordionContent({ role, ...props }: AccordionContentPrimitiveProps) {
  const context = useAccordionContext('AccordionContent');
  const { triggerId, open } = useAccordionItemContext('AccordionContent');
  return (
    <CollapsibleContent
      {...props}
      // Only while open: `hidden="until-found"` hides what the element holds, not the element, and assistive
      // technology would list an empty landmark for every closed item.
      role={open ? (role ?? (context.type === 'single' ? 'region' : 'group')) : undefined}
      aria-labelledby={open ? triggerId : undefined}
    />
  );
}
