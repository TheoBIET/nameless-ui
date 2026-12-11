import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Pagination',
  slug: 'pagination',
  category: 'navigation',
  status: 'stable',
  since: '0.14.0',
  description:
    'Links between the pages of a long list: previous, next, page numbers and ellipses. Server-safe and link-agnostic (`asChild`); `getPaginationRange` picks the pages to show.',
  whenToUse: ['Results, tables or archives split into numbered pages that people jump to or share by URL.'],
  whenNotToUse: ['Feeds read top to bottom: load more on demand.', 'Steps of a process: use a Stepper.'],
  parts: [
    {
      name: 'Pagination',
      element: 'nav',
      description: 'The landmark. Extends native `<nav>` props. Server-safe.',
      props: [
        {
          name: 'aria-label',
          type: 'string',
          default: "'Pagination'",
          description: 'Landmark name. Translate it; name each one when a page has two.',
        },
        {
          name: 'size',
          type: "'sm' | 'md' | 'lg'",
          default: "'md'",
          description: 'Height and font size of the links.',
        },
      ],
      dataAttributes: [{ name: 'data-size', values: 'sm | md | lg', description: 'Current size.' }],
    },
    {
      name: 'PaginationList',
      element: 'ul',
      description: 'The list. Wraps on narrow screens.',
      props: [],
    },
    {
      name: 'PaginationItem',
      element: 'li',
      description: 'One entry: a link or an ellipsis.',
      props: [],
    },
    {
      name: 'PaginationLink',
      element: 'a',
      description: 'A link to one page. Extends native `<a>` props.',
      props: [
        {
          name: 'current',
          type: 'boolean',
          default: 'false',
          description: 'The page on screen: sets `aria-current="page"`.',
        },
        {
          name: 'disabled',
          type: 'boolean',
          default: 'false',
          description:
            'No destination: drops `href`, sets `aria-disabled`, leaves the tab order. With `asChild`, omit `href`.',
        },
        {
          name: 'asChild',
          type: 'boolean',
          default: 'false',
          description: 'Render the single child element (your router link).',
        },
      ],
      dataAttributes: [
        { name: 'data-current', values: 'present', description: 'The page on screen.' },
        { name: 'data-disabled', values: 'present', description: 'No destination.' },
      ],
    },
    {
      name: 'PaginationPrevious',
      element: 'a',
      description: 'A `PaginationLink` with a back arrow and a label. `disabled` on the first page.',
      props: [
        { name: 'children', type: 'ReactNode', default: "'Previous'", description: 'Visible label and name.' },
        {
          name: 'asChild',
          type: 'boolean',
          default: 'false',
          description: 'Your link holds the label; the arrow goes in.',
        },
      ],
      dataAttributes: [{ name: 'data-step', values: 'previous', description: 'Marks the previous link.' }],
    },
    {
      name: 'PaginationNext',
      element: 'a',
      description: 'A `PaginationLink` with a label and a forward arrow. `disabled` on the last page.',
      props: [
        { name: 'children', type: 'ReactNode', default: "'Next'", description: 'Visible label and name.' },
        {
          name: 'asChild',
          type: 'boolean',
          default: 'false',
          description: 'Your link holds the label; the arrow goes in.',
        },
      ],
      dataAttributes: [{ name: 'data-step', values: 'next', description: 'Marks the next link.' }],
    },
    {
      name: 'PaginationEllipsis',
      element: 'span',
      description: 'Pages left out: dots with a visually hidden label.',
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
      title: 'Pages from a range',
      description: '`getPaginationRange` returns the pages and ellipses, in a list of stable length.',
      code: `const page: number = 5;
const pageCount: number = 12;
const href = (n: number) => \`?page=\${n}\`;

<Pagination>
  <PaginationList>
    <PaginationItem>
      <PaginationPrevious href={href(page - 1)} disabled={page === 1} />
    </PaginationItem>
    {getPaginationRange({ page, pageCount }).map((item) => (
      <PaginationItem key={item}>
        {typeof item === 'number' ? (
          <PaginationLink href={href(item)} current={item === page} aria-label={\`Page \${item}\`}>
            {item}
          </PaginationLink>
        ) : (
          <PaginationEllipsis />
        )}
      </PaginationItem>
    ))}
    <PaginationItem>
      <PaginationNext href={href(page + 1)} disabled={page === pageCount} />
    </PaginationItem>
  </PaginationList>
</Pagination>`,
    },
  ],
  accessibility: {
    keyboard: [
      { keys: 'Tab / Shift+Tab', description: 'Moves between the links.' },
      { keys: 'Enter', description: 'Follows the focused link.' },
    ],
    notes: [
      'A `<nav>` landmark (translate `aria-label`). The current page has `aria-current="page"` and keeps its `href`.',
      'A disabled link has no `href`, `role="link"` and `aria-disabled="true"`, and leaves the tab order.',
      'Previous and next keep a visible label as their name; arrows are hidden and mirror in RTL.',
      'Bare numbers read as "1, link": add `aria-label="Page 1"`. Ellipses read their `label`.',
      'The current page differs by border and fill, not colour alone. Forced colors: `LinkText`, `CanvasText`, `GrayText`.',
    ],
  },
  tokens: [
    { name: '--nt-pagination-height', description: 'Height and minimum width of a link (set by `size`).' },
    { name: '--nt-pagination-padding-x', description: 'Horizontal padding of a link (set by `size`).' },
    { name: '--nt-pagination-gap', description: 'Space between links.' },
    { name: '--nt-pagination-radius', description: 'Corner radius of a link.' },
    { name: '--nt-pagination-font-size', description: 'Text size (set by `size`).' },
    { name: '--nt-pagination-font-weight', description: 'Text weight.' },
    { name: '--nt-pagination-icon-size', description: 'Size of the arrows and the dots.' },
    { name: '--nt-pagination-color', description: 'Colour of a link at rest.' },
    { name: '--nt-pagination-bg-hover', description: 'Background of a link on hover.' },
    { name: '--nt-pagination-current-bg', description: 'Background of the current page.' },
    { name: '--nt-pagination-current-color', description: 'Text colour of the current page.' },
    { name: '--nt-pagination-current-border', description: 'Border colour of the current page.' },
  ],
  dependencies: { primitives: ['slot', 'visually-hidden'], components: [], npm: [] },
};
