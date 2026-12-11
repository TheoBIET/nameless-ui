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
  /** Name without prefix, e.g. `primary` → `--nl-primary`. */
  name: string;
  tier: TokenTier;
  category: TokenCategory;
  /** CSS value. May reference other tokens with `ref()`. */
  value: string;
  description: string;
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
