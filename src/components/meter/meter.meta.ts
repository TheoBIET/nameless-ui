import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Meter',
  slug: 'meter',
  category: 'data-display',
  status: 'experimental',
  since: '0.19.0',
  description:
    'A value in a known range (storage, a quota, a context window), with the `<meter>` states and an optional stacked breakdown. Server-safe.',
  whenToUse: [
    'A measurement against a known maximum, where "too high" or "too low" can matter: usage, quotas, battery, strength.',
  ],
  whenNotToUse: ['The progress of a task toward completion: use Progress.', 'A value the user sets: use a Slider.'],
  parts: [
    {
      name: 'Meter',
      element: 'div',
      className: 'nt-meter',
      description: '`role="meter"`: label, value text and bar. Extends native `<div>` props.',
      props: [
        { name: 'value', type: 'number', description: 'Clamped into the range. Defaults to the sum of `segments`.' },
        { name: 'min', type: 'number', default: '0', description: 'Lower bound.' },
        { name: 'max', type: 'number', default: 'min + 100', description: 'Upper bound, greater than `min`.' },
        { name: 'low', type: 'number', default: 'min', description: 'Top of the low region, as on `<meter>`.' },
        { name: 'high', type: 'number', default: 'max', description: 'Bottom of the high region, as on `<meter>`.' },
        {
          name: 'optimum',
          type: 'number',
          default: 'the middle',
          description: 'The best value: its region is optimum, the far one critical.',
        },
        { name: 'label', type: 'string', description: 'Visible name, also the accessible name. Translate it.' },
        {
          name: 'getValueLabel',
          type: '(value: number, details: MeterValueDetails) => string',
          default: '"62%"',
          description: 'Shown value text and `aria-valuetext`. `details` has min, max, percent and state.',
        },
        {
          name: 'showValue',
          type: 'boolean',
          default: 'true',
          description: 'Show the value text. The state icon shows either way.',
        },
        {
          name: 'segments',
          type: 'MeterSegment[]',
          description: '`{ value, label, color? }` stacked in order. Describe them with `MeterLegend`.',
        },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Bar thickness.' },
      ],
      dataAttributes: [
        { name: 'data-state', values: 'optimum | suboptimal | critical', description: 'Region of the value.' },
        { name: 'data-size', values: 'sm | md | lg', description: 'Current size.' },
        { name: 'data-segmented', values: 'present', description: 'Set when `segments` is given.' },
      ],
    },
    {
      name: 'MeterLegend',
      element: 'ul',
      className: 'nt-meter-legend',
      description: 'Each segment in text: swatch, label, value. After the meter or in a Popover.',
      props: [
        { name: 'segments', type: 'MeterSegment[]', required: true, description: 'The meter’s segments.' },
        {
          name: 'formatValue',
          type: '(value: number, segment: MeterSegment) => ReactNode',
          description: 'Value text, e.g. "12k".',
        },
      ],
    },
  ],
  examples: [
    {
      title: 'Usage with thresholds',
      code: `<Meter label="Storage" value={92} low={70} high={90} optimum={0} />`,
    },
    {
      title: 'Breakdown',
      code: `const segments = [
  { label: 'System prompt', value: 12_000 },
  { label: 'Messages', value: 80_000 },
  { label: 'Tool results', value: 32_000 },
];

<div>
  <Meter
    label="Context window"
    max={200_000}
    high={160_000}
    optimum={0}
    segments={segments}
    getValueLabel={(value, { percent }) => \`\${Math.round(percent)}% used, \${value / 1000}k of 200k tokens\`}
  />
  <MeterLegend aria-label="Context window breakdown" segments={segments} formatValue={(v) => \`\${v / 1000}k\`} />
</div>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/meter/',
    keyboard: [],
    notes: [
      'A `div` with `role="meter"`, `aria-valuemin`, `-max`, `-now` and `-valuetext`; not focusable. The visible label and value are hidden, since the meter says them.',
      'Named by `label`, `aria-label` or `aria-labelledby`; without any, it warns once in development.',
      'States follow `<meter>`. A suboptimal value shows a triangle, a critical one an octagon: never colour alone. Say the state in `getValueLabel`.',
      'Segments are described by `MeterLegend`, a list read in bar order. Values use tabular numbers; the bar does not tween under reduced motion.',
      'Forced colors: bar in `Highlight` with gaps between segments, track outlined.',
    ],
  },
  tokens: [
    { name: '--nt-meter-height', description: 'Bar thickness.' },
    { name: '--nt-meter-radius', description: 'Bar corner radius.' },
    { name: '--nt-meter-gap', description: 'Space between the header and the bar.' },
    { name: '--nt-meter-track', description: 'Track colour.' },
    { name: '--nt-meter-optimum', description: 'Fill of an optimum value.' },
    { name: '--nt-meter-suboptimal', description: 'Fill of a suboptimal value.' },
    { name: '--nt-meter-critical', description: 'Fill of a critical value.' },
    { name: '--nt-meter-font-size', description: 'Header text size.' },
    { name: '--nt-meter-label-color', description: 'Label colour.' },
    { name: '--nt-meter-value-color', description: 'Value colour of an optimum value.' },
    {
      name: '--nt-meter-segment-gap',
      description: 'Gap between segments, taken out of the filled length: at most half of it in all.',
    },
    { name: '--nt-meter-segment-1', description: 'Segment palette, 1 to 4, derived from the accent.' },
    { name: '--nt-meter-segment-2', description: 'Second segment colour.' },
    { name: '--nt-meter-segment-3', description: 'Third segment colour.' },
    { name: '--nt-meter-segment-4', description: 'Fourth segment colour.' },
  ],
  dependencies: { primitives: [], components: [], npm: [] },
};
