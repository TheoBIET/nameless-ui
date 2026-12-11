import { fileURLToPath } from 'node:url';

import type { UserConfig } from 'vite';

const src = fileURLToPath(new URL('../../packages/ui/src/', import.meta.url));

/**
 * The library's `exports` point at `dist/`, which only exists after a build. For Storybook we want edits in
 * `packages/ui/src` to hot-reload with no build step, so we alias the public entry points straight to
 * the sources. An alias (rather than a `source` export condition) keeps `packages/**` untouched and works the
 * same in dev, in the static build and in the Vitest browser project. Keep this map in sync with `exports`.
 */
const libraryAliases = [
  { find: /^@getnothing\/ui\/styles\.css$/, replacement: `${src}styles.css` },
  { find: /^@getnothing\/ui\/tailwind\.css$/, replacement: `${src}tailwind.css` },
  { find: /^@getnothing\/ui\/tokens\.css$/, replacement: `${src}tokens/tokens.css` },
  { find: /^@getnothing\/ui\/tokens\.json$/, replacement: `${src}tokens/tokens.json` },
  { find: /^@getnothing\/ui\/themes\/(.+)$/, replacement: `${src}themes/$1` },
  // Icons are generated at build time; they resolve to the built @getnothing/icons workspace package.
  { find: /^@getnothing\/ui\/icons\/dynamic$/, replacement: '@getnothing/icons/dynamic' },
  { find: /^@getnothing\/ui\/icons\/metadata\.json$/, replacement: '@getnothing/icons/metadata.json' },
  { find: /^@getnothing\/ui\/icons\/(.+)$/, replacement: '@getnothing/icons/icons/$1' },
  { find: /^@getnothing\/ui\/icons$/, replacement: '@getnothing/icons' },
  { find: /^@getnothing\/ui\/primitives$/, replacement: `${src}primitives/index.ts` },
  { find: /^@getnothing\/ui\/tokens$/, replacement: `${src}tokens/index.ts` },
  { find: /^@getnothing\/ui$/, replacement: `${src}index.ts` },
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
