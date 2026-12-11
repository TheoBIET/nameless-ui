'use client';

import { useRef, useState } from 'react';

import { BubbleInput, isFormControl } from '../../utils/bubble-input.tsx';
import { composeEventHandlers } from '../../utils/compose-event-handlers.ts';
import { useComposedRefs } from '../../utils/compose-refs.ts';
import { createContext } from '../../utils/create-context.ts';
import { useControllableState } from '../../utils/use-controllable-state.ts';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

export type CheckedState = boolean | 'indeterminate';

type CheckboxDataState = 'checked' | 'unchecked' | 'indeterminate';

function dataState(checked: CheckedState): CheckboxDataState {
  if (checked === 'indeterminate') return 'indeterminate';
  return checked ? 'checked' : 'unchecked';
}

interface CheckboxContextValue {
  state: CheckboxDataState;
  disabled: boolean;
}

const [CheckboxProvider, useCheckboxContext] = createContext<CheckboxContextValue>('Checkbox');

export interface CheckboxProps extends Omit<
  PrimitiveProps<'button'>,
  'value' | 'name' | 'form' | 'checked' | 'defaultChecked' | 'onChange'
> {
  /** Controlled state. `'indeterminate'` renders a mixed checkbox (`aria-checked="mixed"`). */
  checked?: CheckedState | undefined;
  /** Initial state when uncontrolled; also what a form reset restores. */
  defaultChecked?: CheckedState | undefined;
  onCheckedChange?: ((checked: CheckedState) => void) | undefined;
  /** Must be checked before the form submits (native validation through the hidden input). */
  required?: boolean | undefined;
  /** Name submitted with the form. */
  name?: string | undefined;
  /** Value submitted with the form when checked. */
  value?: string | undefined;
  /** Id of the `<form>` the checkbox belongs to, when it is not inside it. */
  form?: string | undefined;
}

/**
 * A tri-state checkbox: a `<button role="checkbox">` mirrored by a hidden native checkbox, so it works in forms
 * (`FormData`, `required`, `reset`). Space toggles, Enter does not (WAI-ARIA APG). Indeterminate becomes checked.
 */
export function Checkbox({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  required = false,
  disabled = false,
  name,
  value = 'on',
  form,
  ref,
  onKeyDown,
  onClick,
  children,
  ...props
}: CheckboxProps) {
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  const composedRef = useComposedRefs(ref, setButton);
  const [checked, setChecked] = useControllableState<CheckedState>({
    prop: checkedProp,
    defaultProp: defaultChecked,
    onChange: onCheckedChange,
  });
  const initialChecked = useRef(checked);
  const consumerStoppedPropagation = useRef(false);
  const inForm = isFormControl(button, form);
  const state = dataState(checked);

  return (
    <CheckboxProvider value={{ state, disabled }}>
      <Primitive.button
        type="button"
        {...props}
        ref={composedRef}
        role="checkbox"
        aria-checked={checked === 'indeterminate' ? 'mixed' : checked}
        aria-required={required || undefined}
        data-state={state}
        data-disabled={disabled ? '' : undefined}
        disabled={disabled}
        onKeyDown={composeEventHandlers(onKeyDown, (event) => {
          // Checkboxes toggle with Space only.
          if (event.key === 'Enter') event.preventDefault();
        })}
        onClick={composeEventHandlers(onClick, (event) => {
          setChecked((current) => (current === 'indeterminate' ? true : !current));
          if (inForm) {
            // The hidden input re-dispatches the click from inside the form: let only that one bubble.
            consumerStoppedPropagation.current = event.isPropagationStopped();
            if (!consumerStoppedPropagation.current) event.stopPropagation();
          }
        })}
      >
        {children}
      </Primitive.button>
      {inForm && (
        <BubbleInput
          control={button}
          checked={checked === true}
          indeterminate={checked === 'indeterminate'}
          defaultChecked={initialChecked.current === true}
          bubbles={!consumerStoppedPropagation.current}
          onReset={() => setChecked(initialChecked.current)}
          name={name}
          value={value}
          form={form}
          required={required}
          disabled={disabled}
        />
      )}
    </CheckboxProvider>
  );
}

export interface CheckboxIndicatorProps extends PrimitiveProps<'span'> {
  /** Keep the indicator mounted while unchecked, e.g. to animate it with CSS on `data-state`. */
  forceMount?: boolean | undefined;
}

/** Renders while the checkbox is checked or indeterminate (always with `forceMount`). Carries `data-state`. */
export function CheckboxIndicator({ forceMount = false, style, ...props }: CheckboxIndicatorProps) {
  const context = useCheckboxContext('CheckboxIndicator');
  if (!forceMount && context.state === 'unchecked') return null;
  return (
    <Primitive.span
      {...props}
      data-state={context.state}
      data-disabled={context.disabled ? '' : undefined}
      style={{ pointerEvents: 'none', ...style }}
    />
  );
}
