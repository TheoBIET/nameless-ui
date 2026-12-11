'use client';

import { useEffect, useId, useRef, useState, type ChangeEvent, type ComponentProps, type CSSProperties } from 'react';

import { VisuallyHidden } from '../../primitives/visually-hidden/visually-hidden.tsx';
import { useComposedRefs } from '../../utils/compose-refs.ts';
import { cx } from '../../utils/cx.ts';
import { useCallbackRef } from '../../utils/use-callback-ref.ts';
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';
import { useFieldControl } from '../field/field.tsx';

export type TextareaSize = 'sm' | 'md' | 'lg';

export interface TextareaProps extends Omit<ComponentProps<'textarea'>, 'size'> {
  /** Padding and font size. */
  size?: TextareaSize | undefined;
  /** Marks the value invalid: `aria-invalid` and danger styling. Inherited from `Field`. */
  invalid?: boolean | undefined;
  /** Visible lines of text; with `autoResize`, the height it never shrinks below. Defaults to 3. */
  rows?: number | undefined;
  /**
   * Grows and shrinks with its content, between `rows` and `maxRows` lines, with CSS `field-sizing: content`. Where the
   * browser lacks it, the height is measured in script instead.
   */
  autoResize?: boolean | undefined;
  /** With `autoResize`, the height it stops growing at, in lines; past it the text scrolls. Unlimited by default. */
  maxRows?: number | undefined;
  /** Shows the number of characters under the textarea, against `maxLength` when one is set. */
  showCount?: boolean | undefined;
  /**
   * The count as read by assistive technology, e.g. to translate it. Receives the length of the value and `maxLength`.
   * Defaults to “12 characters left” with a `maxLength`, “12 characters” without.
   */
  formatCount?: ((count: number, maxLength: number | undefined) => string) | undefined;
  /** Class of the wrapper (`nt-textarea`). Every other prop goes to the `<textarea>`. */
  className?: string | undefined;
  /** Style of the wrapper, e.g. to set `--nt-textarea-*` tokens. */
  style?: CSSProperties | undefined;
}

interface FieldStyle extends CSSProperties {
  '--nt-textarea-rows': number;
  '--nt-textarea-max-rows'?: number;
}

/** How long typing must pause before the remaining characters are announced. */
const ANNOUNCE_DELAY = 1000;

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** The default accessible text of the count, in English. */
function defaultFormatCount(count: number, maxLength: number | undefined): string {
  if (maxLength === undefined) return plural(count, 'character');
  const left = maxLength - count;
  return left >= 0 ? `${plural(left, 'character')} left` : `${plural(-left, 'character')} too many`;
}

function lengthOf(value: TextareaProps['value']): number {
  return value === undefined ? 0 : String(value).length;
}

function limitState(count: number, maxLength: number): 'within' | 'reached' | 'exceeded' {
  if (count > maxLength) return 'exceeded';
  return count === maxLength ? 'reached' : 'within';
}

function supportsFieldSizing(): boolean {
  return typeof CSS !== 'undefined' && CSS.supports('field-sizing', 'content');
}

/** Fallback of `field-sizing: content`: sets the height to the content's, clamped by the CSS min and max height. */
function fitContent(textarea: HTMLTextAreaElement) {
  const style = getComputedStyle(textarea);
  const borders = Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth);
  textarea.style.height = 'auto';
  textarea.style.height = `${textarea.scrollHeight + (Number.isNaN(borders) ? 0 : borders)}px`;
}

/**
 * A multi-line text input. Works on its own or inside a `Field`, which wires the label, description, error and states.
 * `ref`, `id` and every native textarea prop reach the `<textarea>`; `className` and `style` style the wrapper.
 */
export function Textarea({
  size = 'md',
  invalid,
  rows = 3,
  autoResize = false,
  maxRows,
  showCount = false,
  formatCount = defaultFormatCount,
  className,
  style,
  id,
  disabled,
  required,
  readOnly,
  maxLength,
  value,
  defaultValue,
  onChange,
  ref,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: TextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const composedRef = useComposedRefs(ref, textareaRef);
  const countId = useId();
  const control = useFieldControl({ id, disabled, required, invalid, 'aria-describedby': ariaDescribedBy });

  const controlled = value !== undefined;
  const [uncontrolledLength, setUncontrolledLength] = useState(() => lengthOf(defaultValue));
  const length = controlled ? lengthOf(value) : uncontrolledLength;
  const [announcement, setAnnouncement] = useState('');
  const announceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Only the script fallback needs to know: with `field-sizing`, CSS does everything.
  const measure = autoResize && typeof document !== 'undefined' && !supportsFieldSizing();

  const sync = useCallbackRef(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    if (controlled) return;
    setUncontrolledLength(textarea.value.length);
    if (measure) fitContent(textarea);
  });

  // A form reset changes the value without an input event: read it back once the reset is applied.
  useEffect(() => {
    const form = textareaRef.current?.form;
    if (!form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleReset = () => {
      timer = setTimeout(sync);
    };
    form.addEventListener('reset', handleReset);
    return () => {
      form.removeEventListener('reset', handleReset);
      clearTimeout(timer);
    };
  }, [sync]);

  // Script fallback of auto-resize: fit on mount, on every value change and when the width (so the wrapping) changes.
  // A controlled textarea is measured here only, once React has committed the value: measuring in the change handler
  // would size it to a change the parent may still reject or filter.
  useIsomorphicLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!measure || !textarea) return;
    fitContent(textarea);
  }, [measure, value]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!measure || !textarea) return;
    let width = textarea.offsetWidth;
    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(() => {
            if (textarea.offsetWidth === width) return;
            width = textarea.offsetWidth;
            fitContent(textarea);
          });
    observer?.observe(textarea);
    return () => {
      observer?.disconnect();
      textarea.style.height = '';
    };
  }, [measure]);

  useEffect(() => () => clearTimeout(announceTimer.current), []);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(event);
    sync();
    if (!showCount || maxLength === undefined) return;
    // Announce what is left once typing pauses, never on every keystroke.
    const textarea = event.currentTarget;
    clearTimeout(announceTimer.current);
    announceTimer.current = setTimeout(() => {
      setAnnouncement(formatCount(textarea.value.length, maxLength));
    }, ANNOUNCE_DELAY);
  };

  const fieldStyle: FieldStyle = { '--nt-textarea-rows': rows };
  if (maxRows !== undefined) fieldStyle['--nt-textarea-max-rows'] = maxRows;

  const describedBy = [control['aria-describedby'], showCount ? countId : undefined].filter(Boolean).join(' ');
  const countState = maxLength === undefined ? undefined : limitState(length, maxLength);

  return (
    <div
      className={cx('nt-textarea', className)}
      style={style}
      data-size={size}
      data-invalid={control.invalid ? '' : undefined}
      data-disabled={control.disabled ? '' : undefined}
      data-readonly={readOnly ? '' : undefined}
      data-auto-resize={autoResize ? '' : undefined}
    >
      <textarea
        {...props}
        ref={composedRef}
        id={control.id}
        rows={rows}
        disabled={control.disabled}
        required={control.required}
        readOnly={readOnly}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        aria-invalid={ariaInvalid ?? (control.invalid ? true : undefined)}
        aria-describedby={describedBy || undefined}
        className="nt-textarea-field"
        style={fieldStyle}
      />
      {showCount && (
        <p className="nt-textarea-count" data-state={countState}>
          <span aria-hidden="true">{maxLength === undefined ? length : `${length}/${maxLength}`}</span>
          <VisuallyHidden id={countId}>{formatCount(length, maxLength)}</VisuallyHidden>
          {maxLength !== undefined && (
            <VisuallyHidden aria-live="polite" aria-atomic="true">
              {announcement}
            </VisuallyHidden>
          )}
        </p>
      )}
    </div>
  );
}
