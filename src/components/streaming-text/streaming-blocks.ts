// Splits streamed text into the blocks a screen reader can hear whole: paragraphs, headings, list items and code
// blocks. It reads Markdown block syntax just enough to find where a block ends; it does not render Markdown.

export type StreamingTextBlockKind = 'paragraph' | 'heading' | 'list-item' | 'code';

export interface ScannedBlock {
  kind: StreamingTextBlockKind;
  /** The block's source text, without the line break that ends it. */
  raw: string;
  /** Code blocks only: lines between the fences. */
  lines?: number;
  /** Code blocks only: the first word of the opening fence's info string. */
  language?: string | undefined;
}

export interface ScanResult {
  /** Blocks completed between `from` and `consumed`, in order. */
  blocks: ScannedBlock[];
  /** Offset where the next scan starts: the start of the first incomplete block, or the end of the text. */
  consumed: number;
}

const BLANK = /^\s*$/;
// A fence at any indentation, by spaces or tabs: in a list item, often nested in LLM output, it sits 4 or more columns
// in. Outside a list, a fence indented that far is an indented code block holding a fence, still code to a listener.
const FENCE = /^[ \t]*(`{3,}|~{3,})(.*)$/;
const HEADING = /^ {0,3}#{1,6}(?:\s|$)/;
const THEMATIC_BREAK = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const LIST_ITEM = /^\s*(?:[-*+]|\d{1,9}[.)])(?:\s|$)/;

interface Open {
  kind: 'paragraph' | 'list-item' | 'code';
  start: number;
  end: number;
  fence?: string;
  /** Code blocks only: the opening fence's indentation, in columns. */
  indent?: number;
  language?: string | undefined;
}

/**
 * Scans `text` from `from`, which must be the start of a line where no block is open (0, or a previous `consumed`).
 * Only lines ended by a line break count, since the end of a streamed line can still change what it is. With `final`,
 * the text is complete: its last line counts and the open block, even an unclosed code fence, is reported.
 */
export function scanBlocks(text: string, from: number, final: boolean): ScanResult {
  const blocks: ScannedBlock[] = [];
  let consumed = from;
  let open: Open | null = null;

  const close = (block: Open, end: number) => {
    const raw = text.slice(block.start, end).replace(/\r?\n$/, '');
    if (block.kind === 'code') {
      const lines = raw.split(/\r?\n/);
      const closed = lines.length > 1 && isClosingFence(lines.at(-1) ?? '', block.fence ?? '', block.indent ?? 0);
      blocks.push({ kind: 'code', raw, lines: lines.length - (closed ? 2 : 1), language: block.language });
    } else {
      blocks.push({ kind: block.kind, raw });
    }
  };

  let lineStart = from;
  while (lineStart < text.length) {
    const newline = text.indexOf('\n', lineStart);
    if (newline === -1 && !final) break;
    const lineEnd = newline === -1 ? text.length : newline + 1;
    const line = text.slice(lineStart, newline === -1 ? text.length : newline).replace(/\r$/, '');

    if (open?.kind === 'code') {
      open.end = lineEnd;
      if (isClosingFence(line, open.fence ?? '', open.indent ?? 0)) {
        close(open, lineEnd);
        open = null;
        consumed = lineEnd;
      }
    } else if (BLANK.test(line) || THEMATIC_BREAK.test(line)) {
      if (open) close(open, open.end);
      open = null;
      consumed = lineEnd;
    } else if (FENCE.test(line) && !isBacktickFenceWithBacktickInfo(line)) {
      if (open) close(open, open.end);
      const [, fence = '', info = ''] = FENCE.exec(line) ?? [];
      open = {
        kind: 'code',
        start: lineStart,
        end: lineEnd,
        fence,
        indent: indentWidth(line),
        language: info.trim().split(/\s+/)[0] || undefined,
      };
      consumed = lineStart;
    } else if (HEADING.test(line)) {
      if (open) close(open, open.end);
      open = null;
      blocks.push({ kind: 'heading', raw: line });
      consumed = lineEnd;
    } else if (LIST_ITEM.test(line)) {
      if (open) close(open, open.end);
      open = { kind: 'list-item', start: lineStart, end: lineEnd };
      consumed = lineStart;
    } else if (open) {
      // A paragraph line, or a list item's continuation (indented or lazy).
      open.end = lineEnd;
    } else {
      open = { kind: 'paragraph', start: lineStart, end: lineEnd };
      consumed = lineStart;
    }
    lineStart = lineEnd;
  }

  if (final) {
    if (open) close(open, open.end);
    consumed = text.length;
  }
  return { blocks, consumed };
}

/**
 * A closing fence: the same character, at least as long, and at most 3 columns deeper than the opening fence (as
 * CommonMark measures from the fence's container). A more indented fence is a line of code, as in a Markdown sample.
 */
function isClosingFence(line: string, fence: string, indent: number): boolean {
  const match = /^[ \t]*(`{3,}|~{3,})[ \t]*$/.exec(line);
  const closing = match?.[1];
  return (
    closing !== undefined &&
    closing[0] === fence[0] &&
    closing.length >= fence.length &&
    indentWidth(line) <= indent + 3
  );
}

/** The width of a line's leading spaces and tabs, in columns, with a tab stop every 4 columns. */
function indentWidth(line: string): number {
  let columns = 0;
  for (const char of line) {
    if (char === ' ') columns += 1;
    else if (char === '\t') columns += 4 - (columns % 4);
    else break;
  }
  return columns;
}

/** A backtick fence's info string may not contain a backtick (CommonMark): "```js`" is inline code, not a fence. */
function isBacktickFenceWithBacktickInfo(line: string): boolean {
  const [, fence = '', info = ''] = FENCE.exec(line) ?? [];
  return fence.startsWith('`') && info.includes('`');
}

/** Inline Markdown removed for listening: links and images keep their text, emphasis and code lose their marks. */
function stripInline(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`+([^`]+?)`+/g, '$1')
    .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '$1')
    .replace(/__(?=\S)(.+?)(?<=\S)__/g, '$1')
    .replace(/~~(?=\S)(.+?)(?<=\S)~~/g, '$1')
    .replace(/(^|[\s(])\*(?=\S)([^*\n]*?\S)\*(?=$|[\s).,!?:;])/g, '$1$2')
    .replace(/(^|[\s(])_(?=\S)([^_\n]*?\S)_(?=$|[\s).,!?:;])/g, '$1$2');
}

/**
 * The text a block is announced with: Markdown marks removed, lines joined. A code block is never read out: it is
 * reported by its size, through `codeBlockLabel`.
 */
export function blockToPlainText(
  block: ScannedBlock,
  codeBlockLabel: (lines: number, language: string | undefined) => string,
): string {
  if (block.kind === 'code') return codeBlockLabel(block.lines ?? 0, block.language);
  const lines = block.raw.split(/\r?\n/).map((line) => {
    if (block.kind === 'heading') return line.replace(/^ {0,3}#{1,6}\s*/, '').replace(/\s+#+\s*$/, '');
    let rest = line.replace(/^ {0,3}(?:>\s?)+/, '');
    if (block.kind === 'list-item') {
      rest = rest
        .replace(/^\s*[-*+]\s+/, '')
        .replace(/^\s*(\d{1,9})[.)]\s+/, '$1. ')
        .replace(/^\[[ xX]\]\s+/, '');
    }
    return rest;
  });
  return stripInline(lines.join(' ')).replace(/\s+/g, ' ').trim();
}
