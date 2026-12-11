import { itemFileName, resolveClosure, searchComponents } from './index.ts';
import type { RegistryIndex, RegistryItem } from './index.ts';

function item(slug: string, registryDependencies: string[] = []): RegistryItem {
  return { type: 'component', slug, name: slug, version: '0.0.0', files: [], registryDependencies, dependencies: [] };
}

describe('resolveClosure', () => {
  const items = new Map([
    ['dialog', item('dialog', ['button', 'primitive:portal', 'util:cx'])],
    ['button', item('button', ['primitive:slot', 'util:cx'])],
    ['primitive:portal', item('primitive:portal', ['util:cx'])],
    ['primitive:slot', item('primitive:slot')],
    ['util:cx', item('util:cx')],
  ]);
  const load = (id: string): RegistryItem => {
    const found = items.get(id);
    if (!found) throw new Error(`unknown ${id}`);
    return found;
  };

  it('returns dependencies before dependents, each item once', async () => {
    const order = (await resolveClosure(['dialog', 'button'], load)).map((entry) => entry.slug);
    expect(order).toEqual(['primitive:slot', 'util:cx', 'button', 'primitive:portal', 'dialog']);
  });

  it('rejects cycles', async () => {
    const cyclic = new Map([
      ['a', item('a', ['b'])],
      ['b', item('b', ['a'])],
    ]);
    await expect(resolveClosure(['a'], (id) => cyclic.get(id) as RegistryItem)).rejects.toThrow(/a -> b -> a/);
  });

  it('accepts async loaders', async () => {
    const result = await resolveClosure(['util:cx'], (id) => Promise.resolve(load(id)));
    expect(result).toHaveLength(1);
  });
});

describe('itemFileName', () => {
  it('maps ids to file names', () => {
    expect(itemFileName('button')).toBe('button.json');
    expect(itemFileName('primitive:slot')).toBe('primitive-slot.json');
    expect(itemFileName('util:cx')).toBe('util-cx.json');
  });
});

describe('searchComponents', () => {
  const entry = (
    slug: string,
    name: string,
    category: RegistryIndex['components'][number]['category'],
    description: string,
  ) => ({
    slug,
    name,
    category,
    status: 'stable' as const,
    since: '0.1.0',
    description,
  });
  const index: RegistryIndex = {
    name: 'x',
    version: '0.1.0',
    homepage: 'https://example.com/',
    themes: [],
    primitives: [],
    components: [
      entry('button', 'Button', 'foundations', 'Triggers an action.'),
      entry('icon-button', 'IconButton', 'foundations', 'A button with only an icon.'),
      entry('dialog', 'Dialog', 'overlays', 'Modal window that traps focus, closes with a button.'),
      entry('tabs', 'Tabs', 'navigation', 'Switches between panels.'),
    ],
  };

  it('ranks exact, then prefix, then substring, then description matches', () => {
    expect(searchComponents(index, 'button').map((c) => c.slug)).toEqual(['button', 'icon-button', 'dialog']);
  });

  it('matches categories and requires every term', () => {
    expect(searchComponents(index, 'overlays').map((c) => c.slug)).toEqual(['dialog']);
    expect(searchComponents(index, 'modal tabs')).toEqual([]);
  });

  it('is case-insensitive and returns everything for an empty query', () => {
    expect(searchComponents(index, 'TABS')[0]?.slug).toBe('tabs');
    expect(searchComponents(index, '  ')).toHaveLength(4);
  });
});
