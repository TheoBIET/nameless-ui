import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Skeleton',
  slug: 'skeleton',
  category: 'feedback',
  status: 'stable',
  since: '0.12.0',
  description:
    'A placeholder shaped like content that is still loading: a block, a line of text or a circle, or the exact box of the content it wraps. Hidden from assistive technology.',
  whenToUse: [
    'Content whose layout you know is loading: a list, a card, a profile, a table row.',
    'Wrap the real component (`<Skeleton loading={isLoading}><Button>…</Button></Skeleton>`) so the placeholder has its exact size and nothing jumps when it loads.',
  ],
  whenNotToUse: [
    'Telling anyone that something is loading: the skeleton is silent. Add `aria-busy` on the region, or a Spinner or Progress with a label.',
    'A wait inside a control, or of unknown layout: use a Spinner.',
  ],
  parts: [
    {
      name: 'Skeleton',
      element: 'span',
      description:
        'A `<span>` placeholder, or its single element child when it has one. Extends native `<span>` props. Server-safe: no hooks, no `"use client"`.',
      props: [
        {
          name: 'loading',
          type: 'boolean',
          default: 'true',
          description:
            'Shows the skeleton. Once `false`, renders the children untouched, or nothing when there are none.',
        },
        {
          name: 'shape',
          type: "'rect' | 'text' | 'circle'",
          default: "'rect'",
          description:
            'Outline without children: a full-width block 1rem tall, a line sized to the font, or a 2.5rem circle. Size it with `style` or the tokens.',
        },
      ],
      dataAttributes: [
        { name: 'data-shape', values: 'rect | text | circle', description: 'Shape of a skeleton without children.' },
        {
          name: 'data-content',
          values: 'present when wrapping children',
          description: 'The skeleton takes the size of its children, which are hidden and inert.',
        },
      ],
    },
  ],
  examples: [
    {
      title: 'Shapes',
      code: `<div aria-busy="true" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
  <Skeleton shape="circle" />
  <div style={{ flex: 1 }}>
    <Skeleton shape="text" style={{ width: '40%' }} />
    <Skeleton shape="text" />
  </div>
</div>`,
    },
    {
      title: 'Wrapping the real content',
      description: 'The placeholder takes the exact size of the button; once loaded the button renders untouched.',
      code: `function Toolbar({ loading }: { loading: boolean }) {
  return (
    <Skeleton loading={loading}>
      <Button>Publish</Button>
    </Skeleton>
  );
}`,
    },
    {
      title: 'Inline text',
      code: `<p>
  Signed in as <Skeleton>Ada Lovelace</Skeleton>
</p>`,
    },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Always `aria-hidden="true"`: a placeholder has nothing to say. Wrapped content is also `inert`, so nothing in it can be focused, clicked or read.',
      'Convey the loading state elsewhere: `aria-busy="true"` on the region that is loading, or a labelled Spinner or Progress, and remove it when the content arrives.',
      'Wrapping the real component keeps the layout stable: no shift when the content appears (CLS).',
      'Reduced motion: the pulse stops; the skeleton holds still.',
      'Forced-colors mode: the placeholder is filled with GrayText so its shape stays visible.',
    ],
  },
  tokens: [
    { name: '--nt-skeleton-bg', description: 'Placeholder colour.' },
    { name: '--nt-skeleton-radius', description: 'Corner radius (full for `circle`).' },
    { name: '--nt-skeleton-width', description: 'Width of a standalone skeleton (100%, or the circle size).' },
    { name: '--nt-skeleton-height', description: 'Height of a standalone skeleton (1rem, 0.8em for text).' },
    { name: '--nt-skeleton-circle-size', description: 'Diameter of the `circle` shape.' },
    { name: '--nt-skeleton-duration', description: 'Duration of one pulse.' },
  ],
  dependencies: { primitives: ['slot'], components: [], npm: [] },
};
