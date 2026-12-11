import type { ComponentMeta, Deprecation } from '../../src/meta/types.ts';

export type { ComponentMeta, Deprecation };

export type RegistryFileType = 'component' | 'style' | 'primitive' | 'util';
export type RegistryItemType = 'component' | 'primitive' | 'util';

export interface RegistryFile {
  /** Relative to `packages/ui/src`, e.g. `components/button/button.tsx`. */
  path: string;
  type: RegistryFileType;
  content: string;
}

/**
 * One installable unit. Ids are `<slug>` for components, `primitive:<name>` and `util:<name>` for the others; the
 * file name under `r/` is `<slug>.json`, `primitive-<name>.json`, `util-<name>.json` (see `itemFileName`).
 */
export interface RegistryItem {
  $schema?: string;

  type: RegistryItemType;
  slug: string;
  name: string;
  version: string;
  /** Components only. */
  meta?: ComponentMeta;
  files: RegistryFile[];
  /** Other registry items needed, as ids: component slugs, `primitive:<name>`, `util:<name>`. */
  registryDependencies: string[];
  /** npm packages, resolved from the imports of the files. */
  dependencies: string[];
}

export interface RegistryIndexComponent {
  slug: string;
  name: string;
  category: ComponentMeta['category'];
  status: ComponentMeta['status'];
  since: string;
  description: string;
  /** Present when `status` is `deprecated`: agents and the CLI offer the replacement instead (ADR-020). */
  deprecated?: Deprecation;
}

export interface RegistryIndex {
  name: string;
  version: string;
  homepage: string;
  components: RegistryIndexComponent[];
  themes: string[];
  primitives: string[];
}
