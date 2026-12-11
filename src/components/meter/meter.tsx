import type { ComponentProps, CSSProperties, ReactNode } from 'react';

import { cx } from '../../utils/cx.ts';
import { warnOnce } from '../../utils/deprecation.ts';

// Every part is server-safe: no hooks, no state, no effects, no event handlers, no `'use client'`.

export type MeterSize = 'sm' | 'md' | 'lg';
/** Where the value sits against `low`, `high` and `optimum`, as the native `<meter>` element computes it. */
export type MeterState = 'optimum' | 'suboptimal' | 'critical';

export interface MeterSegment {
  /** Share of the value this segment stands for, in the meter's unit. Negative or non-finite values count as 0. */
  value: number;
  /** What the segment is, e.g. "System prompt". Shown in `MeterLegend`. */
  label: string;
  /** Any CSS colour. Defaults to the next colour of the segment palette (`--nt-meter-segment-1` to `-4`). */
  color?: string | undefined;
}

export interface MeterValueDetails {
  min: number;
  max: number;
  /** Share of the range, from 0 to 100, not rounded. */
  percent: number;
  state: MeterState;
}

export interface MeterProps extends Omit<ComponentProps<'div'>, 'children'> {
  /**
   * Current value. Clamped into `min`–`max`. Defaults to the sum of `segments`, or to `min`. Segments past it are cut.
   */
  value?: number | undefined;
  /** Lower bound of the range. */
  min?: number | undefined;
  /** Upper bound of the range. Must be greater than `min`; anything else falls back to `min + 100`. */
  max?: number | undefined;
  /** Upper bound of the low region, as on `<meter>`. Defaults to `min`. */
  low?: number | undefined;
  /** Lower bound of the high region, as on `<meter>`. Defaults to `max`. */
  high?: number | undefined;
  /** The best value, as on `<meter>`: it says which region is good. Defaults to the middle of the range. */
  optimum?: number | undefined;
  /**
   * Visible name of the meter, also its accessible name (`aria-label`) unless `aria-label` or `aria-labelledby` is
   * given. Translate it.
   */
  label?: string | undefined;
  /**
   * Text for the value, read by assistive technology (`aria-valuetext`) and shown next to the label. Defaults to the
   * rounded percentage, "62%". Say the state in it when it matters ("92% used, almost full").
   */
  getValueLabel?: ((value: number, details: MeterValueDetails) => string) | undefined;
  /** Show the value text. Hidden or not, a suboptimal or critical value always shows its icon. */
  showValue?: boolean | undefined;
  /** A stacked breakdown of the value. Describe every segment in text with `MeterLegend`. */
  segments?: readonly MeterSegment[] | undefined;
  /** Thickness of the bar. */
  size?: MeterSize | undefined;
}

const DEFAULT_RANGE = 100;

function finite(value: number | undefined, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function hasText(value: string | undefined) {
  return typeof value === 'string' && value.trim() !== '';
}

function segmentValue(segment: MeterSegment) {
  return Math.max(finite(segment.value, 0), 0);
}

/**
 * The gauge region of `value`, following the HTML `<meter>` algorithm: the region that holds `optimum` is optimum;
 * when `optimum` is below `low` or above `high`, the far region is critical, otherwise the outer regions are suboptimal.
 */
export function getMeterState(value: number, { low, high, optimum }: { low: number; high: number; optimum: number }) {
  if (optimum < low) {
    if (value <= low) return 'optimum';
    return value <= high ? 'suboptimal' : 'critical';
  }
  if (optimum > high) {
    if (value >= high) return 'optimum';
    return value >= low ? 'suboptimal' : 'critical';
  }
  return value >= low && value <= high ? 'optimum' : 'suboptimal';
}

function defaultGetValueLabel(_value: number, { percent }: MeterValueDetails) {
  return `${Math.round(percent)}%`;
}

/**
 * A value in a known range: disk usage, a quota, a context window, a password strength. Renders `role="meter"` with the
 * WAI-ARIA value attributes and, like the native `<meter>`, a state from `low`, `high` and `optimum`. Not for the
 * progress of a task: use Progress. Server-safe.
 */
export function Meter({
  value: valueProp,
  min: minProp,
  max: maxProp,
  low: lowProp,
  high: highProp,
  optimum: optimumProp,
  label,
  getValueLabel = defaultGetValueLabel,
  showValue = true,
  segments,
  size = 'md',
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: MeterProps) {
  const min = finite(minProp, 0);
  const maxCandidate = finite(maxProp, min + DEFAULT_RANGE);
  const max = maxCandidate > min ? maxCandidate : min + DEFAULT_RANGE;
  const low = clamp(finite(lowProp, min), min, max);
  const high = clamp(finite(highProp, max), low, max);
  const optimum = clamp(finite(optimumProp, (min + max) / 2), min, max);

  const segmentTotal = segments?.reduce((sum, segment) => sum + segmentValue(segment), 0);
  const value = clamp(finite(valueProp, segmentTotal === undefined ? min : min + segmentTotal), min, max);
  const percent = ((value - min) / (max - min)) * 100;
  const state = getMeterState(value, { low, high, optimum });
  const valueText = getValueLabel(value, { min, max, percent, state });

  if (!hasText(label) && !hasText(ariaLabel) && !hasText(ariaLabelledBy)) {
    warnOnce('Meter.accessibleName', 'Meter has no accessible name: pass `label`, `aria-label` or `aria-labelledby`.');
  }

  const showHeader = label !== undefined || showValue || state !== 'optimum';

  return (
    <div
      role="meter"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      aria-label={ariaLabel ?? (ariaLabelledBy === undefined ? label : undefined)}
      aria-labelledby={ariaLabelledBy}
      {...props}
      className={cx('nt-meter', className)}
      data-state={state}
      data-size={size}
      data-segmented={segments ? '' : undefined}
    >
      {showHeader && (
        // The label and value are already the meter's name and `aria-valuetext`: hidden so no reader says them twice.
        <div className="nt-meter-header" aria-hidden="true">
          {label !== undefined && <span className="nt-meter-label">{label}</span>}
          <span className="nt-meter-value">
            {state !== 'optimum' && <StateIcon state={state} />}
            {showValue && valueText}
          </span>
        </div>
      )}
      <div className="nt-meter-track">
        {segments ? (
          <MeterSegments segments={segments} filled={value - min} range={max - min} />
        ) : (
          <div className="nt-meter-indicator" style={{ inlineSize: `${percent}%` }} />
        )}
      </div>
    </div>
  );
}

interface MeterSegmentsProps {
  segments: readonly MeterSegment[];
  filled: number;
  range: number;
}

/**
 * The segments sit in a fill as long as the value (`.nt-meter-fill`), which they share in proportion through
 * `flex-grow`. The gaps between the visible segments (empty ones are not drawn) come out of that length and never take
 * more than half of it, so the bar ends exactly at the value: at 100 % the last segment is not pushed past the track,
 * and at a value of a few pixels the gaps do not push the segments past it. The fill also clips what it holds.
 */
function MeterSegments({ segments, filled, range }: MeterSegmentsProps) {
  // The bar never shows more than the value: a segment past it is cut, the ones after it are empty.
  let used = 0;
  const sizes = segments.map((segment) => {
    const size = Math.min(segmentValue(segment), filled - used);
    used += size;
    return size;
  });
  const visible = sizes.filter((size) => size > 0).length;
  const fillStyle: CSSProperties = { inlineSize: `${round((used / range) * 100)}%` };
  if (visible > 1) {
    fillStyle.columnGap = `min(var(--nt-meter-segment-gap), ${round(50 / (visible - 1))}%)`;
  }
  return (
    <div className="nt-meter-fill" style={fillStyle}>
      {segments.map((segment, index) => {
        const size = sizes[index] ?? 0;
        return (
          <div
            // Segments are a fixed, ordered breakdown: the index is their identity.
            // oxlint-disable-next-line react/no-array-index-key
            key={index}
            className="nt-meter-segment"
            data-index={(index % 4) + 1}
            data-empty={size > 0 ? undefined : ''}
            style={segmentStyle(segment, size > 0 ? round(size / used) : undefined)}
          />
        );
      })}
    </div>
  );
}

function round(value: number) {
  return Number(value.toFixed(6));
}

interface SegmentStyle extends CSSProperties {
  '--nt-meter-segment-color'?: string;
}

/** A custom segment colour, set on both the bar segment and its legend item so they stay in step. */
function segmentStyle(segment: MeterSegment, share?: number): SegmentStyle | undefined {
  const style: SegmentStyle = {};
  if (share !== undefined) style.flexGrow = share;
  if (segment.color) style['--nt-meter-segment-color'] = segment.color;
  return Object.keys(style).length > 0 ? style : undefined;
}

function StateIcon({ state }: { state: Exclude<MeterState, 'optimum'> }) {
  // Shape, not colour, tells the two states apart: a triangle for suboptimal, an octagon for critical.
  return (
    <svg
      className="nt-meter-icon"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-state={state}
    >
      {state === 'suboptimal' ? (
        <path d="M8 2.5 14 13H2L8 2.5ZM8 6.5v3M8 11.25v.01" />
      ) : (
        <path d="M5.5 2h5L14 5.5v5L10.5 14h-5L2 10.5v-5L5.5 2ZM8 5v3.5M8 10.75v.01" />
      )}
    </svg>
  );
}

export interface MeterLegendProps extends ComponentProps<'ul'> {
  /** The same segments as the meter's, in the same order. */
  segments: readonly MeterSegment[];
  /** Text for a segment's value. Defaults to the number as given. */
  formatValue?: ((value: number, segment: MeterSegment) => ReactNode) | undefined;
}

/**
 * Describes each segment of a meter in text: a swatch, its label and its value. Place it after the meter, or in a
 * Popover the meter's trigger opens. Server-safe.
 */
export function MeterLegend({ segments, formatValue = String, className, ...props }: MeterLegendProps) {
  return (
    <ul {...props} className={cx('nt-meter-legend', className)}>
      {segments.map((segment, index) => (
        <li
          // oxlint-disable-next-line react/no-array-index-key
          key={index}
          className="nt-meter-legend-item"
          data-index={(index % 4) + 1}
          style={segmentStyle(segment)}
        >
          <span className="nt-meter-swatch" aria-hidden="true" />
          <span className="nt-meter-legend-label">{segment.label}</span>
          <span className="nt-meter-legend-value">{formatValue(segmentValue(segment), segment)}</span>
        </li>
      ))}
    </ul>
  );
}
