import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Spinner',
  slug: 'spinner',
  category: 'feedback',
  status: 'stable',
  since: '0.12.0',
  description:
    'A small rotating ring for a short wait of unknown length, with a label for assistive technology. Takes the current text colour. Three sizes.',
  whenToUse: [
    'A short wait inside or next to a control, a card or a line of text.',
    'Pair it with visible text ("Saving…") when there is room; the label is then `null`.',
  ],
  whenNotToUse: [
    'A pending button: use `Button loading`, which keeps the width and the accessible name.',
    'A task whose progress you can measure, or that occupies a whole region: use Progress.',
    'Content whose shape you know: use a Skeleton.',
  ],
  parts: [
    {
      name: 'Spinner',
      element: 'span',
      description:
        'A `role="status"` span holding the ring and the visually hidden label. Extends native `<span>` props. Server-safe: no hooks, no `"use client"`.',
      props: [
        {
          name: 'label',
          type: 'ReactNode',
          default: "'Loading'",
          description:
            'What is loading, read by assistive technology and hidden from sight. `null` makes the spinner decorative (`aria-hidden`, no role).',
        },
        {
          name: 'size',
          type: "'sm' | 'md' | 'lg'",
          default: "'md'",
          description: 'Diameter and thickness of the ring.',
        },
      ],
      dataAttributes: [{ name: 'data-size', values: 'sm | md | lg', description: 'Current size.' }],
    },
  ],
  examples: [
    {
      title: 'Labelled',
      code: `<Spinner label="Loading orders" />`,
    },
    {
      title: 'Next to visible text',
      code: `<p style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
  <Spinner label={null} size="sm" />
  Saving your changes…
</p>`,
    },
    {
      title: 'Coloured',
      code: `<Spinner size="lg" style={{ color: 'var(--nt-info)' }} />`,
    },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'A `role="status"` region (polite live region) whose only text is the visually hidden label: screen readers can find it, and most announce it when it appears.',
      'The ring is `aria-hidden`. With `label={null}` the whole spinner is decorative, for when visible text already says what is happening.',
      'Not focusable. Set `aria-busy="true"` on the region being loaded, and announce the result when it arrives.',
      'Reduced motion: the ring keeps turning, but slowly (2.4s a turn), so the wait stays visible without fast motion.',
      'Forced-colors mode: the arc is drawn in CanvasText on a GrayText track.',
    ],
  },
  tokens: [
    { name: '--nt-spinner-size', description: 'Diameter (set by size).' },
    { name: '--nt-spinner-thickness', description: 'Ring thickness.' },
    { name: '--nt-spinner-color', description: 'Arc colour (the current text colour by default).' },
    { name: '--nt-spinner-track', description: 'Track colour (the text colour at 20% by default).' },
    { name: '--nt-spinner-duration', description: 'Duration of one turn.' },
  ],
  dependencies: { primitives: ['visually-hidden'], components: [], npm: [] },
};
