import type { Deprecation } from '../utils/deprecation.ts';

export type TokenTier = 'foundation' | 'semantic';

export type TokenCategory =
  | 'color'
  | 'typography'
  | 'spacing'
  | 'sizing'
  | 'radius'
  | 'border'
  | 'shadow'
  | 'motion'
  | 'focus'
  | 'z-index';

export interface TokenDefinition {
  /** Name without prefix, e.g. `primary` → `--nt-primary`. */
  name: string;
  tier: TokenTier;
  category: TokenCategory;
  /** CSS value. May reference other tokens with `ref()`. */
  value: string;
  description: string;
  /**
   * Deprecated token (ADR-020). With a `replacement`, the old name is no longer declared: the replacement reads it
   * first (`--nt-new: var(--nt-old, <value>)`) so overrides of the old name keep working, and `value` is unused.
   */
  deprecated?: Deprecation;
}

/** A theme overrides token values (foundation or semantic) by name. */
export interface ThemeDefinition {
  name: string;
  label: string;
  description: string;
  tokens: Record<string, string>;
  /** Extra CSS appended inside the theme scope (e.g. font imports are not allowed; component token overrides are). */
  css?: string;
}
