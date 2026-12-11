import type { ComponentMeta } from '../../meta/types.ts';

const asChild = (description = 'Render the single child element instead.') => ({
  name: 'asChild',
  type: 'boolean',
  default: 'false',
  description,
});

export const meta: ComponentMeta = {
  name: 'EmptyState',
  slug: 'empty-state',
  category: 'data-display',
  status: 'stable',
  since: '0.21.0',
  description:
    'Says there is nothing to show yet, why, and what to do next: an icon on a soft tile, a title, one line of text and up to two actions. `inline` fits a table, a list or a chart plot area; `page` fills an empty page. Server-safe parts, each with `asChild`; the title level is settable.',
  whenToUse: [
    'A collection with no items yet (first use), with the action that creates the first one.',
    'A search or a filter that matched nothing, with a way to clear it.',
    'A chart or a table with no data for the selected range: `inline`, inside the plot area or a full-width cell.',
  ],
  whenNotToUse: [
    'An error or a failed load: say what went wrong and offer a retry with an alert, not an empty state.',
    'Content still loading: show a skeleton until the result is known.',
    'A transient confirmation ("Saved"): use a toast or inline feedback.',
  ],
  parts: [
    {
      name: 'EmptyState',
      element: 'div',
      description: 'The container. Centres its parts in the space it fills; no role and no live region.',
      props: [
        {
          name: 'variant',
          type: "'inline' | 'page'",
          default: "'inline'",
          description: 'Inline in a table, a list or a chart, or the whole content of a page.',
        },
        asChild('Render the single child instead: `<section>`, `<li>`.'),
      ],
      dataAttributes: [{ name: 'data-variant', values: 'inline | page', description: 'Current variant.' }],
    },
    {
      name: 'EmptyStateIcon',
      element: 'div',
      description: 'A soft tile around one icon, hidden from assistive technology.',
      props: [asChild()],
    },
    {
      name: 'EmptyStateTitle',
      element: 'h2',
      description: 'What is empty, in a few words.',
      props: [
        {
          name: 'level',
          type: '1 | 2 | 3 | 4 | 5 | 6',
          default: '2',
          description: 'Heading rank (`<h1>`…`<h6>`), from the outline around the empty state.',
        },
        asChild('Render the single child instead, e.g. a `<p>` where a heading would clutter the outline.'),
      ],
    },
    {
      name: 'EmptyStateDescription',
      element: 'p',
      description: 'One line of muted text: why it is empty or what to do.',
      props: [asChild()],
    },
    {
      name: 'EmptyStateActions',
      element: 'div',
      description: 'Up to two actions, the primary one first, in a centred row that wraps.',
      props: [asChild()],
    },
  ],
  examples: [
    {
      title: 'Page',
      code: `import { FolderOpenIcon } from '@getnothing/icons';

<EmptyState variant="page">
  <EmptyStateIcon>
    <FolderOpenIcon />
  </EmptyStateIcon>
  <EmptyStateTitle>No projects yet</EmptyStateTitle>
  <EmptyStateDescription>Projects group your tasks, files and people in one place.</EmptyStateDescription>
  <EmptyStateActions>
    <Button>New project</Button>
    <Button variant="ghost" tone="neutral">Import</Button>
  </EmptyStateActions>
</EmptyState>`,
    },
    {
      title: 'Inline, in a table',
      code: `import { MagnifyingGlassIcon } from '@getnothing/icons';

<table>
  <thead>
    <tr><th>Invoice</th><th>Amount</th></tr>
  </thead>
  <tbody>
    <tr>
      <td colSpan={2}>
        <EmptyState>
          <EmptyStateIcon>
            <MagnifyingGlassIcon />
          </EmptyStateIcon>
          <EmptyStateTitle level={3}>No invoices match “atlas”</EmptyStateTitle>
          <EmptyStateDescription>Check the spelling or clear the search.</EmptyStateDescription>
          <EmptyStateActions>
            <Button size="sm" variant="outline" tone="neutral">Clear search</Button>
          </EmptyStateActions>
        </EmptyState>
      </td>
    </tr>
  </tbody>
</table>`,
    },
    {
      title: 'Announce results that become empty',
      description:
        'The empty state has no live region. When a filter empties the list, announce it from the code that filtered.',
      code: `import { useEffect } from 'react';

const results: string[] = [];
const query = 'atlas';
useEffect(() => {
  if (results.length === 0) announce(\`No results for “\${query}”\`);
}, [results.length, query]);

<EmptyState>
  <EmptyStateTitle level={3}>No results for “{query}”</EmptyStateTitle>
</EmptyState>`,
    },
  ],
  accessibility: {
    keyboard: [
      { keys: 'Tab', description: 'Moves to the actions, in order. The empty state itself is not focusable.' },
    ],
    notes: [
      'A `<div>` with no role: use `asChild` with `<section>` (named by the title) for a landmark, or `<li>` in a list.',
      '`EmptyStateTitle` is an `<h2>` by default; set `level` to fit the outline, or use `asChild` with a `<p>` where a heading would add noise (a small list, a chart).',
      'No live region by default: rendering content is not a status message. When results become empty after a user action, announce it, e.g. with `announce()`.',
      'The icon tile is decorative (`aria-hidden`): the title carries the meaning.',
      'Text wraps at any width and the actions wrap onto several lines, so it reflows at 400 % zoom.',
      'Forced colors: the tile keeps a `CanvasText` border.',
    ],
  },
  tokens: [
    { name: '--nt-empty-state-padding-block', description: 'Block padding.' },
    { name: '--nt-empty-state-padding-inline', description: 'Inline padding.' },
    { name: '--nt-empty-state-gap', description: 'Space between the icon, the text and the actions.' },
    { name: '--nt-empty-state-text-gap', description: 'Title to description space.' },
    { name: '--nt-empty-state-text-max-width', description: 'Maximum line length of the title and description.' },
    { name: '--nt-empty-state-icon-tile-size', description: 'Icon tile width and height.' },
    { name: '--nt-empty-state-icon-size', description: 'Icon size.' },
    { name: '--nt-empty-state-icon-bg', description: 'Icon tile background.' },
    { name: '--nt-empty-state-icon-fg', description: 'Icon colour.' },
    { name: '--nt-empty-state-icon-radius', description: 'Icon tile corner radius.' },
    { name: '--nt-empty-state-title-size', description: 'Title size.' },
    { name: '--nt-empty-state-title-weight', description: 'Title weight.' },
    { name: '--nt-empty-state-description-color', description: 'Description colour.' },
    { name: '--nt-empty-state-description-size', description: 'Description size.' },
    { name: '--nt-empty-state-actions-gap', description: 'Space between the actions.' },
  ],
  dependencies: { primitives: ['slot'], components: [], npm: [] },
};
