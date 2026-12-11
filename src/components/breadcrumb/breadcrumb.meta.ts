import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Breadcrumb',
  slug: 'breadcrumb',
  category: 'navigation',
  status: 'stable',
  since: '0.12.0',
  description: 'The trail of ancestor pages leading to the current one. Server-safe and link-agnostic (`asChild`).',
  whenToUse: ['Pages deep in a hierarchy (docs, settings, a catalogue): show where the page sits and go back up.'],
  whenNotToUse: [
    'Flat sites, or the visit history: a breadcrumb follows the hierarchy.',
    'Steps of a process: use a Stepper.',
  ],
  parts: [
    {
      name: 'Breadcrumb',
      element: 'nav',
      description: 'The landmark. Extends native `<nav>` props. Server-safe.',
      props: [
        {
          name: 'aria-label',
          type: 'string',
          default: "'Breadcrumb'",
          description: 'Landmark name. Translate it.',
        },
      ],
    },
    {
      name: 'BreadcrumbList',
      element: 'ol',
      description: 'The ordered steps. Wraps on narrow screens.',
      props: [],
    },
    {
      name: 'BreadcrumbItem',
      element: 'li',
      description: 'One step: a link, the page or an ellipsis.',
      props: [],
    },
    {
      name: 'BreadcrumbLink',
      element: 'a',
      description: 'A link to an ancestor page.',
      props: [
        {
          name: 'asChild',
          type: 'boolean',
          default: 'false',
          description: 'Render the single child element (your router link).',
        },
      ],
    },
    {
      name: 'BreadcrumbPage',
      element: 'span',
      description: 'The current page: text with `aria-current="page"`.',
      props: [
        {
          name: 'asChild',
          type: 'boolean',
          default: 'false',
          description: 'Render the single child element, e.g. a link.',
        },
      ],
    },
    {
      name: 'BreadcrumbSeparator',
      element: 'li',
      description: 'Between two steps: a hidden chevron.',
      props: [
        {
          name: 'children',
          type: 'ReactNode',
          description: 'Replaces the chevron, e.g. `/`.',
        },
      ],
    },
    {
      name: 'BreadcrumbEllipsis',
      element: 'span',
      description: 'Steps left out: dots with a visually hidden label. Not interactive yet.',
      props: [
        {
          name: 'label',
          type: 'string',
          default: "'More pages'",
          description: 'Read in place of the dots. Translate it.',
        },
      ],
    },
  ],
  examples: [
    {
      title: 'Trail',
      code: `<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="/">Home</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbLink href="/settings">Settings</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Billing</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`,
    },
    {
      title: 'Router link and custom separator',
      code: `import type { ComponentProps } from 'react';

// Stands for your router's link.
const Link = (props: ComponentProps<'a'>) => <a {...props} />;

<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink asChild>
        <Link href="/docs">Docs</Link>
      </BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator>/</BreadcrumbSeparator>
    <BreadcrumbItem>
      <BreadcrumbPage>Theming</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/',
    keyboard: [{ keys: 'Tab / Shift+Tab', description: 'Moves between the links of the trail.' }],
    notes: [
      'A `<nav>` landmark (translate `aria-label`) around an ordered list. The current page has `aria-current="page"`.',
      'Separators are `role="presentation"` and `aria-hidden`; the ellipsis reads its `label`.',
      'Links and the current page differ by colour and weight. Long names truncate; the full name stays accessible.',
      'The chevron mirrors in RTL. Forced colors: links `LinkText`, the rest `CanvasText`.',
    ],
  },
  tokens: [
    { name: '--nt-breadcrumb-font-size', description: 'Text size of the trail.' },
    { name: '--nt-breadcrumb-gap', description: 'Space between steps and separators.' },
    { name: '--nt-breadcrumb-color', description: 'Colour of the links.' },
    { name: '--nt-breadcrumb-color-hover', description: 'Colour of a link on hover and focus.' },
    { name: '--nt-breadcrumb-current-color', description: 'Colour of the current page.' },
    { name: '--nt-breadcrumb-current-weight', description: 'Weight of the current page.' },
    { name: '--nt-breadcrumb-separator-color', description: 'Colour of the separators.' },
    { name: '--nt-breadcrumb-icon-size', description: 'Size of the chevron, the dots and icons inside links.' },
    {
      name: '--nt-breadcrumb-item-max-width',
      description: 'Maximum width of a step before it truncates (100%: the width of the trail).',
    },
    { name: '--nt-breadcrumb-radius', description: 'Corner radius of the focus ring around a link.' },
  ],
  dependencies: { primitives: ['slot', 'visually-hidden'], components: [], npm: [] },
};
