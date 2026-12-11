'use client';

import { useRef, type ComponentProps, type CSSProperties, type MouseEvent, type ReactNode } from 'react';

import { useComposedRefs } from '../../utils/compose-refs.ts';
import { cx } from '../../utils/cx.ts';
import { useFieldControl } from '../field/field.tsx';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<ComponentProps<'input'>, 'size'> {
  /** Height, padding and font size. */
  size?: InputSize | undefined;
  /** Native `size` attribute (visible width in characters). */
  htmlSize?: number | undefined;
  /** Marks the value invalid: `aria-invalid` and danger styling. Inherited from `Field`. */
  invalid?: boolean | undefined;
  /**
   * Content before the text, inside the border: an icon, a prefix such as `https://`, or a button. Not hidden from
   * assistive technology; pass `aria-hidden` icons for decoration.
   */
  startSlot?: ReactNode;
  /** Content after the text, inside the border: an icon, a unit, a clear or reveal button. */
  endSlot?: ReactNode;
  /** Class of the visual wrapper (`nt-input`). Every other prop goes to the `<input>`. */
  className?: string | undefined;
  /** Style of the visual wrapper, e.g. to set `--nt-input-*` tokens. */
  style?: CSSProperties | undefined;
}

const INTERACTIVE = 'a, button, input, select, textarea, [tabindex]';

/**
 * A single-line text input. Works on its own or inside a `Field`, which wires the label, description, error and states.
 * `ref`, `id`, `type` and every native input prop reach the `<input>`; `className` and `style` style the wrapper.
 */
export function Input({
  size = 'md',
  htmlSize,
  invalid,
  startSlot,
  endSlot,
  className,
  style,
  id,
  disabled,
  required,
  readOnly,
  ref,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: InputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const composedRef = useComposedRefs(ref, inputRef);
  const control = useFieldControl({ id, disabled, required, invalid, 'aria-describedby': ariaDescribedBy });

  // Pressing the wrapper or a non-interactive slot (icon, prefix) focuses the input instead of blurring it.
  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    const input = inputRef.current;
    if (!input || control.disabled || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest(INTERACTIVE)) return;
    event.preventDefault();
    input.focus();
  };

  return (
    <div
      className={cx('nt-input', className)}
      style={style}
      data-size={size}
      data-invalid={control.invalid ? '' : undefined}
      data-disabled={control.disabled ? '' : undefined}
      data-readonly={readOnly ? '' : undefined}
      onMouseDown={handleMouseDown}
    >
      {startSlot !== undefined && (
        <span className="nt-input-slot" data-side="start">
          {startSlot}
        </span>
      )}
      <input
        {...props}
        ref={composedRef}
        id={control.id}
        size={htmlSize}
        disabled={control.disabled}
        required={control.required}
        readOnly={readOnly}
        aria-invalid={ariaInvalid ?? (control.invalid ? true : undefined)}
        aria-describedby={control['aria-describedby']}
        className="nt-input-field"
      />
      {endSlot !== undefined && (
        <span className="nt-input-slot" data-side="end">
          {endSlot}
        </span>
      )}
    </div>
  );
}
