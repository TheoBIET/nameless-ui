import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { render, screen } from '@testing-library/react';
import { createRef, StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { StreamingText } from './streaming-text.tsx';
import type { StreamingTextProps } from './streaming-text.tsx';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, 'streaming-text.css'), 'utf8');
const source = readFileSync(join(here, 'streaming-text.tsx'), 'utf8');

function root(container: HTMLElement) {
  return container.querySelector('.nt-streaming-text') as HTMLElement;
}

/** Renders, then feeds `chunks` one by one as a stream would, and ends the stream when `end` is set. */
function stream(chunks: string[], props: Partial<StreamingTextProps> = {}, end = true) {
  const onBlock = vi.fn();
  let text = '';
  const view = render(<StreamingText text={text} streaming onBlock={onBlock} {...props} />);
  for (const chunk of chunks) {
    text += chunk;
    view.rerender(<StreamingText text={text} streaming onBlock={onBlock} {...props} />);
  }
  if (end) view.rerender(<StreamingText text={text} streaming={false} onBlock={onBlock} {...props} />);
  return { ...view, onBlock, said: () => onBlock.mock.calls.map(([blockText]) => blockText as string) };
}

describe('StreamingText', () => {
  it('renders plain paragraphs split at blank lines, keeping single line breaks', () => {
    const { container } = render(<StreamingText text={'First line\nsame paragraph\n\n\n\nSecond'} />);
    const paragraphs = [...container.querySelectorAll('p.nt-streaming-text-paragraph')];
    expect(paragraphs.map((p) => p.textContent)).toEqual(['First line\nsame paragraph', 'Second']);
  });

  it('is never a live region and sets aria-busy only while streaming', () => {
    const { container, rerender } = render(<StreamingText text="Hel" streaming />);
    const element = root(container);
    expect(element).toHaveAttribute('aria-busy', 'true');
    expect(element).toHaveAttribute('data-state', 'streaming');
    expect(element).not.toHaveAttribute('aria-live');
    expect(element).not.toHaveAttribute('role');
    expect(element.querySelector('[aria-live], [role="log"], [role="status"]')).toBeNull();

    rerender(<StreamingText text="Hello" />);
    expect(element).not.toHaveAttribute('aria-busy');
    expect(element).toHaveAttribute('data-state', 'complete');
  });

  it('shows an aria-hidden caret at the end of the last paragraph while streaming, and removes it at the end', () => {
    const { container, rerender } = render(<StreamingText text={'One\n\nTw'} streaming />);
    const carets = container.querySelectorAll('.nt-streaming-text-caret');
    expect(carets).toHaveLength(1);
    expect(carets[0]).toHaveAttribute('aria-hidden', 'true');
    expect(carets[0]?.parentElement?.textContent).toBe('Tw');

    rerender(<StreamingText text={'One\n\nTwo'} />);
    expect(container.querySelector('.nt-streaming-text-caret')).toBeNull();
  });

  it('shows the caret before any text arrives, and hides it with caret={false}', () => {
    const { container, rerender } = render(<StreamingText text="" streaming />);
    expect(container.querySelectorAll('p')).toHaveLength(1);
    expect(container.querySelector('.nt-streaming-text-caret')).not.toBeNull();
    rerender(<StreamingText text="" streaming caret={false} />);
    expect(container.querySelector('.nt-streaming-text-caret')).toBeNull();
  });

  it('keeps the nodes of earlier paragraphs as the text grows', () => {
    const { container, rerender } = render(<StreamingText text={'One\n\nTw'} streaming />);
    const first = container.querySelector('p');
    rerender(<StreamingText text={'One\n\nTwo\n\nThree'} streaming />);
    expect(container.querySelector('p')).toBe(first);
    expect(container.querySelectorAll('p')).toHaveLength(3);
  });

  it('renders with `render`, which gets the streaming state, and appends the caret after it', () => {
    const renderText = vi.fn((text: string, { streaming }: { streaming: boolean }) => (
      <article data-streaming={String(streaming)}>{text.toUpperCase()}</article>
    ));
    const { container } = render(<StreamingText text="**hi**" streaming render={renderText} />);
    expect(renderText).toHaveBeenLastCalledWith('**hi**', { streaming: true });
    expect(container.querySelector('article')).toHaveTextContent('**HI**');
    expect(container.querySelector('article')).toHaveAttribute('data-streaming', 'true');
    expect(container.querySelector('p')).toBeNull();
    expect(root(container).lastElementChild).toHaveClass('nt-streaming-text-caret');
  });

  it('forwards the ref, className and native props to the root', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <StreamingText ref={ref} text="Hi" className="answer" id="a1" aria-label="Answer" data-testid="t" />,
    );
    expect(ref.current).toBe(root(container));
    expect(ref.current).toHaveClass('nt-streaming-text', 'answer');
    expect(screen.getByTestId('t')).toHaveAttribute('id', 'a1');
  });

  describe('onBlock', () => {
    it('reports each completed paragraph once, as soon as it is complete', () => {
      const { onBlock, rerender } = stream(['The first', ' paragraph.\n', '\nThe sec', 'ond'], {}, false);
      expect(onBlock).toHaveBeenCalledTimes(1);
      expect(onBlock).toHaveBeenLastCalledWith('The first paragraph.', {
        kind: 'paragraph',
        text: 'The first paragraph.',
        raw: 'The first paragraph.',
      });
      rerender(<StreamingText text={'The first paragraph.\n\nThe second'} streaming={false} onBlock={onBlock} />);
      expect(onBlock).toHaveBeenCalledTimes(2);
      expect(onBlock).toHaveBeenLastCalledWith('The second', expect.objectContaining({ kind: 'paragraph' }));
    });

    it('reports list items one by one, in plain text', () => {
      const { said } = stream(['Steps:\n- Install', ' **it**\n- Run `nothing init`\n', '2. Done']);
      expect(said()).toEqual(['Steps:', 'Install it', 'Run nothing init', '2. Done']);
    });

    it('reports a closed code block by its size, never its content', () => {
      const { said, onBlock } = stream(['Try:\n\n```js\nconst a', ' = 1;\nalert(a);\n```', '\nDone.'], {}, false);
      expect(said()).toEqual(['Try:', 'Code block, 2 lines']);
      expect(onBlock).toHaveBeenLastCalledWith(
        'Code block, 2 lines',
        expect.objectContaining({ kind: 'code', lines: 2, language: 'js' }),
      );
    });

    it('never reads out a code block indented in a nested list, by spaces or a tab', () => {
      for (const indent of ['    ', '\t']) {
        const text = `1. Setup\n   - Install it:\n\n${indent}\`\`\`sh\n${indent}npm install nothing\n${indent}\`\`\`\n2. Done\n`;
        const { said, unmount } = stream([...text]);
        expect(said()).toEqual(['1. Setup', 'Install it:', 'Code block, 1 line', '2. Done']);
        unmount();
      }
    });

    it('says code blocks with getCodeBlockLabel', () => {
      const { said } = stream(['```\nx\n```\n'], {
        getCodeBlockLabel: (lines, language) => `Bloc de code ${language ?? '?'}, ${lines} ligne`,
      });
      expect(said()).toEqual(['Bloc de code ?, 1 ligne']);
    });

    it('reports the last block, even an unclosed code fence, when the stream ends', () => {
      expect(stream(['Intro\n\n```py\nprint(1)\nprint(2)']).said()).toEqual(['Intro', 'Code block, 2 lines']);
    });

    it('does not report text that was already complete when shown', () => {
      const onBlock = vi.fn();
      const { rerender } = render(<StreamingText text={'Old answer.\n\nStill old.'} onBlock={onBlock} />);
      rerender(<StreamingText text={'Old answer.\n\nStill old.'} onBlock={onBlock} className="x" />);
      expect(onBlock).not.toHaveBeenCalled();
    });

    it('reports only the new blocks when a complete text starts streaming again', () => {
      const onBlock = vi.fn();
      const { rerender } = render(<StreamingText text={'Old.\n\n'} onBlock={onBlock} />);
      rerender(<StreamingText text={'Old.\n\nMore.\n\n'} streaming onBlock={onBlock} />);
      expect(onBlock.mock.calls.map(([text]) => String(text))).toEqual(['More.']);
    });

    it('starts over when the text is replaced by one that does not continue it', () => {
      const onBlock = vi.fn();
      const { rerender } = render(<StreamingText text={'First.\n\n'} streaming onBlock={onBlock} />);
      rerender(<StreamingText text={'Regenerated.\n\n'} streaming onBlock={onBlock} />);
      expect(onBlock.mock.calls.map(([text]) => String(text))).toEqual(['First.', 'Regenerated.']);
    });

    it('reports nothing twice under StrictMode', () => {
      const onBlock = vi.fn();
      const view = render(
        <StrictMode>
          <StreamingText text={'A.\n\nB'} streaming onBlock={onBlock} />
        </StrictMode>,
      );
      view.rerender(
        <StrictMode>
          <StreamingText text={'A.\n\nB.'} streaming={false} onBlock={onBlock} />
        </StrictMode>,
      );
      expect(onBlock.mock.calls.map(([text]) => String(text))).toEqual(['A.', 'B.']);
    });

    it('skips blocks with nothing to say', () => {
      expect(stream(['![](chart.png)\n\nText']).said()).toEqual(['Text']);
    });

    it('uses the latest onBlock without reporting again', () => {
      const first = vi.fn();
      const second = vi.fn();
      const { rerender } = render(<StreamingText text={'A.\n\n'} streaming onBlock={first} />);
      rerender(<StreamingText text={'A.\n\nB.\n\n'} streaming onBlock={second} />);
      expect(first.mock.calls.map(([text]) => String(text))).toEqual(['A.']);
      expect(second.mock.calls.map(([text]) => String(text))).toEqual(['B.']);
    });
  });

  it('renders on the server without the caret logic breaking', () => {
    const html = renderToString(<StreamingText text={'One\n\nTwo'} streaming />);
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('nt-streaming-text-caret');
    expect(html).toContain('<p class="nt-streaming-text-paragraph">One</p>');
  });

  it('is a client component', () => {
    expect(source.startsWith("'use client';")).toBe(true);
  });

  describe('styles', () => {
    it('adds no per-token motion to the text', () => {
      const textRules = css.match(/\.nt-streaming-text(?:-paragraph)?\s*\{[^}]*\}/g) ?? [];
      expect(textRules.length).toBeGreaterThan(0);
      for (const rule of textRules) expect(rule).not.toMatch(/animation|transition|filter|opacity/);
    });

    it('never anchors scrolling on the caret', () => {
      expect(css).toMatch(/\.nt-streaming-text-caret\s*\{[^}]*overflow-anchor:\s*none/);
    });

    it('stops the caret blinking under reduced motion', () => {
      expect(css).toMatch(
        /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.nt-streaming-text-caret\s*\{\s*animation:\s*none/,
      );
    });

    it('keeps the caret visible in forced-colors mode', () => {
      expect(css).toMatch(/@media \(forced-colors: active\)\s*\{\s*\.nt-streaming-text-caret\s*\{[^}]*CanvasText/);
    });
  });
});
