import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Popover',
  slug: 'popover',
  category: 'overlays',
  status: 'stable',
  since: '0.10.0',
  description:
    'Rich, interactive content in a floating panel anchored to a trigger. Non-modal by default, modal on demand; focus moves in and returns, Escape and outside clicks dismiss it.',
  whenToUse: [
    'Small forms, filters, settings or details related to a control, that the user may interact with.',
    'Content too rich for a tooltip: links, buttons, inputs.',
  ],
  whenNotToUse: [
    'A plain text hint: use a Tooltip.',
    'A list of actions or options: use a Menu or a Select (arrow-key navigation, typeahead).',
    'A task that must be completed before anything else: use a Dialog.',
  ],
  parts: [
    {
      name: 'Popover',
      element: 'context',
      description: 'Root. Holds the open state; renders no element.',
      props: [
        { name: 'open', type: 'boolean', description: 'Open state (controlled).' },
        { name: 'defaultOpen', type: 'boolean', default: 'false', description: 'Initial open state (uncontrolled).' },
        { name: 'onOpenChange', type: '(open: boolean) => void', description: 'Called when the open state changes.' },
        {
          name: 'modal',
          type: 'boolean',
          default: 'false',
          description:
            'Trap focus, hide the rest of the page from assistive technology, block outside pointer events and lock scroll.',
        },
      ],
    },
    {
      name: 'PopoverTrigger',
      element: 'button',
      description: 'Toggles the popover. Unstyled: use `asChild` with a `Button` or `IconButton`.',
      props: [{ name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' }],
      dataAttributes: [{ name: 'data-state', values: 'open | closed', description: 'Open state.' }],
    },
    {
      name: 'PopoverAnchor',
      element: 'div',
      description: 'Optional element (or virtual element) to position against instead of the trigger.',
      props: [
        {
          name: 'virtualRef',
          type: '{ current: Measurable | null }',
          description: 'Position against a bounding box (e.g. a text selection) instead of an element.',
        },
        { name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' },
      ],
    },
    {
      name: 'PopoverContent',
      element: 'div (role="dialog")',
      description:
        'The panel, portaled and positioned. Uses surface tokens, `--nt-shadow-popover`, `--nt-radius-surface`, `--nt-z-popover`, and never grows beyond the available space.',
      props: [
        {
          name: 'side',
          type: "'top' | 'right' | 'bottom' | 'left'",
          default: "'bottom'",
          description: 'Preferred side; flips when there is no room.',
        },
        {
          name: 'align',
          type: "'start' | 'center' | 'end'",
          default: "'center'",
          description: 'Alignment on that side.',
        },
        { name: 'sideOffset', type: 'number', default: '8', description: 'Distance from the anchor, in px.' },
        { name: 'alignOffset', type: 'number', default: '0', description: 'Shift along the alignment axis, in px.' },
        { name: 'avoidCollisions', type: 'boolean', default: 'true', description: 'Flip and shift to stay in view.' },
        { name: 'collisionPadding', type: 'number', default: '8', description: 'Margin kept from the boundary.' },
        { name: 'collisionBoundary', type: 'Element | Element[]', description: 'Boundary other than the viewport.' },
        { name: 'sticky', type: "'partial' | 'always'", default: "'partial'", description: 'Shift behaviour.' },
        {
          name: 'hideWhenDetached',
          type: 'boolean',
          default: 'false',
          description: 'Hide when the anchor is scrolled out of view.',
        },
        {
          name: 'container',
          type: 'Element | null',
          description: 'Portal target (default `document.body`). Put it inside a themed scope to inherit that theme.',
        },
        { name: 'forceMount', type: 'boolean', description: 'Stay mounted while closed.' },
        {
          name: 'onOpenAutoFocus',
          type: '(event: FocusScopeAutoFocusEvent) => void',
          description: 'Before focus moves in; `preventDefault()` to focus something else.',
        },
        {
          name: 'onCloseAutoFocus',
          type: '(event: FocusScopeAutoFocusEvent) => void',
          description: 'Before focus returns to the trigger; `preventDefault()` to handle it.',
        },
        {
          name: 'onEscapeKeyDown',
          type: '(event: DismissEvent<KeyboardEvent>) => void',
          description: '`preventDefault()` keeps it open.',
        },
        {
          name: 'onPointerDownOutside',
          type: '(event: DismissEvent<PointerEvent>) => void',
          description: '`preventDefault()` keeps it open.',
        },
        {
          name: 'onFocusOutside',
          type: '(event: DismissEvent<FocusEvent>) => void',
          description: '`preventDefault()` keeps it open.',
        },
        {
          name: 'onInteractOutside',
          type: '(event: DismissEvent<PointerEvent | FocusEvent>) => void',
          description: 'Outside pointer down or focus; `preventDefault()` keeps it open.',
        },
      ],
      dataAttributes: [
        { name: 'data-state', values: 'open | closed', description: 'Drives the enter / exit animations.' },
        { name: 'data-side', values: 'top | right | bottom | left', description: 'Placed side (after flipping).' },
        { name: 'data-align', values: 'start | center | end', description: 'Placed alignment.' },
      ],
    },
    {
      name: 'PopoverClose',
      element: 'button',
      description: 'Closes the popover; focus returns to the trigger. Unstyled: use `asChild` with a `Button`.',
      props: [{ name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' }],
    },
    {
      name: 'PopoverArrow',
      element: 'svg',
      description:
        'Arrow pointing at the anchor, filled with the panel background and outlined with its border. Decorative (`aria-hidden`).',
      props: [
        { name: 'width', type: 'number', default: '14', description: 'Width in px.' },
        { name: 'height', type: 'number', default: '7', description: 'Height in px.' },
      ],
    },
  ],
  examples: [
    {
      title: 'Basic',
      code: `<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline">Filters</Button>
  </PopoverTrigger>
  <PopoverContent aria-labelledby="filters-title">
    <h3 id="filters-title">Filters</h3>
    …
    <PopoverClose asChild>
      <Button size="sm">Apply</Button>
    </PopoverClose>
    <PopoverArrow />
  </PopoverContent>
</Popover>`,
    },
    {
      title: 'Modal',
      description: 'Focus is trapped and the page is inert until the popover closes.',
      code: `<Popover modal>…</Popover>`,
    },
    {
      title: 'Controlled',
      code: `import { useState } from 'react';

const [open, setOpen] = useState(false);

<Popover open={open} onOpenChange={setOpen}>…</Popover>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/',
    keyboard: [
      { keys: 'Enter / Space', description: 'On the trigger: opens or closes the popover.' },
      { keys: 'Tab / Shift+Tab', description: 'Moves between the tabbable elements inside, looping.' },
      { keys: 'Escape', description: 'Closes the popover and returns focus to the trigger.' },
    ],
    notes: [
      'The trigger has `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls` while open.',
      'The content is a `dialog`: name it with `aria-label` or `aria-labelledby` (a heading inside).',
      'On open, focus moves to the first tabbable element (or the panel); on close it returns to the trigger, unless the user clicked another control outside.',
      'Non-modal: clicking outside or moving focus outside closes it. Clicking the trigger again closes it.',
      'Modal: focus is trapped, the rest of the page is hidden from assistive technology (`aria-hidden`), outside pointer events are blocked and the page does not scroll.',
      'Visible `:focus-visible` ring when the panel itself is focused; forced-colors mode keeps the border.',
      'Enter / exit animations use motion tokens and are removed under reduced motion.',
    ],
  },
  tokens: [
    { name: '--nt-popover-bg', description: 'Background (and arrow fill).' },
    { name: '--nt-popover-fg', description: 'Text colour.' },
    { name: '--nt-popover-border-color', description: 'Border colour.' },
    { name: '--nt-popover-border-width', description: 'Border width.' },
    { name: '--nt-popover-radius', description: 'Corner radius (`--nt-radius-surface`).' },
    { name: '--nt-popover-shadow', description: 'Elevation (`--nt-shadow-popover`).' },
    { name: '--nt-popover-padding', description: 'Inner padding.' },
    { name: '--nt-popover-width', description: 'Width (`auto` by default).' },
    { name: '--nt-popover-max-width', description: 'Maximum width, capped by the available space.' },
    { name: '--nt-popover-z-index', description: 'Stacking order (`--nt-z-popover`).' },
    { name: '--nt-popover-enter-duration', description: 'Enter animation duration.' },
    { name: '--nt-popover-exit-duration', description: 'Exit animation duration.' },
    { name: '--nt-popover-slide', description: 'Distance travelled by the enter animation.' },
  ],
  dependencies: { primitives: ['popover'], components: [], npm: [] },
};
