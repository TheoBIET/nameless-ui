import { resetDevWarnings, warnOnce } from './dev-warning.ts';

// Deprecation of a public contract (ADR-020): the shape every source of truth uses, and its dev-only warning.

/** Marks a component, part, prop, data attribute or token as deprecated. Lives in `*.meta.ts` and token definitions. */
export interface Deprecation {
  /** Version that deprecated it, e.g. `0.12.0`. */
  since: string;
  /** First version allowed to remove it: the next minor at the earliest in 0.x, the next major from 1.0. */
  removeIn: string;
  /** What to use instead, in the same scope: a slug, a part, a prop, a data attribute or a token name. */
  replacement?: string;
  /** One sentence, shown in warnings, docs and the MCP answers. */
  reason: string;
}

/**
 * Warns once per `key` that a deprecated name was used, outside production only. `key` is the deprecated name
 * (`Dialog.closeOnOverlay`), `message` says what to use instead and when the old name goes.
 */
export function warnDeprecated(key: string, message: string): void {
  warnOnce(`deprecated:${key}`, `${key} is deprecated: ${message}`);
}

/** Test helper: forgets which keys already warned. */
export function resetDeprecationWarnings(): void {
  resetDevWarnings();
}
