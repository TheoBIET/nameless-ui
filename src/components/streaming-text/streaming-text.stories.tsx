import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { announce } from '../../utils/announce.ts';
import { Button } from '../button/button.tsx';
import { StreamingText } from './streaming-text.tsx';

const meta = {
  title: 'AI/StreamingText',
  component: StreamingText,
  args: {
    text: 'Cascade layers decide which rules win before specificity does.\n\nThe library puts its rules in `nothing.components`, so any unlayered rule of yours wins without `!important`.',
    streaming: false,
  },
  argTypes: { streaming: { control: 'boolean' }, caret: { control: 'boolean' } },
} satisfies Meta<typeof StreamingText>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--nt-space-4)', width: 'min(100%, 560px)', ...style }}>{children}</div>
  );
}

const ANSWER = [
  'To theme the library, override its foundation tokens in one CSS file.',
  '',
  'Steps:',
  '- Pick a theme with `data-nt-theme` on the root.',
  '- Override the tokens you want, unlayered.',
  '',
  '```css',
  ':root {',
  '  --nt-primary: #4f46e5;',
  '}',
  '```',
  '',
  'Every component follows, in light and dark.',
].join('\n');

/** Splits text into token-sized chunks, as a model would send them. */
function chunks(text: string): string[] {
  return text.match(/\s*\S+|\s+$/g) ?? [];
}

/** Streams `text` into state, one chunk every `interval` ms, when `run` turns true. */
function useFakeStream(text: string, interval: number) {
  const [state, setState] = useState({ text: '', streaming: false });
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const start = () => {
    clearInterval(timer.current);
    const parts = chunks(text);
    let index = 0;
    setState({ text: '', streaming: true });
    timer.current = setInterval(() => {
      index++;
      const done = index >= parts.length;
      setState({ text: parts.slice(0, index).join(''), streaming: !done });
      if (done) clearInterval(timer.current);
    }, interval);
  };
  useEffect(() => () => clearInterval(timer.current), []);
  return { ...state, start };
}

export const Default: Story = {
  render: (args) => (
    <Stack>
      <StreamingText {...args} />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.nt-streaming-text')!;
    await expect(root.querySelectorAll('p')).toHaveLength(2);
    await expect(root).not.toHaveAttribute('aria-busy');
    await expect(root.querySelector('.nt-streaming-text-caret')).toBeNull();
  },
};

/** Mid-stream: `aria-busy` is set and the caret sits after the last word. */
export const States: Story = {
  render: () => (
    <Stack>
      <StreamingText text="" streaming />
      <StreamingText text={'The first paragraph is complete.\n\nThe second one is still arri'} streaming />
      <StreamingText text={'The first paragraph is complete.\n\nThe second one is complete too.'} />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const [empty, streaming, done] = canvasElement.querySelectorAll('.nt-streaming-text');
    await expect(empty).toHaveAttribute('aria-busy', 'true');
    await expect(streaming).toHaveAttribute('data-state', 'streaming');
    await expect(streaming!.querySelector('p:last-child .nt-streaming-text-caret')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    await expect(done).toHaveAttribute('data-state', 'complete');
    const caret = streaming!.querySelector('.nt-streaming-text-caret')!;
    await expect(getComputedStyle(caret).overflowAnchor).toBe('none');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    await expect(getComputedStyle(caret).animationName === 'none').toBe(reduced);
  },
};

/**
 * A full stream. Each completed block is given to the live announcer (`announce`), and listed below so you can see
 * what a screen reader hears: paragraphs and list items whole, the code block by its size.
 */
export const Streaming: Story = {
  render: function Render() {
    const stream = useFakeStream(ANSWER, 30);
    const [heard, setHeard] = useState<string[]>([]);
    return (
      <Stack>
        <Button
          onClick={() => {
            setHeard([]);
            stream.start();
          }}
        >
          Stream an answer
        </Button>
        <StreamingText
          text={stream.text}
          streaming={stream.streaming}
          onBlock={(blockText) => {
            announce(blockText);
            setHeard((current) => [...current, blockText]);
          }}
        />
        <section aria-labelledby="heard" style={{ borderBlockStart: '1px solid var(--nt-border)' }}>
          <h3 id="heard" style={{ fontSize: 'var(--nt-text-sm)', margin: 'var(--nt-space-3) 0 var(--nt-space-1)' }}>
            Announced
          </h3>
          <ol data-testid="heard" style={{ margin: 0, color: 'var(--nt-text-muted)', fontSize: 'var(--nt-text-sm)' }}>
            {heard.map((line, index) => (
              // oxlint-disable-next-line react/no-array-index-key
              <li key={index}>{line}</li>
            ))}
          </ol>
        </section>
      </Stack>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Stream an answer' }));
    const root = canvasElement.querySelector('.nt-streaming-text')!;
    await waitFor(() => expect(root).toHaveAttribute('aria-busy', 'true'));
    await waitFor(() => expect(root).toHaveAttribute('data-state', 'complete'), { timeout: 5000 });
    await expect(root).not.toHaveAttribute('aria-live');
    await expect(root.querySelector('.nt-streaming-text-caret')).toBeNull();
    // The last block is reported by an effect once the stream ends, so the list catches up a render later.
    const heard = () => [...canvas.getByTestId('heard').querySelectorAll('li')].map((li) => li.textContent);
    await waitFor(() =>
      expect(heard()).toEqual([
        'To theme the library, override its foundation tokens in one CSS file.',
        'Steps:',
        'Pick a theme with data-nt-theme on the root.',
        'Override the tokens you want, unlayered.',
        'Code block, 3 lines',
        'Every component follows, in light and dark.',
      ]),
    );
  },
};

/** `render` takes over: here a stand-in for a Markdown renderer. The caret follows the rendered output. */
export const Composition: Story = {
  render: () => (
    <Stack>
      <StreamingText
        text={'Headline\n\nBody text that is still stream'}
        streaming
        render={(text, { streaming }) => {
          const [title, ...rest] = text.split('\n\n');
          return (
            <>
              <h3 style={{ margin: '0 0 var(--nt-space-2)', fontSize: 'var(--nt-text-lg)' }}>{title}</h3>
              <p style={{ margin: 0, display: 'inline' }} data-streaming={streaming}>
                {rest.join(' ')}
              </p>
            </>
          );
        }}
      />
    </Stack>
  ),
};

export const Customization: Story = {
  render: () => (
    <Stack>
      <StreamingText
        text={'Tighter paragraphs\n\nand an accent caret.'}
        streaming
        style={
          {
            '--nt-streaming-text-gap': 'var(--nt-space-1)',
            '--nt-streaming-text-caret-color': 'var(--nt-primary)',
            '--nt-streaming-text-caret-width': '2px',
          } as CSSProperties
        }
      />
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: () => (
    <Stack>
      <StreamingText
        text={
          'A very long link with no spaces: https://example.com/a/really/long/path/that/would/overflow/a/narrow/column/without/wrapping/anywhere'
        }
      />
      <StreamingText text={'Indented\n    text and  double  spaces\nare kept as typed.'} />
      <StreamingText text={'\n\n\nLeading and trailing blank lines are dropped.\n\n\n'} />
      <StreamingText text={'Right-to-left: مرحبا بالعالم'} streaming style={{ direction: 'rtl' }} />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const [long] = canvasElement.querySelectorAll<HTMLElement>('.nt-streaming-text');
    await expect(long!.scrollWidth).toBeLessThanOrEqual(long!.clientWidth);
  },
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section
            key={`${theme}-${mode}`}
            data-nt-theme={theme}
            data-nt-mode={mode}
            aria-label={`${theme} ${mode}`}
            style={{ padding: 'var(--nt-space-6)', background: 'var(--nt-background)', color: 'var(--nt-text)' }}
          >
            <StreamingText text={'A complete paragraph.\n\nAnd one still stream'} streaming />
          </section>
        )),
      )}
    </div>
  ),
};
