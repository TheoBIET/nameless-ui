import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import { Button } from '../button/button.tsx';
import { Meter, MeterLegend } from './meter.tsx';
import type { MeterSegment } from './meter.tsx';

const meta = {
  title: 'Components/Meter',
  component: Meter,
  args: { label: 'Storage', value: 62 },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100 } },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Meter>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--nt-space-6)', width: 'min(100%, 420px)', ...style }}>{children}</div>
  );
}

const CONTEXT: MeterSegment[] = [
  { label: 'System prompt', value: 12_000 },
  { label: 'Messages', value: 80_000 },
  { label: 'Tool results', value: 32_000 },
  { label: 'Files', value: 18_000 },
];

const STATE_WORDS = { optimum: '', suboptimal: ', filling up', critical: ', almost full' } as const;

const tokens = (value: number) => `${Math.round(value / 1000)}k`;

function contextLabel(value: number, { percent, max }: { percent: number; max: number }) {
  return `${Math.round(percent)}% used, ${tokens(value)} of ${tokens(max)} tokens`;
}

export const Default: Story = {
  render: (args) => (
    <Stack>
      <Meter {...args} />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const meter = within(canvasElement).getByRole('meter', { name: 'Storage' });
    await expect(meter).toHaveAttribute('aria-valuenow', '62');
    await expect(meter).toHaveAttribute('aria-valuetext', '62%');
    await expect(meter).not.toHaveAttribute('tabindex');
  },
};

export const Sizes: Story = {
  render: () => (
    <Stack>
      <Meter label="Small" size="sm" value={40} />
      <Meter label="Medium" size="md" value={40} />
      <Meter label="Large" size="lg" value={40} />
    </Stack>
  ),
};

/** Disk usage: lower is better. 60 and 90 split the bar into optimum, suboptimal and critical. */
export const States: Story = {
  render: () => (
    <Stack>
      {[42, 75, 96].map((value) => (
        <Meter
          key={value}
          label="Disk"
          value={value}
          low={60}
          high={90}
          optimum={0}
          getValueLabel={(_value, { percent, state }) => `${Math.round(percent)}%${STATE_WORDS[state]}`}
        />
      ))}
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const meters = within(canvasElement).getAllByRole('meter');
    await expect(meters.map((meter) => meter.dataset.state)).toEqual(['optimum', 'suboptimal', 'critical']);
    // Never colour alone: the two warning states carry a distinct icon, and the words say it to everyone.
    await expect(meters[0]?.querySelector('.nt-meter-icon')).toBeNull();
    await expect(meters[1]?.querySelector('.nt-meter-icon')).toHaveAttribute('data-state', 'suboptimal');
    await expect(meters[2]?.querySelector('.nt-meter-icon')).toHaveAttribute('data-state', 'critical');
    await expect(meters[2]).toHaveAttribute('aria-valuetext', '96%, almost full');
  },
};

/** Battery: higher is better, so the low end is critical. Humidity: the optimum sits in the middle. */
export const Optimum: Story = {
  render: () => (
    <Stack>
      <Meter label="Battery" value={15} low={20} high={80} optimum={100} />
      <Meter label="Battery" value={55} low={20} high={80} optimum={100} />
      <Meter label="Humidity" value={82} low={30} high={70} optimum={50} />
      <Meter label="Humidity" value={48} low={30} high={70} optimum={50} />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const states = within(canvasElement)
      .getAllByRole('meter')
      .map((meter) => meter.dataset.state);
    await expect(states).toEqual(['critical', 'suboptimal', 'suboptimal', 'optimum']);
  },
};

/** A stacked breakdown, each segment described in text by the legend. */
export const Segments: Story = {
  render: () => (
    <Stack>
      <div style={{ display: 'grid', gap: 'var(--nt-space-3)' }}>
        <Meter
          label="Context window"
          max={200_000}
          high={160_000}
          optimum={0}
          segments={CONTEXT}
          getValueLabel={contextLabel}
        />
        <MeterLegend aria-label="Context window breakdown" segments={CONTEXT} formatValue={tokens} />
      </div>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole('meter', { name: 'Context window' });
    await expect(meter).toHaveAttribute('aria-valuetext', '71% used, 142k of 200k tokens');
    const items = within(canvas.getByRole('list', { name: 'Context window breakdown' })).getAllByRole('listitem');
    await expect(items.map((item) => item.textContent)).toEqual([
      'System prompt12k',
      'Messages80k',
      'Tool results32k',
      'Files18k',
    ]);
    // Each legend swatch has the colour of its segment.
    const segments = [...meter.querySelectorAll('.nt-meter-segment')];
    for (const [index, item] of items.entries()) {
      const swatch = item.querySelector('.nt-meter-swatch');
      await expect(getComputedStyle(swatch!).backgroundColor).toBe(getComputedStyle(segments[index]!).backgroundColor);
    }
  },
};

export const DarkMode: Story = {
  render: () => (
    <div data-nt-mode="dark" style={{ background: 'var(--nt-background)', padding: 'var(--nt-space-6)' }}>
      <Stack>
        <Meter label="Disk" value={75} low={60} high={90} optimum={0} />
        <Meter label="Context window" max={200_000} segments={CONTEXT} getValueLabel={contextLabel} />
        <MeterLegend segments={CONTEXT} formatValue={tokens} />
      </Stack>
    </div>
  ),
};

/** A value that changes: the bar tweens with the motion tokens, and jumps under reduced motion. */
export const Live: Story = {
  render: function Render() {
    const [value, setValue] = useState(30);
    return (
      <Stack>
        <Meter label="Quota" value={value} low={60} high={90} optimum={0} />
        <Button onClick={() => setValue((current) => (current + 25) % 125)}>Use more</Button>
      </Stack>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole('meter', { name: 'Quota' });
    await userEvent.click(canvas.getByRole('button', { name: 'Use more' }));
    await expect(meter).toHaveAttribute('aria-valuenow', '55');
    const indicator = meter.querySelector<HTMLElement>('.nt-meter-indicator')!;
    const duration = getComputedStyle(indicator).transitionDuration;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    await expect(duration === '0s').toBe(reduced);
    await expect(getComputedStyle(meter.querySelector('.nt-meter-value')!).fontVariantNumeric).toBe('tabular-nums');
  },
};

export const Accessibility: Story = {
  render: () => (
    <Stack>
      <section aria-labelledby="plan-usage">
        <h3 id="plan-usage" style={{ margin: '0 0 var(--nt-space-2)' }}>
          API calls this month
        </h3>
        <Meter
          aria-labelledby="plan-usage"
          value={8_420}
          max={10_000}
          high={9_000}
          optimum={0}
          getValueLabel={(value, { max }) => `${value.toLocaleString('en')} of ${max.toLocaleString('en')} calls`}
        />
      </section>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const meter = within(canvasElement).getByRole('meter', { name: 'API calls this month' });
    await expect(meter).toHaveAttribute('aria-valuetext', '8,420 of 10,000 calls');
    await expect(meter.querySelector('.nt-meter-header')).toHaveAttribute('aria-hidden', 'true');
  },
};

export const Composition: Story = {
  render: () => (
    <Stack>
      <div
        style={{
          display: 'grid',
          gap: 'var(--nt-space-3)',
          padding: 'var(--nt-space-4)',
          border: '1px solid var(--nt-border)',
          borderRadius: 'var(--nt-radius-surface)',
        }}
      >
        <Meter label="Storage" value={41.3} max={50} getValueLabel={(value, { max }) => `${value} of ${max} GB`} />
        <Meter label="Seats" value={9} max={10} high={9} optimum={0} getValueLabel={(value) => `${value} of 10`} />
        <Meter
          label="Bandwidth"
          value={0.4}
          max={1}
          size="sm"
          getValueLabel={(_v, { percent }) => `${Math.round(percent)}%`}
        />
      </div>
    </Stack>
  ),
};

export const Customization: Story = {
  render: () => (
    <Stack>
      <Meter
        label="Square bar, custom fills"
        value={70}
        low={50}
        high={80}
        optimum={0}
        style={
          {
            '--nt-meter-radius': '0',
            '--nt-meter-height': '0.625rem',
            '--nt-meter-suboptimal': 'light-dark(#7c3aed, #c4b5fd)',
          } as CSSProperties
        }
      />
      <div style={{ display: 'grid', gap: 'var(--nt-space-3)' }}>
        <Meter
          label="Own segment colours"
          segments={[
            { label: 'Images', value: 30, color: 'light-dark(#0f766e, #5eead4)' },
            { label: 'Video', value: 25, color: 'light-dark(#b45309, #fbbf24)' },
          ]}
        />
        <MeterLegend
          segments={[
            { label: 'Images', value: 30, color: 'light-dark(#0f766e, #5eead4)' },
            { label: 'Video', value: 25, color: 'light-dark(#b45309, #fbbf24)' },
          ]}
          formatValue={(value) => `${value} GB`}
        />
      </div>
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: () => (
    <Stack>
      <Meter label="Empty" value={0} />
      <Meter label="Full" value={100} />
      <Meter label="Over the maximum" value={180} />
      <Meter label="Below the minimum" value={-5} />
      <Meter label="Negative range" min={-40} max={10} value={-15} getValueLabel={(value) => `${value} °C`} />
      <Meter
        label="A very long label that has to wrap onto a second line on a narrow screen"
        value={33}
        getValueLabel={() => '33% of the yearly allowance used'}
      />
      <Meter aria-label="No visible text" showValue={false} value={50} />
      <Meter aria-label="No visible text, critical" showValue={false} value={95} high={90} low={60} optimum={0} />
      <div style={{ display: 'grid', gap: 'var(--nt-space-3)' }}>
        <Meter
          label="Segments past the value are cut"
          value={70}
          segments={[
            { label: 'A', value: 40 },
            { label: 'B', value: 50 },
            { label: 'C', value: 20 },
          ]}
        />
        <MeterLegend
          segments={[
            { label: 'A', value: 40 },
            { label: 'B', value: 50 },
            { label: 'C', value: 20 },
          ]}
        />
      </div>
      <Meter
        label="Segments at 100 %"
        segments={[
          { label: 'A', value: 25 },
          { label: 'B', value: 25 },
          { label: 'C', value: 25 },
          { label: 'D', value: 25 },
        ]}
      />
      <Meter
        label="Segments at a tiny value"
        max={1000}
        segments={[
          { label: 'A', value: 2 },
          { label: 'B', value: 1 },
          { label: 'C', value: 1 },
        ]}
      />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The gaps between segments come out of the filled length: the bar ends at the value, never clipped by the track.
    const filledEnd = (name: string) => {
      const meter = canvas.getByRole('meter', { name });
      const track = meter.querySelector('.nt-meter-track')!.getBoundingClientRect();
      const drawn = [...meter.querySelectorAll('.nt-meter-segment:not([data-empty])')].map((segment) =>
        segment.getBoundingClientRect(),
      );
      return { track, end: Math.max(...drawn.map((rect) => rect.right)), widths: drawn.map((rect) => rect.width) };
    };
    const full = filledEnd('Segments at 100 %');
    await expect(full.end).toBeCloseTo(full.track.right, 0);
    for (const width of full.widths) await expect(width).toBeCloseTo(full.widths[0]!, 0);
    const cut = filledEnd('Segments past the value are cut');
    await expect(cut.end).toBeCloseTo(cut.track.left + cut.track.width * 0.7, 0);
    // Under a few pixels the gaps shrink instead of pushing the segments past the value, and each still shows.
    const tiny = filledEnd('Segments at a tiny value');
    await expect(tiny.end).toBeCloseTo(tiny.track.left + tiny.track.width * 0.004, 0);
    for (const width of tiny.widths) await expect(width).toBeGreaterThan(0);
    await expect(canvas.getByRole('meter', { name: 'Over the maximum' })).toHaveAttribute('aria-valuenow', '100');
    await expect(canvas.getByRole('meter', { name: 'Below the minimum' })).toHaveAttribute('aria-valuenow', '0');
    const hidden = canvas.getByRole('meter', { name: 'No visible text' });
    await expect(hidden.querySelector('.nt-meter-header')).toBeNull();
    const critical = canvas.getByRole('meter', { name: 'No visible text, critical' });
    await expect(critical.querySelector('.nt-meter-icon')).toBeVisible();
  },
};

export const RightToLeft: Story = {
  render: () => (
    <Stack style={{ direction: 'rtl' }}>
      <Meter label="التخزين" value={30} getValueLabel={(_v, { percent }) => `${percent}٪`} />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const meter = within(canvasElement).getByRole('meter');
    const track = meter.querySelector('.nt-meter-track')!.getBoundingClientRect();
    const fill = meter.querySelector('.nt-meter-indicator')!.getBoundingClientRect();
    // Fills from the inline start: the right edge in right-to-left text.
    await expect(Math.round(fill.right)).toBe(Math.round(track.right));
    await expect(fill.left).toBeGreaterThan(track.left);
  },
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section
            key={`${theme}-${mode}`}
            data-nt-theme={theme}
            data-nt-mode={mode}
            aria-label={`${theme} ${mode}`}
            style={{ padding: 'var(--nt-space-6)', background: 'var(--nt-background)', color: 'var(--nt-text)' }}
          >
            <Stack style={{ gap: 'var(--nt-space-4)' }}>
              <Meter label="Disk" value={42} low={60} high={90} optimum={0} />
              <Meter label="Disk" value={75} low={60} high={90} optimum={0} />
              <Meter label="Disk" value={96} low={60} high={90} optimum={0} />
              <Meter label="Context" max={200_000} segments={CONTEXT} getValueLabel={contextLabel} />
              <MeterLegend segments={CONTEXT} formatValue={tokens} />
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
