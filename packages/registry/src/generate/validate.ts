// Validation of the component metadata against the sources. Returns every problem (never throws at the first one) so
// a contributor can fix them all in one pass.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import type { ComponentMeta } from '../types.ts';
import type { DiscoveredComponent } from './discover.ts';
import { SRC, readText } from './discover.ts';
import type { RegistryBuild } from './registry.ts';
import { declaredProps, exportedValueNames, type ModuleReader } from './source.ts';

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const CATEGORIES = ['foundations', 'forms', 'overlays', 'navigation', 'data-display', 'feedback', 'advanced'];
const STATUSES = ['experimental', 'stable'];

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

function sameSet(a: string[], b: string[]): boolean {
  return a.length === b.length && [...a].sort().join('\0') === [...b].sort().join('\0');
}

function describeSet(values: string[]): string {
  return values.length === 0 ? 'none' : [...values].sort().join(', ');
}

function structure(meta: ComponentMeta, where: string, problems: string[]): void {
  const requiredStrings = ['name', 'slug', 'description'] as const;
  for (const key of requiredStrings) {
    if (typeof meta[key] !== 'string' || meta[key].trim() === '')
      problems.push(`${where}: \`${key}\` must be a non-empty string`);
  }
  if (!CATEGORIES.includes(meta.category))
    problems.push(`${where}: \`category\` must be one of ${CATEGORIES.join(', ')}`);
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
