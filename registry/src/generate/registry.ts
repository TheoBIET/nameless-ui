// Builds the registry items (components, primitives, utils) and the index. Dependencies are computed by walking the
// relative imports of the installed files, so they cannot drift from the code.
import { join } from 'node:path';

import type { ComponentMeta, RegistryFile, RegistryFileType, RegistryIndex, RegistryItem } from '../types.ts';
import {
  type DiscoveredComponent,
  SRC,
  discoverComponents,
  discoverPrimitives,
  discoverUtils,
  listFiles,
  readText,
} from './discover.ts';
import { importSpecifiers, relativeTo, resolveImport } from './source.ts';

export interface BuiltItem {
  item: RegistryItem;
  /** Direct dependencies split by kind, for validation against the metadata. */
  direct: { components: string[]; primitives: string[]; utils: string[]; npm: string[] };
}

function fileType(path: string, fallback: RegistryFileType): RegistryFileType {
  return path.endsWith('.css') ? 'style' : fallback;
}

/** Maps an absolute source path to the registry id that owns it, or undefined when it is not installable. */
export function ownerOf(path: string): string | undefined {
  const rel = relativeTo(SRC, path);
  let match = /^components\/([^/]+)\//.exec(rel);
  if (match) return match[1];
  match = /^primitives\/([^/]+)\//.exec(rel);
  if (match && match[1] !== '__tests__') return `primitive:${match[1]}`;
  match = /^utils\/([^/.]+)\.tsx?$/.exec(rel);
  if (match) return `util:${match[1]}`;
  return undefined;
}

async function buildFiles(
  ownId: string,
  paths: string[],
  fallbackType: RegistryFileType,
): Promise<{ files: RegistryFile[]; direct: BuiltItem['direct']; registryDependencies: string[]; npm: string[] }> {
  const files: RegistryFile[] = [];
  const direct: BuiltItem['direct'] = { components: [], primitives: [], utils: [], npm: [] };
  const add = (list: string[], value: string): void => {
    if (!list.includes(value)) list.push(value);
  };
  for (const path of paths) {
    const content = await readText(path);
    files.push({ path: relativeTo(SRC, path), type: fileType(path, fallbackType), content });
    if (!/\.tsx?$/.test(path)) continue;
    for (const specifier of importSpecifiers(content)) {
      const resolved = resolveImport(path, specifier);
      if (resolved.kind === 'package') add(direct.npm, resolved.name);
      else if (resolved.kind === 'file') {
        const owner = ownerOf(resolved.path);
        if (owner === undefined || owner === ownId) continue;
        if (owner.startsWith('primitive:')) add(direct.primitives, owner.slice('primitive:'.length));
        else if (owner.startsWith('util:')) add(direct.utils, owner.slice('util:'.length));
        else add(direct.components, owner);
      }
    }
  }
  for (const list of Object.values(direct)) list.sort();
  const registryDependencies = [
    ...direct.components,
    ...direct.primitives.map((name) => `primitive:${name}`),
    ...direct.utils.map((name) => `util:${name}`),
  ];
  return { files, direct, registryDependencies, npm: direct.npm };
}

export interface RegistryBuild {
  version: string;
  components: Array<BuiltItem & { discovered: DiscoveredComponent; meta: ComponentMeta }>;
  primitives: BuiltItem[];
  utils: BuiltItem[];
}

function title(slug: string): string {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}

export async function buildRegistry(version: string): Promise<RegistryBuild> {
  const build: RegistryBuild = { version, components: [], primitives: [], utils: [] };

  for (const discovered of await discoverComponents()) {
    if (!discovered.meta) continue;
    const { meta } = discovered;
    const built = await buildFiles(discovered.folder, await listFiles(discovered.dir), 'component');
    build.components.push({
      discovered,
      meta,
      direct: built.direct,
      item: {
        type: 'component',
        slug: discovered.folder,
        name: meta.name,
        version,
        meta,
        files: built.files,
        registryDependencies: built.registryDependencies,
        dependencies: built.npm,
      },
    });
  }

  for (const name of await discoverPrimitives()) {
    const id = `primitive:${name}`;
    const built = await buildFiles(id, await listFiles(join(SRC, 'primitives', name)), 'primitive');
    build.primitives.push({
      direct: built.direct,
      item: {
        type: 'primitive',
        slug: id,
        name: title(name),
        version,
        files: built.files,
        registryDependencies: built.registryDependencies,
        dependencies: built.npm,
      },
    });
  }

  for (const name of await discoverUtils()) {
    const id = `util:${name}`;
    const path = (await listFiles(join(SRC, 'utils'))).find((file) => file.replace(/\.tsx?$/, '').endsWith(`/${name}`));
    if (!path) continue;
    const built = await buildFiles(id, [path], 'util');
    build.utils.push({
      direct: built.direct,
      item: {
        type: 'util',
        slug: id,
        name,
        version,
        files: built.files,
        registryDependencies: built.registryDependencies,
        dependencies: built.npm,
      },
    });
  }
  return build;
}

export function buildIndex(
  build: RegistryBuild,
  themes: string[],
  homepage: string,
  packageName: string,
): RegistryIndex {
  return {
    name: packageName,
    version: build.version,
    homepage,
    components: build.components
      .map(({ meta, item }) => ({
        slug: item.slug,
        name: meta.name,
        category: meta.category,
        status: meta.status,
        since: meta.since,
        description: meta.description,
        ...(meta.deprecated ? { deprecated: meta.deprecated } : {}),
      }))
      .sort((a, b) => a.slug.localeCompare(b.slug)),
    themes,
    primitives: build.primitives.map(({ item }) => item.slug.slice('primitive:'.length)),
  };
}
