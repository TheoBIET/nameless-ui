import { describe, expect, it } from 'vitest';

import { blockToPlainText, scanBlocks } from './streaming-blocks.ts';

function kinds(text: string, final = false) {
  return scanBlocks(text, 0, final).blocks.map((block) => [block.kind, block.raw]);
}

describe('scanBlocks', () => {
  it('completes a paragraph only at a blank line', () => {
    expect(kinds('First paragraph')).toEqual([]);
    expect(kinds('First paragraph\n')).toEqual([]);
    expect(kinds('First paragraph\nstill the same one\n')).toEqual([]);
    expect(kinds('First paragraph\nstill the same one\n\n')).toEqual([
      ['paragraph', 'First paragraph\nstill the same one'],
    ]);
  });

  it('flushes what is left when the text is final', () => {
    expect(kinds('One\n\nTwo', true)).toEqual([
      ['paragraph', 'One'],
      ['paragraph', 'Two'],
    ]);
  });

  it('waits for the end of a line before deciding what it is', () => {
    // "-" could still become a list item or a thematic break.
    expect(kinds('Intro\n-')).toEqual([]);
    expect(kinds('Intro\n- first\n')).toEqual([['paragraph', 'Intro']]);
  });

  it('completes a list item when the next item, a blank line or another block starts', () => {
    expect(kinds('- one\n- two\n')).toEqual([['list-item', '- one']]);
    expect(kinds('- one\n- two\n\n')).toEqual([
      ['list-item', '- one'],
      ['list-item', '- two'],
    ]);
    expect(kinds('1. one\n2) two\n# Title\n')).toEqual([
      ['list-item', '1. one'],
      ['list-item', '2) two'],
      ['heading', '# Title'],
    ]);
  });

  it('keeps continuation lines in their list item', () => {
    expect(kinds('- one\n  more of one\n- two\n')).toEqual([['list-item', '- one\n  more of one']]);
  });

  it('completes a heading as soon as its line ends', () => {
    expect(kinds('## Setup')).toEqual([]);
    expect(kinds('## Setup\n')).toEqual([['heading', '## Setup']]);
  });

  it('completes a code block at its closing fence, with its line count and language', () => {
    const open = scanBlocks('```ts\nconst a = 1;\n\nconst b = 2;\n', 0, false);
    expect(open.blocks).toEqual([]);
    expect(open.consumed).toBe(0);

    const closed = scanBlocks('```ts\nconst a = 1;\n\nconst b = 2;\n```\n', 0, false);
    expect(closed.blocks).toEqual([
      { kind: 'code', raw: '```ts\nconst a = 1;\n\nconst b = 2;\n```', lines: 3, language: 'ts' },
    ]);
  });

  it('does not close a fence on a shorter fence, another fence character or an info string', () => {
    expect(kinds('````\na\n```\n~~~\n```js\n')).toEqual([]);
    expect(kinds('````\na\n```\n~~~\n```js\n`````\n')).toEqual([['code', '````\na\n```\n~~~\n```js\n`````']]);
    expect(kinds('~~~\nb\n~~~\n')).toEqual([['code', '~~~\nb\n~~~']]);
  });

  it('ends the paragraph before a fence or a heading without a blank line', () => {
    expect(kinds('Look:\n```\n')).toEqual([['paragraph', 'Look:']]);
    expect(kinds('Look:\n# Next\n')).toEqual([
      ['paragraph', 'Look:'],
      ['heading', '# Next'],
    ]);
  });

  it('finds a fence inside a list item indented by 4 spaces', () => {
    const text = '- Install it:\n    ```sh\n    npm install nothing\n    ```\n- Done\n';
    expect(scanBlocks(text, 0, false).blocks).toEqual([
      { kind: 'list-item', raw: '- Install it:' },
      { kind: 'code', raw: '    ```sh\n    npm install nothing\n    ```', lines: 1, language: 'sh' },
    ]);
  });

  it('finds a fence inside a list item indented by a tab', () => {
    const text = '- Install it:\n\t```sh\n\tnpm install nothing\n\t```\n- Done\n';
    expect(scanBlocks(text, 0, false).blocks).toEqual([
      { kind: 'list-item', raw: '- Install it:' },
      { kind: 'code', raw: '\t```sh\n\tnpm install nothing\n\t```', lines: 1, language: 'sh' },
    ]);
  });

  it('finds a fence in a nested list item, after a blank line and across scans', () => {
    const text =
      '1. Setup\n   - Install it:\n\n       ```sh\n       npm install nothing\n\n       npm test\n       ```\n';
    expect(kinds(text)).toEqual([
      ['list-item', '1. Setup'],
      ['list-item', '   - Install it:'],
      ['code', '       ```sh\n       npm install nothing\n\n       npm test\n       ```'],
    ]);
    // Streamed line by line: each scan resumes from the previous `consumed`, with no list context to carry.
    const raws: string[] = [];
    let consumed = 0;
    for (let end = 1; end <= text.length; end += 1) {
      const result = scanBlocks(text.slice(0, end), consumed, false);
      raws.push(...result.blocks.map((block) => block.raw));
      consumed = result.consumed;
    }
    expect(raws).toEqual(kinds(text).map(([, raw]) => raw));
  });

  it('closes an indented fence only on a fence indented like it, and goes on after it', () => {
    // Inside a top-level code block, an indented fence is code: it does not close the block.
    expect(kinds('```md\n- a\n    ```\n    b\n    ```\n```\n')).toEqual([
      ['code', '```md\n- a\n    ```\n    b\n    ```\n```'],
    ]);
    expect(kinds('- a\n    ```\n    b\n    ```\nAfter the list\n\n')).toEqual([
      ['list-item', '- a'],
      ['code', '    ```\n    b\n    ```'],
      ['paragraph', 'After the list'],
    ]);
  });

  it('reports an unclosed code block when the text is final', () => {
    expect(scanBlocks('```\na\nb', 0, true).blocks).toEqual([
      { kind: 'code', raw: '```\na\nb', lines: 2, language: undefined },
    ]);
  });

  it('skips thematic breaks and blank lines', () => {
    expect(kinds('\n\n---\n\n***\nText\n\n')).toEqual([['paragraph', 'Text']]);
  });

  it('handles Windows line endings', () => {
    expect(kinds('One\r\n\r\n- two\r\n\r\n')).toEqual([
      ['paragraph', 'One'],
      ['list-item', '- two'],
    ]);
  });

  it('resumes from `consumed` and reports each block once', () => {
    const text = 'One\n\nTwo\n\nThr';
    const first = scanBlocks(text, 0, false);
    expect(first.blocks.map((block) => block.raw)).toEqual(['One', 'Two']);
    expect(text.slice(first.consumed)).toBe('Thr');

    const next = `${text}ee\n\n`;
    const second = scanBlocks(next, first.consumed, false);
    expect(second.blocks.map((block) => block.raw)).toEqual(['Three']);
    expect(second.consumed).toBe(next.length);
  });
});

describe('blockToPlainText', () => {
  const label = (lines: number) => `Code block, ${lines} ${lines === 1 ? 'line' : 'lines'}`;
  const plain = (text: string) => {
    const block = scanBlocks(text, 0, true).blocks[0];
    return block ? blockToPlainText(block, label) : undefined;
  };

  it('reports a code block by its size, never its content', () => {
    expect(plain('```js\nalert(1)\n```')).toBe('Code block, 1 line');
    expect(plain('```\na\nb\nc\n```')).toBe('Code block, 3 lines');
  });

  it('strips markdown syntax', () => {
    expect(plain('## Install *now* ##')).toBe('Install now');
    expect(plain('- Run `pnpm add` and **restart**')).toBe('Run pnpm add and restart');
    expect(plain('3. Read [the guide](https://example.com) ![diagram](d.png)')).toBe('3. Read the guide diagram');
    expect(plain('> Quoted\n> text, ~~gone~~ __bold__ _em_')).toBe('Quoted text, gone bold em');
    expect(plain('- [x] Done')).toBe('Done');
  });

  it('leaves plain text alone', () => {
    expect(plain('2 * 3 * 4 = 24, snake_case_name, a*b')).toBe('2 * 3 * 4 = 24, snake_case_name, a*b');
    expect(plain('Line one\nline two')).toBe('Line one line two');
  });
});
