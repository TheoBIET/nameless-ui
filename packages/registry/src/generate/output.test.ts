import { resolveClosure } from '../closure.ts';
import type { RegistryIndex, RegistryItem } from '../types.ts';
import { llmsFullBudget } from './llms.ts';
import { generate } from './output.ts';

const result = await generate();
const read = <T>(path: string): T => JSON.parse(result.files.get(path) as string) as T;

describe('generated registry (real sources)', () => {
  it('validates every component against its sources', () => {
    expect(result.problems).toEqual([]);
  });

  it('indexes every component folder dynamically', () => {
    const index = read<RegistryIndex>('r/index.json');
    expect(index.components.length).toBeGreaterThan(0);
    for (const component of index.components) {
      expect(result.files.has(`r/${component.slug}.json`)).toBe(true);
    }
    expect(index.themes).toContain('neutral');
    expect(index.primitives).toContain('slot');
  });

  it('excludes tests, stories and meta from installable files and includes index.ts', () => {
    const button = read<RegistryItem>('r/button.json');
    const paths = button.files.map((file) => file.path);
    expect(paths).toContain('components/button/index.ts');
    expect(paths.some((path) => /\.(test|stories)\.|\.meta\./.test(path))).toBe(false);
    expect(button.registryDependencies).toEqual(expect.arrayContaining(['primitive:slot', 'util:cx']));
  });

  it('resolves a transitive closure from the generated items', async () => {
    const load = (id: string): RegistryItem => read<RegistryItem>(`r/${id.replace(':', '-')}.json`);
    const closure = await resolveClosure(['button'], load);
    expect(closure.at(-1)?.slug).toBe('button');
    expect(closure.map((item) => item.slug)).toContain('util:cx');
  });

  it('writes tokens, themes, icons and the llms files', () => {
    expect(result.files.has('r/tokens.json')).toBe(true);
    expect(result.files.has('r/themes/neutral.css')).toBe(true);
    expect(result.files.has('r/icons.json')).toBe(true);
    expect(result.files.get('llms.txt')).toMatch(/^# Nameless UI/);
  });

  // Budget: ~40 KB per 12 components (3.4 KB each) plus 8 KB fixed for install, theming and tokens. llms-full.txt is
  // read by agents on every task: keep component metadata terse, and put long material in `r/<slug>.json` instead.
  it('keeps llms-full.txt within its per-component budget', () => {
    const size = Buffer.byteLength(result.files.get('llms-full.txt') as string);
    const count = read<RegistryIndex>('r/index.json').components.length;
    expect(size).toBeLessThanOrEqual(llmsFullBudget(count));
  });

  it('keeps source code out of llms-full.txt', () => {
    expect(result.files.get('llms-full.txt')).not.toMatch(/from '\.\.?\//);
  });

  it('keeps icons.json compact', () => {
    expect(Buffer.byteLength(result.files.get('r/icons.json') as string)).toBeLessThan(400 * 1024);
  });
});
