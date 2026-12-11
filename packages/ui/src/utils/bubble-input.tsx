'use client';

import { useEffect, useRef, useState, type ComponentProps } from 'react';

import { useCallbackRef } from './use-callback-ref.ts';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect.ts';

/**
 * Whether a custom control (a `<button role="checkbox|switch">`) takes part in a form and needs a bubble input.
 * Before the control has mounted we cannot know, so render the input: the server markup then always includes it.
 */
export function isFormControl(control: HTMLElement | null, form: string | undefined): boolean {
  return control ? Boolean(form) || Boolean(control.closest('form')) : true;
}

function useElementSize(element: HTMLElement | null): { width: number; height: number } | undefined {
  const [size, setSize] = useState<{ width: number; height: number } | undefined>(undefined);
  useIsomorphicLayoutEffect(() => {
    if (!element) return;
    const measure = () => setSize({ width: element.offsetWidth, height: element.offsetHeight });
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return size;
}

const setNativeChecked = (input: HTMLInputElement, checked: boolean) =>
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'checked')?.set?.call(input, checked);

export interface BubbleInputProps extends Omit<
  ComponentProps<'input'>,
  'type' | 'checked' | 'defaultChecked' | 'onReset' | 'ref'
> {
  /** The custom control this input stands in for. The input is laid over it so validation messages point at it. */
  control: HTMLElement | null;
  checked: boolean;
  indeterminate?: boolean | undefined;
  /** Initial state, restored by the native form reset. */
  defaultChecked: boolean;
  /** `false` when the consumer stopped the click propagation: the mirrored events then do not bubble either. */
  bubbles: boolean;
  /** Called when the owning form resets, to put the control back to its initial state. */
  onReset: () => void;
}

/**
 * A hidden native `<input type="checkbox">` that mirrors a custom checkbox or switch, so the control takes part in
 * native forms: `FormData`, submission, `required` validation and `reset`. When the state changes it updates the
 * input and dispatches `click`, `input` and `change` from it, as a native checkbox would, so form-level listeners
 * (React `onChange` on a `<form>`, vanilla `change` listeners) see the change. A form reset is silent, like a native
 * one. The input is hidden from assistive technology; the custom control carries the semantics, and native
 * validation that tries to focus the input moves focus to the control instead.
 */
export function BubbleInput({
  control,
  checked,
  indeterminate = false,
  defaultChecked,
  bubbles,
  onReset,
  style,
  ...props
}: BubbleInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  const resettingRef = useRef(false);
  const size = useElementSize(control);
  const handleReset = useCallbackRef(onReset);

  useEffect(() => {
    const input = ref.current;
    if (!input) return;
    input.indeterminate = indeterminate;
    if (input.checked === checked) return;
    setNativeChecked(input, checked);
    if (resettingRef.current) return;
    for (const type of ['click', 'input', 'change']) input.dispatchEvent(new Event(type, { bubbles }));
  }, [checked, indeterminate, bubbles]);

  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    const listener = () => {
      // The form resets its controls right after this event, without change events: stay silent until then.
      resettingRef.current = true;
      handleReset();
      setTimeout(() => {
        resettingRef.current = false;
      });
    };
    form.addEventListener('reset', listener);
    return () => form.removeEventListener('reset', listener);
  }, [handleReset, control]);

  return (
    <input
      {...props}
      ref={ref}
      type="checkbox"
      aria-hidden="true"
      tabIndex={-1}
      defaultChecked={defaultChecked}
      onFocus={() => control?.focus()}
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        opacity: 0,
        margin: 0,
        transform: 'translateX(-100%)',
        ...size,
        ...style,
      }}
    />
  );
}
