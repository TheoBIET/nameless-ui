'use client';

import {
  Checkbox as CheckboxPrimitive,
  CheckboxIndicator,
  type CheckboxProps as CheckboxPrimitiveProps,
} from '../../primitives/checkbox/checkbox.tsx';
import { cx } from '../../utils/cx.ts';
import { useFieldControl } from '../field/field.tsx';

export type { CheckedState } from '../../primitives/checkbox/checkbox.tsx';

export interface CheckboxProps extends Omit<CheckboxPrimitiveProps, 'asChild' | 'children'> {
  /** Sets `aria-invalid` and the danger colours. Inherited from `Field`. */
  invalid?: boolean | undefined;
}

/**
 * A checkbox with checked, unchecked and indeterminate states. Label it with a `Field` and `FieldLabel`, a wrapping
 * `<label>`, or `aria-label`. Works in native forms: `name`, `value`, `required` and form reset.
 */
export function Checkbox({
  invalid,
  id,
  disabled,
  required,
  className,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: CheckboxProps) {
  const control = useFieldControl({ id, disabled, required, invalid, 'aria-describedby': ariaDescribedBy });

  return (
    <CheckboxPrimitive
      {...props}
      id={control.id}
      disabled={control.disabled}
      required={control.required}
      aria-invalid={ariaInvalid ?? (control.invalid ? true : undefined)}
      aria-describedby={control['aria-describedby']}
      className={cx('nt-checkbox', className)}
    >
      <CheckboxIndicator forceMount className="nt-checkbox-indicator">
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
          <path className="nt-checkbox-check" d="M3.5 8.5 6.5 11.5 12.5 4.5" pathLength={1} />
          <path className="nt-checkbox-dash" d="M4 8h8" pathLength={1} />
        </svg>
      </CheckboxIndicator>
    </CheckboxPrimitive>
  );
}
