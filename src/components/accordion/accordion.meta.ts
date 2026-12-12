import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Accordion',
  slug: 'accordion',
  category: 'navigation',
  status: 'stable',
  since: '0.24.0',
  description:
    'Stacked sections, each shown and hidden by its heading. One item open at a time or several, divided or enclosed, two sizes, an animated height, and closed content that find-in-page still opens.',
  whenToUse: [
    'Long content readers scan by heading and open in part: a FAQ, product details, grouped settings.',
    'Use `type="multiple"` when readers compare items or open several in a row.',
  ],
  whenNotToUse: [
    'Content most readers need: show it. A closed item is easily missed.',
    'Switching between views of the same context: use `Tabs`.',
    'One section to show and hide, without a heading: use the headless `CollapsiblePrimitive`.',
  ],
  parts: [
    {
      name: 'Accordion',
      element: 'div',
      className: 'nt-accordion',
      description: 'Root. Holds the open items and the style shared by every part.',
      props: [
        {
          name: 'type',
          type: "'single' | 'multiple'",
          default: "'single'",
          description: '`single`: opening an item closes the open one. `multiple`: items open and close on their own.',
        },
        {
          name: 'value',
          type: 'string | string[]',
          description: "Open item (controlled), `''` for none; an array of items with `multiple`.",
        },
        {
          name: 'defaultValue',
          type: 'string | string[]',
          description: 'Initially open item (uncontrolled); an array of items with `multiple`.',
        },
        {
          name: 'onValueChange',
          type: '(value: string) => void | (value: string[]) => void',
          description: 'Called with the open item, or the array of open items with `multiple`.',
        },
        {
          name: 'collapsible',
          type: 'boolean',
          default: 'true',
          description:
            '`single` only: the open item can be closed. With `false`, an item stays open until another opens.',
        },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables every item.' },
        {
          name: 'variant',
          type: "'divided' | 'enclosed'",
          default: "'divided'",
          description: 'Hairlines between items, or the same inside one bordered surface.',
        },
        { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Heading height, padding and font size.' },
        {
          name: 'headingLevel',
          type: '1 | 2 | 3 | 4 | 5 | 6',
          default: '3',
          description: "Level of the items' headings in the page outline: one below the heading above the accordion.",
        },
        { name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' },
      ],
      dataAttributes: [
        { name: 'data-variant', values: 'divided | enclosed', description: 'Current variant.' },
        { name: 'data-size', values: 'sm | md', description: 'Current size.' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
      ],
    },
    {
      name: 'AccordionItem',
      element: 'div',
      className: 'nt-accordion-item',
      description: 'One section: a trigger and its content.',
      props: [
        { name: 'value', type: 'string', required: true, description: 'Identifies the item. Unique, not empty.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'The item can no longer be toggled.' },
        { name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' },
      ],
      dataAttributes: [
        { name: 'data-state', values: 'open | closed', description: 'Whether the item is open.' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
      ],
    },
    {
      name: 'AccordionTrigger',
      element: 'button, inside a heading',
      className: 'nt-accordion-trigger',
      description:
        'The heading of the item and its button, with a chevron. `ref`, `className` and every native prop reach the button; `aria-expanded` and `aria-controls` are managed. Put other actions in the content, not in the trigger.',
      props: [{ name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' }],
      dataAttributes: [
        { name: 'data-state', values: 'open | closed', description: 'Whether the item is open.' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
      ],
    },
    {
      name: 'AccordionContent',
      element: 'div',
      className: 'nt-accordion-content',
      description:
        'The content, named by its trigger. Children stay in the page while closed, with `hidden="until-found"` where the browser supports it. `className` and `style` go to the animated outer element.',
      props: [
        {
          name: 'unmountOnClose',
          type: 'boolean',
          default: 'false',
          description:
            'Unmount the children while closed: for expensive content. Their state is lost and find-in-page no longer finds them.',
        },
      ],
      dataAttributes: [
        { name: 'data-state', values: 'open | closed', description: 'Whether the item is open.' },
        {
          name: 'data-instant',
          values: 'present when not animated',
          description: 'The first render, or an item opened by find-in-page: no animation.',
        },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
      ],
    },
  ],
  examples: [
    {
      title: 'Basic',
      code: `<Accordion defaultValue="shipping">
  <AccordionItem value="shipping">
    <AccordionTrigger>When will my order ship?</AccordionTrigger>
    <AccordionContent>Orders placed before 2 pm leave the same day.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="returns">
    <AccordionTrigger>Can I return an item?</AccordionTrigger>
    <AccordionContent>Within 30 days, in its original packaging.</AccordionContent>
  </AccordionItem>
</Accordion>`,
    },
    {
      title: 'Several items open, enclosed',
      code: `<Accordion type="multiple" variant="enclosed" defaultValue={['profile', 'security']}>
  <AccordionItem value="profile">
    <AccordionTrigger>Profile</AccordionTrigger>
    <AccordionContent>…</AccordionContent>
  </AccordionItem>
  <AccordionItem value="security">
    <AccordionTrigger>Security</AccordionTrigger>
    <AccordionContent>…</AccordionContent>
  </AccordionItem>
</Accordion>`,
    },
    {
      title: 'Controlled, one item always open',
      description: 'The trigger of the open item is announced as unavailable.',
      code: `import { useState } from 'react';

const [step, setStep] = useState('address');

<Accordion value={step} onValueChange={setStep} collapsible={false} headingLevel={2}>
  <AccordionItem value="address">
    <AccordionTrigger>Address</AccordionTrigger>
    <AccordionContent>…</AccordionContent>
  </AccordionItem>
  <AccordionItem value="payment">
    <AccordionTrigger>Payment</AccordionTrigger>
    <AccordionContent>…</AccordionContent>
  </AccordionItem>
</Accordion>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/accordion/',
    keyboard: [
      { keys: 'Tab / Shift+Tab', description: 'Moves through the triggers and the content of open items.' },
      { keys: 'Enter / Space', description: 'Opens or closes the focused item.' },
      { keys: 'ArrowDown / ArrowUp', description: 'Next / previous trigger, wrapping.' },
      { keys: 'Home / End', description: 'First / last trigger.' },
    ],
    notes: [
      'Each trigger is a `button` alone in a heading, so screen-reader users jump from item to item by heading: set `headingLevel` to fit the page outline.',
      'Open content is a `region` landmark named by its trigger in a `single` accordion, and a `group` with `multiple`, where many landmarks would be noise. Pass `role="region"` to override it.',
      'Closed items stay in the page: where the browser supports `hidden="until-found"`, find-in-page and links to a fragment open the item they land in.',
      'A `required` field in a closed item blocks its form without a visible message: open the item when validation fails.',
      'With `collapsible={false}` the open trigger has `aria-disabled` and stays focusable; disabled items are skipped by the arrow keys.',
      'Height and opacity animate with motion tokens: nothing moves under `prefers-reduced-motion`.',
      'The server render holds the content of every item, hidden for the closed ones.',
    ],
  },
  tokens: [
    { name: '--nt-accordion-bg', description: 'Background.' },
    { name: '--nt-accordion-border-color', description: 'Colour of the dividers and the border.' },
    { name: '--nt-accordion-border-width', description: 'Width of the dividers and the border.' },
    { name: '--nt-accordion-radius', description: 'Corner radius (enclosed).' },
    { name: '--nt-accordion-padding-x', description: 'Horizontal padding of triggers and content.' },
    { name: '--nt-accordion-trigger-height', description: 'Trigger minimum height.' },
    { name: '--nt-accordion-trigger-padding-y', description: 'Trigger vertical padding.' },
    { name: '--nt-accordion-trigger-gap', description: 'Space between an icon, the label and the chevron.' },
    { name: '--nt-accordion-trigger-bg-hover', description: 'Hovered trigger background.' },
    { name: '--nt-accordion-trigger-fg', description: 'Trigger text colour.' },
    { name: '--nt-accordion-font-size', description: 'Text size of triggers and content.' },
    { name: '--nt-accordion-font-weight', description: 'Trigger weight.' },
    { name: '--nt-accordion-chevron-color', description: 'Chevron colour.' },
    { name: '--nt-accordion-content-fg', description: 'Content text colour.' },
    { name: '--nt-accordion-content-padding-y', description: 'Content vertical padding: top, then bottom.' },
    { name: '--nt-accordion-open-duration', description: 'Opening duration (0 under reduced motion).' },
    { name: '--nt-accordion-close-duration', description: 'Closing duration (0 under reduced motion).' },
  ],
  dependencies: { primitives: ['accordion', 'slot'], components: [], npm: [] },
};
