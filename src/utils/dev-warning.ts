// The library's dev-only warnings: silent in production builds, once per key.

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

/** Test helper: forgets which keys already warned. */
export function resetDevWarnings(): void {
  warned.clear();
}
