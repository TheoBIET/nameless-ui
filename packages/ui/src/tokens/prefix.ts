/**
 * The single place that names the CSS prefix. Generated files (tokens, themes, Tailwind bridge) read it; hand-written
 * component CSS uses the literal `nt-` and is rewritten by the rename script / CLI when the prefix changes.
 */
export const PREFIX = 'nt';

/** Cascade layer that holds every rule of the library. */
export const LAYER = 'nothing';

/** `--nt-<name>` */
export function cssVar(name: string): string {
  return `--${PREFIX}-${name}`;
}

/** `var(--nt-<name>)` */
export function ref(name: string): string {
  return `var(${cssVar(name)})`;
}
