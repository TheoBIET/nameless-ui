'use client';

import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react';

import { cx } from '../../utils/cx.ts';
import { useCallbackRef } from '../../utils/use-callback-ref.ts';
import { blockToPlainText, scanBlocks, type StreamingTextBlockKind } from './streaming-blocks.ts';

export type { StreamingTextBlockKind };

export interface StreamingTextRenderState {
  /** True while the text is still growing. */
  streaming: boolean;
}

export interface StreamingTextBlock {
  kind: StreamingTextBlockKind;
  /** What to announce: plain text, or the code block's label. Same as the first argument of `onBlock`. */
  text: string;
  /** The block's source text, Markdown included. */
  raw: string;
  /** Code blocks only: lines between the fences. */
  lines?: number | undefined;
  /** Code blocks only: the language named after the opening fence. */
  language?: string | undefined;
}

export interface StreamingTextProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The text so far. While streaming, it only grows; a text that does not start with the previous one is a new answer. */
  text: string;
  /** True while more text is coming: sets `aria-busy` and shows the caret. */
  streaming?: boolean | undefined;
  /**
   * Renders the text, e.g. with a streaming-safe Markdown renderer. Defaults to plain paragraphs, split at blank lines.
   * Keep the output stable for text that has not changed, so earlier blocks are not re-created at each token.
   */
  render?: ((text: string, state: StreamingTextRenderState) => ReactNode) | undefined;
  /**
   * Called once per completed block (paragraph, heading, list item, closed code fence), in order, with its plain text.
   * A code block is reported by `getCodeBlockLabel`, never by its content. Blocks are only reported while streaming and
   * when the stream ends, not for text that was already complete. Give them to the live announcer.
   */
  onBlock?: ((blockText: string, block: StreamingTextBlock) => void) | undefined;
  /** Text for a completed code block. Defaults to "Code block, 12 lines". Translate it. */
  getCodeBlockLabel?: ((lines: number, language: string | undefined) => string) | undefined;
  /** Shows the caret while streaming. Turn it off when `render` draws its own. */
  caret?: boolean | undefined;
}

export function defaultCodeBlockLabel(lines: number): string {
  return `Code block, ${lines} ${lines === 1 ? 'line' : 'lines'}`;
}

function Caret() {
  return <span className="nt-streaming-text-caret" aria-hidden="true" />;
}

/** Plain paragraphs, split at blank lines; the caret sits at the end of the last one. */
function renderParagraphs(text: string, caret: boolean): ReactNode {
  const paragraphs = text
    .split(/\r?\n[ \t]*\r?\n/)
    .map((paragraph) => paragraph.replace(/^(?:\r?\n)+|(?:\r?\n)+$/g, ''))
    .filter((paragraph) => paragraph !== '');
  if (paragraphs.length === 0) paragraphs.push('');
  return paragraphs.map((paragraph, index) => (
    // Index keys are stable: text only grows at the end, so earlier paragraphs keep their nodes.
    // oxlint-disable-next-line react/no-array-index-key
    <p key={index} className="nt-streaming-text-paragraph">
      {paragraph}
      {caret && index === paragraphs.length - 1 && <Caret />}
    </p>
  ));
}

/**
 * Text that grows while a response streams in. Visual only: it is never a live region. It sets `aria-busy` while
 * streaming and reports each completed block through `onBlock`, which the conversation gives to the live announcer.
 */
export function StreamingText({
  text,
  streaming = false,
  render,
  onBlock,
  getCodeBlockLabel = defaultCodeBlockLabel,
  caret = true,
  className,
  ...props
}: StreamingTextProps) {
  const report = useCallbackRef(onBlock);
  const label = useCallbackRef(getCodeBlockLabel);
  // What has been scanned (blocks already reported), and whether the previous run was streaming.
  const tracked = useRef({ prefix: '', streaming: false });

  useEffect(() => {
    const state = tracked.current;
    const ending = state.streaming && !streaming;
    state.streaming = streaming;
    if (!text.startsWith(state.prefix)) state.prefix = '';
    const { blocks, consumed } = scanBlocks(text, state.prefix.length, ending);
    state.prefix = text.slice(0, consumed);
    // Text that was complete before it was shown (history, a re-render) is not announced.
    if (!streaming && !ending) return;
    for (const block of blocks) {
      const plain = blockToPlainText(
        block,
        (lines, language) => label(lines, language) ?? defaultCodeBlockLabel(lines),
      );
      if (plain === '') continue;
      report(plain, { ...block, text: plain });
    }
  }, [text, streaming, report, label]);

  const showCaret = streaming && caret;
  return (
    <div
      {...props}
      className={cx('nt-streaming-text', className)}
      data-state={streaming ? 'streaming' : 'complete'}
      aria-busy={streaming ? true : undefined}
    >
      {render ? (
        <>
          {render(text, { streaming })}
          {showCaret && <Caret />}
        </>
      ) : (
        renderParagraphs(text, showCaret)
      )}
    </div>
  );
}
