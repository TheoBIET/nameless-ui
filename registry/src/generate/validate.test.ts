import type { ComponentMeta } from '../types.ts';
import { checkDeprecation, checkDeprecations, compareVersions } from './validate.ts';

const deprecation = { since: '0.12.0', removeIn: '0.13.0', reason: 'Renamed.' };

function meta(overrides: Partial<ComponentMeta> = {}): ComponentMeta {
  return {
    name: 'Panel',
    slug: 'panel',
    category: 'foundations',
    status: 'stable',
    since: '0.1.0',
    description: 'A panel.',
    whenToUse: [],
    whenNotToUse: [],
    parts: [
      {
        name: 'Panel',
        element: 'div',
        className: 'nt-panel',
        description: 'Root.',
        props: [
          { name: 'tone', type: 'string', description: 'Tone.' },
          {
            name: 'color',
            type: 'string',
            description: 'Old tone.',
            deprecated: { ...deprecation, replacement: 'tone' },
          },
        ],
        dataAttributes: [{ name: 'data-tone', values: 'a | b', description: 'Tone.' }],
      },
    ],
    examples: [],
    accessibility: { keyboard: [], notes: [] },
    tokens: [{ name: '--nt-panel-bg', description: 'Background.' }],
    dependencies: { primitives: [], components: [], npm: [] },
    ...overrides,
  };
}

describe('compareVersions', () => {
  it('orders on major, minor, patch', () => {
    expect(compareVersions('0.12.0', '0.11.9')).toBeGreaterThan(0);
    expect(compareVersions('1.0.0', '1.0.0-rc.1')).toBe(0);
    expect(compareVersions('0.9.0', '0.10.0')).toBeLessThan(0);
  });
});

describe('checkDeprecation', () => {
  const run = (value: unknown, known: string[] = []): string[] => {
    const problems: string[] = [];
    checkDeprecation(value as typeof deprecation, 'here', known, problems);
    return problems;
  };

  it('accepts a complete deprecation', () => {
    expect(run({ ...deprecation, replacement: 'tone' }, ['tone'])).toEqual([]);
  });

  it('requires semver since before removeIn, a reason and a known replacement', () => {
    expect(run({ since: 'soon', removeIn: '0.13.0', reason: 'x' })).toEqual([
      'here: `deprecated.since` must be a semver string, got "soon"',
    ]);
    expect(run({ since: '0.13.0', removeIn: '0.13.0', reason: 'x' })).toEqual([
      'here: `deprecated.removeIn` (0.13.0) must come after `deprecated.since` (0.13.0)',
    ]);
    expect(run({ ...deprecation, reason: ' ' })).toEqual(['here: `deprecated.reason` must be a non-empty string']);
    expect(run({ ...deprecation, replacement: 'hue' }, ['tone'])).toEqual([
      'here: `deprecated.replacement` "hue" does not exist',
    ]);
  });
});

describe('checkDeprecations', () => {
  const run = (value: ComponentMeta, css = '.nt-panel { color: red; }'): string[] => {
    const problems: string[] = [];
    checkDeprecations(value, ['panel', 'card'], css, problems);
    return problems;
  };

  it('accepts deprecated props and a styled part class', () => {
    expect(run(meta())).toEqual([]);
  });

  it('ties the deprecated status to the deprecated field', () => {
    expect(run(meta({ status: 'deprecated' }))).toEqual([
      "components/panel: `status: 'deprecated'` requires a `deprecated` field",
    ]);
    expect(run(meta({ deprecated: { ...deprecation, replacement: 'card' } }))).toEqual([
      "components/panel: a `deprecated` field requires `status: 'deprecated'`",
    ]);
    expect(run(meta({ status: 'deprecated', deprecated: { ...deprecation, replacement: 'card' } }))).toEqual([]);
  });

  it('checks replacements in the same scope', () => {
    const value = meta();
    value.parts[0]!.props[1]!.deprecated = { ...deprecation, replacement: 'hue' };
    expect(run(value)).toEqual(['components/panel Panel.color: `deprecated.replacement` "hue" does not exist']);
  });

  it('checks that a part class belongs to the component and is styled', () => {
    expect(run(meta(), '.nt-panelled {}')).toEqual([
      'components/panel Panel: `className` "nt-panel" is not styled in the component CSS',
    ]);
    const value = meta();
    value.parts[0]!.className = 'nt-card';
    expect(run(value)).toEqual([
      'components/panel Panel: `className` "nt-card" must be `nt-panel` or `nt-panel-<part>`',
    ]);
  });
});
