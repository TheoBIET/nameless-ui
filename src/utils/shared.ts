/**
 * State shared by every copy of the library loaded on a page. Two copies happen: a docs site renders stories from the
 * source next to its own interface from the built package, micro-frontends bundle their own. Focus traps, layers and
 * locks must coordinate across them as if there were one, or two modal traps fight over focus forever.
 *
 * The key carries a version: bump it when the shape of the state changes.
 */
export function shared<T>(key: string, create: () => T): T {
  const store = globalThis as unknown as Record<symbol, T | undefined>;
  const symbol = Symbol.for(`@getnothing/ui/${key}`);
  const existing = store[symbol];
  if (existing !== undefined) return existing;
  const value = create();
  store[symbol] = value;
  return value;
}
