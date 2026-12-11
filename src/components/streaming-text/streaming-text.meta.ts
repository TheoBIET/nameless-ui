import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'StreamingText',
  slug: 'streaming-text',
  category: 'ai',
  status: 'experimental',
  since: '0.22.0',
  description:
    'Text that grows while a response streams in: plain paragraphs or your own Markdown renderer, a caret while streaming, and each completed block reported for the live announcer. Never a live region.',
  whenToUse: [
    'The text of an assistant answer, or any text that arrives in pieces and should stay readable while it grows.',
  ],
  whenNotToUse: [
    'Text that arrives whole: use Text.',
    'A status that must be spoken as it changes: use `announce()` or a Spinner label.',
  ],
  parts: [
    {
      name: 'StreamingText',
      element: 'div',
      className: 'nt-streaming-text',
      description:
        'The text, in plain paragraphs (`p.nt-streaming-text-paragraph`) or what `render` returns. Extends native `<div>` props.',
      props: [
        {
          name: 'text',
          type: 'string',
          required: true,
          description: 'The text so far. It only grows while streaming.',
        },
        {
          name: 'streaming',
          type: 'boolean',
          default: 'false',
          description: 'More text is coming: sets `aria-busy` and shows the caret.',
        },
        {
          name: 'render',
          type: '(text: string, state: { streaming: boolean }) => ReactNode',
          default: 'plain paragraphs',
          description: 'Renders the text, e.g. with a streaming-safe Markdown renderer. No Markdown is bundled.',
        },
        {
          name: 'onBlock',
          type: '(blockText: string, block: StreamingTextBlock) => void',
          description:
            'Once per completed paragraph, heading, list item or closed code fence, in plain text; a code block as its label. Not called for text that was already complete.',
        },
        {
          name: 'getCodeBlockLabel',
          type: '(lines: number, language: string | undefined) => string',
          default: '"Code block, 12 lines"',
          description: 'What `onBlock` says for a code block. Translate it.',
        },
        {
          name: 'caret',
          type: 'boolean',
          default: 'true',
          description: 'Show the caret while streaming. Turn it off when `render` draws its own.',
        },
      ],
      dataAttributes: [
        { name: 'data-state', values: 'streaming | complete', description: 'Whether more text is coming.' },
      ],
    },
  ],
  examples: [
    {
      title: 'Streamed answer, announced block by block',
      description: 'Every block is queued, never coalesced: do not give them an `id`.',
      code: `import { useState } from 'react';

const [answer] = useState({ text: 'The first paragraph.\\n\\nThe second one is still', done: false });

<StreamingText text={answer.text} streaming={!answer.done} onBlock={(blockText) => announce(blockText)} />`,
    },
    {
      title: 'Markdown from your own renderer',
      description: 'The library bundles no Markdown: bring a streaming-safe renderer (the chat block wraps one).',
      code: `// Stand-in for your Markdown renderer.
const Markdown = ({ children }: { children: string }) => <div>{children}</div>;

<StreamingText
  text="Run \`pnpm add\`, then **restart**."
  streaming
  render={(text) => <Markdown>{text}</Markdown>}
  getCodeBlockLabel={(lines) => \`Bloc de code, \${lines} lignes\`}
/>`,
    },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Never a live region: no `aria-live`, no `role="log"`. Streamed tokens would flood the screen reader with fragments. Give the `onBlock` texts to the live announcer instead (`announce`, polite), one completed block at a time.',
      '`aria-busy="true"` while streaming, as a hint; it is removed when the stream ends.',
      'The caret is `aria-hidden` and disappears when the stream ends. A code block is announced as "Code block, N lines", never read out.',
      'Focus never moves to the text. Paragraphs keep their nodes as the text grows, and the caret is never a scroll anchor (`overflow-anchor: none`), so the page does not jump.',
      'No per-token fade, blur or typewriter. Under reduced motion the caret does not blink. Forced colors: caret in `CanvasText`.',
    ],
  },
  tokens: [
    { name: '--nt-streaming-text-gap', description: 'Space between paragraphs.' },
    { name: '--nt-streaming-text-caret-color', description: 'Caret colour.' },
    { name: '--nt-streaming-text-caret-width', description: 'Caret width.' },
    { name: '--nt-streaming-text-caret-blink', description: 'One blink of the caret.' },
  ],
  dependencies: { primitives: [], components: [], npm: [] },
};
