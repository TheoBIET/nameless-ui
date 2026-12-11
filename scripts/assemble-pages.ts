// Gathers the static outputs into one GitHub Pages artifact: site at the root, Storybook under /storybook/.
// Missing outputs are skipped so the workflow works while apps are still being built.
import { cp, mkdir, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const out = process.argv[2] ?? '_site';

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

await mkdir(out, { recursive: true });

const parts: Array<[from: string, to: string]> = [
  ['apps/site/out', out],
  ['apps/storybook/storybook-static', join(out, 'storybook')],
  ['packages/registry/dist/public', out],
];

for (const [from, to] of parts) {
  if (await exists(from)) {
    await cp(from, to, { recursive: true });
    console.log(`pages: ${from} → ${to}`);
  }
}

if (!(await exists(join(out, 'index.html')))) {
  await writeFile(
    join(out, 'index.html'),
    '<!doctype html><meta charset="utf-8"><title>Nameless UI</title><p>Nameless UI — the site is on its way.</p>',
  );
}
// GitHub Pages must not run Jekyll over Next's _next/ folder.
await writeFile(join(out, '.nojekyll'), '');
