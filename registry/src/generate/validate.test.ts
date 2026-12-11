import type { ComponentMeta } from '../types.ts';
import { checkCategory, checkDeprecation, checkDeprecations, compareVersions, earliestRemoval } from './validate.ts';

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

describe('earliestRemoval', () => {
  it('is the next minor in 0.x and the next major from 1.0', () => {
    expect(earliestRemoval('0.11.3')).toBe('0.12.0');
    expect(earliestRemoval('1.4.0')).toBe('2.0.0');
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
      'here: `deprecated.removeIn` (0.13.0) must be 0.14.0 or later, for `since` 0.13.0 (ADR-020 §4)',
    ]);
    expect(run({ since: '0.13.0', removeIn: '0.13.2', reason: 'x' })).toEqual([
      'here: `deprecated.removeIn` (0.13.2) must be 0.14.0 or later, for `since` 0.13.0 (ADR-020 §4)',
    ]);
    expect(run({ since: '1.2.0', removeIn: '1.9.0', reason: 'x' })).toEqual([
      'here: `deprecated.removeIn` (1.9.0) must be 2.0.0 or later, for `since` 1.2.0 (ADR-020 §4)',
    ]);
    expect(run({ since: '1.2.0', removeIn: '2.0.0', reason: 'x' })).toEqual([]);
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

describe('checkCategory', () => {
  const run = (value: ComponentMeta): string[] => {
    const problems: string[] = [];
    checkCategory(value, 'here', problems);
    return problems;
  };

  it('accepts the known categories, ai included', () => {
    expect(run(meta())).toEqual([]);
    expect(run(meta({ category: 'ai', status: 'experimental' }))).toEqual([]);
  });

  it('rejects an unknown category', () => {
    expect(run(meta({ category: 'charts' as ComponentMeta['category'] }))).toEqual([
      'here: `category` must be one of foundations, forms, overlays, navigation, data-display, feedback, advanced, ai',
    ]);
  });

  it('keeps ai components experimental', () => {
    expect(run(meta({ category: 'ai', status: 'stable' }))).toEqual([
      "here: `category: 'ai'` components are `status: 'experimental'`",
    ]);
  });
});
