import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Badge',
  slug: 'badge',
  category: 'data-display',
  status: 'stable',
  since: '0.3.0',
  description:
    'A small non-interactive pill for a status, a count or a category. Three variants, six tones, two sizes.',
  whenToUse: [
    'Showing a status ("Active", "Failed"), a category, a count or a "New" marker next to other content.',
    'Pair the tone with a meaningful label: colour alone never carries the message.',
  ],
  whenNotToUse: [
    'Anything clickable or removable: use a Button or a dedicated chip/tag component.',
    'Announcing something that just happened: use a live region or an alert.',
  ],
  parts: [
    {
      name: 'Badge',
      element: 'span',
      description: 'The badge. Extends native `<span>` props. Server-safe: no hooks, no `"use client"`.',
      props: [
        {
          name: 'variant',
          type: "'solid' | 'soft' | 'outline'",
          default: "'soft'",
          description: 'Visual weight.',
        },
        {
          name: 'tone',
          type: "'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'",
          default: "'neutral'",
          description: 'Colour intent.',
        },
        { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Height, padding and font size.' },
        {
          name: 'dot',
          type: 'boolean',
          default: 'false',
          description: 'Leading coloured dot, hidden from assistive technology.',
        },
        {
          name: 'asChild',
          type: 'boolean',
          default: 'false',
          description: 'Render the single child element with the badge styles (the `dot` is not rendered).',
        },
      ],
      dataAttributes: [
        { name: 'data-variant', values: 'solid | soft | outline', description: 'Current variant.' },
        {
          name: 'data-tone',
          values: 'neutral | primary | success | warning | danger | info',
          description: 'Current tone.',
        },
        { name: 'data-size', values: 'sm | md', description: 'Current size.' },
        { name: 'data-dot', values: 'present with a dot', description: 'A leading dot is rendered.' },
      ],
    },
  ],
  examples: [
    {
      title: 'Status',
      code: `<Badge tone="success" dot>Active</Badge>
<Badge tone="danger" variant="solid">Failed</Badge>
<Badge tone="info" variant="outline" size="sm">Beta</Badge>`,
    },
    {
      title: 'Inside a heading',
      code: `<h2>Billing <Badge tone="primary" variant="solid" size="sm">New</Badge></h2>`,
    },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Plain text in a `<span>`: not focusable, no role, read in the flow of the surrounding content.',
      'Colour is never the only carrier of meaning: always include a text label (a bare dot or colour is not enough).',
      'The `dot` is decorative and `aria-hidden`.',
      'Text uses the `*-foreground` / `*-text` semantic tokens, checked for contrast in every theme and mode.',
      'A badge that changes at runtime is not announced; wrap it in a live region if it must be.',
      'Forced-colors mode: border and dot fall back to system colours.',
    ],
  },
  tokens: [
    { name: '--nt-badge-height', description: 'Minimum height.' },
    { name: '--nt-badge-padding-x', description: 'Horizontal padding.' },
    { name: '--nt-badge-gap', description: 'Space between dot or icon and label.' },
    { name: '--nt-badge-radius', description: 'Corner radius (pill by default).' },
    { name: '--nt-badge-font-size', description: 'Label size.' },
    { name: '--nt-badge-font-weight', description: 'Label weight.' },
    { name: '--nt-badge-border-width', description: 'Border width (visible on outline).' },
    { name: '--nt-badge-dot-size', description: 'Diameter of the dot.' },
    { name: '--nt-badge-bg', description: 'Resolved background (set by variant and tone).' },
    { name: '--nt-badge-fg', description: 'Resolved text colour (set by variant and tone).' },
  ],
  dependencies: { primitives: ['slot'], components: [], npm: [] },
};
