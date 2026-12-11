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
const runtimeVariables = /^--nl-(popper|icon)-/;

describe.each(stylesheets.map((file) => [file.slice(here.length + 1), file]))('%s', (_name, file) => {
  const css = readFileSync(file, 'utf8');
  const declared = new Set([...css.matchAll(/(--nl-[a-z0-9-]+)\s*:/g)].map((match) => match[1]));

  it('only references defined tokens', () => {
    const used = [...css.matchAll(/var\((--nl-[a-z0-9-]+)/g)].map((match) => match[1] ?? '');
    const undefinedVariables = used.filter(
      (name) => !globalTokens.has(name) && !declared.has(name) && !runtimeVariables.test(name),
    );
    expect(undefinedVariables).toEqual([]);
  });

  it('keeps every rule inside the components layer', () => {
    expect(css.trimStart().startsWith('@layer nameless.components {')).toBe(true);
  });

  it('uses no raw colours outside forced-colors mode', () => {
    const withoutForcedColors = css.replace(/@media \(forced-colors: active\) \{[\s\S]*?\n {2}\}/g, '');
    expect(withoutForcedColors).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(|oklch\(/i);
  });
});
