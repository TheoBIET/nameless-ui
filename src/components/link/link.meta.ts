import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Link',
  slug: 'link',
  category: 'foundations',
  status: 'stable',
  since: '0.14.0',
  description:
    "A text link on a native `<a>`, or on the router's own link with `asChild`. Underlined by default, three tones, and an `external` mode that opens a new tab and says so.",
  whenToUse: [
    'Navigating to another page or place: in running text, a list, a footer, a table cell.',
    'Client-side routing: `<Link asChild><RouterLink to="/">…</RouterLink></Link>` keeps the router\'s behaviour with these styles.',
    'A link that opens another site in a new tab: `external` adds the icon and the hidden "(opens in a new tab)".',
  ],
  whenNotToUse: [
    'An action that does not navigate (save, open a dialog): use a Button, `variant="link"` for the same look.',
    'A prominent call to action that navigates: use `<Button asChild><a href>…</a></Button>`.',
  ],
  parts: [
    {
      name: 'Link',
      element: 'a',
      description:
        'The link. Extends native `<a>` props (`href`, `target`, `rel`, `aria-current`…). Server-safe: no hooks, no `"use client"`.',
      props: [
        {
          name: 'tone',
          type: "'primary' | 'neutral' | 'inherit'",
          default: "'primary'",
          description: 'Colour. `inherit` takes the colour of the surrounding text.',
        },
        {
          name: 'underline',
          type: "'always' | 'hover'",
          default: "'always'",
          description:
            '`always` keeps links in running text distinguishable without colour. `hover` is for navigation lists, where the context says they are links.',
        },
        {
          name: 'external',
          type: 'boolean',
          default: 'false',
          description:
            'Opens in a new tab: `target="_blank"` and `rel="noopener noreferrer"` unless given, an arrow icon, and `externalLabel` in the accessible name.',
        },
        {
          name: 'externalLabel',
          type: 'ReactNode',
          default: "'(opens in a new tab)'",
          description: 'Visually hidden text appended to the accessible name of an `external` link. Translate it.',
        },
        {
          name: 'asChild',
          type: 'boolean',
          default: 'false',
          description:
            'Render the single child (a router link) with the link styles; the external hint and icon go inside it.',
        },
      ],
      dataAttributes: [
        { name: 'data-tone', values: 'primary | neutral | inherit', description: 'Current tone.' },
        { name: 'data-underline', values: 'always | hover', description: 'Underline mode.' },
        { name: 'data-external', values: 'present when external', description: 'The link opens in a new tab.' },
      ],
    },
  ],
  examples: [
    {
      title: 'In running text',
      code: `<p>
  Read the <Link href="/docs/theming">theming guide</Link> before you start.
</p>`,
    },
    {
      title: 'External',
      code: `<Link href="https://github.com/getnothing/ui" external>
  Source on GitHub
</Link>`,
    },
    {
      title: 'With a router link',
      code: `import type { ComponentProps } from 'react';

// Stands in for your router's link, e.g. \`import { Link as RouterLink } from 'react-router'\`.
const RouterLink = ({ to, ...props }: ComponentProps<'a'> & { to: string }) => <a href={to} {...props} />;

<Link asChild tone="neutral" underline="hover">
  <RouterLink to="/settings">Settings</RouterLink>
</Link>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/link/',
    keyboard: [{ keys: 'Enter', description: 'Follows the link (native `<a href>` behaviour).' }],
    notes: [
      'A native `<a href>`: focusable, announced as a link, opened with Enter, listed in the screen-reader links list. Without `href` it is not a link: always give one.',
      'Underlined by default, so links in running text are not told apart by colour alone (WCAG 1.4.1). Keep `underline="hover"` for navigation where the context makes the links obvious.',
      '`external` appends visually hidden text to the accessible name ("Source on GitHub (opens in a new tab)") and a decorative icon (`aria-hidden`), so a change of context is never a surprise (WCAG 3.2.5).',
      'Mark the current page in a navigation with `aria-current="page"`; it passes through.',
      'The focus ring uses the shared focus-ring tokens.',
      'Forced-colors mode: the system link colour (`LinkText`) and a solid underline.',
    ],
  },
  tokens: [
    { name: '--nt-link-color', description: 'Text colour (set by `tone`).' },
    { name: '--nt-link-color-hover', description: 'Text colour on hover (default the same).' },
    { name: '--nt-link-underline-color', description: 'Underline colour at rest (a softened `currentColor`).' },
    { name: '--nt-link-underline-color-hover', description: 'Underline colour on hover (default `currentColor`).' },
    { name: '--nt-link-underline-thickness', description: 'Underline thickness.' },
    { name: '--nt-link-underline-offset', description: 'Distance between the text and the underline.' },
    { name: '--nt-link-icon-size', description: 'Size of the external-link icon.' },
    { name: '--nt-link-icon-gap', description: 'Space between the last word and the external-link icon.' },
    { name: '--nt-link-radius', description: 'Corner radius of the focus ring.' },
  ],
  dependencies: { primitives: ['slot', 'visually-hidden'], components: [], npm: [] },
};
