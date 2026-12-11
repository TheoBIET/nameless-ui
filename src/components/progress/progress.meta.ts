import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Progress',
  slug: 'progress',
  category: 'feedback',
  status: 'stable',
  since: '0.14.0',
  description:
    'A linear progress bar for a task under way: determinate when the amount done is known, indeterminate when it is not. Three sizes, six tones.',
  whenToUse: [
    'An upload, an import, an install or a multi-step task where you can tell how much is done.',
    'Work of unknown length that occupies a whole region or page: leave `value` out for the indeterminate bar.',
  ],
  whenNotToUse: [
    'A short wait inside a control or next to text: use a Spinner.',
    'Content that is still loading and whose shape you know: use a Skeleton.',
    'A static measurement within a known range (disk usage, a score): that is a meter, not progress.',
  ],
  parts: [
    {
      name: 'Progress',
      element: 'div',
      description:
        'The track, with `role="progressbar"` and the value attributes; renders its indicator. Extends native `<div>` props. Server-safe: no hooks, no `"use client"`.',
      props: [
        {
          name: 'value',
          type: 'number | null',
          description:
            'Work done, from 0 to `max`, clamped into that range. Leave it out (or `null`) for indeterminate.',
        },
        { name: 'max', type: 'number', default: '100', description: 'Value of a finished task. Must be above 0.' },
        {
          name: 'getValueLabel',
          type: '(value: number, max: number) => string',
          default: '`${percent}%`',
          description: 'Builds `aria-valuetext`, e.g. "3 of 8 files". Not called while indeterminate.',
        },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Thickness of the bar.' },
        {
          name: 'tone',
          type: "'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'",
          default: "'primary'",
          description: 'Colour of the indicator.',
        },
      ],
      dataAttributes: [
        {
          name: 'data-state',
          values: 'indeterminate | loading | complete',
          description: '`complete` once `value` reaches `max`.',
        },
        { name: 'data-value', values: 'number', description: 'The clamped value; absent while indeterminate.' },
        { name: 'data-max', values: 'number', description: 'The effective maximum.' },
        { name: 'data-size', values: 'sm | md | lg', description: 'Current size.' },
        {
          name: 'data-tone',
          values: 'neutral | primary | success | warning | danger | info',
          description: 'Current tone.',
        },
      ],
    },
  ],
  examples: [
    {
      title: 'Determinate',
      code: `<Progress aria-label="Uploading report.pdf" value={42} />`,
    },
    {
      title: 'With a visible label and value',
      code: `<div style={{ display: 'grid', gap: 6 }}>
  <span id="import-label">Importing contacts</span>
  <Progress
    aria-labelledby="import-label"
    value={120}
    max={480}
    getValueLabel={(value, max) => \`\${value} of \${max} contacts\`}
  />
</div>`,
    },
    {
      title: 'Indeterminate',
      code: `<Progress aria-label="Preparing your export" />`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/TR/wai-aria-1.2/#progressbar',
    keyboard: [],
    notes: [
      '`role="progressbar"` with `aria-valuemin="0"`, `aria-valuemax` and `aria-valuenow`; `aria-valuenow` is left out while indeterminate, which is how assistive technology knows the amount is unknown.',
      '`aria-valuetext` gives the value in words ("42%" by default); pass `getValueLabel` for units that mean more ("3 of 8 files").',
      'A progress bar needs a name: `aria-label`, or `aria-labelledby` pointing at the visible label.',
      'Not focusable and not a live region: screen readers read it when they reach it. Announce the start and the end of the task (a status message, a toast), not every step.',
      'Set `aria-busy="true"` on the region being updated, and point to the bar with `aria-describedby` if useful.',
      'The indicator is at least 3:1 against the track in every theme and mode; colour never says success or failure alone.',
      'Reduced motion: the indeterminate bar stops sliding and fades slowly in place; determinate changes jump instead of easing.',
      'Forced-colors mode: the track gets a CanvasText border and the indicator is drawn in Highlight.',
      'Right-to-left: the bar fills from the inline start (logical properties).',
    ],
  },
  tokens: [
    { name: '--nt-progress-height', description: 'Thickness of the bar (set by size).' },
    { name: '--nt-progress-radius', description: 'Corner radius of the track and indicator.' },
    { name: '--nt-progress-track', description: 'Track colour.' },
    { name: '--nt-progress-indicator', description: 'Indicator colour (set by tone).' },
    { name: '--nt-progress-indeterminate-width', description: 'Width of the sliding indeterminate segment.' },
    { name: '--nt-progress-indeterminate-duration', description: 'Duration of one indeterminate sweep.' },
  ],
  dependencies: { primitives: [], components: [], npm: [] },
};
