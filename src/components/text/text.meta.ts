import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Text',
  slug: 'text',
  category: 'foundations',
  status: 'stable',
  since: '0.12.0',
  description:
    'Body text on the type scale: nine sizes, four weights, eight tones, single-line truncation and line clamping. Every style inherits from the surrounding text until set.',
  whenToUse: [
    'Paragraphs, captions, helper text, numbers and labels that need a size, a weight or a tone from the type scale.',
    'Cutting a long title or description to one line (`truncate`) or a few (`lineClamp`) in a card or a list.',
  ],
  whenNotToUse: [
    'A section title: use a Heading, so it is in the document outline.',
    'A form label: use the Field `Label`, which is wired to its control.',
    'Status that must stand out as a unit: use a Badge. Colour alone never carries meaning, whatever the tone.',
  ],
  parts: [
    {
      name: 'Text',
      element: 'span',
      description:
        'The text. Renders a `<span>` by default, a `<p>` or a `<div>` with `as`, any element with `asChild`. Server-safe: no hooks, no `"use client"`.',
      props: [
        {
          name: 'as',
          type: "'span' | 'p' | 'div'",
          default: "'span'",
          description: 'Element to render. Use `asChild` for any other element.',
        },
        {
          name: 'size',
          type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl'",
          description:
            'A step of the type scale (`--nt-text-<size>`), with a matching line height. Inherits when unset.',
        },
        {
          name: 'weight',
          type: "'regular' | 'medium' | 'semibold' | 'bold'",
          description: 'Font weight from the weight tokens. Inherits when unset.',
        },
        {
          name: 'tone',
          type: "'neutral' | 'muted' | 'subtle' | 'primary' | 'success' | 'warning' | 'danger' | 'info'",
          description:
            'Colour from the semantic text tokens (`--nt-text`, `--nt-text-muted`, `--nt-<tone>-text`…). Inherits when unset.',
        },
        {
          name: 'truncate',
          type: 'boolean',
          default: 'false',
          description: 'Keep to one line with an ellipsis. Makes an inline `<span>` a block.',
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
          description: 'Render the single child element (`<label>`, `<strong>`, `<li>`, a Link…) with the text styles.',
        },
      ],
      dataAttributes: [
        { name: 'data-size', values: 'xs | sm | md | lg | xl | 2xl | 3xl | 4xl | 5xl', description: 'Size, when set.' },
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
      title: 'Sizes, weights and tones',
      code: `<Text as="p" size="lg" weight="medium">Your workspace is ready.</Text>
<Text as="p" tone="muted">Invite your team to start collaborating.</Text>
<Text size="sm" tone="danger">Payment failed.</Text>`,
    },
    {
      title: 'Truncate and clamp',
      code: `<Text truncate title="quarterly-report-final-v3-reviewed.pdf">quarterly-report-final-v3-reviewed.pdf</Text>
<Text as="p" lineClamp={2}>A long description that stops after two lines with an ellipsis.</Text>`,
    },
    {
      title: 'Another element',
      code: `<Text asChild size="sm" weight="semibold">
  <strong>Required</strong>
</Text>`,
    },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Plain text: no role, not focusable. Choose the element for its meaning (`as="p"` for a paragraph, `asChild` with `<strong>` for importance); the size never implies it.',
      'Every tone uses a semantic text token checked for 4.5:1 contrast on the page surfaces in each theme and mode.',
      'A tone never carries meaning alone: say "Payment failed", not only red text.',
      'Truncated and clamped text stays whole in the DOM, so screen readers read all of it. Sighted users lose the end: give the full text another way (a `title`, a tooltip, a detail view) when it matters.',
      'Sizes come from the rem-based type scale, so text follows the browser font size and zoom.',
      'Forced-colors mode: the system text colour replaces every tone.',
    ],
  },
  tokens: [
    { name: '--nt-typography-font-size', description: 'Font size (default `1em`: inherits).' },
    { name: '--nt-typography-line-height', description: 'Line height, set with `size`.' },
    { name: '--nt-typography-font-weight', description: 'Font weight, set with `weight`.' },
    { name: '--nt-typography-color', description: 'Text colour (default `currentColor`: inherits).' },
    { name: '--nt-typography-line-clamp', description: 'Number of lines kept by `lineClamp`.' },
  ],
  dependencies: { primitives: ['slot'], components: [], npm: [] },
};
