// Deprecation of a public contract (ADR-020): the shape every source of truth uses, and its dev-only warning. Other
// dev-only warnings share `warnOnce`; dev-only errors (a missing accessible name…) go through `devError`.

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

// Bundlers replace `process.env.NODE_ENV` literally, which is what lets production builds drop the warning; the
// module-scoped declaration keeps the runtime build free of Node types.
declare const process: { env: { NODE_ENV?: string } };

const warned = new Set<string>();

function isProduction(): boolean {
  try {
    return process.env.NODE_ENV === 'production';
  } catch {
    // No bundler and no `process` (plain ES modules in a browser): stay silent.
    return true;
  }
}

/**
 * Warns once per `key`, outside production only, with the library prefix. `message` says what is wrong and what to
 * do about it.
 */
export function warnOnce(key: string, message: string): void {
  if (isProduction() || warned.has(key)) return;
  warned.add(key);
  console.warn(`[@getnothing/ui] ${message}`);
}

/**
 * Logs an error outside production only, with the library prefix: a misuse that breaks accessibility, reported on
 * every occurrence. `message` says what is wrong and what to do about it.
 */
export function devError(message: string): void {
  if (isProduction()) return;
  console.error(`[@getnothing/ui] ${message}`);
}

/**
 * Warns once per `key` that a deprecated name was used, outside production only. `key` is the deprecated name
 * (`Dialog.closeOnOverlay`), `message` says what to use instead and when the old name goes.
 */
export function warnDeprecated(key: string, message: string): void {
  warnOnce(`deprecated:${key}`, `${key} is deprecated: ${message}`);
}

/** Test helper: forgets which keys already warned, by `warnOnce` and `warnDeprecated`. */
export function resetDeprecationWarnings(): void {
  warned.clear();
}
