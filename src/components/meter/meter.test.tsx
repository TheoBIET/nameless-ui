import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { resetDeprecationWarnings } from '../../utils/deprecation.ts';
import { getMeterState, Meter, MeterLegend } from './meter.tsx';
import type { MeterSegment } from './meter.tsx';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, 'meter.css'), 'utf8');

const SEGMENTS: MeterSegment[] = [
  { label: 'System prompt', value: 12_000 },
  { label: 'Messages', value: 80_000 },
  { label: 'Tool results', value: 32_000 },
];

/**
 * What a browser lays out from the inline styles, in px, for a track `track` px wide with `gap` px between segments
 * (jsdom does no layout): the fill is as long as the value, its gaps are capped by its inline `column-gap`, and the
 * visible segments share the rest by `flex-grow`. Empty segments are `display: none` and take nothing.
 */
function segmentLayout(meter: HTMLElement, track = 400, gap = 2) {
  const fill = meter.querySelector<HTMLElement>('.nt-meter-fill');
  if (!fill) throw new Error('No .nt-meter-fill');
  const length = (Number(/^([\d.]+)%$/.exec(fill.style.inlineSize)?.[1]) / 100) * track;
  const segments = [...fill.querySelectorAll<HTMLElement>('.nt-meter-segment')];
  const visible = segments.filter((segment) => !segment.hasAttribute('data-empty'));
  let columnGap = 0;
  if (visible.length > 1) {
    const cap = /^min\(var\(--nt-meter-segment-gap\), ([\d.]+)%\)$/.exec(fill.style.columnGap);
    if (!cap) throw new Error(`Unexpected column-gap: ${fill.style.columnGap}`);
    columnGap = Math.min(gap, (Number(cap[1]) / 100) * length);
  }
  const free = length - (visible.length - 1) * columnGap;
  const grow = visible.reduce((sum, segment) => sum + Number(segment.style.flexGrow), 0);
  const widths = segments.map((segment) =>
    segment.hasAttribute('data-empty') ? 0 : (free * Number(segment.style.flexGrow)) / Math.max(grow, 1),
  );
  return { length, columnGap, widths };
}

const segmentWidths = (meter: HTMLElement, track = 400, gap = 2) => segmentLayout(meter, track, gap).widths;

/** The length the drawn segments and the gaps between them cover, in px. */
function drawnLength(meter: HTMLElement, track = 400, gap = 2) {
  const { widths, columnGap } = segmentLayout(meter, track, gap);
  const drawn = widths.filter((width) => width > 0);
  return drawn.reduce((sum, width) => sum + width, 0) + Math.max(drawn.length - 1, 0) * columnGap;
}

function indicatorWidth(meter: HTMLElement) {
  return (meter.querySelector('.nt-meter-indicator') as HTMLElement).style.inlineSize;
}

describe('Meter', () => {
  it('renders role="meter" with the value attributes and a percentage value text', () => {
    render(<Meter label="Storage" value={62} />);
    const meter = screen.getByRole('meter', { name: 'Storage' });
    expect(meter.tagName).toBe('DIV');
    expect(meter).toHaveClass('nt-meter');
    expect(meter).toHaveAttribute('aria-valuemin', '0');
    expect(meter).toHaveAttribute('aria-valuemax', '100');
    expect(meter).toHaveAttribute('aria-valuenow', '62');
    expect(meter).toHaveAttribute('aria-valuetext', '62%');
    expect(meter).toHaveAttribute('data-state', 'optimum');
    expect(meter).toHaveAttribute('data-size', 'md');
    expect(meter).not.toHaveAttribute('tabindex');
    expect(indicatorWidth(meter)).toBe('62%');
  });

  it('shows the label and the value text, hidden from assistive technology since the meter already says them', () => {
    render(<Meter label="Storage" value={62} />);
    const header = screen.getByRole('meter').querySelector('.nt-meter-header');
    expect(header).toHaveAttribute('aria-hidden', 'true');
    expect(header).toHaveTextContent('Storage62%');
  });

  it('uses getValueLabel for the value text, with the range, percentage and state', () => {
    const calls: unknown[] = [];
    render(
      <Meter
        label="Context window"
        value={124_000}
        max={200_000}
        high={160_000}
        optimum={0}
        getValueLabel={(value, details) => {
          calls.push(details);
          return `${Math.round(details.percent)}% used, ${value / 1000}k of ${details.max / 1000}k tokens`;
        }}
      />,
    );
    const meter = screen.getByRole('meter', { name: 'Context window' });
    expect(meter).toHaveAttribute('aria-valuetext', '62% used, 124k of 200k tokens');
    expect(meter.querySelector('.nt-meter-value')).toHaveTextContent('62% used, 124k of 200k tokens');
    expect(calls).toEqual([{ min: 0, max: 200_000, percent: 62, state: 'optimum' }]);
  });

  it('takes its accessible name from aria-label or aria-labelledby before the label', () => {
    render(
      <>
        <h2 id="quota">Monthly quota</h2>
        <Meter label="Used" aria-labelledby="quota" value={10} />
        <Meter label="Used" aria-label="API calls" value={10} />
        <Meter aria-label="Battery" value={10} />
      </>,
    );
    expect(screen.getByRole('meter', { name: 'Monthly quota' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('meter', { name: 'API calls' })).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Battery' })).toBeInTheDocument();
  });

  it('works on any range and clamps the value into it', () => {
    const { rerender } = render(<Meter aria-label="Temperature" min={-20} max={40} value={10} />);
    const meter = screen.getByRole('meter');
    expect(meter).toHaveAttribute('aria-valuemin', '-20');
    expect(meter).toHaveAttribute('aria-valuemax', '40');
    expect(meter).toHaveAttribute('aria-valuetext', '50%');
    expect(indicatorWidth(meter)).toBe('50%');

    rerender(<Meter aria-label="Temperature" min={-20} max={40} value={90} />);
    expect(meter).toHaveAttribute('aria-valuenow', '40');
    expect(indicatorWidth(meter)).toBe('100%');

    rerender(<Meter aria-label="Temperature" min={-20} max={40} value={-50} />);
    expect(meter).toHaveAttribute('aria-valuenow', '-20');
    expect(indicatorWidth(meter)).toBe('0%');
  });

  it('falls back to safe numbers when given invalid ones', () => {
    const { rerender } = render(<Meter aria-label="Bad" value={Number.NaN} />);
    const meter = screen.getByRole('meter');
    expect(meter).toHaveAttribute('aria-valuenow', '0');

    rerender(<Meter aria-label="Bad" min={10} max={5} value={50} />);
    expect(meter).toHaveAttribute('aria-valuemin', '10');
    expect(meter).toHaveAttribute('aria-valuemax', '110');
    expect(meter).toHaveAttribute('aria-valuenow', '50');

    rerender(<Meter aria-label="Bad" max={0} value={1} />);
    expect(meter).toHaveAttribute('aria-valuemax', '100');

    rerender(<Meter aria-label="Bad" max={Number.POSITIVE_INFINITY} value={1} />);
    expect(meter).toHaveAttribute('aria-valuemax', '100');
    expect(meter).toHaveAttribute('aria-valuetext', '1%');
  });

  describe('state from low, high and optimum', () => {
    // Usage: lower is better. Same thresholds as `<meter low="60" high="90" optimum="0">`.
    it.each([
      [0, 'optimum'],
      [60, 'optimum'],
      [61, 'suboptimal'],
      [90, 'suboptimal'],
      [91, 'critical'],
      [100, 'critical'],
    ])('usage %i → %s', (value, state) => {
      render(<Meter aria-label="Disk" value={value} low={60} high={90} optimum={0} />);
      expect(screen.getByRole('meter')).toHaveAttribute('data-state', state);
    });

    // Battery: higher is better.
    it.each([
      [100, 'optimum'],
      [80, 'optimum'],
      [79, 'suboptimal'],
      [20, 'suboptimal'],
      [19, 'critical'],
    ])('battery %i → %s', (value, state) => {
      render(<Meter aria-label="Battery" value={value} low={20} high={80} optimum={100} />);
      expect(screen.getByRole('meter')).toHaveAttribute('data-state', state);
    });

    // Optimum in the middle: both ends are suboptimal, never critical.
    it.each([
      [10, 'suboptimal'],
      [30, 'optimum'],
      [50, 'optimum'],
      [70, 'optimum'],
      [90, 'suboptimal'],
    ])('humidity %i → %s', (value, state) => {
      render(<Meter aria-label="Humidity" value={value} low={30} high={70} optimum={50} />);
      expect(screen.getByRole('meter')).toHaveAttribute('data-state', state);
    });

    it('is always optimum without thresholds, as the native element', () => {
      for (const value of [0, 50, 100]) {
        expect(getMeterState(value, { low: 0, high: 100, optimum: 50 })).toBe('optimum');
      }
    });

    it('clamps the thresholds like the native element: low into the range, high above low', () => {
      // high below low → high = low; optimum beyond max → max.
      render(<Meter aria-label="Clamped" value={50} low={60} high={10} optimum={500} />);
      // low = high = 60, optimum = 100 > high: 50 < low → critical.
      expect(screen.getByRole('meter')).toHaveAttribute('data-state', 'critical');
    });

    it('matches the native <meter> optimum, sub-optimum and even-less-good regions', () => {
      // Each case checked against the HTML spec's gauge regions (Chromium's HTMLMeterElement::GetGaugeRegion).
      const cases: Array<[number, number, number, number, string]> = [
        [25, 25, 75, 0, 'optimum'],
        [25.01, 25, 75, 0, 'suboptimal'],
        [75.01, 25, 75, 0, 'critical'],
        [75, 25, 75, 100, 'optimum'],
        [24.99, 25, 75, 100, 'critical'],
        [25, 25, 75, 50, 'optimum'],
        [75, 25, 75, 50, 'optimum'],
        [0, 25, 75, 25, 'suboptimal'],
      ];
      for (const [value, low, high, optimum, state] of cases) {
        expect(getMeterState(value, { low, high, optimum }), `${value} in ${low}/${high}/${optimum}`).toBe(state);
      }
    });
  });

  it('shows a state icon for suboptimal and critical values, never colour alone, even with the value hidden', () => {
    const { rerender } = render(
      <Meter aria-label="Disk" value={50} low={60} high={90} optimum={0} showValue={false} />,
    );
    const meter = screen.getByRole('meter');
    expect(meter.querySelector('.nt-meter-header')).toBeNull();

    rerender(<Meter aria-label="Disk" value={75} low={60} high={90} optimum={0} showValue={false} />);
    const suboptimal = meter.querySelector('.nt-meter-icon');
    expect(suboptimal).toHaveAttribute('data-state', 'suboptimal');
    expect(suboptimal).toHaveAttribute('aria-hidden', 'true');
    expect(meter.querySelector('.nt-meter-value')).toHaveTextContent('');
    const triangle = suboptimal?.innerHTML;

    rerender(<Meter aria-label="Disk" value={95} low={60} high={90} optimum={0} showValue={false} />);
    const critical = meter.querySelector('.nt-meter-icon');
    expect(critical).toHaveAttribute('data-state', 'critical');
    // A different shape, not only a different colour.
    expect(critical?.innerHTML).not.toBe(triangle);
  });

  it('draws stacked segments, with the value defaulting to their sum', () => {
    render(<Meter aria-label="Context window" max={200_000} segments={SEGMENTS} />);
    const meter = screen.getByRole('meter');
    expect(meter).toHaveAttribute('aria-valuenow', '124000');
    expect(meter).toHaveAttribute('data-segmented', '');
    expect(meter.querySelector('.nt-meter-indicator')).toBeNull();
    const segments = [...meter.querySelectorAll<HTMLElement>('.nt-meter-segment')];
    expect(segments.map((segment) => segment.dataset.index)).toEqual(['1', '2', '3']);
    // 62 % of a 400 px track, the two 2 px gaps included, shared 12 : 80 : 32.
    expect(drawnLength(meter)).toBeCloseTo(248, 3);
    const [first = 0, second = 0, third = 0] = segmentWidths(meter);
    expect(second / first).toBeCloseTo(80 / 12, 3);
    expect(third / first).toBeCloseTo(32 / 12, 3);
  });

  it('fits the segments and their gaps in the track at 100 %, without clipping the last one', () => {
    const full = [
      { label: 'A', value: 25 },
      { label: 'B', value: 25 },
      { label: 'C', value: 25 },
      { label: 'D', value: 25 },
    ];
    render(<Meter aria-label="Full" segments={full} />);
    const meter = screen.getByRole('meter');
    for (const [track, gap] of [
      [400, 2],
      [120, 2],
      [400, 6],
    ] as const) {
      expect(drawnLength(meter, track, gap)).toBeCloseTo(track, 3);
      for (const width of segmentWidths(meter, track, gap)) {
        expect(width).toBeCloseTo((track - 3 * gap) / 4, 3);
      }
    }
  });

  it('draws a single visible segment at the value, with no gap to share', () => {
    render(
      <Meter
        aria-label="Single"
        segments={[
          { label: 'A', value: 0 },
          { label: 'B', value: 40 },
        ]}
      />,
    );
    const meter = screen.getByRole('meter');
    expect(meter.querySelector<HTMLElement>('.nt-meter-fill')?.style.inlineSize).toBe('40%');
    expect(segmentWidths(meter)).toEqual([0, 160]);
    expect(drawnLength(meter)).toBe(160);
  });

  it('never draws past a tiny value: the gaps shrink to at most half of it, and every segment shows', () => {
    render(
      <Meter
        aria-label="Tiny"
        max={1000}
        segments={[
          { label: 'A', value: 2 },
          { label: 'B', value: 1 },
          { label: 'C', value: 1 },
        ]}
      />,
    );
    const meter = screen.getByRole('meter');
    // 0.4 % of a 400 px track is 1.6 px: two full 2 px gaps would end the bar at 4 px.
    for (const [track, gap] of [
      [400, 2],
      [120, 2],
      [400, 6],
    ] as const) {
      const { length, columnGap, widths } = segmentLayout(meter, track, gap);
      expect(drawnLength(meter, track, gap)).toBeCloseTo(length, 6);
      expect(2 * columnGap).toBeLessThanOrEqual(length / 2 + 1e-9);
      for (const width of widths) expect(width).toBeGreaterThan(0);
      expect(widths[0]! / widths[1]!).toBeCloseTo(2, 6);
    }
  });

  it('cuts segments past the value or the maximum, and ignores negative ones', () => {
    render(
      <Meter
        aria-label="Cut"
        value={50}
        segments={[
          { label: 'A', value: 30 },
          { label: 'Negative', value: -10 },
          { label: 'B', value: 40 },
          { label: 'C', value: 10 },
        ]}
      />,
    );
    const meter = screen.getByRole('meter');
    const segments = [...meter.querySelectorAll<HTMLElement>('.nt-meter-segment')];
    expect(segments.map((segment) => segment.hasAttribute('data-empty'))).toEqual([false, true, false, true]);
    // A 30 and a cut 20 fill half the track, their one gap included; the empty ones take nothing.
    expect(drawnLength(meter)).toBeCloseTo(200, 3);
    const [a = 0, negative, b = 0, c] = segmentWidths(meter);
    expect([negative, c]).toEqual([0, 0]);
    expect(a / b).toBeCloseTo(30 / 20, 3);
  });

  it('cycles the four palette colours and lets a segment set its own', () => {
    const many = Array.from({ length: 6 }, (_, index) => ({ label: `S${index}`, value: 10 }));
    render(<Meter aria-label="Many" segments={[...many, { label: 'Custom', value: 10, color: 'rebeccapurple' }]} />);
    const segments = [...screen.getByRole('meter').querySelectorAll<HTMLElement>('.nt-meter-segment')];
    expect(segments.map((segment) => segment.dataset.index)).toEqual(['1', '2', '3', '4', '1', '2', '3']);
    expect(segments[6]?.style.getPropertyValue('--nt-meter-segment-color')).toBe('rebeccapurple');
  });

  it('passes native attributes through, merges className and forwards the ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Meter ref={ref} aria-label="Ref" value={1} id="m" className="custom" size="lg" aria-describedby="d" />);
    const meter = screen.getByRole('meter');
    expect(ref.current).toBe(meter);
    expect(meter).toHaveAttribute('id', 'm');
    expect(meter).toHaveAttribute('aria-describedby', 'd');
    expect(meter).toHaveClass('nt-meter', 'custom');
    expect(meter).toHaveAttribute('data-size', 'lg');
  });

  it('renders on the server, with no client directive', () => {
    const html = renderToString(
      <>
        <Meter label="Context" max={200_000} high={160_000} optimum={0} segments={SEGMENTS} />
        <MeterLegend segments={SEGMENTS} />
      </>,
    );
    expect(html).toContain('role="meter"');
    expect(html).toContain('aria-valuetext="62%"');
    expect(html).toContain('nt-meter-legend');
    const source = readFileSync(join(here, 'meter.tsx'), 'utf8');
    expect(source).not.toMatch(/^['"]use client['"];/m);
    expect(source).not.toMatch(/\buse[A-Z]\w*\(/);
  });
});

describe('MeterLegend', () => {
  it('describes every segment in text: label and value, with a hidden swatch', () => {
    render(<MeterLegend aria-label="Context breakdown" segments={SEGMENTS} />);
    const list = screen.getByRole('list', { name: 'Context breakdown' });
    expect(list).toHaveClass('nt-meter-legend');
    const items = screen.getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual(['System prompt12000', 'Messages80000', 'Tool results32000']);
    for (const item of items) expect(item.querySelector('.nt-meter-swatch')).toHaveAttribute('aria-hidden', 'true');
    expect(items.map((item) => item.dataset.index)).toEqual(['1', '2', '3']);
  });

  it('formats values with formatValue and keeps custom colours in step with the bar', () => {
    render(
      <MeterLegend
        segments={[...SEGMENTS, { label: 'Custom', value: -5, color: 'teal' }]}
        formatValue={(value, segment) => `${segment.label}: ${value / 1000}k`}
      />,
    );
    const items = screen.getAllByRole('listitem');
    expect(items[0]?.querySelector('.nt-meter-legend-value')).toHaveTextContent('System prompt: 12k');
    expect(items[3]?.querySelector('.nt-meter-legend-value')).toHaveTextContent('Custom: 0k');
    expect(items[3]?.style.getPropertyValue('--nt-meter-segment-color')).toBe('teal');
  });
});

describe('meter.css', () => {
  it('uses tabular numbers for every value', () => {
    expect(css).toMatch(/\.nt-meter-value \{[^}]*font-variant-numeric: tabular-nums;/);
    expect(css).toMatch(/\.nt-meter-legend-value \{[^}]*font-variant-numeric: tabular-nums;/);
  });

  it('tweens the bar only through the motion tokens, which are 0 under reduced motion', () => {
    const transitions = css.match(/transition[^;]*;/g) ?? [];
    expect(transitions.length).toBeGreaterThan(0);
    for (const transition of transitions) expect(transition).toMatch(/var\(--nt-duration-[a-z]+\)/);
    expect(css).not.toMatch(/animation/);
  });

  it('declares the segment palette on the legend too, which sits outside the meter', () => {
    // Regression: the swatches were transparent when the palette lived on `.nt-meter` only.
    expect(css).toMatch(/\.nt-meter,\s*\.nt-meter-legend \{[^}]*--nt-meter-segment-1:/);
  });

  it('has a forced-colors style', () => {
    expect(css).toContain('@media (forced-colors: active)');
  });
});

describe('Meter without an accessible name', () => {
  afterEach(() => {
    resetDeprecationWarnings();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('warns once in development when it has no label, aria-label or aria-labelledby', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <>
        <Meter value={40} />
        <Meter value={60} label="  " />
      </>,
    );
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toMatch(/^\[@getnothing\/ui\] Meter has no accessible name: pass `label`/);
  });

  it('stays silent when it is named, by label, aria-label or aria-labelledby', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <>
        <Meter value={40} label="Storage" />
        <Meter value={40} aria-label="Storage" />
        <span id="quota">Quota</span>
        <Meter value={40} aria-labelledby="quota" />
      </>,
    );
    expect(warn).not.toHaveBeenCalled();
  });

  it('stays silent in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Meter value={40} />);
    expect(warn).not.toHaveBeenCalled();
  });
});
