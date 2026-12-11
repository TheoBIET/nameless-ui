/**
 * Shape of the `<component>.meta.ts` files: the single source of truth from which the registry, the docs props
 * tables, `llms.txt` and the MCP server are generated. Not shipped in the runtime build.
 */
import type { Deprecation } from '../utils/deprecation.ts';

export type { Deprecation };

export type ComponentCategory =
  | 'foundations'
  | 'forms'
  | 'overlays'
  | 'navigation'
  | 'data-display'
  | 'feedback'
  | 'advanced'
  /** Components for AI interfaces (streamed text, tool calls, reasoning): `experimental` while the category settles. */
  | 'ai';

export type ComponentStatus = 'experimental' | 'stable' | 'deprecated';

export interface PropMeta {
  name: string;
  /** TypeScript type as the user writes it, e.g. `'sm' | 'md' | 'lg'`. */
  type: string;
  default?: string;
  required?: boolean;
  description: string;
  /** Deprecated prop; `replacement` names another prop of the same part (ADR-020). */
  deprecated?: Deprecation;
}

export interface DataAttributeMeta {
  name: string;
  values: string;
  description: string;
  /** Deprecated attribute; `replacement` names another attribute of the same part (ADR-020). */
  deprecated?: Deprecation;
}

export interface PartMeta {
  /** Exported name, e.g. `DialogContent`. */
  name: string;
  /** Rendered element, e.g. `button`, or the primitive it wraps. */
  element: string;
  /** Class the part renders, e.g. `nt-dialog-content`: a public styling hook (ADR-020). */
  className?: string;
  description: string;
  /** Props added on top of the native element props. */
  props: PropMeta[];
  dataAttributes?: DataAttributeMeta[];
  /** Deprecated part; `replacement` names another part of the same component (ADR-020). */
  deprecated?: Deprecation;
}

export interface ExampleMeta {
  title: string;
  description?: string;
  /**
   * Minimal, copy-pasteable TSX, type-checked against the sources by `check-types` and the registry build.
   * `@getnothing/ui` imports are implied; anything else (icons, React hooks, the snippet's own state) is imported or
   * declared in the snippet. Leading lines before the first top-level JSX line are statements of a component body.
   */
  code: string;
}

export interface ComponentMeta {
  name: string;
  /** kebab-case id used by the registry and the CLI: `nothing add <slug>`. */
  slug: string;
  category: ComponentCategory;
  /** `deprecated` requires `deprecated`; experimental components are outside the deprecation policy (ADR-020). */
  status: ComponentStatus;
  /** Required when `status` is `deprecated`; `replacement` names another component slug. */
  deprecated?: Deprecation;
  /** First version that shipped the component. */
  since: string;
  description: string;
  whenToUse: string[];
  whenNotToUse: string[];
  parts: PartMeta[];
  examples: ExampleMeta[];
  accessibility: {
    /** WAI-ARIA Authoring Practices pattern URL, if any. */
    pattern?: string;
    keyboard: Array<{ keys: string; description: string }>;
    notes: string[];
  };
  /** Component-tier tokens declared at the top of the component CSS. */
  tokens: Array<{ name: string; description: string; deprecated?: Deprecation }>;
  dependencies: {
    /** Primitive folder names under `src/primitives`. */
    primitives: string[];
    /** Other components (slugs) this one renders. */
    components: string[];
    /** Third-party npm packages. */
    npm: string[];
  };
}

/**
 * A component's prose in another language, for its docs page only: `<slug>.meta.<locale>.ts` next to the meta,
 * exporting `translation`. Names, types, code and keys stay those of the meta; lists follow the meta's order and
 * length (a test checks both).
 */
export interface MetaTranslation {
  description: string;
  whenToUse: string[];
  whenNotToUse: string[];
  /** By part name. */
  parts: Record<
    string,
    {
      description: string;
      /** By prop name. */
      props?: Record<string, string>;
      /** By attribute name: its description, and its values when they are words rather than code. */
      dataAttributes?: Record<string, string | { values: string; description: string }>;
    }
  >;
  /** In the order of `meta.examples`. */
  examples: Array<{ title: string; description?: string }>;
  accessibility: {
    /** In the order of `accessibility.keyboard`: each entry's description. */
    keyboard: string[];
    notes: string[];
  };
  /** By token name. */
  tokens?: Record<string, string>;
}
