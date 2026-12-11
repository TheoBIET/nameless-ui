import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Separator',
  slug: 'separator',
  category: 'data-display',
  status: 'stable',
  since: '0.4.0',
  description: 'A horizontal or vertical line that divides content, optionally with a centred label.',
  whenToUse: [
    'Dividing groups of related content in a menu, a card, a toolbar or a form ("or" between sign-in options).',
    'Use `decorative={false}` when the line marks a real thematic break that should be exposed to assistive technology.',
  ],
  whenNotToUse: [
    'Spacing: use margins or gaps. A line is not a layout tool.',
    'Headings: a labelled separator is a visual divider, not a section title. Use a heading for structure.',
  ],
  parts: [
    {
      name: 'Separator',
      element: 'div',
      description:
        'The separator, built on the headless `Separator` primitive. Extends native `<div>` props. Server-safe.',
      props: [
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          default: "'horizontal'",
          description: 'Direction of the line. A vertical separator stretches to the height of its flex container.',
        },
        {
          name: 'decorative',
          type: 'boolean',
          default: 'true',
          description:
            'Decorative: `role="none"`. When `false`: `role="separator"`, plus `aria-orientation="vertical"` when vertical.',
        },
        {
          name: 'label',
          type: 'ReactNode',
          description:
            'Visible text centred between two lines. Rendered as plain text; the separator is then always `role="none"`.',
        },
        { name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child (e.g. `<hr>`).' },
      ],
      dataAttributes: [
        { name: 'data-orientation', values: 'horizontal | vertical', description: 'Current orientation.' },
        { name: 'data-labelled', values: 'present with a label', description: 'A label is rendered.' },
      ],
    },
  ],
  examples: [
    {
      title: 'Between sections',
      code: `<Separator decorative={false} />`,
    },
    { title: 'Labelled', code: `<Separator label="or" />` },
    {
      title: 'Vertical, in a toolbar',
      code: `<div style={{ display: 'flex', gap: 8 }}>
  <Button variant="ghost">Cut</Button>
  <Separator orientation="vertical" />
  <Button variant="ghost">Paste</Button>
</div>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/separator/',
    keyboard: [],
    notes: [
      'Static separator: not focusable, no keyboard interaction.',
      'Decorative by default (`role="none"`) so screen readers do not announce a meaningless "separator".',
      'Non-decorative: `role="separator"`; `aria-orientation="vertical"` is only written for vertical ones (horizontal is the implicit value).',
      'A label is visible text, never an `aria-label`: `role="separator"` has presentational children, which would hide the text from assistive technology. The lines are CSS pseudo-elements.',
      'The line colour is decorative (`--nl-border`); label text uses `--nl-text-muted` (AA on the page).',
      'Forced-colors mode: lines use `CanvasText`.',
    ],
  },
  tokens: [
    { name: '--nl-separator-color', description: 'Line colour.' },
    { name: '--nl-separator-thickness', description: 'Line thickness.' },
    { name: '--nl-separator-gap', description: 'Space between the label and the lines.' },
    { name: '--nl-separator-margin', description: 'Outer margin.' },
    { name: '--nl-separator-label-color', description: 'Label text colour.' },
    { name: '--nl-separator-label-font-size', description: 'Label text size.' },
  ],
  dependencies: { primitives: ['separator', 'primitive', 'slot'], components: [], npm: [] },
};
