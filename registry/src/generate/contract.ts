// The contract snapshot (ADR-020 §7): every public name of the package, from the generated sources of truth, and the
// rules that compare it with the base branch's snapshot against the pending changesets.
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { allTokens } from '../../../src/tokens/definitions.ts';
import { cssVar } from '../../../src/tokens/prefix.ts';
import type { ComponentMeta, Deprecation } from '../types.ts';
import { REPO_ROOT, SRC } from './discover.ts';
import { buildRegistry } from './registry.ts';
import { exportedValueNames } from './source.ts';
import { compareVersions, earliestRemoval } from './validate.ts';

export const CONTRACT_PATH = join(REPO_ROOT, 'registry', 'contract.json');

export type ContractKind =
  | 'export'
  | 'component'
  | 'part'
  | 'prop'
  | 'data'
  | 'data-value'
  | 'class'
  | 'token'
  | 'component-token'
  | 'theme'
  | 'subpath'
  | 'registry';

export interface ContractEntry {
  kind: ContractKind;
  /** Experimental entries are outside the policy (ADR-020 §2). */
  status: ComponentMeta['status'];
  /** The entry this one belongs to (a prop's part, a part's component…): a deprecation there covers this one. */
  parent?: string;
  /** Values whose change can break: a token's tier and category, a prop's type, default and required flag. */
  detail?: Record<string, string | boolean>;
  deprecated?: Deprecation;
}

export interface Contract {
  $comment: string;
  package: string;
  /** `<kind> <name>` → entry, sorted by id so the diff of the file reads like a changelog. */
  entries: Record<string, ContractEntry>;
}

/**
 * Kinds that have a `deprecated` field in a source of truth: removing one that was never deprecated is refused. A part
 * class has none (`PartMeta.className` holds one class), so renaming it is breaking only, like a data value.
 */
const DEPRECATABLE = new Set<ContractKind>(['component', 'part', 'prop', 'data', 'token', 'component-token']);
/** `a | b | c`: a closed list of values. Anything else (`present when disabled`) is a presence attribute. */
const VALUE_LIST = /^[a-z0-9-]+(?:\s*\|\s*[a-z0-9-]+)*$/;
const ENTRY_POINTS: Array<[string, string]> = [
  ['', 'index.ts'],
  ['/primitives', 'primitives/index.ts'],
  ['/tokens', 'tokens/index.ts'],
];

const id = (kind: ContractKind, name: string): string => `${kind} ${name}`;

/** Names exported by an entry file, with the folder they come from (`components/button`), values and types alike. */
export function entryExports(source: string, read: (specifier: string) => string | undefined): Map<string, string> {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const names = new Map<string, string>();
  const from = (specifier: string | undefined): string =>
    specifier ? specifier.replace(/^\.\//, '').replace(/\/[^/]+$/, '') : '';
  for (const match of code.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}(?:\s*from\s*['"]([^'"]+)['"])?/g)) {
    for (const entry of (match[1] as string).split(',')) {
      const item = entry.trim().replace(/^type\s+/, '');
      if (item) names.set(item.split(/\s+as\s+/).at(-1) as string, from(match[2]));
    }
  }
  for (const match of code.matchAll(/export\s+\*\s+from\s+['"]([^'"]+)['"]/g)) {
    const inner = read(match[1] as string);
    if (inner === undefined) continue;
    for (const name of exportedValueNames(inner, () => undefined)) names.set(name, from(match[1]));
  }
  for (const match of code.matchAll(
    /export\s+(?:declare\s+)?(?:async\s+)?(?:function\*?|const|let|var|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/g,
  )) {
    names.set(match[1] as string, '');
  }
  return names;
}

function sortEntries(entries: Map<string, ContractEntry>): Record<string, ContractEntry> {
  // Code-point order, not locale order: the file must sort the same on every machine.
  return Object.fromEntries([...entries].sort(([a], [b]) => Number(a > b) - Number(a < b)));
}

/** Builds the snapshot from the sources of truth: metas, token definitions, themes, package exports, registry. */
export async function buildContract(): Promise<Contract> {
  const manifest = JSON.parse(await readFile(join(REPO_ROOT, 'package.json'), 'utf8')) as {
    name: string;
    version: string;
    exports: Record<string, unknown>;
  };
  const build = await buildRegistry(manifest.version);
  const { themes } = (await import(new URL('../../../src/themes/index.ts', import.meta.url).href)) as {
    themes: Array<{ name: string }>;
  };
  const entries = new Map<string, ContractEntry>();
  const add = (kind: ContractKind, name: string, entry: Omit<ContractEntry, 'kind'>): string => {
    const key = id(kind, name);
    entries.set(key, {
      kind,
      status: entry.status,
      ...(entry.parent ? { parent: entry.parent } : {}),
      ...(entry.detail ? { detail: entry.detail } : {}),
      ...(entry.deprecated ? { deprecated: entry.deprecated } : {}),
    });
    return key;
  };

  const componentStatus = new Map<string, ComponentMeta['status']>();
  const partIds = new Map<string, string>();
  for (const { meta, item } of build.components) {
    const { status } = meta;
    componentStatus.set(item.slug, status);
    const component = add('component', meta.slug, { status, deprecated: meta.deprecated });
    add('registry', item.slug, { status, parent: component });
    for (const token of meta.tokens) {
      add('component-token', `${meta.slug} ${token.name}`, {
        status,
        parent: component,
        deprecated: token.deprecated,
      });
    }
    for (const part of meta.parts) {
      const at = `${meta.slug}/${part.name}`;
      const partId = add('part', at, { status, parent: component, deprecated: part.deprecated });
      partIds.set(part.name, partId);
      if (part.className) add('class', `${at} .${part.className}`, { status, parent: partId });
      for (const prop of part.props) {
        add('prop', `${at}.${prop.name}`, {
          status,
          parent: partId,
          detail: {
            type: prop.type,
            ...(prop.default !== undefined ? { default: prop.default } : {}),
            required: prop.required === true,
          },
          deprecated: prop.deprecated,
        });
      }
      for (const attribute of part.dataAttributes ?? []) {
        const attributeId = add('data', `${at}[${attribute.name}]`, {
          status,
          parent: partId,
          deprecated: attribute.deprecated,
        });
        const values = attribute.values.trim();
        if (!VALUE_LIST.test(values)) continue;
        for (const value of values.split('|').map((entry) => entry.trim())) {
          add('data-value', `${at}[${attribute.name}=${value}]`, { status, parent: attributeId });
        }
      }
    }
  }
  for (const { item } of [...build.primitives, ...build.utils]) add('registry', item.slug, { status: 'stable' });

  for (const [subpath, file] of ENTRY_POINTS) {
    const path = join(SRC, file);
    const read = (specifier: string): string | undefined => {
      try {
        return readFileSync(join(dirname(path), specifier), 'utf8');
      } catch {
        return undefined;
      }
    };
    for (const [name, folder] of entryExports(await readFile(path, 'utf8'), read)) {
      const slug = /^components\/([^/]+)$/.exec(folder)?.[1];
      const status = (slug && componentStatus.get(slug)) || 'stable';
      const parent = slug && componentStatus.has(slug) ? (partIds.get(name) ?? id('component', slug)) : undefined;
      add('export', `${manifest.name}${subpath}#${name}`, { status, parent });
    }
  }

  for (const token of allTokens) {
    add('token', cssVar(token.name), {
      status: 'stable',
      detail: { tier: token.tier, category: token.category },
      deprecated: token.deprecated,
    });
  }
  for (const theme of themes) add('theme', theme.name, { status: 'stable' });
  for (const subpath of Object.keys(manifest.exports)) add('subpath', subpath, { status: 'stable' });

  return {
    $comment:
      'Generated by `pnpm contract` (registry/scripts/contract.ts): the public contract of the package (ADR-020). Do not edit by hand.',
    package: manifest.name,
    entries: sortEntries(entries),
  };
}

export function renderContract(contract: Contract): string {
  return `${JSON.stringify(contract, null, 2)}\n`;
}

/* -------------------------------------------------------------------------------------------------
 * Comparison with the base branch
 * -----------------------------------------------------------------------------------------------*/

export type Bump = 'patch' | 'minor' | 'major';

export interface Changeset {
  file: string;
  bump: Bump;
  body: string;
}

const BUMPS: Bump[] = ['patch', 'minor', 'major'];

/** The bump a changeset gives `packageName`, and its summary; undefined when it does not release the package. */
export function parseChangeset(file: string, text: string, packageName: string): Changeset | undefined {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) return undefined;
  for (const line of (match[1] as string).split(/\r?\n/)) {
    const entry = /^\s*['"]?([^'"]+?)['"]?\s*:\s*['"]?(patch|minor|major)['"]?\s*$/.exec(line);
    if (entry && entry[1] === packageName) return { file, bump: entry[2] as Bump, body: (match[2] as string).trim() };
  }
  return undefined;
}

/** The version the pending changesets release: Changesets' own rules, where a minor in 0.x gives `0.N+1.0`. */
export function nextVersion(version: string, changesets: Changeset[]): string {
  const bump = changesets.reduce<Bump | undefined>(
    (highest, changeset) =>
      highest === undefined || BUMPS.indexOf(changeset.bump) > BUMPS.indexOf(highest) ? changeset.bump : highest,
    undefined,
  );
  const [major = 0, minor = 0, patch = 0] = (version.split(/[-+]/)[0] ?? version).split('.').map(Number);
  if (bump === 'major') return `${major + 1}.0.0`;
  if (bump === 'minor') return `${major}.${minor + 1}.0`;
  if (bump === 'patch') return `${major}.${minor}.${patch + 1}`;
  return version;
}

/** The deprecation that covers an entry: its own, or the nearest parent's. */
function effectiveDeprecation(contract: Contract, key: string): Deprecation | undefined {
  for (let current: string | undefined = key; current; current = contract.entries[current]?.parent) {
    const deprecated = contract.entries[current]?.deprecated;
    if (deprecated) return deprecated;
  }
  return undefined;
}

export interface ContractCheckInput {
  base: Contract;
  head: Contract;
  /** Changesets added by the change under test, for this package. */
  changesets: Changeset[];
  /** Current version of the package (`package.json`). */
  version: string;
}

export interface ContractCheckResult {
  errors: string[];
  /** Changes a reviewer should look at but that do not need a marker (a prop type widened, a default changed). */
  notices: string[];
  removed: string[];
  deprecated: string[];
}

const list = (ids: string[]): string => ids.map((entry) => `    - ${entry}`).join('\n');

/**
 * ADR-020 §7: a removal or a breaking change of a stable entry needs a `**Breaking:**` changeset (a minor in 0.x, a
 * major from 1.0) and, when the entry has a deprecation mechanism, a deprecation whose `removeIn` is reached; a new
 * deprecation needs a `**Deprecated:**` changeset. Every marked changeset needs a `Migration:` list.
 */
export function checkContract({ base, head, changesets, version }: ContractCheckInput): ContractCheckResult {
  const errors: string[] = [];
  const notices: string[] = [];
  const removed: string[] = [];
  const breaking: string[] = [];
  const deprecated: string[] = [];
  const tooEarly: string[] = [];
  const neverDeprecated: string[] = [];
  const badWindow: string[] = [];
  const release = nextVersion(version, changesets);

  // A removed or demoted component takes its parts, props and registry id with it: report the topmost one only.
  const gone = new Set(Object.keys(base.entries).filter((key) => !head.entries[key]));
  const demoted = new Set(
    Object.keys(base.entries).filter(
      (key) => base.entries[key]?.status !== 'experimental' && head.entries[key]?.status === 'experimental',
    ),
  );
  for (const [key, before] of Object.entries(base.entries)) {
    const after = head.entries[key];
    const covered = before.parent !== undefined && (gone.has(before.parent) || demoted.has(before.parent));
    // Exemption rests on the base status only: going back to experimental is itself a breaking change.
    if (before.status === 'experimental') {
      if (!after && !covered)
        notices.push(`${key}: experimental entry removed — the changeset should say so in a \`**Breaking:**\` line`);
      continue;
    }
    if (!after) {
      if (covered) continue;
      removed.push(key);
      const deprecation = effectiveDeprecation(base, key);
      if (deprecation && compareVersions(release, deprecation.removeIn) < 0)
        tooEarly.push(`${key} (deprecated until ${deprecation.removeIn}; this change releases ${release})`);
      else if (!deprecation && DEPRECATABLE.has(before.kind)) neverDeprecated.push(key);
      continue;
    }
    if (after.status === 'experimental') {
      if (!covered) breaking.push(`${key}: status ${JSON.stringify(before.status)} → "experimental"`);
      continue;
    }
    if (!before.deprecated && after.deprecated) {
      deprecated.push(key);
      // The window counts from the release that ships the warning (ADR-020 §4): `since` must be that release.
      const { since, removeIn } = after.deprecated;
      if (since !== release) badWindow.push(`${key}: \`since\` is ${since}, but this change releases ${release}`);
      else if (compareVersions(removeIn, earliestRemoval(since)) < 0)
        badWindow.push(`${key}: \`removeIn\` is ${removeIn}, the earliest allowed is ${earliestRemoval(since)}`);
    } else if (before.deprecated && after.deprecated) {
      const { since, removeIn } = before.deprecated;
      if (after.deprecated.since !== since || compareVersions(after.deprecated.removeIn, removeIn) < 0)
        badWindow.push(
          `${key}: a shipped deprecation keeps its \`since\` (${since}) and may only push \`removeIn\` (${removeIn}) later`,
        );
    }
    const was = before.detail ?? {};
    const now = after.detail ?? {};
    const changed = [...new Set([...Object.keys(was), ...Object.keys(now)])].filter((name) => was[name] !== now[name]);
    if (changed.length === 0) continue;
    const describe = changed.map((name) => `${name} ${JSON.stringify(was[name])} → ${JSON.stringify(now[name])}`);
    const breaks =
      (before.kind === 'token' && (changed.includes('tier') || changed.includes('category'))) ||
      (before.kind === 'prop' && was.required !== true && now.required === true);
    if (breaks) breaking.push(`${key}: ${describe.join(', ')}`);
    else notices.push(`${key}: ${describe.join(', ')} — check that no existing use breaks`);
  }

  const stable = compareVersions(version, '1.0.0') >= 0;
  const marked = (marker: string): Changeset[] => changesets.filter((changeset) => changeset.body.includes(marker));
  if (removed.length + breaking.length > 0) {
    const required = stable ? 'major' : 'minor';
    const ok = marked('**Breaking:**').some((changeset) => BUMPS.indexOf(changeset.bump) >= BUMPS.indexOf(required));
    if (!ok) {
      errors.push(
        `public contract broken without a \`${required}\` changeset marked \`**Breaking:**\` (ADR-020 §3):\n${list([...removed, ...breaking])}`,
      );
    }
  }
  if (tooEarly.length > 0) {
    errors.push(`deprecated entries removed before their \`removeIn\` (ADR-020 §4):\n${list(tooEarly)}`);
  }
  if (neverDeprecated.length > 0) {
    errors.push(
      `stable entries removed without a deprecation window: deprecate them first, with a \`deprecated\` field (ADR-020 §4):\n${list(neverDeprecated)}`,
    );
  }
  if (badWindow.length > 0) {
    errors.push(`deprecation window not tied to the release (ADR-020 §4):\n${list(badWindow)}`);
  }
  if (deprecated.length > 0) {
    const ok = marked('**Deprecated:**').some((changeset) => changeset.bump !== 'patch');
    if (!ok) {
      errors.push(
        `public contract deprecated without a \`minor\` changeset marked \`**Deprecated:**\` (ADR-020 §3):\n${list(deprecated)}`,
      );
    }
  }
  for (const changeset of changesets) {
    if (/\*\*(?:Breaking|Deprecated):\*\*/.test(changeset.body) && !/^Migration:/m.test(changeset.body))
      errors.push(
        `${changeset.file}: a \`**Breaking:**\` or \`**Deprecated:**\` changeset needs a \`Migration:\` list (ADR-020 §6)`,
      );
  }
  return { errors, notices, removed, deprecated };
}
