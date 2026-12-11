'use client';

import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type RefObject,
} from 'react';

import { createContext } from '../../utils/create-context.ts';
import { cx } from '../../utils/cx.ts';
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';
import { Label, type LabelProps } from './label.tsx';

interface FieldContextValue {
  controlId: string;
  descriptionId: string;
  errorId: string;
  hasDescription: boolean;
  hasError: boolean;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  /** A control rendered with its own `id` registers it, so the label keeps pointing at it. */
  setControlId: (id: string | undefined) => void;
  /** Mounted descriptions and errors register themselves: `aria-describedby` only lists ids that exist. */
  registerDescription: () => () => void;
  registerError: () => () => void;
  /** `true` once the field has mounted on the client: errors that appear later are announced. */
  mountedRef: RefObject<boolean>;
}

const [FieldProvider, useFieldContext, FieldContext] = createContext<FieldContextValue>('Field');

function useRegistration(): [boolean, () => () => void] {
  const [count, setCount] = useState(0);
  const register = useCallback(() => {
    setCount((current) => current + 1);
    return () => setCount((current) => current - 1);
  }, []);
  return [count > 0, register];
}

export interface FieldProps extends ComponentProps<'div'> {
  /** Marks the control invalid (`aria-invalid`) and shows `FieldError`. */
  invalid?: boolean | undefined;
  /** Makes the control required and shows the required mark on `FieldLabel`. */
  required?: boolean | undefined;
  /** Disables the control and dims the label. */
  disabled?: boolean | undefined;
}

/**
 * Groups a label, a control, a description and an error. The control inside (`Input`, `Checkbox`, `Switch`…) gets its
 * `id`, `aria-describedby`, `aria-invalid`, `required` and `disabled` from the field.
 */
export function Field({ invalid = false, required = false, disabled = false, className, ...props }: FieldProps) {
  const baseId = useId();
  const [customControlId, setControlId] = useState<string | undefined>(undefined);
  const [hasDescription, registerDescription] = useRegistration();
  const [hasError, registerError] = useRegistration();
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const context = useMemo<FieldContextValue>(
    () => ({
      controlId: customControlId ?? `${baseId}control`,
      descriptionId: `${baseId}description`,
      errorId: `${baseId}error`,
      hasDescription,
      hasError,
      invalid,
      required,
      disabled,
      setControlId,
      registerDescription,
      registerError,
      mountedRef,
    }),
    [
      customControlId,
      baseId,
      hasDescription,
      hasError,
      invalid,
      required,
      disabled,
      registerDescription,
      registerError,
    ],
  );

  return (
    <FieldProvider value={context}>
      <div
        {...props}
        className={cx('nt-field', className)}
        data-invalid={invalid ? '' : undefined}
        data-required={required ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
      />
    </FieldProvider>
  );
}

export type FieldLabelProps = LabelProps;

/** The field's `<label>`, already pointing at the control. Clicking it focuses (or toggles) the control. */
export function FieldLabel({ htmlFor, required, disabled, ...props }: FieldLabelProps) {
  const field = useFieldContext('FieldLabel');
  return (
    <Label
      {...props}
      htmlFor={htmlFor ?? field.controlId}
      required={required ?? field.required}
      disabled={disabled ?? field.disabled}
    />
  );
}

export type FieldDescriptionProps = Omit<ComponentProps<'p'>, 'id'>;

/** Help text, linked to the control with `aria-describedby`. */
export function FieldDescription({ className, ...props }: FieldDescriptionProps) {
  const field = useFieldContext('FieldDescription');
  const { registerDescription } = field;
  useIsomorphicLayoutEffect(() => registerDescription(), [registerDescription]);
  return <p {...props} id={field.descriptionId} className={cx('nt-field-description', className)} />;
}

export type FieldErrorProps = Omit<ComponentProps<'p'>, 'id'>;

/**
 * The error message. Rendered only while the field is `invalid`, linked to the control with `aria-describedby` and
 * announced politely (never `role="alert"`, so it does not interrupt typing or get read twice).
 */
export function FieldError(props: FieldErrorProps) {
  const field = useFieldContext('FieldError');
  if (!field.invalid) return null;
  return <FieldErrorMessage {...props} field={field} />;
}

function FieldErrorMessage({ field, className, children, ...props }: FieldErrorProps & { field: FieldContextValue }) {
  const { registerError, mountedRef } = field;
  useIsomorphicLayoutEffect(() => registerError(), [registerError]);

  // Screen readers only announce changes inside a live region that already exists. An error that appears after an
  // interaction mounts the region empty and fills it on the next frame, so it is announced exactly once. An error
  // present from the first render (server-rendered validation) is shown at once and read with the control instead.
  const [filled, setFilled] = useState(() => !mountedRef.current);
  useEffect(() => {
    if (filled) return;
    const frame = requestAnimationFrame(() => setFilled(true));
    return () => cancelAnimationFrame(frame);
  }, [filled]);

  return (
    <p {...props} id={field.errorId} className={cx('nt-field-error', className)} aria-live="polite" aria-atomic="true">
      {filled ? children : null}
    </p>
  );
}

export interface FieldControlOptions {
  id?: string | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  invalid?: boolean | undefined;
  'aria-describedby'?: string | undefined;
}

export interface FieldControlState {
  id: string | undefined;
  disabled: boolean;
  required: boolean;
  invalid: boolean;
  'aria-describedby': string | undefined;
}

/**
 * Merges a control's own props with its `Field`, if any. A control is disabled, required or invalid when it or its
 * field is. Works without a field: the control's props are returned as they are.
 */
export function useFieldControl(options: FieldControlOptions): FieldControlState {
  const field = useContext(FieldContext);
  const { id } = options;
  const setControlId = field?.setControlId;

  useIsomorphicLayoutEffect(() => {
    if (!setControlId || id === undefined) return;
    setControlId(id);
    return () => setControlId(undefined);
  }, [setControlId, id]);

  const describedBy = [
    options['aria-describedby'],
    field?.hasDescription ? field.descriptionId : undefined,
    field?.hasError ? field.errorId : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    id: id ?? field?.controlId,
    disabled: Boolean(options.disabled || field?.disabled),
    required: Boolean(options.required || field?.required),
    invalid: Boolean(options.invalid || field?.invalid),
    'aria-describedby': describedBy || undefined,
  };
}
