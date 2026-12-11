// Discovers components, primitives and utils by scanning the runtime package: nothing is listed by hand.
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import type { ComponentMeta } from '../types.ts';

export const REGISTRY_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
/** The ui repository root: the runtime package, with this generator in `registry/`. */
export const REPO_ROOT = join(REGISTRY_ROOT, '..');
export const RUNTIME_ROOT = REPO_ROOT;
export const SRC = join(RUNTIME_ROOT, 'src');

/** Files that are never installed: tests, stories, the metadata itself and its translations (`*.meta.fr.ts`). */
export const EXCLUDED_FILE = /\.(?:test|spec|stories)\.[cm]?[jt]sx?$|\.meta(?:\.[a-z]{2})?\.ts$/;

async function directories(path: string): Promise<string[]> {
  const entries = await readdir(path, { withFileTypes: true }).catch(() => []);
  return entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .map((entry) => entry.name)
    .sort();
}

export async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && !EXCLUDED_FILE.test(entry.name))
    .map((entry) => join(dir, entry.name))
    .sort();
}

export interface DiscoveredComponent {
  folder: string;
  dir: string;
  /** Every `*.meta.ts` found in the folder (a valid component has exactly one). */
  metaFiles: string[];
  meta?: ComponentMeta;
  /** Why the meta could not be loaded, if it could not. */
  metaError?: string;
}

/** Convention: a component's `<name>.meta.ts` exports its metadata as the named export `meta`. */
export async function discoverComponents(): Promise<DiscoveredComponent[]> {
  const root = join(SRC, 'components');
  const result: DiscoveredComponent[] = [];
  for (const folder of await directories(root)) {
    const dir = join(root, folder);
    const entries = await readdir(dir);
    const metaFiles = entries.filter((name) => name.endsWith('.meta.ts')).sort();
    const component: DiscoveredComponent = { folder, dir, metaFiles };
    if (metaFiles.length === 1) {
      try {
        const module = (await import(pathToFileURL(join(dir, metaFiles[0] as string)).href)) as {
          meta?: ComponentMeta;
        };
        if (module.meta && typeof module.meta === 'object') component.meta = module.meta;
        else component.metaError = `${metaFiles[0]} must export its metadata as \`export const meta: ComponentMeta\``;
      } catch (error) {
        component.metaError = `${metaFiles[0]} failed to load: ${error instanceof Error ? error.message : String(error)}`;
      }
    }
    result.push(component);
  }
  return result;
}

/** Primitive folder names under `src/primitives` (those holding at least one source file). */
export async function discoverPrimitives(): Promise<string[]> {
  const root = join(SRC, 'primitives');
  const names: string[] = [];
  for (const name of await directories(root)) {
    if ((await listFiles(join(root, name))).length > 0) names.push(name);
  }
  return names;
}

/** Util module names (file name without extension) under `src/utils`. */
export async function discoverUtils(): Promise<string[]> {
  const files = await listFiles(join(SRC, 'utils'));
  return files.map((file) => file.slice(join(SRC, 'utils').length + 1).replace(/\.tsx?$/, ''));
}

export async function readText(path: string): Promise<string> {
  return readFile(path, 'utf8');
}
