import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Heading',
  slug: 'heading',
  category: 'foundations',
  status: 'stable',
  since: '0.14.0',
  description:
    'A section heading whose level (`<h1>`…`<h6>`) and visual size are set apart, so the document outline stays right whatever the design asks for.',
  whenToUse: [
    'Titling a page, a section, a card or a dialog body: every heading enters the outline screen-reader users navigate by.',
    'A design that wants a small `<h2>` or a large `<h4>`: keep the level from the structure and pick the `size`.',
  ],
  whenNotToUse: [
    'Large text that does not start a section (a price, a statistic, a quote): use Text with a `size`.',
    'The title of a Dialog: use `DialogTitle` (it names the dialog), or wrap it with `<Heading asChild>` for the styles.',
  ],
  parts: [
    {
      name: 'Heading',
      element: 'h2',
      description:
        'The heading. Renders `<h{level}>`, or the single child with `asChild`. Extends native heading props. Server-safe: no hooks, no `"use client"`.',
      props: [
        {
          name: 'level',
          type: '1 | 2 | 3 | 4 | 5 | 6',
          default: '2',
          description: 'Rank in the document outline. A value outside 1-6 falls back to 2.',
        },
        {
          name: 'size',
          type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl'",
          description:
            'Visual size on the type scale. Defaults by level: 1 `4xl`, 2 `3xl`, 3 `2xl`, 4 `xl`, 5 `lg`, 6 `md`.',
        },
        {
          name: 'weight',
          type: "'regular' | 'medium' | 'semibold' | 'bold'",
          description: "Font weight. Defaults to the theme's heading weight (`--nt-font-weight-heading`).",
        },
        {
          name: 'tone',
          type: "'neutral' | 'muted' | 'subtle' | 'primary' | 'success' | 'warning' | 'danger' | 'info'",
          description: 'Colour from the semantic text tokens. Inherits when unset.',
        },
        {
          name: 'truncate',
          type: 'boolean',
          default: 'false',
          description: 'Keep to one line with an ellipsis.',
        },
        {
          name: 'lineClamp',
          type: 'number',
          description: 'Clamp to this many lines with an ellipsis. Takes precedence over `truncate`.',
        },
        {
          name: 'asChild',
          type: 'boolean',
          default: 'false',
          description:
            'Render the single child with the heading styles. The child sets the semantics; `level` only picks the default size.',
        },
      ],
      dataAttributes: [
        { name: 'data-level', values: '1 | 2 | 3 | 4 | 5 | 6', description: 'Level.' },
        { name: 'data-size', values: 'xs | sm | md | lg | xl | 2xl | 3xl | 4xl | 5xl', description: 'Resolved size.' },
        { name: 'data-weight', values: 'regular | medium | semibold | bold', description: 'Weight, when set.' },
        {
          name: 'data-tone',
          values: 'neutral | muted | subtle | primary | success | warning | danger | info',
          description: 'Tone, when set.',
        },
        { name: 'data-truncate', values: 'present when truncated', description: 'Single-line truncation is on.' },
        { name: 'data-line-clamp', values: 'present when clamped', description: 'Line clamping is on.' },
      ],
    },
  ],
  examples: [
    {
      title: 'Level and size apart',
      code: `<Heading level={1}>Settings</Heading>
<Heading level={2} size="lg">Notifications</Heading>`,
    },
    {
      title: 'Card title, clamped',
      code: `<Heading level={3} size="md" lineClamp={2}>
  A card title long enough to wrap onto a third line
</Heading>`,
    },
    {
      title: 'Styles on another heading',
      code: `<Heading asChild size="xl">
  <h2 id="billing">Billing</h2>
</Heading>`,
    },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Renders a native `<h1>`…`<h6>`: screen readers list it and jump between headings by level.',
      'Pick `level` from the structure (one `<h1>` per page, no skipped levels) and `size` from the design: the size never changes the level.',
      'With `asChild` the child element carries the semantics; `level` then only sets the default size.',
      'Every tone uses a semantic text token checked for 4.5:1 contrast on the page surfaces in each theme and mode.',
      'Truncated and clamped headings stay whole in the DOM and in the outline.',
      '`text-wrap: balance` evens out the lines of a wrapped heading; the rem-based sizes follow the browser font size and zoom.',
    ],
  },
  tokens: [
    { name: '--nt-heading-font-family', description: 'Font family (default the display family).' },
    { name: '--nt-heading-font-size', description: 'Font size, set with `size`.' },
    { name: '--nt-heading-font-weight', description: "Font weight (default the theme's heading weight)." },
    { name: '--nt-heading-line-height', description: 'Line height, set with `size`.' },
    { name: '--nt-heading-color', description: 'Text colour (default `currentColor`: inherits).' },
    { name: '--nt-heading-line-clamp', description: 'Number of lines kept by `lineClamp`.' },
  ],
  dependencies: { primitives: ['slot'], components: [], npm: [] },
};
