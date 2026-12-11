import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Button',
  slug: 'button',
  category: 'foundations',
  status: 'stable',
  since: '0.1.0',
  description: 'Triggers an action. Five variants, three tones, three sizes, loading and disabled states.',
  whenToUse: [
    'Submitting a form, confirming a dialog, starting an action.',
    'Use `tone="danger"` for destructive actions and pair it with a confirmation.',
  ],
  whenNotToUse: [
    'Navigation: render a link with `asChild` (`<Button asChild><a href="/">…</a></Button>`) so it behaves as a link.',
    'Icon-only actions: use `IconButton`, which requires an accessible label.',
  ],
  parts: [
    {
      name: 'Button',
      element: 'button',
      description: 'The button. Extends native `<button>` props; `type` defaults to `"button"`.',
      props: [
        {
          name: 'variant',
          type: "'solid' | 'soft' | 'outline' | 'ghost' | 'link'",
          default: "'solid'",
          description: 'Visual weight.',
        },
        { name: 'tone', type: "'primary' | 'neutral' | 'danger'", default: "'primary'", description: 'Colour intent.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Height, padding and font size.' },
        {
          name: 'loading',
          type: 'boolean',
          default: 'false',
          description: 'Shows a spinner, keeps width, focus and accessible name, ignores clicks, sets `aria-busy`.',
        },
        { name: 'startIcon', type: 'ReactNode', description: 'Decorative element before the label.' },
        { name: 'endIcon', type: 'ReactNode', description: 'Decorative element after the label.' },
        { name: 'fullWidth', type: 'boolean', default: 'false', description: 'Stretch to the container width.' },
        {
          name: 'focusableWhenDisabled',
          type: 'boolean',
          default: 'false',
          description: 'Disable with `aria-disabled` so the button stays focusable (e.g. to explain why in a tooltip).',
        },
        {
          name: 'asChild',
          type: 'boolean',
          default: 'false',
          description: 'Render the single child (e.g. `<a>`) with the button styles and behaviour.',
        },
      ],
      dataAttributes: [
        { name: 'data-variant', values: 'solid | soft | outline | ghost | link', description: 'Current variant.' },
        { name: 'data-tone', values: 'primary | neutral | danger', description: 'Current tone.' },
        { name: 'data-size', values: 'sm | md | lg', description: 'Current size.' },
        { name: 'data-loading', values: 'present when loading', description: 'Loading state.' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
      ],
    },
  ],
  examples: [
    {
      title: 'Variants',
      code: `<Button>Save</Button>
<Button variant="soft">Save draft</Button>
<Button variant="outline" tone="neutral">Cancel</Button>
<Button variant="ghost" tone="neutral">Skip</Button>
<Button variant="link">Learn more</Button>`,
    },
    { title: 'Destructive', code: `<Button tone="danger">Delete project</Button>` },
    { title: 'Loading', code: `<Button loading>Saving…</Button>` },
    {
      title: 'As a link',
      description: 'Navigation keeps link semantics.',
      code: `<Button asChild variant="outline">
  <a href="/docs">Read the docs</a>
</Button>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    keyboard: [
      { keys: 'Enter', description: 'Activates the button.' },
      { keys: 'Space', description: 'Activates the button.' },
    ],
    notes: [
      'Native `<button>` semantics; `type="button"` by default so it never submits a form by accident.',
      'Loading keeps focus and the accessible name and sets `aria-busy`; clicks are ignored.',
      'Icons passed as `startIcon` / `endIcon` are hidden from assistive technology.',
      'Disabled buttons are skipped by Tab unless `focusableWhenDisabled` is set.',
      'Visible `:focus-visible` outline from the focus-ring tokens; forced-colors mode supported.',
    ],
  },
  tokens: [
    { name: '--nl-button-height', description: 'Minimum height.' },
    { name: '--nl-button-padding-x', description: 'Horizontal padding.' },
    { name: '--nl-button-gap', description: 'Space between icon and label.' },
    { name: '--nl-button-radius', description: 'Corner radius.' },
    { name: '--nl-button-font-size', description: 'Label size.' },
    { name: '--nl-button-font-weight', description: 'Label weight.' },
    { name: '--nl-button-border-width', description: 'Border width (visible on outline).' },
    { name: '--nl-button-shadow', description: 'Elevation (solid variant uses `--nl-shadow-control`).' },
    { name: '--nl-button-press-transform', description: 'Transform applied while pressed.' },
    { name: '--nl-button-icon-size', description: 'Size of icons inside the button.' },
    { name: '--nl-button-bg', description: 'Resolved background (set by variant and tone).' },
    { name: '--nl-button-fg', description: 'Resolved text colour (set by variant and tone).' },
  ],
  dependencies: { primitives: ['slot'], components: [], npm: [] },
};
