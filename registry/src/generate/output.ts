import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
// Orchestrates a full registry build: discovery, validation, rendering and writing to dist/public.
import { createRequire } from 'node:module';
import { join } from 'node:path';

import { itemFileName } from '../closure.ts';
import type { RegistryIndex } from '../types.ts';
import { REGISTRY_ROOT, RUNTIME_ROOT, SRC, discoverComponents } from './discover.ts';
import { renderLlmsFull, renderLlmsTxt } from './llms.ts';
import { buildIndex, buildRegistry } from './registry.ts';
import { validateComponents } from './validate.ts';

export const OUT = join(REGISTRY_ROOT, 'dist', 'public');

interface Manifest {
  name: string;
  version: string;
  homepage: string;
}

interface IconMeta {
  name: string;
  category: string;
  tags: string[];
  variants: string[];
}

async function json<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, 'utf8')) as T;
}

const write = async (path: string, content: string): Promise<void> => {
  await mkdir(join(path, '..'), { recursive: true });
  await writeFile(path, content);
};
const stringify = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;

/** Everything the generator produces, as `relative path -> content`, plus the validation problems. */
export async function generate(): Promise<{ files: Map<string, string>; problems: string[]; index: RegistryIndex }> {
  const manifest = await json<Manifest>(join(RUNTIME_ROOT, 'package.json'));
  const discovered = await discoverComponents();
  const build = await buildRegistry(manifest.version);
  const problems = await validateComponents(discovered, build);

  const themeNames = (await import(new URL('../../../src/themes/index.ts', import.meta.url).href)) as {
    themes: Array<{ name: string }>;
  };
  const themes = themeNames.themes.map((theme) => theme.name);
  const index = buildIndex(build, themes, manifest.homepage, manifest.name);

  const files = new Map<string, string>();
  files.set('r/index.json', stringify(index));
  for (const { item } of [...build.components, ...build.primitives, ...build.utils]) {
    files.set(`r/${itemFileName(item.slug)}`, stringify(item));
  }

  const tokens = await json<{ tokens: Array<{ tier: string; cssVar: string; description: string }> }>(
    join(SRC, 'tokens', 'tokens.json'),
  );
  files.set('r/tokens.json', stringify(tokens));
  for (const theme of themes) {
    files.set(`r/themes/${theme}.json`, await readFile(join(SRC, 'themes', `${theme}.json`), 'utf8'));
    files.set(`r/themes/${theme}.css`, await readFile(join(SRC, 'themes', `${theme}.css`), 'utf8'));
  }

  const icons = await json<IconMeta[]>(createRequire(import.meta.url).resolve('@getnothing/icons/metadata.json')).catch(
    () => {
      problems.push('packages/icons/dist/metadata.json is missing — build @getnothing/icons first');
      return [] as IconMeta[];
    },
  );
  files.set(
    'r/icons.json',
    JSON.stringify({
      count: icons.length,
      variants: icons[0]?.variants ?? [],
      // Compact tuples: [name, category, tags]. Variants are listed once above when every icon has the same set.
      icons: icons.map((icon) => [icon.name, icon.category, icon.tags]),
    }),
  );

  const metas = build.components.map(({ meta }) => meta).sort((a, b) => a.slug.localeCompare(b.slug));
  const packageName = manifest.name;
  const input = {
    index,
    metas,
    packageName,
    tarballUrl: `https://github.com/getnothing/ui/releases/download/v${manifest.version}/getnothing-ui-${manifest.version}.tgz`,
    foundationTokens: tokens.tokens.filter((token) => token.tier === 'foundation'),
  };
  files.set('llms.txt', renderLlmsTxt(input));
  files.set('llms-full.txt', renderLlmsFull(input));
  return { files, problems, index };
}

export async function writeOutput(files: Map<string, string>): Promise<void> {
  await rm(OUT, { recursive: true, force: true });
  for (const [path, content] of files) await write(join(OUT, path), content);
}
