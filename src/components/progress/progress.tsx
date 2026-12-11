import type { ComponentProps } from 'react';

import { cx } from '../../utils/cx.ts';

export type ProgressSize = 'sm' | 'md' | 'lg';
export type ProgressTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
export type ProgressState = 'indeterminate' | 'loading' | 'complete';

export interface ProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  /**
   * Work done, from 0 to `max`. Clamped into that range. `null`, `undefined` or a non-finite number mean the amount is
   * unknown: the bar is indeterminate.
   */
  value?: number | null | undefined;
  /** Value of a finished task. Must be greater than 0; anything else falls back to 100. */
  max?: number | undefined;
  /**
   * Text read by assistive technology for the current value (`aria-valuetext`). Defaults to the rounded percentage,
   * "42%". Not called while indeterminate.
   */
  getValueLabel?: ((value: number, max: number) => string) | undefined;
  /** Thickness of the bar. */
  size?: ProgressSize | undefined;
  /** Colour of the indicator. Never rely on it alone: say what finished or failed in text. */
  tone?: ProgressTone | undefined;
}

const DEFAULT_MAX = 100;

function getState(value: number | null, max: number): ProgressState {
  if (value === null) return 'indeterminate';
  return value >= max ? 'complete' : 'loading';
}

function defaultGetValueLabel(value: number, max: number) {
  return `${Math.round((value / max) * 100)}%`;
}

/**
 * A linear progress bar: determinate when it knows how much of the task is done, indeterminate when it does not.
 * Renders `role="progressbar"` with the WAI-ARIA value attributes. Server-safe: no state, no effects. Give it a name
 * with `aria-label` or `aria-labelledby`.
 */
export function Progress({
  value,
  max: maxProp = DEFAULT_MAX,
  getValueLabel = defaultGetValueLabel,
  size = 'md',
  tone = 'primary',
  className,
  ...props
}: ProgressProps) {
  const max = Number.isFinite(maxProp) && maxProp > 0 ? maxProp : DEFAULT_MAX;
  const current = typeof value === 'number' && Number.isFinite(value) ? Math.min(Math.max(value, 0), max) : null;
  const state = getState(current, max);
  const percent = current === null ? null : (current / max) * 100;

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={current ?? undefined}
      aria-valuetext={current === null ? undefined : getValueLabel(current, max)}
      {...props}
      className={cx('nt-progress', className)}
      data-state={state}
      data-value={current ?? undefined}
      data-max={max}
      data-size={size}
      data-tone={tone}
    >
      <div className="nt-progress-indicator" style={percent === null ? undefined : { inlineSize: `${percent}%` }} />
    </div>
  );
}
