import { describe, expect, it } from 'vitest';

import { allTokens, foundationTokens } from './definitions.ts';
import { cssVar, PREFIX } from './prefix.ts';
import { renderTailwindCss, renderThemeCss, renderTokensCss, renderTokensJson, tokenAliases } from './render.ts';
import type { TokenDefinition } from './types.ts';

const REF = new RegExp(`var\\(--${PREFIX}-([a-z0-9-]+)\\)`, 'g');

function references(value: string): string[] {
  return [...value.matchAll(REF)].map((match) => match[1] ?? '');
}

describe('token definitions', () => {
  const names = new Set(allTokens.map((token) => token.name));
  // A renamed token is never declared: nothing may read its old name.
  const declared = new Set(allTokens.filter((token) => !token.deprecated?.replacement).map((token) => token.name));

  it('has unique names', () => {
    expect(names.size).toBe(allTokens.length);
  });

  it('only references tokens that exist', () => {
    const missing = allTokens.flatMap((token) =>
      references(token.value)
        .filter((name) => !declared.has(name))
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
    expect(css).toContain('@layer nothing.tokens {');
    for (const token of allTokens.filter((entry) => !entry.deprecated?.replacement)) {
      expect(css).toContain(`${cssVar(token.name)}: `);
    }
  });

  it('zeroes motion under prefers-reduced-motion', () => {
    expect(renderTokensCss()).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*--nt-motion-reduce: 0;/);
  });

  it('drops movement but keeps fades under reduced motion', () => {
    const value = (name: string) => allTokens.find((token) => token.name === name)?.value ?? '';
    const movement = allTokens.filter((token) =>
      /^(enter|exit)-(distance|scale)$|^swap-blur$|^stagger$|^press-scale-/.test(token.name),
    );
    expect(movement).toHaveLength(9);
    for (const token of movement) expect(token.value, token.name).toContain('* var(--nt-motion-reduce))');
    // At 0 the enter duration is the fast one (0.6); the exit duration does not depend on the factor.
    expect(value('duration-enter')).toContain('(0.6 + 0.4 * var(--nt-motion-reduce))');
    expect(value('duration-exit')).not.toContain('--nt-motion-reduce');
  });

  it('keeps loops running whatever the motion scale: a frozen loop reads as a value', () => {
    for (const name of ['duration-spin', 'duration-pulse', 'duration-blink']) {
      expect(allTokens.find((token) => token.name === name)?.value).toMatch(/^\d+ms$/);
    }
  });

  it('makes themes self-contained and rejects unknown tokens', () => {
    const css = renderThemeCss({ name: 'test', label: 'Test', description: 'Test theme', tokens: { radius: '0' } });
    expect(css).toContain("[data-nt-theme='test']");
    expect(css).toContain('--nt-radius: 0;');
    expect(css).toContain('--nt-primary: ');
    expect(() =>
      renderThemeCss({ name: 'bad', label: 'Bad', description: 'Bad theme', tokens: { 'not-a-token': '1' } }),
    ).toThrow(/unknown token/);
  });

  it('bridges tokens to Tailwind v4 theme variables', () => {
    const css = renderTailwindCss();
    expect(css).toContain("@import './styles.css' layer(components);");
    expect(css).toContain('--color-nt-primary: var(--nt-primary);');
    expect(css).toContain('--radius-nt-md: var(--nt-radius-md);');
    expect(css).toContain('--font-nt-sans: var(--nt-font-family);');
    expect(css).not.toContain('--color-nt-shadow-color');
  });
});

describe('deprecated tokens (ADR-020)', () => {
  const deprecation = { since: '0.12.0', removeIn: '0.13.0', reason: 'Renamed.' };
  const token = (name: string, extra: Partial<TokenDefinition> = {}): TokenDefinition => ({
    name,
    tier: 'semantic',
    category: 'radius',
    value: '8px',
    description: `The ${name} radius.`,
    ...extra,
  });
  const renamed: TokenDefinition[] = [
    token('radius-panel', { value: '12px' }),
    token('radius-surface', { deprecated: { ...deprecation, replacement: 'radius-panel' } }),
    token('radius-card', { deprecated: { ...deprecation, replacement: 'radius-panel' } }),
    token('radius-legacy', { deprecated: deprecation }),
  ];

  it('makes the replacement read the old names first, so their overrides keep working', () => {
    const css = renderTokensCss(renamed);
    expect(css).toContain('--nt-radius-panel: var(--nt-radius-surface, var(--nt-radius-card, 12px));');
    expect(css).not.toContain('--nt-radius-surface:');
    expect(css).not.toContain('--nt-radius-card:');
  });

  it('keeps declaring a deprecated token that has no replacement', () => {
    expect(renderTokensCss(renamed)).toContain('--nt-radius-legacy: 8px;');
  });

  it('keeps the old Tailwind utility on the replacement', () => {
    const css = renderTailwindCss(renamed);
    expect(css).toContain('--radius-nt-panel: var(--nt-radius-panel);');
    expect(css).toContain('--radius-nt-surface: var(--nt-radius-panel);');
  });

  it('lists old names in tokens.json with their deprecation', () => {
    const entry = renderTokensJson(renamed).tokens.find((item) => item.name === 'radius-surface');
    expect(entry).toMatchObject({ cssVar: '--nt-radius-surface', deprecated: { replacement: 'radius-panel' } });
  });

  it('rejects themes that set an old name', () => {
    const theme = { name: 'test', label: 'Test', description: 'Test theme', tokens: { 'radius-surface': '0' } };
    expect(() => renderThemeCss(theme, renamed)).toThrow(/deprecated token "radius-surface": use "radius-panel"/);
  });

  it('keeps overrides of an old name working under a theme, which re-declares the replacement', () => {
    const foundation = (name: string, extra: Partial<TokenDefinition> = {}): TokenDefinition =>
      token(name, { tier: 'foundation', ...extra });
    const tokens = [
      foundation('radius-base', { value: '12px' }),
      foundation('radius-round', { deprecated: { ...deprecation, replacement: 'radius-base' } }),
      token('radius-panel', { value: '12px' }),
      token('radius-surface', { deprecated: { ...deprecation, replacement: 'radius-panel' } }),
    ];
    const plain = { name: 'plain', label: 'Plain', description: 'Defaults', tokens: {} };
    expect(renderThemeCss(plain, tokens)).toContain('--nt-radius-base: var(--nt-radius-round, 12px);');
    const themed = { ...plain, tokens: { 'radius-base': '2px', 'radius-panel': '4px' } };
    const css = renderThemeCss(themed, tokens);
    expect(css).toContain('--nt-radius-base: var(--nt-radius-round, 2px);');
    expect(css).toContain('--nt-radius-panel: var(--nt-radius-surface, 4px);');
    expect(css).not.toContain('--nt-radius-round:');
  });

  it('rejects an alias to an unknown, deprecated or different kind of token', () => {
    const old = (replacement: string, extra: Partial<TokenDefinition> = {}): TokenDefinition =>
      token('radius-old', { deprecated: { ...deprecation, replacement }, ...extra });
    expect(() => tokenAliases([old('radius-nowhere')])).toThrow(/unknown token/);
    expect(() => tokenAliases([...renamed, old('radius-surface')])).toThrow(/deprecated too/);
    expect(() => tokenAliases([...renamed, old('radius-panel', { category: 'spacing' })])).toThrow(/tier and category/);
  });

  it('never reads a renamed token in the library CSS', async () => {
    const { readFile, readdir } = await import('node:fs/promises');
    const { join } = await import('node:path');
    const src = join(import.meta.dirname, '..');
    const renamedNames = [...tokenAliases().values()].flat();
    const files = (await readdir(src, { recursive: true })).filter((file) => file.endsWith('.css'));
    const reads: string[] = [];
    for (const file of files) {
      const css = await readFile(join(src, file), 'utf8');
      for (const name of renamedNames) if (css.includes(`var(${cssVar(name)})`)) reads.push(`${file}: ${name}`);
    }
    expect(reads).toEqual([]);
  });
});
