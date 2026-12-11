import {
  type Changeset,
  type Contract,
  type ContractEntry,
  buildContract,
  checkContract,
  entryExports,
  nextVersion,
  parseChangeset,
} from './contract.ts';

const deprecation = { since: '0.11.0', removeIn: '0.12.0', reason: 'Renamed.' };

function contract(entries: Record<string, ContractEntry>): Contract {
  return { $comment: '', package: '@getnothing/ui', entries };
}

const base = contract({
  'component dialog': { kind: 'component', status: 'stable' },
  'part dialog/DialogContent': { kind: 'part', status: 'stable', parent: 'component dialog' },
  'prop dialog/DialogContent.size': {
    kind: 'prop',
    status: 'stable',
    parent: 'part dialog/DialogContent',
    detail: { type: "'sm' | 'md'", required: false },
  },
  'data-value dialog/DialogContent[data-size=sm]': {
    kind: 'data-value',
    status: 'stable',
    parent: 'data dialog/DialogContent[data-size]',
  },
  'data dialog/DialogContent[data-size]': { kind: 'data', status: 'stable', parent: 'part dialog/DialogContent' },
  'token --nt-radius-panel': { kind: 'token', status: 'stable', detail: { tier: 'semantic', category: 'radius' } },
  'token --nt-radius-surface': {
    kind: 'token',
    status: 'stable',
    detail: { tier: 'semantic', category: 'radius' },
    deprecated: { ...deprecation, replacement: 'radius-panel' },
  },
  'component sheet': { kind: 'component', status: 'experimental' },
  'part sheet/SheetContent': { kind: 'part', status: 'experimental', parent: 'component sheet' },
});

function without(...keys: string[]): Contract {
  return contract(Object.fromEntries(Object.entries(base.entries).filter(([key]) => !keys.includes(key))));
}

function changeset(bump: Changeset['bump'], body: string): Changeset {
  return { file: '.changeset/test.md', bump, body };
}

const breaking = (bump: Changeset['bump'] = 'minor'): Changeset =>
  changeset(bump, '**Breaking:** removed things.\n\nMigration:\n\n- use the other thing');

describe('parseChangeset', () => {
  it('reads the bump of the package, quoted or not, and the summary', () => {
    expect(parseChangeset('a.md', "---\n'@getnothing/ui': minor\n---\n\nAdd Dialog\n", '@getnothing/ui')).toEqual({
      file: 'a.md',
      bump: 'minor',
      body: 'Add Dialog',
    });
    expect(parseChangeset('b.md', '---\n"@getnothing/ui": major\n---\nx', '@getnothing/ui')?.bump).toBe('major');
    expect(parseChangeset('c.md', "---\n'@getnothing/cli': patch\n---\nx", '@getnothing/ui')).toBeUndefined();
  });
});

describe('nextVersion', () => {
  it('follows the Changesets rules, a minor in 0.x moving the minor', () => {
    expect(nextVersion('0.11.2', [])).toBe('0.11.2');
    expect(nextVersion('0.11.2', [changeset('patch', '')])).toBe('0.11.3');
    expect(nextVersion('0.11.2', [changeset('patch', ''), changeset('minor', '')])).toBe('0.12.0');
    expect(nextVersion('1.4.0', [changeset('major', '')])).toBe('2.0.0');
  });
});

describe('checkContract (ADR-020 §7)', () => {
  const check = (head: Contract, changesets: Changeset[] = [], version = '0.11.2') =>
    checkContract({ base, head, changesets, version });

  it('passes when nothing public changed', () => {
    expect(check(base).errors).toEqual([]);
  });

  it('fails when a token is removed without a breaking changeset', () => {
    const result = check(without('token --nt-radius-surface'), [changeset('minor', 'Remove a token.')]);
    expect(result.errors.join('\n')).toMatch(/without a `minor` changeset marked `\*\*Breaking:\*\*`/);
    expect(result.removed).toEqual(['token --nt-radius-surface']);
  });

  it('fails when a part is removed without a breaking changeset, and reports the part, not its children', () => {
    const head = without(
      'part dialog/DialogContent',
      'prop dialog/DialogContent.size',
      'data dialog/DialogContent[data-size]',
      'data-value dialog/DialogContent[data-size=sm]',
    );
    const result = check(head);
    expect(result.removed).toEqual(['part dialog/DialogContent']);
    expect(result.errors.join('\n')).toMatch(/\*\*Breaking:\*\*/);
  });

  it('refuses to remove a stable entry that was never deprecated, even with a breaking changeset', () => {
    const result = check(without('token --nt-radius-panel'), [breaking()]);
    expect(result.errors.join('\n')).toMatch(/without a deprecation window[\s\S]*token --nt-radius-panel/);
  });

  it('removes a deprecated token once its removeIn is reached, with a breaking minor in 0.x', () => {
    expect(check(without('token --nt-radius-surface'), [breaking()]).errors).toEqual([]);
  });

  it('refuses a removal before removeIn', () => {
    const result = check(without('token --nt-radius-surface'), [breaking('patch')]);
    expect(result.errors.join('\n')).toMatch(
      /before their `removeIn`[\s\S]*deprecated until 0\.12\.0; this change releases 0\.11\.3/,
    );
  });

  it('requires a major from 1.0', () => {
    const head = without('token --nt-radius-surface');
    const later = { ...deprecation, since: '1.2.0', removeIn: '2.0.0', replacement: 'radius-panel' };
    const old = contract({
      ...base.entries,
      'token --nt-radius-surface': { ...base.entries['token --nt-radius-surface']!, deprecated: later },
    });
    expect(
      checkContract({ base: old, head, changesets: [breaking('minor')], version: '1.3.0' }).errors.join('\n'),
    ).toMatch(/`major` changeset/);
    expect(checkContract({ base: old, head, changesets: [breaking('major')], version: '1.3.0' }).errors).toEqual([]);
  });

  it('lets a data-* value go without a deprecation (it cannot be aliased), with a breaking changeset', () => {
    const head = without('data-value dialog/DialogContent[data-size=sm]');
    expect(check(head).errors).not.toEqual([]);
    expect(check(head, [breaking()]).errors).toEqual([]);
  });

  it('lets a part class go without a deprecation (it has no deprecated field), with a breaking changeset', () => {
    const withClass = contract({
      ...base.entries,
      'class dialog/DialogContent .nt-dialog-content': {
        kind: 'class',
        status: 'stable',
        parent: 'part dialog/DialogContent',
      },
    });
    const run = (changesets: Changeset[]) =>
      checkContract({ base: withClass, head: base, changesets, version: '0.11.2' }).errors;
    expect(run([])).not.toEqual([]);
    expect(run([breaking()])).toEqual([]);
  });

  it('lets experimental components break, with a notice asking for the Breaking line', () => {
    const result = check(without('component sheet', 'part sheet/SheetContent'));
    expect(result.errors).toEqual([]);
    expect(result.notices).toEqual([
      'component sheet: experimental entry removed — the changeset should say so in a `**Breaking:**` line',
    ]);
  });

  it('treats a stable component going back to experimental as breaking, and still checks it', () => {
    const head = contract(
      Object.fromEntries(
        Object.entries(base.entries).map(([key, entry]) => {
          const demoted = entry.status === 'stable' && key.includes('dialog');
          const next: ContractEntry = demoted ? { ...entry, status: 'experimental' } : entry;
          return [key, key.startsWith('prop ') ? { ...next, detail: { ...next.detail, required: true } } : next];
        }),
      ),
    );
    const result = check(head);
    expect(result.errors.join('\n')).toMatch(
      /without a `minor` changeset marked `\*\*Breaking:\*\*`[\s\S]*component dialog: status "stable" → "experimental"/,
    );
    expect(result.errors.join('\n')).not.toMatch(/DialogContent/);
    expect(check(head, [breaking()]).errors).toEqual([]);
  });

  it('ties a new deprecation to the release that ships it, with the minimum window', () => {
    const deprecate = (value: typeof deprecation): Contract =>
      contract({
        ...base.entries,
        'token --nt-radius-panel': { ...base.entries['token --nt-radius-panel']!, deprecated: value },
      });
    const minor = changeset('minor', '**Deprecated:** `--nt-radius-panel`.\n\nMigration:\n\n- nothing to do yet');
    const early = check(deprecate({ ...deprecation, since: '0.11.0', removeIn: '0.12.0' }), [minor]);
    expect(early.errors.join('\n')).toMatch(/`since` is 0\.11\.0, but this change releases 0\.12\.0/);
    const short = check(deprecate({ ...deprecation, since: '0.12.0', removeIn: '0.12.1' }), [minor]);
    expect(short.errors.join('\n')).toMatch(/`removeIn` is 0\.12\.1, the earliest allowed is 0\.13\.0/);
    expect(check(deprecate({ ...deprecation, since: '0.12.0', removeIn: '0.13.0' }), [minor]).errors).toEqual([]);
  });

  it('refuses to shorten a shipped deprecation', () => {
    const head = contract({
      ...base.entries,
      'token --nt-radius-surface': {
        ...base.entries['token --nt-radius-surface']!,
        deprecated: { ...deprecation, removeIn: '0.11.5', replacement: 'radius-panel' },
      },
    });
    expect(check(head).errors.join('\n')).toMatch(/may only push `removeIn` \(0\.12\.0\) later/);
  });

  it('requires a Deprecated changeset for a new deprecation', () => {
    const head = contract({
      ...base.entries,
      'token --nt-radius-panel': {
        ...base.entries['token --nt-radius-panel']!,
        deprecated: { ...deprecation, since: '0.12.0', removeIn: '0.13.0' },
      },
    });
    expect(check(head).errors.join('\n')).toMatch(
      /deprecated without a `minor` changeset marked `\*\*Deprecated:\*\*`/,
    );
    const ok = changeset('minor', '**Deprecated:** `--nt-radius-panel`.\n\nMigration:\n\n- nothing to do yet');
    expect(check(head, [ok]).errors).toEqual([]);
    expect(check(head, [ok]).deprecated).toEqual(['token --nt-radius-panel']);
  });

  it('treats a required prop or a token changing kind as breaking, other detail changes as notices', () => {
    const detail = (key: string, value: Record<string, string | boolean>): Contract =>
      contract({ ...base.entries, [key]: { ...base.entries[key]!, detail: value } });
    const required = check(detail('prop dialog/DialogContent.size', { type: "'sm' | 'md'", required: true }));
    expect(required.errors.join('\n')).toMatch(/required false → true/);
    const unit = check(detail('token --nt-radius-panel', { tier: 'semantic', category: 'spacing' }));
    expect(unit.errors.join('\n')).toMatch(/category "radius" → "spacing"/);
    const widened = check(detail('prop dialog/DialogContent.size', { type: "'sm' | 'md' | 'lg'", required: false }));
    expect(widened.errors).toEqual([]);
    expect(widened.notices).toHaveLength(1);
  });

  it('requires a Migration list in marked changesets', () => {
    const result = check(base, [changeset('minor', '**Breaking:** something.')]);
    expect(result.errors.join('\n')).toMatch(/needs a `Migration:` list/);
  });
});

describe('entryExports', () => {
  it('reads values and types with the folder they come from', () => {
    const names = entryExports(
      [
        "export { Button } from './components/button/index.ts';",
        "export type { ButtonProps, ButtonSize as Size } from './components/button/index.ts';",
        'export const VERSION = 1;',
        "export * from './utils/cx.ts';",
      ].join('\n'),
      () => 'export function cx() {}',
    );
    expect([...names]).toEqual([
      ['Button', 'components/button'],
      ['ButtonProps', 'components/button'],
      ['Size', 'components/button'],
      ['cx', 'utils'],
      ['VERSION', ''],
    ]);
  });
});

describe('contract snapshot (real sources)', () => {
  it('covers every public contract kind of ADR-020 §1', async () => {
    const { entries } = await buildContract();
    const kinds = new Set(Object.values(entries).map((entry) => entry.kind));
    for (const kind of [
      'export',
      'component',
      'part',
      'prop',
      'data',
      'data-value',
      'token',
      'component-token',
      'theme',
      'subpath',
      'registry',
    ])
      expect(kinds).toContain(kind);
    expect(entries['token --nt-primary']).toMatchObject({
      kind: 'token',
      detail: { tier: 'foundation', category: 'color' },
    });
    expect(entries['export @getnothing/ui#Button']).toMatchObject({ parent: 'part button/Button' });
    expect(entries['registry primitive:slot']).toBeDefined();
  });
});
