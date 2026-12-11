import { fileURLToPath } from 'node:url';

import type { UserConfig } from 'vite';

const src = fileURLToPath(new URL('../../packages/nameless-ui/src/', import.meta.url));

/**
 * The library's `exports` point at `dist/`, which only exists after a build. For Storybook we want edits in
 * `packages/nameless-ui/src` to hot-reload with no build step, so we alias the public entry points straight to
 * the sources. An alias (rather than a `source` export condition) keeps `packages/**` untouched and works the
 * same in dev, in the static build and in the Vitest browser project. Keep this map in sync with `exports`.
 */
const libraryAliases = [
  { find: /^@theobiet\/nameless-ui\/styles\.css$/, replacement: `${src}styles.css` },
  { find: /^@theobiet\/nameless-ui\/tailwind\.css$/, replacement: `${src}tailwind.css` },
  { find: /^@theobiet\/nameless-ui\/tokens\.css$/, replacement: `${src}tokens/tokens.css` },
  { find: /^@theobiet\/nameless-ui\/tokens\.json$/, replacement: `${src}tokens/tokens.json` },
  { find: /^@theobiet\/nameless-ui\/themes\/(.+)$/, replacement: `${src}themes/$1` },
  // Icons are generated at build time; they resolve to the built @nameless-ui/icons workspace package.
  { find: /^@theobiet\/nameless-ui\/icons\/dynamic$/, replacement: '@nameless-ui/icons/dynamic' },
  { find: /^@theobiet\/nameless-ui\/icons\/metadata\.json$/, replacement: '@nameless-ui/icons/metadata.json' },
  { find: /^@theobiet\/nameless-ui\/icons\/(.+)$/, replacement: '@nameless-ui/icons/icons/$1' },
  { find: /^@theobiet\/nameless-ui\/icons$/, replacement: '@nameless-ui/icons' },
  { find: /^@theobiet\/nameless-ui\/primitives$/, replacement: `${src}primitives/index.ts` },
  { find: /^@theobiet\/nameless-ui\/tokens$/, replacement: `${src}tokens/index.ts` },
  { find: /^@theobiet\/nameless-ui$/, replacement: `${src}index.ts` },
];

/** Shared Vite config: used by Storybook (dev and build) and by the Vitest `storybook` project. */
export function createViteConfig(env: NodeJS.ProcessEnv = process.env): UserConfig {
  const pagesBase = env.PAGES_BASE_PATH;
  return {
    // Served under `<pages>/storybook/` on GitHub Pages, at `/` everywhere else.
    base: pagesBase ? `${pagesBase.replace(/\/$/, '')}/storybook/` : '/',
    resolve: { alias: libraryAliases },
  };
}

export default createViteConfig();
