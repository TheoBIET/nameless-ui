import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { expect, within } from 'storybook/test';

import { Text } from './text.tsx';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'] as const;
const WEIGHTS = ['regular', 'medium', 'semibold', 'bold'] as const;
const TONES = ['neutral', 'muted', 'subtle', 'primary', 'success', 'warning', 'danger', 'info'] as const;

const meta = {
  title: 'Components/Text',
  component: Text,
  args: { children: 'The quick brown fox jumps over the lazy dog.' },
  argTypes: {
    as: { control: 'inline-radio', options: ['span', 'p', 'div'] },
    size: { control: 'select', options: [undefined, ...SIZES] },
    weight: { control: 'inline-radio', options: [undefined, ...WEIGHTS] },
    tone: { control: 'select', options: [undefined, ...TONES] },
    lineClamp: { control: 'number' },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-3)', ...style }}>{children}</div>;
}

const LONG =
  'Nothing UI ships plain CSS custom properties, so every theme, density and type scale is a handful of variables away. This paragraph is long enough to wrap several times in a narrow column.';

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const text = within(canvasElement).getByText(/quick brown fox/);
    await expect(text.tagName).toBe('SPAN');
    await expect(text).toHaveClass('nt-text');
  },
};

export const Sizes: Story = {
  render: (args) => (
    <Stack>
      {SIZES.map((size) => (
        <Text key={size} {...args} as="p" size={size}>
          {size} · {args.children}
        </Text>
      ))}
    </Stack>
  ),
};

export const Variants: Story = {
  name: 'Weights',
  render: (args) => (
    <Stack>
      {WEIGHTS.map((weight) => (
        <Text key={weight} {...args} as="p" size="lg" weight={weight}>
          {weight} · {args.children}
        </Text>
      ))}
    </Stack>
  ),
};

export const Tones: Story = {
  render: () => (
    <Stack>
      {TONES.map((tone) => (
        <Text key={tone} as="p" tone={tone}>
          {tone}: Payment of €42.00 to Acme Inc.
        </Text>
      ))}
    </Stack>
  ),
};

export const DarkMode: Story = {
  render: () => (
    <div
      data-nt-mode="dark"
      style={{ background: 'var(--nt-background)', color: 'var(--nt-text)', padding: 'var(--nt-space-6)' }}
    >
      <Stack>
        {TONES.map((tone) => (
          <Text key={tone} as="p" tone={tone} weight={tone === 'neutral' ? 'semibold' : undefined}>
            {tone}: Payment of €42.00 to Acme Inc.
          </Text>
        ))}
      </Stack>
    </div>
  ),
};

export const Truncation: Story = {
  render: () => (
    <Stack style={{ maxWidth: 200 }}>
      <Text truncate title="quarterly-report-final-v3-reviewed-by-legal-and-finance.pdf">
        quarterly-report-final-v3-reviewed-by-legal-and-finance.pdf
      </Text>
      <Text as="p" lineClamp={2} tone="muted">
        {LONG}
      </Text>
      <Text as="p" lineClamp={3}>
        {LONG}
      </Text>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const truncated = canvasElement.querySelector<HTMLElement>('[data-truncate]');
    await expect(truncated).not.toBeNull();
    await expect(truncated!.scrollWidth).toBeGreaterThan(truncated!.clientWidth);
    const clamped = canvasElement.querySelector<HTMLElement>('[data-line-clamp]');
    await expect(clamped!.scrollHeight).toBeGreaterThan(clamped!.clientHeight);
  },
};

export const Responsive: Story = {
  render: () => (
    <Stack style={{ maxWidth: 'min(100%, 36rem)' }}>
      <Text as="p" size="xl" weight="semibold">
        A readable measure
      </Text>
      <Text as="p" tone="muted">
        {LONG}
      </Text>
    </Stack>
  ),
};

export const Accessibility: Story = {
  render: () => (
    <Stack>
      <Text as="p">
        Status:{' '}
        <Text tone="danger" weight="semibold">
          Payment failed
        </Text>{' '}
        (the words carry the meaning, the colour only supports them).
      </Text>
      <Text asChild weight="semibold">
        <strong>Important: your trial ends tomorrow.</strong>
      </Text>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Payment failed')).not.toHaveAttribute('role');
    await expect(canvas.getByText(/trial ends/).tagName).toBe('STRONG');
  },
};

export const Composition: Story = {
  render: () => (
    <Stack>
      <Text as="p" size="lg">
        Inherits: a <Text weight="bold">bold</Text> word, a <Text tone="primary">primary</Text> word and a{' '}
        <Text size="sm">smaller</Text> word inside larger text.
      </Text>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--nt-space-2)' }}>
        <Text size="3xl" weight="bold">
          €1,280
        </Text>
        <Text size="sm" tone="muted">
          per month
        </Text>
      </div>
    </Stack>
  ),
};

export const Customization: Story = {
  render: () => (
    <Stack>
      <Text as="p" style={{ '--nt-typography-color': 'var(--nt-info-text)' } as CSSProperties}>
        Colour through the component token.
      </Text>
      <Text as="p" size="lg" style={{ fontFamily: 'var(--nt-font-family-mono)' }}>
        0123456789 in the mono family
      </Text>
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: () => (
    <Stack style={{ maxWidth: 240 }}>
      <Text as="p" style={{ overflowWrap: 'anywhere' }}>
        https://example.com/a/very/long/url/without/any/space/that/would/overflow/its/container
      </Text>
      <div style={{ display: 'flex', gap: 'var(--nt-space-2)' }}>
        <Text truncate>Truncated inside a flex row, next to a sibling</Text>
        <Text tone="muted">2h</Text>
      </div>
      <Text as="p" lineClamp={1}>
        {LONG}
      </Text>
      <Text as="p" size="sm">
        {''}
      </Text>
    </Stack>
  ),
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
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
            <Text as="p" size="sm" tone="muted" style={{ marginBottom: 'var(--nt-space-3)' }}>
              {theme} · {mode}
            </Text>
            <Stack>
              {TONES.map((tone) => (
                <Text key={tone} as="p" tone={tone}>
                  {tone}: Payment of €42.00
                </Text>
              ))}
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
