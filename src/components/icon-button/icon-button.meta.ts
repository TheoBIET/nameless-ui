import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'IconButton',
  slug: 'icon-button',
  category: 'foundations',
  status: 'stable',
  since: '0.2.0',
  description:
    'A square Button for a single icon. Same variants, tones, sizes and loading state as Button; the accessible name is required.',
  whenToUse: [
    'Compact actions whose icon is universally understood: close, settings, more, favourite.',
    'Toolbars and dense rows where a text label does not fit. Pair with a tooltip for discoverability.',
  ],
  whenNotToUse: [
    'Primary or ambiguous actions: use Button with a visible label (optionally with `startIcon`).',
    'Navigation: render a link with `asChild` and keep link semantics.',
  ],
  parts: [
    {
      name: 'IconButton',
      element: 'button',
      description:
        'A Button with `data-icon-only`. Extends Button props except `startIcon`, `endIcon` and `fullWidth`; the icon is passed as `children`.',
      props: [
        {
          name: 'aria-label',
          type: 'string',
          required: true,
          description: 'Accessible name. Required by the types unless `aria-labelledby` is given.',
        },
        {
          name: 'aria-labelledby',
          type: 'string',
          description: 'Id of the element naming the button. Alternative to `aria-label`.',
        },
        {
          name: 'variant',
          type: "'solid' | 'soft' | 'outline' | 'ghost' | 'link'",
          default: "'solid'",
          description: 'Visual weight.',
        },
        { name: 'tone', type: "'primary' | 'neutral' | 'danger'", default: "'primary'", description: 'Colour intent.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Width and height of the square.' },
        {
          name: 'loading',
          type: 'boolean',
          default: 'false',
          description: 'Shows a spinner, keeps size, focus and accessible name, ignores clicks, sets `aria-busy`.',
        },
        {
          name: 'focusableWhenDisabled',
          type: 'boolean',
          default: 'false',
          description: 'Disable with `aria-disabled` so the button stays focusable.',
        },
        { name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child (e.g. `<a>`).' },
      ],
      dataAttributes: [
        { name: 'data-icon-only', values: 'always present', description: 'Marks the square, padding-free geometry.' },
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
      title: 'Basic',
      code: `import { XIcon } from '@getnothing/icons';

<IconButton aria-label="Close" variant="ghost" tone="neutral">
  <XIcon />
</IconButton>`,
    },
    {
      title: 'Named by another element',
      code: `import { BellIcon } from '@getnothing/icons';

<h2 id="title">Notifications</h2>
<IconButton aria-labelledby="title" variant="outline"><BellIcon /></IconButton>`,
    },
    {
      title: 'Loading',
      code: `import { FloppyDiskIcon } from '@getnothing/icons';

<IconButton aria-label="Saving" loading><FloppyDiskIcon /></IconButton>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    keyboard: [
      { keys: 'Enter', description: 'Activates the button.' },
      { keys: 'Space', description: 'Activates the button.' },
    ],
    notes: [
      'The types require `aria-label` or `aria-labelledby`: an icon alone gives no accessible name.',
      'Describe the action ("Close"), not the picture ("Cross").',
      'Icons from `@getnothing/icons` are decorative by default and hidden from assistive technology.',
      'Inherits Button: native `<button>`, `type="button"`, loading keeps focus and name, `:focus-visible` outline, forced-colors support.',
      'The hit area is the full square (at least the control height), which meets the target-size guidance.',
    ],
  },
  tokens: [
    { name: '--nt-icon-button-size', description: 'Width and height of the square (set per size).' },
    { name: '--nt-icon-button-icon-size', description: 'Size of the icon.' },
  ],
  dependencies: { primitives: [], components: ['button'], npm: [] },
};
