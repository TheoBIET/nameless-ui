import { createContext as createReactContext, useContext } from 'react';

/**
 * A context whose hook throws a helpful error when used outside its provider, e.g.
 * "`DialogContent` must be used within `Dialog`".
 */
export function createContext<T>(rootName: string) {
  const Context = createReactContext<T | null>(null);
  Context.displayName = `${rootName}Context`;

  function useCtx(consumerName: string): T {
    const value = useContext(Context);
    if (value === null) throw new Error(`\`${consumerName}\` must be used within \`${rootName}\``);
    return value;
  }

  return [Context.Provider, useCtx, Context] as const;
}
