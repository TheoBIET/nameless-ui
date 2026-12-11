'use client';

import { useRef, useState } from 'react';

import { BubbleInput, isFormControl } from '../../utils/bubble-input.tsx';
import { composeEventHandlers } from '../../utils/compose-event-handlers.ts';
import { useComposedRefs } from '../../utils/compose-refs.ts';
import { createContext } from '../../utils/create-context.ts';
import { useControllableState } from '../../utils/use-controllable-state.ts';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

interface SwitchContextValue {
  checked: boolean;
  disabled: boolean;
}

const [SwitchProvider, useSwitchContext] = createContext<SwitchContextValue>('Switch');

export interface SwitchProps extends Omit<
  PrimitiveProps<'button'>,
  'value' | 'name' | 'form' | 'checked' | 'defaultChecked' | 'onChange'
> {
  /** Controlled state. */
  checked?: boolean | undefined;
  /** Initial state when uncontrolled; also what a form reset restores. */
  defaultChecked?: boolean | undefined;
  onCheckedChange?: ((checked: boolean) => void) | undefined;
  /** Must be on before the form submits (native validation through the hidden input). */
  required?: boolean | undefined;
  /** Name submitted with the form. */
  name?: string | undefined;
  /** Value submitted with the form when on. */
  value?: string | undefined;
  /** Id of the `<form>` the switch belongs to, when it is not inside it. */
  form?: string | undefined;
}

/**
 * An on / off switch: a `<button role="switch">` mirrored by a hidden native checkbox, so it works in forms
 * (`FormData`, `required`, `reset`). Space and Enter toggle it (WAI-ARIA APG).
 */
export function Switch({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  required = false,
  disabled = false,
  name,
  value = 'on',
  form,
  ref,
  onClick,
  children,
  ...props
}: SwitchProps) {
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  const composedRef = useComposedRefs(ref, setButton);
  const [checked, setChecked] = useControllableState({
    prop: checkedProp,
    defaultProp: defaultChecked,
    onChange: onCheckedChange,
  });
  const initialChecked = useRef(checked);
  const consumerStoppedPropagation = useRef(false);
  const inForm = isFormControl(button, form);

  return (
    <SwitchProvider value={{ checked, disabled }}>
      <Primitive.button
        type="button"
        {...props}
        ref={composedRef}
        role="switch"
        aria-checked={checked}
        aria-required={required || undefined}
        data-state={checked ? 'checked' : 'unchecked'}
        data-disabled={disabled ? '' : undefined}
        disabled={disabled}
        onClick={composeEventHandlers(onClick, (event) => {
          setChecked((current) => !current);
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
          checked={checked}
          defaultChecked={initialChecked.current}
          bubbles={!consumerStoppedPropagation.current}
          onReset={() => setChecked(initialChecked.current)}
          name={name}
          value={value}
          form={form}
          required={required}
          disabled={disabled}
        />
      )}
    </SwitchProvider>
  );
}

export type SwitchThumbProps = PrimitiveProps<'span'>;

/** The moving part of the switch. Carries `data-state` so CSS can slide it. */
export function SwitchThumb(props: SwitchThumbProps) {
  const context = useSwitchContext('SwitchThumb');
  return (
    <Primitive.span
      {...props}
      data-state={context.checked ? 'checked' : 'unchecked'}
      data-disabled={context.disabled ? '' : undefined}
    />
  );
}
