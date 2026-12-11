// Validation of the component metadata against the sources. Returns every problem (never throws at the first one) so
// a contributor can fix them all in one pass.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import type { ComponentMeta, Deprecation } from '../types.ts';
import type { DiscoveredComponent } from './discover.ts';
import { SRC, readText } from './discover.ts';
import type { RegistryBuild } from './registry.ts';
import { declaredProps, exportedValueNames, type ModuleReader } from './source.ts';

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const CATEGORIES = ['foundations', 'forms', 'overlays', 'navigation', 'data-display', 'feedback', 'advanced', 'ai'];
const STATUSES = ['experimental', 'stable', 'deprecated'];
const PART_CLASS = /^nt-[a-z0-9]+(?:-[a-z0-9]+)*$/;

function readSiblingSync(dir: string, specifier: string): string | undefined {
  try {
    return readFileSync(join(dir, specifier), 'utf8');
  } catch {
    return undefined;
  }
}

/** Reads relative imports of the runtime sources, starting from `dir` (absolute). */
function moduleReader(dir: string): ModuleReader {
  return (specifier) => {
    if (!specifier.startsWith('.')) return undefined;
    const path = join(dir, specifier);
    const content = readSiblingSync(dir, specifier);
    return content === undefined ? undefined : { content, read: moduleReader(dirname(path)) };
  };
}

/** Compares two semver strings on major, minor and patch (prereleases rank as their release). */
export function compareVersions(a: string, b: string): number {
  const parse = (version: string): number[] => (version.split(/[-+]/)[0] ?? version).split('.').map(Number);
  const [left, right] = [parse(a), parse(b)];
  for (let i = 0; i < 3; i++) {
    const delta = (left[i] ?? 0) - (right[i] ?? 0);
    if (delta !== 0) return delta;
  }
  return 0;
}

/**
 * The first version allowed to remove something deprecated in `since` (ADR-020 §4): the next minor in 0.x, the next
 * major from 1.0. The three months the policy also asks for from 1.0 are checked by the reviewer, not here.
 */
export function earliestRemoval(since: string): string {
  const [major = 0, minor = 0] = (since.split(/[-+]/)[0] ?? since).split('.').map(Number);
  return major === 0 ? `0.${minor + 1}.0` : `${major + 1}.0.0`;
}

/**
 * Checks one `deprecated` field (ADR-020 §2): semver `since` before `removeIn`, a reason, and a `replacement` that is
 * one of `known` (the names of the same scope) when given.
 */
export function checkDeprecation(
  deprecation: Deprecation | undefined,
  where: string,
  known: string[],
  problems: string[],
): void {
  if (deprecation === undefined) return;
  if (typeof deprecation !== 'object' || deprecation === null) {
    problems.push(`${where}: \`deprecated\` must be an object with \`since\`, \`removeIn\` and \`reason\``);
    return;
  }
  const { since, removeIn, reason, replacement } = deprecation;
  for (const [key, value] of [
    ['since', since],
    ['removeIn', removeIn],
  ] as const) {
    if (typeof value !== 'string' || !SEMVER.test(value))
      problems.push(`${where}: \`deprecated.${key}\` must be a semver string, got ${JSON.stringify(value)}`);
  }
  if (
    SEMVER.test(String(since)) &&
    SEMVER.test(String(removeIn)) &&
    compareVersions(removeIn, earliestRemoval(since)) < 0
  )
    problems.push(
      `${where}: \`deprecated.removeIn\` (${removeIn}) must be ${earliestRemoval(since)} or later, for \`since\` ${since} (ADR-020 §4)`,
    );
  if (typeof reason !== 'string' || reason.trim() === '')
    problems.push(`${where}: \`deprecated.reason\` must be a non-empty string`);
  if (replacement !== undefined && !known.includes(replacement))
    problems.push(`${where}: \`deprecated.replacement\` "${replacement}" does not exist`);
}

/** Deprecation fields of a component and everything it documents, and the part class names. */
export function checkDeprecations(meta: ComponentMeta, slugs: string[], css: string, problems: string[]): void {
  const where = `components/${meta.slug}`;
  if (meta.status === 'deprecated' && !meta.deprecated)
    problems.push(`${where}: \`status: 'deprecated'\` requires a \`deprecated\` field`);
  if (meta.deprecated && meta.status !== 'deprecated')
    problems.push(`${where}: a \`deprecated\` field requires \`status: 'deprecated'\``);
  checkDeprecation(
    meta.deprecated,
    where,
    slugs.filter((slug) => slug !== meta.slug),
    problems,
  );
  if (!Array.isArray(meta.parts)) return;
  const partNames = meta.parts.map((part) => part.name);
  for (const part of meta.parts) {
    const at = `${where} ${part.name}`;
    checkDeprecation(
      part.deprecated,
      at,
      partNames.filter((name) => name !== part.name),
      problems,
    );
    const props = (part.props ?? []).map((prop) => prop.name);
    for (const prop of part.props ?? []) {
      checkDeprecation(
        prop.deprecated,
        `${at}.${prop.name}`,
        props.filter((name) => name !== prop.name),
        problems,
      );
    }
    const attributes = (part.dataAttributes ?? []).map((attribute) => attribute.name);
    for (const attribute of part.dataAttributes ?? []) {
      checkDeprecation(
        attribute.deprecated,
        `${at}[${attribute.name}]`,
        attributes.filter((name) => name !== attribute.name),
        problems,
      );
    }
    if (part.className !== undefined) {
      const own = part.className === `nt-${meta.slug}` || part.className.startsWith(`nt-${meta.slug}-`);
      if (!PART_CLASS.test(part.className) || !own)
        problems.push(
          `${at}: \`className\` "${part.className}" must be \`nt-${meta.slug}\` or \`nt-${meta.slug}-<part>\``,
        );
      else if (!new RegExp(`\\.${part.className}(?![\\w-])`).test(css))
        problems.push(`${at}: \`className\` "${part.className}" is not styled in the component CSS`);
    }
  }
  if (!Array.isArray(meta.tokens)) return;
  const tokens = meta.tokens.map((token) => token.name);
  for (const token of meta.tokens) {
    checkDeprecation(
      token.deprecated,
      `${where} token ${token.name}`,
      tokens.filter((name) => name !== token.name),
      problems,
    );
  }
}

function sameSet(a: string[], b: string[]): boolean {
  return a.length === b.length && [...a].sort().join('\0') === [...b].sort().join('\0');
}

function describeSet(values: string[]): string {
  return values.length === 0 ? 'none' : [...values].sort().join(', ');
}

/**
 * A known category. AI components are never `stable` while the category settles: they ship `experimental`, outside the
 * deprecation policy (docs/research/ai-interface-components.md §5, ADR-020).
 */
export function checkCategory(meta: ComponentMeta, where: string, problems: string[]): void {
  if (!CATEGORIES.includes(meta.category))
    problems.push(`${where}: \`category\` must be one of ${CATEGORIES.join(', ')}`);
  if (meta.category === 'ai' && meta.status === 'stable')
    problems.push(`${where}: \`category: 'ai'\` components are \`status: 'experimental'\``);
}

function structure(meta: ComponentMeta, where: string, problems: string[]): void {
  const requiredStrings = ['name', 'slug', 'description'] as const;
  for (const key of requiredStrings) {
    if (typeof meta[key] !== 'string' || meta[key].trim() === '')
      problems.push(`${where}: \`${key}\` must be a non-empty string`);
  }
  checkCategory(meta, where, problems);
  if (!STATUSES.includes(meta.status)) problems.push(`${where}: \`status\` must be one of ${STATUSES.join(', ')}`);
  for (const key of ['whenToUse', 'whenNotToUse', 'parts', 'examples', 'tokens'] as const) {
    if (!Array.isArray(meta[key])) problems.push(`${where}: \`${key}\` must be an array`);
  }
  if (!meta.accessibility || !Array.isArray(meta.accessibility.keyboard) || !Array.isArray(meta.accessibility.notes)) {
    problems.push(`${where}: \`accessibility\` needs \`keyboard\` and \`notes\` arrays`);
  }
  const dependencies = meta.dependencies;
  if (
    !dependencies ||
    !Array.isArray(dependencies.primitives) ||
    !Array.isArray(dependencies.components) ||
    !Array.isArray(dependencies.npm)
  ) {
    problems.push(`${where}: \`dependencies\` needs \`primitives\`, \`components\` and \`npm\` arrays`);
  }
}

/**
 * Props drift: every documented prop must exist on the part's props type. The props type of `Foo` is `FooProps`,
 * declared in one of the component's source files; when none is declared (the part only takes native props) the prop
 * name must at least appear in the part's source file.
 */
export function checkProps(
  meta: ComponentMeta,
  sources: Array<{ path: string; content: string }>,
  problems: string[],
): void {
  for (const part of meta.parts) {
    const typeName = `${part.name}Props`;
    let props: Set<string> | undefined;
    for (const source of sources) {
      const found = declaredProps(source.content, typeName, new Set(), moduleReader(dirname(join(SRC, source.path))));
      if (found) {
        props = new Set([...(props ?? []), ...found]);
        break;
      }
    }
    for (const prop of part.props) {
      if (props) {
        // Native element props (`disabled`, `name`…) are inherited from React's types, which the parser does not
        // read: a documented prop missing from the declarations must then at least be handled in the sources.
        if (!props.has(prop.name) && !sources.some((source) => new RegExp(`\\b${prop.name}\\b`).test(source.content))) {
          problems.push(
            `${meta.slug}: documented prop \`${prop.name}\` of \`${part.name}\` does not exist on \`${typeName}\` (declared: ${describeSet([...props])})`,
          );
        }
      } else if (!sources.some((source) => new RegExp(`\\b${prop.name}\\b`).test(source.content))) {
        problems.push(
          `${meta.slug}: documented prop \`${prop.name}\` of \`${part.name}\` is not found in the sources (no \`${typeName}\` declaration)`,
        );
      }
    }
  }
}

export async function validateComponents(discovered: DiscoveredComponent[], build: RegistryBuild): Promise<string[]> {
  const problems: string[] = [];
  const slugs = new Set(discovered.map((component) => component.folder));

  for (const component of discovered) {
    const where = `components/${component.folder}`;
    if (component.metaFiles.length !== 1) {
      problems.push(`${where}: expected exactly one *.meta.ts, found ${component.metaFiles.length}`);
      continue;
    }
    if (component.metaError || !component.meta) {
      problems.push(`${where}: ${component.metaError ?? 'metadata could not be loaded'}`);
      continue;
    }
    const { meta } = component;
    structure(meta, where, problems);
    if (meta.slug !== component.folder)
      problems.push(`${where}: \`slug\` is "${meta.slug}" but the folder is "${component.folder}"`);
    if (typeof meta.since !== 'string' || !SEMVER.test(meta.since))
      problems.push(`${where}: \`since\` must be a semver string, got ${JSON.stringify(meta.since)}`);
    if (!Array.isArray(meta.parts) || !meta.dependencies) continue;

    // Parts must be values exported from index.ts.
    const indexPath = join(component.dir, 'index.ts');
    let exported = new Set<string>();
    try {
      const index = await readText(indexPath);
      exported = exportedValueNames(index, (specifier) => readSiblingSync(component.dir, specifier));
    } catch {
      problems.push(`${where}: missing index.ts`);
    }
    for (const part of meta.parts) {
      if (!exported.has(part.name)) problems.push(`${where}: part \`${part.name}\` is not exported from index.ts`);
    }
    for (const dependency of meta.dependencies.components) {
      if (!slugs.has(dependency)) problems.push(`${where}: dependency on unknown component "${dependency}"`);
    }

    // Documented props must exist in the code.
    const built = build.components.find((entry) => entry.discovered.folder === component.folder);
    if (!built) continue;
    checkDeprecations(
      meta,
      [...slugs],
      built.item.files
        .filter((file) => file.path.endsWith('.css'))
        .map((file) => file.content)
        .join('\n'),
      problems,
    );
    checkProps(
      meta,
      built.item.files.filter((file) => /\.tsx?$/.test(file.path)),
      problems,
    );

    // Declared dependencies must match the imports found in the sources.
    const checks: Array<[string, string[], string[]]> = [
      ['primitives', meta.dependencies.primitives, built.direct.primitives],
      ['components', meta.dependencies.components, built.direct.components],
      ['npm', meta.dependencies.npm, built.direct.npm],
    ];
    for (const [kind, declared, computed] of checks) {
      if (!sameSet(declared, computed)) {
        problems.push(
          `${where}: meta.dependencies.${kind} is [${describeSet(declared)}] but the imports resolve to [${describeSet(computed)}]`,
        );
      }
    }
  }
  return problems;
}
