import { useCallback, useRef } from 'react';

import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect.ts';

/** A stable function that always calls the latest `callback`. Avoids re-running effects when handlers change. */
export function useCallbackRef<Args extends unknown[], R>(
  callback: ((...args: Args) => R) | undefined,
): (...args: Args) => R | undefined {
  const ref = useRef(callback);
  useIsomorphicLayoutEffect(() => {
    ref.current = callback;
  });
  return useCallback((...args: Args) => ref.current?.(...args), []);
}
