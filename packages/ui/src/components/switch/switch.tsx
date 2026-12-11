'use client';

import {
  Switch as SwitchPrimitive,
  SwitchThumb,
  type SwitchProps as SwitchPrimitiveProps,
} from '../../primitives/switch/switch.tsx';
import { cx } from '../../utils/cx.ts';
import { useFieldControl } from '../field/field.tsx';

export type SwitchSize = 'sm' | 'md';

export interface SwitchProps extends Omit<SwitchPrimitiveProps, 'asChild' | 'children'> {
  size?: SwitchSize | undefined;
  /** Sets `aria-invalid` and the danger colours. Inherited from `Field`. */
  invalid?: boolean | undefined;
}

/**
 * An on / off switch for settings that apply at once. Label it with a `Field` and `FieldLabel`, a wrapping `<label>`,
 * or `aria-label`. Works in native forms: `name`, `value`, `required` and form reset.
 */
export function Switch({
  size = 'md',
  invalid,
  id,
  disabled,
  required,
  className,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: SwitchProps) {
  const control = useFieldControl({ id, disabled, required, invalid, 'aria-describedby': ariaDescribedBy });

  return (
    <SwitchPrimitive
      {...props}
      id={control.id}
      disabled={control.disabled}
      required={control.required}
      aria-invalid={ariaInvalid ?? (control.invalid ? true : undefined)}
      aria-describedby={control['aria-describedby']}
      className={cx('nt-switch', className)}
      data-size={size}
    >
      <SwitchThumb className="nt-switch-thumb" />
    </SwitchPrimitive>
  );
}
