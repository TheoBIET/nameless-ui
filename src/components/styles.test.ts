import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { allTokens } from '../tokens/definitions.ts';
import { cssVar } from '../tokens/prefix.ts';

const here = dirname(fileURLToPath(import.meta.url));
const stylesheets = readdirSync(here, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.css'))
  .map((entry) => join(entry.parentPath, entry.name));

const globalTokens = new Set(allTokens.map((token) => cssVar(token.name)));
// Variables set at runtime by primitives (Popper) or by the icon package.
const runtimeVariables = /^--nt-(popper|icon)-/;

const EASING_KEYWORD = /^(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)$/;

/** What a stylesheet gets wrong against the motion rules (AGENTS.md, Conventions): one message per fault. */
function motionFaults(source: string): string[] {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '');
  const faults: string[] = [];
  for (const [declaration, property, value = ''] of css.matchAll(/(?<![\w-])(transition(?:-property)?)\s*:([^;}]*)/g)) {
    // Functions first, innermost out: the commas inside var() and calc() do not split the list.
    let list = value.replace('!important', '');
    while (/\([^()]*\)/.test(list)) list = list.replace(/\([^()]*\)/g, '#');
    for (const item of list.split(',')) {
      const first = item.trim().split(/\s+/)[0] ?? '';
      // `transition: 200ms` and `transition: ease var(--x)` name no property, which means all of them.
      const namesProperty = /^-{0,2}[a-z][a-z-]*$/.test(first) && !EASING_KEYWORD.test(first);
      if (first === 'all' || (property === 'transition' && !namesProperty)) {
        faults.push(`transitions every property: ${declaration.trim()}`);
      }
    }
  }
  // Names such as --nt-space-5 or .nt-grid-2s are not values.
  const values = css.replace(/(?:--|\.)[a-z][\w-]*/gi, '');
  for (const [literal] of values.matchAll(/(?<![\w.#])(?:\d+\.?\d*|\.\d+)m?s\b/gi)) {
    if (Number.parseFloat(literal) !== 0) faults.push(`literal duration: ${literal}`);
  }
  for (const [literal] of values.matchAll(/cubic-bezier\([^)]*\)/gi)) faults.push(`literal curve: ${literal}`);
  return faults;
}

describe('motion rules', () => {
  it.each([
    ['.a { transition: all var(--nt-duration-fast); }', /every property/],
    ['.a { transition-property: color, all; }', /every property/],
    ['.a { transition: var(--nt-duration-fast) var(--nt-ease-out); }', /every property/],
    ['.a { transition: ease var(--nt-duration-fast); }', /every property/],
    ['.a { transition: opacity 200ms; }', /literal duration: 200ms/],
    ['.a { transition-delay: -.5s; }', /literal duration: \.5s/],
    ['.a { --nt-a-duration: 1.6s; }', /literal duration: 1\.6s/],
    ['.a { animation: spin calc(2s * var(--nt-motion-scale)); }', /literal duration: 2s/],
    ['.a { transition-timing-function: cubic-bezier(0, 0, 1, 1); }', /literal curve/],
  ])('rejects %s', (css, message) => {
    expect(motionFaults(css).join('\n')).toMatch(message);
  });

  it.each([
    '.a { transition: opacity var(--nt-duration-exit, var(--nt-duration-fast)) var(--nt-ease-in), color 0s; }',
    '.a { transition: none; }',
    '.a { transition-property: transform, opacity; transition-duration: var(--nt-duration-fast); }',
    '.a-2s { gap: var(--nt-space-1-5); animation: spin var(--nt-duration-spin) linear infinite; }',
    '/* 200ms, transition: all */ .a { animation-duration: calc(var(--nt-duration-spin) * 3.5); }',
  ])('accepts %s', (css) => {
    expect(motionFaults(css)).toEqual([]);
  });
});

describe.each(stylesheets.map((file) => [file.slice(here.length + 1), file]))('%s', (_name, file) => {
  const css = readFileSync(file, 'utf8');
  const declared = new Set([...css.matchAll(/(--nt-[a-z0-9-]+)\s*:/g)].map((match) => match[1]));

  it('only references defined tokens', () => {
    const used = [...css.matchAll(/var\((--nt-[a-z0-9-]+)/g)].map((match) => match[1] ?? '');
    const undefinedVariables = used.filter(
      (name) => !globalTokens.has(name) && !declared.has(name) && !runtimeVariables.test(name),
    );
    expect(undefinedVariables).toEqual([]);
  });

  it('keeps every rule inside the components layer', () => {
    expect(css.trimStart().startsWith('@layer nothing.components {')).toBe(true);
  });

  it('names what it transitions and takes durations and curves from tokens', () => {
    expect(motionFaults(css)).toEqual([]);
  });

  it('uses no raw colours outside forced-colors mode', () => {
    const withoutForcedColors = css.replace(/@media \(forced-colors: active\) \{[\s\S]*?\n {2}\}/g, '');
    expect(withoutForcedColors).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(|oklch\(/i);
  });
});
