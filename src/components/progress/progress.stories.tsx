import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../button/button.tsx';
import { Progress } from './progress.tsx';

const meta = {
  title: 'Components/Progress',
  component: Progress,
  args: { 'aria-label': 'Uploading report.pdf', value: 42 },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    max: { control: { type: 'number', min: 1 } },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    tone: { control: 'select', options: ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] },
  },
  render: (args) => (
    <div style={{ maxWidth: 420 }}>
      <Progress {...args} />
    </div>
  ),
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

const TONES = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-5)', maxWidth: 420, ...style }}>{children}</div>;
}

function Labelled({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--nt-space-1-5)' }}>
      <span id={id} style={{ fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' }}>
        {label}
      </span>
      {children}
    </div>
  );
}

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Uploading report.pdf' });
    await expect(bar).toHaveAttribute('aria-valuenow', '42');
    await expect(bar).toHaveAttribute('aria-valuetext', '42%');
    const indicator = bar.querySelector('.nt-progress-indicator') as HTMLElement;
    await waitFor(() => expect(indicator.getBoundingClientRect().width).toBeCloseTo(bar.clientWidth * 0.42, 0));
  },
};

export const Indeterminate: Story = {
  args: { value: null, 'aria-label': 'Preparing your export' },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Preparing your export' });
    await expect(bar).toHaveAttribute('data-state', 'indeterminate');
    await expect(bar).not.toHaveAttribute('aria-valuenow');
    const indicator = bar.querySelector('.nt-progress-indicator') as HTMLElement;
    await expect(getComputedStyle(indicator).animationName).toMatch(/nt-progress-(indeterminate|pulse)/);
  },
};

export const Variants: Story = {
  render: (args) => (
    <Stack>
      {TONES.map((tone, index) => (
        <Progress key={tone} {...args} tone={tone} value={20 + index * 14} aria-label={`Tone ${tone}`} />
      ))}
    </Stack>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Stack>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Progress key={size} {...args} size={size} aria-label={`Size ${size}`} />
      ))}
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const heights = ['sm', 'md', 'lg'].map(
      (size) => canvas.getByRole('progressbar', { name: `Size ${size}` }).getBoundingClientRect().height,
    );
    await expect(heights[0]).toBeLessThan(heights[1] ?? 0);
    await expect(heights[1]).toBeLessThan(heights[2] ?? 0);
  },
};

export const States: Story = {
  render: (args) => (
    <Stack>
      <Labelled id="state-empty" label="Not started (0%)">
        <Progress {...args} aria-label={undefined} aria-labelledby="state-empty" value={0} />
      </Labelled>
      <Labelled id="state-loading" label="Loading (64%)">
        <Progress {...args} aria-label={undefined} aria-labelledby="state-loading" value={64} />
      </Labelled>
      <Labelled id="state-complete" label="Complete">
        <Progress {...args} aria-label={undefined} aria-labelledby="state-complete" value={100} tone="success" />
      </Labelled>
      <Labelled id="state-indeterminate" label="Indeterminate">
        <Progress {...args} aria-label={undefined} aria-labelledby="state-indeterminate" value={null} />
      </Labelled>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('progressbar', { name: 'Not started (0%)' })).toHaveAttribute(
      'data-state',
      'loading',
    );
    await expect(canvas.getByRole('progressbar', { name: 'Complete' })).toHaveAttribute('data-state', 'complete');
    await expect(canvas.getByRole('progressbar', { name: 'Indeterminate' })).toHaveAttribute(
      'data-state',
      'indeterminate',
    );
  },
};

function SimulatedUpload() {
  const [value, setValue] = useState<number | null>(null);
  useEffect(() => {
    if (value === null || value >= 100) return;
    const timer = setTimeout(() => setValue((current) => Math.min((current ?? 0) + 25, 100)), 150);
    return () => clearTimeout(timer);
  }, [value]);
  const done = value === 100;
  return (
    <Stack>
      <Labelled id="upload-label" label={done ? 'Upload complete' : 'Uploading report.pdf'}>
        <Progress aria-labelledby="upload-label" value={value ?? 0} tone={done ? 'success' : 'primary'} />
      </Labelled>
      <Button onClick={() => setValue(0)} disabled={value !== null && !done}>
        {done ? 'Upload again' : 'Start upload'}
      </Button>
      <p role="status" style={{ margin: 0, fontSize: 'var(--nt-text-sm)' }}>
        {done ? 'report.pdf uploaded.' : ''}
      </p>
    </Stack>
  );
}

export const Loading: Story = {
  render: () => <SimulatedUpload />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Start upload' }));
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('report.pdf uploaded.'), {
      timeout: 3000,
    });
    const bar = canvas.getByRole('progressbar', { name: 'Upload complete' });
    await expect(bar).toHaveAttribute('aria-valuenow', '100');
    await expect(bar).toHaveAttribute('data-state', 'complete');
  },
};

export const DarkMode: Story = {
  render: (args) => (
    <div data-nt-mode="dark" style={{ background: 'var(--nt-background)', padding: 'var(--nt-space-6)' }}>
      <Stack>
        {TONES.map((tone, index) => (
          <Progress key={tone} {...args} tone={tone} value={20 + index * 14} aria-label={`Dark ${tone}`} />
        ))}
        <Progress {...args} value={null} aria-label="Dark indeterminate" />
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-4)' }}>
      {[160, 320, 640].map((width) => (
        <div key={width} style={{ inlineSize: '100%', maxInlineSize: width }}>
          <Progress {...args} aria-label={`Width ${width}`} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Width 160' });
    await expect(bar.getBoundingClientRect().width).toBeLessThanOrEqual(160);
  },
};

export const Accessibility: Story = {
  render: (args) => (
    <Stack>
      <Labelled id="files-label" label="Copying files">
        <Progress
          {...args}
          aria-label={undefined}
          aria-labelledby="files-label"
          value={3}
          max={8}
          getValueLabel={(value, max) => `${value} of ${max} files`}
        />
      </Labelled>
      <div dir="rtl">
        <Labelled id="rtl-label" label="تحميل">
          <Progress {...args} aria-label={undefined} aria-labelledby="rtl-label" value={30} />
        </Labelled>
      </div>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const files = canvas.getByRole('progressbar', { name: 'Copying files' });
    await expect(files).toHaveAttribute('aria-valuetext', '3 of 8 files');
    await expect(files).toHaveAttribute('aria-valuemax', '8');
    await expect(files).not.toHaveAttribute('tabindex');
    // Right to left: the indicator starts at the right edge of the track.
    const rtl = canvas.getByRole('progressbar', { name: 'تحميل' });
    const indicator = rtl.querySelector('.nt-progress-indicator') as HTMLElement;
    await waitFor(() =>
      expect(indicator.getBoundingClientRect().right).toBeCloseTo(rtl.getBoundingClientRect().right, 0),
    );
  },
};

export const Composition: Story = {
  render: (args) => (
    <section
      aria-labelledby="storage-title"
      style={{
        display: 'grid',
        gap: 'var(--nt-space-3)',
        maxWidth: 420,
        padding: 'var(--nt-space-5)',
        border: 'var(--nt-border-width) solid var(--nt-border)',
        borderRadius: 'var(--nt-radius-surface)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h3 id="storage-title" style={{ margin: 0, fontSize: 'var(--nt-text-md)' }}>
          Syncing photos
        </h3>
        <span aria-hidden="true" style={{ fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' }}>
          1,284 / 2,000
        </span>
      </div>
      <Progress
        {...args}
        aria-label={undefined}
        aria-labelledby="storage-title"
        value={1284}
        max={2000}
        size="sm"
        getValueLabel={(value, max) => `${value.toLocaleString('en')} of ${max.toLocaleString('en')} photos`}
      />
    </section>
  ),
};

export const Customization: Story = {
  render: (args) => (
    <Stack>
      <Progress
        {...args}
        aria-label="Square corners"
        style={{ '--nt-progress-radius': '0', '--nt-progress-height': '0.375rem' } as CSSProperties}
      />
      <Progress
        {...args}
        aria-label="Custom colours"
        style={
          {
            '--nt-progress-track': 'var(--nt-info-soft)',
            '--nt-progress-indicator': 'var(--nt-info)',
          } as CSSProperties
        }
      />
      <Progress
        {...args}
        value={null}
        aria-label="Slower indeterminate"
        style={
          {
            '--nt-progress-indeterminate-duration': '3s',
            '--nt-progress-indeterminate-width': '25%',
          } as CSSProperties
        }
      />
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <Stack>
      <Progress {...args} value={-20} aria-label="Below zero" />
      <Progress {...args} value={250} aria-label="Above max" />
      <Progress {...args} value={50} max={0} aria-label="Invalid max" />
      <Progress {...args} value={Number.NaN} aria-label="Not a number" />
      <Progress {...args} value={0.4} aria-label="Tiny value" />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('progressbar', { name: 'Below zero' })).toHaveAttribute('aria-valuenow', '0');
    await expect(canvas.getByRole('progressbar', { name: 'Above max' })).toHaveAttribute('data-state', 'complete');
    await expect(canvas.getByRole('progressbar', { name: 'Invalid max' })).toHaveAttribute('aria-valuemax', '100');
    await expect(canvas.getByRole('progressbar', { name: 'Not a number' })).toHaveAttribute(
      'data-state',
      'indeterminate',
    );
  },
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section
            key={`${theme}-${mode}`}
            data-nt-theme={theme}
            data-nt-mode={mode}
            aria-label={`${theme} ${mode}`}
            style={{ padding: 'var(--nt-space-6)', background: 'var(--nt-background)', color: 'var(--nt-text)' }}
          >
            <p
              style={{ margin: '0 0 var(--nt-space-3)', fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' }}
            >
              {theme} · {mode}
            </p>
            <Stack>
              {TONES.map((tone, index) => (
                <Progress
                  key={tone}
                  {...args}
                  tone={tone}
                  value={20 + index * 14}
                  aria-label={`${theme} ${mode} ${tone}`}
                />
              ))}
              <Progress {...args} value={null} aria-label={`${theme} ${mode} indeterminate`} />
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
