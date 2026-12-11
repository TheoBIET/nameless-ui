/**
 * The single place that names the CSS prefix. Generated files (tokens, themes, Tailwind bridge) read it; hand-written
 * component CSS uses the literal `nl-` and is rewritten by the rename script / CLI when the prefix changes.
 */
export const PREFIX = 'nl';

/** Cascade layer that holds every rule of the library. */
export const LAYER = 'nameless';

/** `--nl-<name>` */
export function cssVar(name: string): string {
  return `--${PREFIX}-${name}`;
}

/** `var(--nl-<name>)` */
export function ref(name: string): string {
  return `var(${cssVar(name)})`;
}
