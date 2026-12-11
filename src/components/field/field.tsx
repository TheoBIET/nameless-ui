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

import { announce, clearAnnouncer } from '../../utils/announce.ts';
import { useComposedRefs } from '../../utils/compose-refs.ts';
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
 * announced politely through the shared live announcer (never `role="alert"`, so it does not interrupt typing).
 */
export function FieldError(props: FieldErrorProps) {
  const field = useFieldContext('FieldError');
  if (!field.invalid) return null;
  return <FieldErrorMessage {...props} field={field} />;
}

function FieldErrorMessage({
  field,
  className,
  children,
  ref,
  ...props
}: FieldErrorProps & { field: FieldContextValue }) {
  const { registerError, mountedRef, errorId } = field;
  useIsomorphicLayoutEffect(() => registerError(), [registerError]);
  const nodeRef = useRef<HTMLParagraphElement>(null);
  const composedRef = useComposedRefs(ref, nodeRef);

  // An error that appears after an interaction, or whose text changes, is announced through the shared announcer,
  // which reaches the user even while a modal hides the page. An error present from the field's first render
  // (server-rendered validation) is read with the control instead. The text is read from the DOM: `children` may be
  // any React node.
  // A message still waiting in the announcer's queue is dropped once it no longer holds: the field became valid (this
  // part unmounts) or the error's text cleared.
  const announceId = `nt-field-error-${errorId}`;
  const silentFirst = useRef(!mountedRef.current);
  const spoken = useRef<string | undefined>(undefined);
  const announcedIn = useRef<Document | undefined>(undefined);
  useEffect(
    () => () => {
      const doc = announcedIn.current;
      if (!doc) return;
      clearAnnouncer({ id: announceId, document: doc });
      // Mounted again (Strict Mode, a reused part): the error is still pending, so it is announced again.
      announcedIn.current = spoken.current = undefined;
    },
    [announceId],
  );
  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    const text = node.textContent.replace(/\s+/g, ' ').trim();
    if (text === spoken.current) return;
    spoken.current = text;
    if (silentFirst.current) {
      silentFirst.current = false;
      return;
    }
    const doc = node.ownerDocument;
    if (text === '') {
      clearAnnouncer({ id: announceId, document: doc });
      return;
    }
    announce(text, { id: announceId, document: doc });
    announcedIn.current = doc;
  });

  return (
    <p {...props} ref={composedRef} id={errorId} className={cx('nt-field-error', className)}>
      {children}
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
