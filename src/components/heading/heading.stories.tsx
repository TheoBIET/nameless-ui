import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { expect, within } from 'storybook/test';

import { Heading } from './heading.tsx';

const LEVELS = [1, 2, 3, 4, 5, 6] as const;
const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'] as const;
const WEIGHTS = ['regular', 'medium', 'semibold', 'bold'] as const;
const TONES = ['neutral', 'muted', 'subtle', 'primary', 'success', 'warning', 'danger', 'info'] as const;

const meta = {
  title: 'Components/Heading',
  component: Heading,
  args: { children: 'Account settings' },
  argTypes: {
    level: { control: 'inline-radio', options: LEVELS },
    size: { control: 'select', options: [undefined, ...SIZES] },
    weight: { control: 'inline-radio', options: [undefined, ...WEIGHTS] },
    tone: { control: 'select', options: [undefined, ...TONES] },
    lineClamp: { control: 'number' },
  },
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-4)', ...style }}>{children}</div>;
}

function Muted({ children }: { children: ReactNode }) {
  return <p style={{ margin: 0, color: 'var(--nt-text-muted)', fontSize: 'var(--nt-text-sm)' }}>{children}</p>;
}

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const heading = within(canvasElement).getByRole('heading', { level: 2, name: 'Account settings' });
    await expect(heading).toHaveAttribute('data-size', '3xl');
  },
};

/** Each level with its default size, in outline order. */
export const Levels: Story = {
  render: () => (
    <Stack>
      {LEVELS.map((level) => (
        <Heading key={level} level={level}>
          Level {level} heading
        </Heading>
      ))}
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const headings = within(canvasElement).getAllByRole('heading');
    await expect(headings.map((heading) => heading.tagName)).toEqual(['H1', 'H2', 'H3', 'H4', 'H5', 'H6']);
  },
};

export const Sizes: Story = {
  render: () => (
    <Stack>
      {SIZES.map((size) => (
        <Heading key={size} level={2} size={size}>
          {size} · an h2 at every size
        </Heading>
      ))}
    </Stack>
  ),
};

export const Variants: Story = {
  name: 'Weights and tones',
  render: () => (
    <Stack>
      {WEIGHTS.map((weight) => (
        <Heading key={weight} level={2} size="xl" weight={weight}>
          {weight} weight
        </Heading>
      ))}
      {TONES.map((tone) => (
        <Heading key={tone} level={2} size="lg" tone={tone}>
          {tone} tone
        </Heading>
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
        <Heading level={1}>Dark mode</Heading>
        <Heading level={2} tone="muted">
          A muted subtitle
        </Heading>
        <Heading level={3} tone="primary">
          A primary section
        </Heading>
      </Stack>
    </div>
  ),
};

export const Truncation: Story = {
  render: () => (
    <Stack style={{ maxWidth: 240 }}>
      <Heading level={2} size="lg" truncate>
        A heading far too long to fit on a single line of this narrow card
      </Heading>
      <Heading level={2} size="lg" lineClamp={2}>
        A heading long enough to need three lines in this narrow card, clamped to two
      </Heading>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const truncated = canvasElement.querySelector<HTMLElement>('[data-truncate]');
    await expect(truncated!.scrollWidth).toBeGreaterThan(truncated!.clientWidth);
    const clamped = canvasElement.querySelector<HTMLElement>('[data-line-clamp]');
    await expect(clamped!.scrollHeight).toBeGreaterThan(clamped!.clientHeight);
    // The clamped heading keeps its full name for assistive technology.
    await expect(within(canvasElement).getByRole('heading', { name: /clamped to two/ })).toBeVisible();
  },
};

export const Responsive: Story = {
  render: () => (
    <Stack style={{ maxWidth: 'min(100%, 28rem)' }}>
      <Heading level={1} size="4xl">
        Balanced lines when a long title wraps
      </Heading>
      <Muted>`text-wrap: balance` evens out the lines instead of leaving one word alone.</Muted>
    </Stack>
  ),
};

/** The size never changes the level: a small `<h1>` and a large `<h3>` keep their place in the outline. */
export const Accessibility: Story = {
  render: () => (
    <Stack>
      <Heading level={1} size="md" tone="muted">
        Workspace · Acme
      </Heading>
      <Heading level={2} size="4xl">
        Billing
      </Heading>
      <Heading level={3} size="lg">
        Payment method
      </Heading>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveAttribute('data-size', 'md');
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveAttribute('data-size', '4xl');
  },
};

export const Composition: Story = {
  render: () => (
    <article
      style={{
        display: 'grid',
        gap: 'var(--nt-space-2)',
        maxWidth: 360,
        padding: 'var(--nt-space-5)',
        border: 'var(--nt-border-width) solid var(--nt-border)',
        borderRadius: 'var(--nt-radius-lg)',
      }}
    >
      <Heading level={2} size="xs" weight="medium" tone="muted" style={{ textTransform: 'uppercase' }}>
        Monthly revenue
      </Heading>
      <Heading level={3} size="3xl">
        €48,210
      </Heading>
      <Muted>+12% from last month</Muted>
    </article>
  ),
};

export const Customization: Story = {
  render: () => (
    <Stack>
      <Heading
        level={2}
        style={
          {
            '--nt-heading-font-family': 'var(--nt-font-family-mono)',
            '--nt-heading-font-weight': 'var(--nt-weight-regular)',
          } as CSSProperties
        }
      >
        Mono through the component tokens
      </Heading>
      <Heading asChild size="xl" tone="primary">
        <h2 id="custom-anchor">An existing h2, styled with asChild</h2>
      </Heading>
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: () => (
    <Stack style={{ maxWidth: 220 }}>
      <Heading level={2} size="2xl" style={{ overflowWrap: 'anywhere' }}>
        Supercalifragilisticexpialidocious
      </Heading>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--nt-space-2)' }}>
        <Heading level={2} size="lg" truncate>
          Truncated inside a flex row
        </Heading>
        <Muted>12</Muted>
      </div>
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
            <Stack>
              <Heading level={2} size="2xl">
                {theme} · {mode}
              </Heading>
              {TONES.map((tone) => (
                <Heading key={tone} level={3} size="md" tone={tone}>
                  {tone} heading
                </Heading>
              ))}
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
