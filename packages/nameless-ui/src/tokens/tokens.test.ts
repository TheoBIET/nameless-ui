import { describe, expect, it } from 'vitest';

import { allTokens, foundationTokens } from './definitions.ts';
import { cssVar, PREFIX } from './prefix.ts';
import { renderTailwindCss, renderThemeCss, renderTokensCss } from './render.ts';

const REF = new RegExp(`var\\(--${PREFIX}-([a-z0-9-]+)\\)`, 'g');

function references(value: string): string[] {
  return [...value.matchAll(REF)].map((match) => match[1] ?? '');
}

describe('token definitions', () => {
  const names = new Set(allTokens.map((token) => token.name));

  it('has unique names', () => {
    expect(names.size).toBe(allTokens.length);
  });

  it('only references tokens that exist', () => {
    const missing = allTokens.flatMap((token) =>
      references(token.value)
        .filter((name) => !names.has(name))
        .map((name) => `${token.name} → ${name}`),
    );
    expect(missing).toEqual([]);
  });

  it('has no reference cycles', () => {
    const graph = new Map(allTokens.map((token) => [token.name, references(token.value)]));
    const visiting = new Set<string>();
    const done = new Set<string>();
    const visit = (name: string, path: string[]): void => {
      if (done.has(name)) return;
      if (visiting.has(name)) throw new Error(`cycle: ${[...path, name].join(' → ')}`);
      visiting.add(name);
      for (const next of graph.get(name) ?? []) visit(next, [...path, name]);
      visiting.delete(name);
      done.add(name);
    };
    expect(() => {
      for (const name of graph.keys()) visit(name, []);
    }).not.toThrow();
  });

  it('keeps foundation tokens independent of semantic ones', () => {
    const foundation = new Set(foundationTokens.map((token) => token.name));
    const leaks = foundationTokens.flatMap((token) => references(token.value).filter((name) => !foundation.has(name)));
    expect(leaks).toEqual([]);
  });

  it('documents every token', () => {
    expect(allTokens.filter((token) => token.description.trim().length < 5)).toEqual([]);
  });
});

describe('rendering', () => {
  it('declares every token in tokens.css inside the tokens layer', () => {
    const css = renderTokensCss();
    expect(css).toContain('@layer nameless.tokens {');
    for (const token of allTokens) expect(css).toContain(`${cssVar(token.name)}: `);
  });

  it('zeroes motion under prefers-reduced-motion', () => {
    expect(renderTokensCss()).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*--nl-motion-reduce: 0;/);
  });

  it('makes themes self-contained and rejects unknown tokens', () => {
    const css = renderThemeCss({ name: 'test', label: 'Test', description: 'Test theme', tokens: { radius: '0' } });
    expect(css).toContain("[data-nl-theme='test']");
    expect(css).toContain('--nl-radius: 0;');
    expect(css).toContain('--nl-primary: ');
    expect(() =>
      renderThemeCss({ name: 'bad', label: 'Bad', description: 'Bad theme', tokens: { 'not-a-token': '1' } }),
    ).toThrow(/unknown token/);
  });

  it('bridges tokens to Tailwind v4 theme variables', () => {
    const css = renderTailwindCss();
    expect(css).toContain("@import './styles.css' layer(components);");
    expect(css).toContain('--color-nl-primary: var(--nl-primary);');
    expect(css).toContain('--radius-nl-md: var(--nl-radius-md);');
    expect(css).toContain('--font-nl-sans: var(--nl-font-family);');
    expect(css).not.toContain('--color-nl-shadow-color');
  });
});
