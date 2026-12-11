import { CheckCircleIcon, StarIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { expect, within } from 'storybook/test';

import { Badge } from './badge.tsx';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  args: { children: 'Active' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['solid', 'soft', 'outline'] },
    tone: { control: 'inline-radio', options: ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

function Row({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--nt-space-3)', ...style }}>
      {children}
    </div>
  );
}

function Stack({ children }: { children: ReactNode }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-4)' }}>{children}</div>;
}

const VARIANTS = ['solid', 'soft', 'outline'] as const;
const TONES = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;

function Grid({ dot, labelSuffix = '' }: { dot?: boolean; labelSuffix?: string }) {
  return (
    <Stack>
      {VARIANTS.map((variant) => (
        <Row key={variant}>
          {TONES.map((tone) => (
            <Badge key={tone} variant={variant} tone={tone} dot={dot}>
              {tone}
              {labelSuffix}
            </Badge>
          ))}
        </Row>
      ))}
    </Stack>
  );
}

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const badge = within(canvasElement).getByText('Active');
    await expect(badge).toHaveClass('nt-badge');
    await expect(badge).not.toHaveAttribute('tabindex');
  },
};

export const Variants: Story = { render: () => <Grid /> };

export const Sizes: Story = {
  render: (args) => (
    <Row>
      <Badge {...args} size="sm">
        Small
      </Badge>
      <Badge {...args} size="md">
        Medium
      </Badge>
    </Row>
  ),
};

export const WithDot: Story = { render: () => <Grid dot /> };

export const States: Story = {
  render: (args) => (
    <Row>
      <Badge {...args} tone="success" dot>
        Online
      </Badge>
      <Badge {...args} tone="warning" dot>
        Degraded
      </Badge>
      <Badge {...args} tone="danger" dot>
        Offline
      </Badge>
      <Badge {...args} tone="neutral" dot>
        Unknown
      </Badge>
    </Row>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.nt-badge-dot[aria-hidden="true"]')).toHaveLength(4);
  },
};

export const DarkMode: Story = {
  render: () => (
    <div data-nt-mode="dark" style={{ background: 'var(--nt-background)', padding: 'var(--nt-space-6)' }}>
      <Grid dot />
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <Row style={{ maxWidth: 200 }}>
      {['Design', 'Accessibility', 'Engineering', 'Documentation', 'Research'].map((label) => (
        <Badge key={label} {...args}>
          {label}
        </Badge>
      ))}
    </Row>
  ),
};

export const Accessibility: Story = {
  render: () => (
    <Stack>
      <p style={{ margin: 0 }}>
        Build pipeline:{' '}
        <Badge tone="danger" variant="solid" dot>
          Failed
        </Badge>
      </p>
      <p style={{ margin: 0 }}>
        Inbox{' '}
        <Badge tone="primary" aria-label="3 unread messages">
          3
        </Badge>
      </p>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Failed')).not.toHaveAttribute('role');
    await expect(canvas.getByLabelText('3 unread messages')).toBeInTheDocument();
  },
};

export const Composition: Story = {
  render: () => (
    <Stack>
      <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 'var(--nt-space-2)' }}>
        Billing{' '}
        <Badge tone="primary" variant="solid" size="sm">
          New
        </Badge>
      </h3>
      <Row>
        <Badge tone="success">
          <CheckCircleIcon /> Verified
        </Badge>
        <Badge tone="warning" variant="outline">
          <StarIcon /> Featured
        </Badge>
        <Badge asChild tone="info" variant="outline">
          <a href="#changelog">Changelog (link, asChild)</a>
        </Badge>
      </Row>
    </Stack>
  ),
};

export const Customization: Story = {
  render: (args) => (
    <Row>
      <Badge {...args} style={{ '--nt-badge-radius': '0.25rem', '--nt-badge-padding-x': '0.75rem' } as CSSProperties}>
        Square via tokens
      </Badge>
      <div
        style={
          {
            '--nt-primary': 'light-dark(#0f766e, #5eead4)',
            '--nt-primary-foreground': 'light-dark(#ffffff, #042f2e)',
          } as CSSProperties
        }
        data-nt-scope=""
      >
        <Badge {...args} tone="primary" variant="solid">
          Scoped brand colour
        </Badge>
      </div>
    </Row>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <Stack>
      <div style={{ width: 120, overflow: 'hidden' }}>
        <Badge {...args}>A very long label that does not wrap</Badge>
      </div>
      <Row>
        <Badge {...args} size="sm">
          9
        </Badge>
        <Badge {...args} size="sm">
          99+
        </Badge>
        <Badge {...args} size="sm" dot>
          1
        </Badge>
      </Row>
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
            <Grid dot />
          </section>
        )),
      )}
    </div>
  ),
};
