'use client';

import { createContext, useContext } from 'react';

import {
  AccordionContent as AccordionContentPrimitive,
  AccordionHeader,
  AccordionItem as AccordionItemPrimitive,
  AccordionRoot,
  AccordionTrigger as AccordionTriggerPrimitive,
  type AccordionContentPrimitiveProps,
  type AccordionHeadingLevel,
  type AccordionItemPrimitiveProps,
  type AccordionRootPrimitiveProps,
  type AccordionTriggerPrimitiveProps,
} from '../../primitives/accordion/accordion.tsx';
import { Slottable } from '../../primitives/slot/slot.tsx';
import { cx } from '../../utils/cx.ts';

export type { AccordionHeadingLevel };
export type AccordionVariant = 'divided' | 'enclosed';
export type AccordionSize = 'sm' | 'md';

const HeadingLevelContext = createContext<AccordionHeadingLevel>(3);

/* ---------------------------------------------------------------------------------------------- Accordion */

interface AccordionStyleProps {
  /** `divided`: hairlines between items. `enclosed`: the same, inside one bordered surface. */
  variant?: AccordionVariant | undefined;
  size?: AccordionSize | undefined;
  /** Level of the items' headings in the page outline: one below the heading above the accordion. */
  headingLevel?: AccordionHeadingLevel | undefined;
}

export type AccordionProps = AccordionRootPrimitiveProps & AccordionStyleProps;

/**
 * Stacked sections, each shown and hidden by its heading. Compose `AccordionItem` > `AccordionTrigger` and
 * `AccordionContent`; one item open at a time, or several with `type="multiple"`.
 */
export function Accordion({ variant = 'divided', size = 'md', headingLevel = 3, className, ...props }: AccordionProps) {
  return (
    <HeadingLevelContext value={headingLevel}>
      <AccordionRoot {...props} className={cx('nt-accordion', className)} data-variant={variant} data-size={size} />
    </HeadingLevelContext>
  );
}

/* ---------------------------------------------------------------------------------------------- Item */

export interface AccordionItemProps extends AccordionItemPrimitiveProps {}

/** One section: an `AccordionTrigger` and its `AccordionContent`. */
export function AccordionItem({ className, ...props }: AccordionItemProps) {
  return <AccordionItemPrimitive {...props} className={cx('nt-accordion-item', className)} />;
}

/* ---------------------------------------------------------------------------------------------- Trigger */

export interface AccordionTriggerProps extends AccordionTriggerPrimitiveProps {}

/** The button that shows and hides the item, inside its heading, with a chevron. */
export function AccordionTrigger({ className, children, ...props }: AccordionTriggerProps) {
  const level = useContext(HeadingLevelContext);
  return (
    <AccordionHeader level={level} className="nt-accordion-header">
      <AccordionTriggerPrimitive {...props} className={cx('nt-accordion-trigger', className)}>
        <Slottable>{children}</Slottable>
        <svg
          className="nt-accordion-chevron"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </AccordionTriggerPrimitive>
    </AccordionHeader>
  );
}

/* ---------------------------------------------------------------------------------------------- Content */

export interface AccordionContentProps extends Omit<AccordionContentPrimitiveProps, 'asChild'> {}

/** The content of the item. `className` and `style` go to the animated outer element. */
export function AccordionContent({ className, children, ...props }: AccordionContentProps) {
  return (
    <AccordionContentPrimitive {...props} className={cx('nt-accordion-content', className)}>
      <div className="nt-accordion-clip">
        <div className="nt-accordion-body">{children}</div>
      </div>
    </AccordionContentPrimitive>
  );
}
