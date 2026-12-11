// ui does not depend on @getnothing/docs (it would be a cycle): type-only import, erased at runtime.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import type { DocsConfig, GeneratedPage } from '@getnothing/docs';

import type { ComponentMeta } from './src/meta/types.ts';

const COMPONENTS = 'src/components';

async function componentPages(
  root: string,
  highlight: (code: string, lang: string) => Promise<string>,
): Promise<GeneratedPage[]> {
  const slugs = readdirSync(join(root, COMPONENTS), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((slug) => readdirSync(join(root, COMPONENTS, slug)).includes(`${slug}.meta.ts`));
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
        props: { slug, examples },
        sidebar: { group: 'Components', label: meta.name },
        editPath: metaPath,
        toc: [
          { id: 'usage', text: 'Usage', depth: 2 },
          { id: 'examples', text: 'Examples', depth: 2 },
          { id: 'api', text: 'API', depth: 2 },
          { id: 'accessibility', text: 'Accessibility', depth: 2 },
          ...(meta.tokens.length > 0 ? [{ id: 'tokens', text: 'Tokens', depth: 2 as const }] : []),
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
      { label: 'Storybook', href: '/storybook/' },
    ],
    features: [
      {
        title: 'Primitives first',
        description:
          'Every component is a thin styled shell over a headless primitive. Keep the behaviour, drop the styles.',
        icon: 'stack',
      },
      {
        title: 'One CSS file of identity',
        description: 'A theme re-declares a dozen custom properties. Light and dark come from light-dark().',
        icon: 'palette',
      },
      {
        title: 'Accessible by default',
        description: 'Keyboard, focus and screen-reader behaviour follow the WAI-ARIA Authoring Practices.',
        icon: 'wheelchair',
      },
      {
        title: 'No runtime styling',
        description:
          'Plain CSS in cascade layers, states as data attributes. Tailwind utilities win without !important.',
        icon: 'file-css',
      },
      {
        title: 'Read by agents',
        description: 'A metadata file per component feeds the docs, the registry, llms.txt and the MCP server.',
        icon: 'robot',
      },
      {
        title: 'React 19',
        description: 'ref as a prop, server rendering, controlled and uncontrolled state on every component.',
        icon: 'atom',
      },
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
  ],
  pages: ({ root, highlight }) => componentPages(root, highlight),
} satisfies DocsConfig;
