// ui does not depend on @getnothing/docs (it would be a cycle): type-only import, erased at runtime.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import type { DocsConfig, GeneratedPage } from '@getnothing/docs';

import type { SizeReport } from './scripts/size.ts';
import type { ComponentMeta } from './src/meta/types.ts';

const COMPONENTS = 'src/components';
// Written by `build` (scripts/size.ts). Absent only when the docs run before a build: the pages then omit sizes.
const SIZE = 'dist/size.json';

function sizeReport(root: string): SizeReport | null {
  const path = join(root, SIZE);
  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as SizeReport) : null;
}

async function componentPages(
  root: string,
  highlight: (code: string, lang: string) => Promise<string>,
): Promise<GeneratedPage[]> {
  const slugs = readdirSync(join(root, COMPONENTS), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((slug) => readdirSync(join(root, COMPONENTS, slug)).includes(`${slug}.meta.ts`));
  const report = sizeReport(root);
  return Promise.all(
    slugs.map(async (slug) => {
      const metaPath = `${COMPONENTS}/${slug}/${slug}.meta.ts`;
      const storiesPath = `${COMPONENTS}/${slug}/${slug}.stories.tsx`;
      const { meta } = (await import(join(root, metaPath))) as { meta: ComponentMeta };
      const hasStories = readdirSync(join(root, COMPONENTS, slug)).includes(`${slug}.stories.tsx`);
      const examples = await Promise.all(meta.examples.map((example) => highlight(example.code, 'tsx')));
      return {
        route: `/components/${slug}/`,
        title: meta.name,
        description: meta.description,
        module: 'docs/site/_component-page.tsx',
        imports: hasStories ? { meta: metaPath, stories: storiesPath } : { meta: metaPath },
        props: { slug, examples, size: report?.components[slug] ?? null, sizeMethod: report?.method ?? null },
        sidebar: { group: 'Components', label: meta.name },
        editPath: metaPath,
        toc: [
          { id: 'usage', text: 'Usage', depth: 2 },
          { id: 'examples', text: 'Examples', depth: 2 },
          { id: 'api', text: 'API', depth: 2 },
          { id: 'accessibility', text: 'Accessibility', depth: 2 },
          ...(meta.tokens.length > 0 ? [{ id: 'tokens', text: 'Tokens', depth: 2 as const }] : []),
          ...(report?.components[slug] ? [{ id: 'size', text: 'Size', depth: 2 as const }] : []),
        ],
      } satisfies GeneratedPage;
    }),
  );
}

export default {
  project: 'ui',
  title: 'nothing ui',
  tagline: 'Accessible React components whose whole look lives in one CSS file.',
  repo: 'getnothing/ui',
  version: { from: 'package.json' },
  contentDir: 'docs/site',
  home: {
    install: 'pnpm add @getnothing/ui',
    actions: [
      { label: 'Get started', href: '/getting-started/' },
      { label: 'Storybook', href: '/storybook/', variant: 'secondary' },
    ],
    demo: 'docs/site/_demo.tsx',
    features: [
      {
        title: 'Four themes',
        description:
          'Each theme is one CSS file that re-declares a dozen custom properties. Pick one above: the specimen re-themes in place.',
        icon: 'palette',
      },
      {
        title: 'Light and dark',
        description: 'Every colour token is a light-dark() pair, so one attribute flips the whole tree.',
        icon: 'circle-half',
      },
      {
        title: 'Primitives inside',
        description:
          'Field, Input and Checkbox are thin styled shells over headless primitives. Keep the behaviour, drop the styles.',
        icon: 'stack',
      },
      {
        title: 'Keyboard first',
        description:
          'Tab to Preview and open it: focus stays inside, Escape closes, focus comes back. WAI-ARIA Authoring Practices throughout.',
        icon: 'wheelchair',
      },
      {
        title: 'Live readout',
        description: 'Read back from the browser: the colour and radius the active theme resolved to.',
        icon: 'gauge',
      },
      {
        title: 'Read by agents',
        description: 'A metadata file per component feeds these docs, the registry, llms.txt and the MCP server.',
        icon: 'robot',
      },
    ],
    specs: [
      { label: 'Components', value: '12' },
      { label: 'Themes', value: '4' },
      { label: 'Runtime dependencies', value: '1' },
      { label: 'React', value: '19' },
      { label: 'Cascade layers', value: '5' },
      { label: 'Licence', value: 'MIT' },
    ],
  },
  nav: [
    { label: 'Docs', href: '/getting-started/' },
    { label: 'Components', href: '/components/button/' },
    { label: 'Storybook', href: '/storybook/' },
  ],
  changelog: 'CHANGELOG.md',
  llms: false,
  static: [
    { from: 'registry/dist/public', to: '.' },
    { from: '../../apps/storybook/storybook-static', to: 'storybook' },
    // The full size report (every component, entry point and CSS file), for tools and the README link.
    ...(existsSync(new URL(`./${SIZE}`, import.meta.url)) ? [{ from: SIZE, to: 'size.json' }] : []),
  ],
  pages: ({ root, highlight }) => componentPages(root, highlight),
} satisfies DocsConfig;
