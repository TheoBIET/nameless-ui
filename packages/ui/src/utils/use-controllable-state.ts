import { useCallback, useRef, useState, type SetStateAction } from 'react';

import { useCallbackRef } from './use-callback-ref.ts';

export interface UseControllableStateParams<T> {
  /** Controlled value. `undefined` means uncontrolled. */
  prop?: T | undefined;
  /** Initial value when uncontrolled. */
  defaultProp: T;
  /** Called with every new value, controlled or not. */
  onChange?: ((value: T) => void) | undefined;
}

/**
 * State that can be controlled (`value` + `onValueChange`) or uncontrolled (`defaultValue`). `onChange` only fires when
 * the value actually changes.
 */
export function useControllableState<T>({
  prop,
  defaultProp,
  onChange,
}: UseControllableStateParams<T>): [T, (next: SetStateAction<T>) => void] {
  const [uncontrolled, setUncontrolled] = useState(defaultProp);
  const isControlled = prop !== undefined;
  const value = isControlled ? prop : uncontrolled;
  const handleChange = useCallbackRef(onChange);
  const valueRef = useRef(value);
  valueRef.current = value;

  const setValue = useCallback(
    (next: SetStateAction<T>) => {
      const resolved = typeof next === 'function' ? (next as (prev: T) => T)(valueRef.current) : next;
      if (Object.is(resolved, valueRef.current)) return;
      valueRef.current = resolved;
      if (!isControlled) setUncontrolled(resolved);
      handleChange(resolved);
    },
    [isControlled, handleChange],
  );

  return [value, setValue];
}
