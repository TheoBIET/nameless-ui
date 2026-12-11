// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { expect, it } from 'vitest';

import metadata from '../dist/metadata.json';
import { generate, packageRoot } from '../scripts/generate.ts';
import staging from '../staging/manifest.json';

async function generationHash() {
  const root = join(packageRoot, '.generated');
  const files = (await readdir(root, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  const hash = createHash('sha256');
  for (const file of files) {
    hash.update(file.slice(root.length));
    hash.update(await readFile(file));
  }
  return hash.digest('hex');
}

it('regenerates byte-identical source and metadata', async () => {
  const before = await generationHash();
  await generate();
  expect(await generationHash()).toBe(before);
});

it('keeps incomplete supplemental icons out of every published surface', async () => {
  expect(staging).toHaveLength(2);
  const entry = await readFile(join(packageRoot, 'dist/index.js'), 'utf8');
  const dynamic = await readFile(join(packageRoot, 'dist/dynamic.js'), 'utf8');
  for (const icon of staging) {
    expect(metadata.some((published) => published.name === icon.name)).toBe(false);
    expect(entry).not.toContain(`/icons/${icon.name}.js`);
    expect(dynamic).not.toContain(`/icons/${icon.name}.js`);
  }
});
