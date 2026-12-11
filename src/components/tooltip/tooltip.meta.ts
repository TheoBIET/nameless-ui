import type { ComponentMeta } from '../../meta/types.ts';

const positionProps = [
  {
    name: 'side',
    type: "'top' | 'right' | 'bottom' | 'left'",
    default: "'top'",
    description: 'Preferred side; flips when there is no room.',
  },
  { name: 'align', type: "'start' | 'center' | 'end'", default: "'center'", description: 'Alignment on that side.' },
  { name: 'sideOffset', type: 'number', default: '6', description: 'Distance from the trigger, in px.' },
  { name: 'alignOffset', type: 'number', default: '0', description: 'Shift along the alignment axis, in px.' },
  { name: 'avoidCollisions', type: 'boolean', default: 'true', description: 'Flip and shift to stay in view.' },
  { name: 'collisionPadding', type: 'number', default: '8', description: 'Margin kept from the boundary, in px.' },
  { name: 'collisionBoundary', type: 'Element | Element[]', description: 'Boundary other than the viewport.' },
  {
    name: 'aria-label',
    type: 'string',
    description: 'Announced instead of the visible content (e.g. "Command S" for a ⌘S glyph).',
  },
  {
    name: 'container',
    type: 'Element | null',
    description: 'Portal target (default `document.body`). Put it inside a themed scope to inherit that theme.',
  },
];

export const meta: ComponentMeta = {
  name: 'Tooltip',
  slug: 'tooltip',
  category: 'overlays',
  status: 'stable',
  since: '0.9.0',
  description:
    'A short text description of a control, shown on hover after a delay and immediately on keyboard focus. Shared delays across tooltips, hoverable content with a grace area, animated from its side.',
  whenToUse: [
    'Naming the action of an icon-only button in addition to its accessible label.',
    'A keyboard shortcut or a short hint about a control.',
  ],
  whenNotToUse: [
    'Essential information or anything interactive (links, buttons): use a Popover — tooltips never take focus and touch users never see them.',
    'The only name of an icon button: give the button its own `aria-label`; the tooltip is a description.',
    'Validation messages: show them next to the field.',
  ],
  parts: [
    {
      name: 'Tooltip',
      element: 'TooltipRoot + TooltipTrigger (asChild) + TooltipContent',
      description: 'Convenience: wraps a single trigger element. Accepts every `TooltipContent` prop.',
      props: [
        {
          name: 'content',
          type: 'ReactNode',
          required: true,
          description: 'What the tooltip says. Empty renders only the trigger.',
        },
        { name: 'children', type: 'ReactElement', required: true, description: 'The trigger: one focusable element.' },
        { name: 'arrow', type: 'boolean', default: 'true', description: 'Show the arrow.' },
        { name: 'open', type: 'boolean', description: 'Open state (controlled).' },
        { name: 'defaultOpen', type: 'boolean', default: 'false', description: 'Initial open state (uncontrolled).' },
        { name: 'onOpenChange', type: '(open: boolean) => void', description: 'Called when the open state changes.' },
        { name: 'delayDuration', type: 'number', description: 'Overrides the provider hover delay, in ms.' },
        {
          name: 'disableHoverableContent',
          type: 'boolean',
          description: 'Close as soon as the pointer leaves the trigger.',
        },
        ...positionProps,
      ],
    },
    {
      name: 'TooltipProvider',
      element: 'context',
      description: 'Shares delays between tooltips. Optional; wrap the app once to tune them.',
      props: [
        { name: 'delayDuration', type: 'number', default: '600', description: 'Hover time before opening, in ms.' },
        {
          name: 'skipDelayDuration',
          type: 'number',
          default: '300',
          description: 'After one closes, how long the next opens without delay, in ms.',
        },
        {
          name: 'disableHoverableContent',
          type: 'boolean',
          default: 'false',
          description: 'Close as soon as the pointer leaves a trigger.',
        },
      ],
    },
    {
      name: 'TooltipRoot',
      element: 'context',
      description:
        'Compound root: `open` / `defaultOpen` / `onOpenChange`, `delayDuration`, `disableHoverableContent`.',
      props: [
        { name: 'open', type: 'boolean', description: 'Open state (controlled).' },
        { name: 'defaultOpen', type: 'boolean', default: 'false', description: 'Initial open state.' },
        { name: 'onOpenChange', type: '(open: boolean) => void', description: 'Called when the open state changes.' },
        { name: 'delayDuration', type: 'number', description: 'Overrides the provider delay.' },
        { name: 'disableHoverableContent', type: 'boolean', description: 'Overrides the provider.' },
      ],
    },
    {
      name: 'TooltipTrigger',
      element: 'button',
      description: 'Gets `aria-describedby` pointing at the content only while open. Use `asChild` with your control.',
      props: [{ name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' }],
      dataAttributes: [
        { name: 'data-state', values: 'closed | delayed-open | instant-open', description: 'Open state.' },
      ],
    },
    {
      name: 'TooltipContent',
      element: 'div (role="tooltip")',
      description: 'The bubble, portaled and positioned. Uses `--nt-z-tooltip`.',
      props: [
        ...positionProps,
        { name: 'forceMount', type: 'boolean', description: 'Stay mounted while closed.' },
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
      ],
      dataAttributes: [
        {
          name: 'data-state',
          values: 'closed | delayed-open | instant-open',
          description: 'Only `delayed-open` animates in; `closed` animates out.',
        },
        { name: 'data-side', values: 'top | right | bottom | left', description: 'Placed side (after flipping).' },
        { name: 'data-align', values: 'start | center | end', description: 'Placed alignment.' },
      ],
    },
    {
      name: 'TooltipArrow',
      element: 'svg',
      description: 'Arrow pointing at the trigger, filled with the tooltip background. Decorative.',
      props: [
        { name: 'width', type: 'number', default: '10', description: 'Width in px.' },
        { name: 'height', type: 'number', default: '5', description: 'Height in px.' },
      ],
    },
  ],
  examples: [
    {
      title: 'Basic',
      code: `import { FloppyDiskIcon } from '@getnothing/icons';

<Tooltip content="Save">
  <IconButton aria-label="Save">
    <FloppyDiskIcon />
  </IconButton>
</Tooltip>`,
    },
    {
      title: 'Shortcut with an accessible text',
      code: `<Tooltip content={<kbd>⌘S</kbd>} aria-label="Command S" side="bottom">
  <Button>Save</Button>
</Tooltip>`,
    },
    {
      title: 'Shared delays',
      description: 'Once a tooltip is open, the next trigger shows its tooltip without waiting.',
      code: `import { ArrowClockwiseIcon, ArrowCounterClockwiseIcon } from '@getnothing/icons';

<TooltipProvider delayDuration={400}>
  <Tooltip content="Undo">
    <IconButton aria-label="Undo" variant="ghost"><ArrowCounterClockwiseIcon /></IconButton>
  </Tooltip>
  <Tooltip content="Redo">
    <IconButton aria-label="Redo" variant="ghost"><ArrowClockwiseIcon /></IconButton>
  </Tooltip>
</TooltipProvider>`,
    },
    {
      title: 'Compound',
      code: `<TooltipRoot>
  <TooltipTrigger asChild>
    <Button variant="ghost">Help</Button>
  </TooltipTrigger>
  <TooltipContent side="right">
    Opens the documentation
    <TooltipArrow />
  </TooltipContent>
</TooltipRoot>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/',
    keyboard: [
      { keys: 'Tab', description: 'Focusing the trigger opens the tooltip at once; leaving it closes it.' },
      { keys: 'Escape', description: 'Closes the tooltip; focus stays on the trigger.' },
    ],
    notes: [
      'Content has `role="tooltip"`; the trigger references it with `aria-describedby` only while it is open.',
      'The tooltip is a description, never the name: icon-only triggers still need `aria-label`.',
      'Hover opens after `delayDuration` (600 ms); keyboard focus opens immediately; touch never opens it.',
      'The pointer can travel from the trigger onto the content (WCAG 1.4.13 hoverable) through a grace area.',
      'Closes on Escape (dismissible), blur, click and pointer down on the trigger, and when the trigger scrolls away.',
      'Not focusable and never interactive: do not put links or buttons inside.',
      'Enter / exit animations use motion tokens and are removed under reduced motion; forced-colors adds a border.',
    ],
  },
  tokens: [
    { name: '--nt-tooltip-bg', description: 'Background (and arrow fill).' },
    { name: '--nt-tooltip-fg', description: 'Text colour.' },
    { name: '--nt-tooltip-radius', description: 'Corner radius.' },
    { name: '--nt-tooltip-padding-y', description: 'Vertical padding.' },
    { name: '--nt-tooltip-padding-x', description: 'Horizontal padding.' },
    { name: '--nt-tooltip-font-size', description: 'Text size.' },
    { name: '--nt-tooltip-font-weight', description: 'Text weight.' },
    { name: '--nt-tooltip-max-width', description: 'Maximum width before wrapping (capped by the viewport).' },
    { name: '--nt-tooltip-shadow', description: 'Elevation.' },
    { name: '--nt-tooltip-z-index', description: 'Stacking order (`--nt-z-tooltip`).' },
    { name: '--nt-tooltip-enter-duration', description: 'Enter animation duration.' },
    { name: '--nt-tooltip-exit-duration', description: 'Exit animation duration.' },
    { name: '--nt-tooltip-slide', description: 'Distance travelled by the enter animation.' },
  ],
  dependencies: { primitives: ['tooltip'], components: [], npm: [] },
};
