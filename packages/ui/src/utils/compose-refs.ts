import { useCallback, type Ref, type RefCallback } from 'react';

type PossibleRef<T> = Ref<T> | undefined;

/** Assigns a value to a callback ref or an object ref. Returns the callback ref's cleanup, if any (React 19). */
function setRef<T>(ref: PossibleRef<T>, value: T | null): (() => void) | void {
  if (typeof ref === 'function') return ref(value);
  if (ref !== null && ref !== undefined) ref.current = value;
}

/** Combines several refs into one callback ref. Supports React 19 ref cleanup functions. */
export function composeRefs<T>(...refs: PossibleRef<T>[]): RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) => setRef(ref, node));
    if (!cleanups.some((cleanup) => typeof cleanup === 'function')) return undefined;
    return () => {
      refs.forEach((ref, index) => {
        const cleanup = cleanups[index];
        if (typeof cleanup === 'function') cleanup();
        else setRef(ref, null);
      });
    };
  };
}

/** Memoised `composeRefs` for use inside components. */
export function useComposedRefs<T>(...refs: PossibleRef<T>[]): RefCallback<T> {
  // oxlint-disable-next-line react/exhaustive-deps -- the refs themselves are the dependencies
  return useCallback(composeRefs(...refs), refs);
}
