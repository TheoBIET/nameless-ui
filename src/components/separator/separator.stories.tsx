import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { expect, within } from 'storybook/test';

import { Button } from '../button/button.tsx';
import { Separator } from './separator.tsx';

const meta = {
  title: 'Components/Separator',
  component: Separator,
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    decorative: { control: 'boolean' },
    label: { control: 'text' },
  },
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children }: { children: ReactNode }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-4)', maxWidth: 420 }}>{children}</div>;
}

const Text = ({ children }: { children: ReactNode }) => <p style={{ margin: 0 }}>{children}</p>;

function Samples() {
  return (
    <Stack>
      <Text>Plain</Text>
      <Separator />
      <Text>Labelled</Text>
      <Separator label="or" />
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--nt-space-3)', height: 40 }}>
        <Text>Left</Text>
        <Separator orientation="vertical" />
        <Text>Right</Text>
      </div>
    </Stack>
  );
}

export const Default: Story = {
  render: (args) => (
    <Stack>
      <Text>Above</Text>
      <Separator {...args} />
      <Text>Below</Text>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('separator')).toBeNull();
  },
};

export const Variants: Story = { render: () => <Samples /> };

export const Sizes: Story = {
  render: () => (
    <Stack>
      {['1px', '2px', '4px'].map((thickness) => (
        <Separator
          key={thickness}
          style={
            {
              '--nt-separator-thickness': thickness,
              '--nt-separator-color': 'var(--nt-border-strong)',
            } as CSSProperties
          }
        />
      ))}
    </Stack>
  ),
};

export const States: Story = {
  render: () => (
    <Stack>
      <Separator />
      <Separator decorative={false} />
      <Separator label="Today" />
      <div style={{ display: 'flex', height: 48, gap: 'var(--nt-space-3)' }}>
        <Separator orientation="vertical" decorative={false} />
        <Separator orientation="vertical" label="or" />
      </div>
    </Stack>
  ),
};

export const DarkMode: Story = {
  render: () => (
    <div
      data-nt-mode="dark"
      style={{ background: 'var(--nt-background)', color: 'var(--nt-text)', padding: 'var(--nt-space-6)' }}
    >
      <Samples />
    </div>
  ),
};

export const Responsive: Story = {
  render: () => (
    <div style={{ maxWidth: 240 }}>
      <Separator label="A rather long label that must keep its lines" />
    </div>
  ),
};

export const Accessibility: Story = {
  render: () => (
    <Stack>
      <Text>Section one</Text>
      <Separator decorative={false} />
      <Text>Section two</Text>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--nt-space-3)', height: 32 }}>
        <Text>Inline</Text>
        <Separator orientation="vertical" decorative={false} />
        <Text>content</Text>
      </div>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const separators = within(canvasElement).getAllByRole('separator');
    await expect(separators).toHaveLength(2);
    await expect(separators[0]).not.toHaveAttribute('aria-orientation');
    await expect(separators[1]).toHaveAttribute('aria-orientation', 'vertical');
  },
};

export const Composition: Story = {
  render: () => (
    <Stack>
      <Button fullWidth>Continue with email</Button>
      <Separator label="or" />
      <Button fullWidth variant="outline" tone="neutral">
        Continue with a passkey
      </Button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--nt-space-2)' }}>
        <Button variant="ghost" tone="neutral" size="sm">
          Cut
        </Button>
        <Separator orientation="vertical" style={{ height: 20, minHeight: 0, alignSelf: 'auto' }} />
        <Button variant="ghost" tone="neutral" size="sm">
          Paste
        </Button>
      </div>
    </Stack>
  ),
};

export const Customization: Story = {
  render: () => (
    <Stack>
      <Separator
        label="Brand colour"
        style={
          {
            '--nt-separator-color': 'var(--nt-primary-border)',
            '--nt-separator-gap': '1.5rem',
            '--nt-separator-margin': '0.5rem 0',
          } as CSSProperties
        }
      />
      <Separator
        style={
          { '--nt-separator-thickness': '3px', '--nt-separator-color': 'var(--nt-border-control)' } as CSSProperties
        }
      />
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: () => (
    <Stack>
      <Separator label={<strong>Rich label</strong>} />
      <Separator label="" />
      <div style={{ display: 'flex', height: 80 }}>
        <Separator orientation="vertical" label="or" />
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
            <p
              style={{ margin: '0 0 var(--nt-space-3)', fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' }}
            >
              {theme} · {mode}
            </p>
            <Samples />
          </section>
        )),
      )}
    </div>
  ),
};
