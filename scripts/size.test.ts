// @vitest-environment node
// Bundle size budgets and tree-shaking of the built package (dist/: run `pnpm --filter @getnothing/ui build` first;
// turbo does it before `test`).
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { ComponentMeta } from '../src/meta/types.ts';
import {
  README_END,
  README_START,
  bundle,
  measure,
  renderMarkdown,
  root,
  staleCells,
  tableCells,
  type SizeReport,
} from './size.ts';

interface Budget {
  components: Record<string, number>;
  entries: Record<string, number>;
  css: Record<string, number>;
}

const budget = JSON.parse(await readFile(join(root, 'size-budget.json'), 'utf8')) as Budget;

if (!existsSync(join(root, 'dist/index.js'))) {
  throw new Error('size.test: dist/ is missing — run `pnpm --filter @getnothing/ui build` first');
}
const report: SizeReport = await measure();

async function metaOf(slug: string): Promise<ComponentMeta> {
  const module = (await import(join(root, 'src/components', slug, `${slug}.meta.ts`))) as { meta: ComponentMeta };
  return module.meta;
}

/** The component and every component it renders, directly or through another one. */
async function allowedComponents(slug: string, seen = new Set<string>()): Promise<Set<string>> {
  if (seen.has(slug)) return seen;
  seen.add(slug);
  for (const dependency of (await metaOf(slug)).dependencies.components) await allowedComponents(dependency, seen);
  return seen;
}

const slugs = Object.keys(report.components);

describe('tree-shaking', () => {
  it('measures every public component', () => {
    expect(slugs.length).toBeGreaterThan(0);
    for (const slug of slugs) expect(report.components[slug]!.modules).toContain(`components/${slug}`);
  });

  it.each(slugs)('importing %s keeps no component it does not render', async (slug) => {
    const allowed = await allowedComponents(slug);
    const pulled = report.components[slug]!.modules.filter((module) => module.startsWith('components/'));
    expect(pulled.filter((module) => !allowed.has(module.slice('components/'.length)))).toEqual([]);
  });

  it('pulls @floating-ui/dom only through the popper primitive', () => {
    for (const { modules, packages } of Object.values(report.components)) {
      if (!modules.includes('primitives/popper')) expect(packages).toEqual([]);
    }
  });

  it('importing cx keeps no component and no primitive', async () => {
    const { files, packages } = await bundle(`export { cx } from '@getnothing/ui';`);
    expect(files).toEqual(['utils/cx.js']);
    expect(packages).toEqual([]);
  });

  it('keeps every component when everything is imported', async () => {
    const { files } = await bundle(`export * from '@getnothing/ui';`);
    for (const slug of slugs) expect(files.some((file) => file.startsWith(`components/${slug}/`))).toBe(true);
  });
});

describe('budgets (min + gzip bytes, size-budget.json)', () => {
  const groups = ['components', 'entries', 'css'] as const;
  const measured = (group: (typeof groups)[number], key: string): number => {
    if (group === 'components') return report.components[key]!.js.gzip;
    return report[group][key]!.gzip;
  };

  it.each(groups)('every %s entry has a budget, and every budget an entry', (group) => {
    expect(Object.keys(budget[group]).sort()).toEqual(Object.keys(report[group]).sort());
  });

  const cases = groups.flatMap((group) => Object.entries(budget[group]).map(([key, limit]) => ({ group, key, limit })));
  it.each(cases)('$group $key fits in $limit bytes', ({ group, key, limit }) => {
    const size = Object.hasOwn(report[group], key) ? measured(group, key) : 0;
    expect(size, `${key} is ${size} bytes min+gzip, over its budget of ${limit}`).toBeLessThanOrEqual(limit);
  });
});

describe('README', () => {
  it('publishes the current sizes (`pnpm --filter @getnothing/ui size --readme`)', async () => {
    const readme = await readFile(join(root, 'README.md'), 'utf8');
    const start = readme.indexOf(README_START);
    const end = readme.indexOf(README_END);
    expect(start).toBeGreaterThan(-1);
    expect(
      staleCells(tableCells(readme.slice(start + README_START.length, end)), tableCells(renderMarkdown(report))),
    ).toEqual([]);
  });

  it('tolerates a few bytes of drift, not a real change', () => {
    const table = (button: string, css = '1.3 kB'): string[][] => [
      ['Import', 'JS (min + gzip)', 'CSS (min + gzip)'],
      ['[button](…)', button, css],
    ];
    expect(staleCells(table('1.0 kB'), table('1.1 kB'))).toEqual([]);
    expect(staleCells(table('22.7 kB'), table('22.8 kB'))).toEqual([]);
    expect(staleCells(table('1.0 kB'), table('1.2 kB'))).toEqual(['[button](…): 1.0 kB ≠ 1.2 kB']);
    expect(staleCells(table('20.0 kB'), table('21.5 kB'))).toEqual(['[button](…): 20.0 kB ≠ 21.5 kB']);
    expect(staleCells(table('1.0 kB', '—'), table('1.0 kB'))).toEqual(['[button](…): — ≠ 1.3 kB']);
    expect(staleCells(table('1.0 kB').slice(0, 1), table('1.0 kB'))).toEqual([
      '[button](…): (missing) ≠ [button](…)',
      '[button](…): (missing) ≠ 1.0 kB',
      '[button](…): (missing) ≠ 1.3 kB',
    ]);
  });
});
