import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Badge } from '../badge/badge.tsx';
import { Button } from '../button/button.tsx';
import { Skeleton } from './skeleton.tsx';

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  args: { loading: true },
  argTypes: {
    shape: { control: 'inline-radio', options: ['rect', 'text', 'circle'] },
    loading: { control: 'boolean' },
  },
  render: (args) => (
    <div style={{ maxWidth: 420 }}>
      <Skeleton {...args} />
    </div>
  ),
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-4)', maxWidth: 420, ...style }}>{children}</div>;
}

const caption: CSSProperties = { margin: 0, fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' };

function ProfileRow({ loading, args }: { loading: boolean; args?: Story['args'] }) {
  return (
    <div aria-busy={loading} style={{ display: 'flex', gap: 'var(--nt-space-3)', alignItems: 'center' }}>
      <Skeleton {...args} loading={loading}>
        <span
          style={{
            display: 'grid',
            placeItems: 'center',
            inlineSize: '2.5rem',
            blockSize: '2.5rem',
            borderRadius: '9999px',
            background: 'var(--nt-primary-soft)',
            color: 'var(--nt-primary-text)',
            fontWeight: 600,
          }}
        >
          AL
        </span>
      </Skeleton>
      <div style={{ display: 'grid', gap: 'var(--nt-space-0-5)' }}>
        <strong>
          <Skeleton {...args} loading={loading}>
            Ada Lovelace
          </Skeleton>
        </strong>
        <span style={caption}>
          <Skeleton {...args} loading={loading}>
            Analyst, Engine Inc.
          </Skeleton>
        </span>
      </div>
    </div>
  );
}

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const skeleton = canvasElement.querySelector('.nt-skeleton') as HTMLElement;
    await expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    await expect(skeleton).toHaveAttribute('data-shape', 'rect');
    const box = skeleton.getBoundingClientRect();
    await expect(box.width).toBeGreaterThan(100);
    // 1rem tall by default.
    await expect(box.height).toBeCloseTo(parseFloat(getComputedStyle(document.documentElement).fontSize), 0);
  },
};

export const Variants: Story = {
  render: (args) => (
    <Stack>
      <Skeleton {...args} shape="rect" style={{ blockSize: '6rem' }} />
      <div>
        <Skeleton {...args} shape="text" style={{ inlineSize: '60%' }} />
        <Skeleton {...args} shape="text" />
        <Skeleton {...args} shape="text" style={{ inlineSize: '80%' }} />
      </div>
      <Skeleton {...args} shape="circle" />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const circle = canvasElement.querySelector('[data-shape="circle"]') as HTMLElement;
    const box = circle.getBoundingClientRect();
    await expect(box.width).toBeCloseTo(box.height, 0);
    await expect(getComputedStyle(circle).borderRadius).not.toBe('0px');
  },
};

export const Sizes: Story = {
  render: (args) => (
    <Stack>
      {(['var(--nt-text-sm)', 'var(--nt-text-md)', 'var(--nt-text-xl)', 'var(--nt-text-3xl)'] as const).map((size) => (
        <div key={size} style={{ fontSize: size }}>
          <Skeleton {...args} shape="text" style={{ inlineSize: '70%' }} />
        </div>
      ))}
      <div style={{ display: 'flex', gap: 'var(--nt-space-3)', alignItems: 'center' }}>
        {['1.5rem', '2.5rem', '4rem'].map((size) => (
          <Skeleton
            key={size}
            {...args}
            shape="circle"
            style={{ '--nt-skeleton-circle-size': size } as CSSProperties}
          />
        ))}
      </div>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const lines = [...canvasElement.querySelectorAll('[data-shape="text"]')].map(
      (element) => element.getBoundingClientRect().height,
    );
    for (let index = 1; index < lines.length; index++) {
      await expect(lines[index]).toBeGreaterThan(lines[index - 1] ?? 0);
    }
  },
};

export const States: Story = {
  render: (args) => (
    <Stack>
      <p style={caption}>Loading</p>
      <ProfileRow loading args={args} />
      <p style={caption}>Loaded</p>
      <ProfileRow loading={false} args={args} />
    </Stack>
  ),
};

function Toggle() {
  const [loading, setLoading] = useState(true);
  return (
    <Stack>
      <ProfileRow loading={loading} />
      <div style={{ display: 'flex', gap: 'var(--nt-space-2)', alignItems: 'center' }}>
        <Skeleton loading={loading}>
          <Button size="sm">Follow</Button>
        </Skeleton>
        <Skeleton loading={loading}>
          <Badge tone="success">Online</Badge>
        </Skeleton>
      </div>
      <Button variant="outline" onClick={() => setLoading((value) => !value)}>
        {loading ? 'Finish loading' : 'Load again'}
      </Button>
    </Stack>
  );
}

export const Loading: Story = {
  render: () => <Toggle />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // While loading, the wrapped button is hidden from assistive technology and inert.
    await expect(canvas.queryByRole('button', { name: 'Follow' })).toBeNull();
    const follow = canvas.getByText('Follow').closest('button') as HTMLButtonElement;
    const box = follow.getBoundingClientRect();
    // The browser refuses focus on an inert element (user-event's Tab does not know `inert`, so focus() is the test).
    follow.focus();
    await expect(follow).not.toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Finish loading' }));
    const loaded = await canvas.findByRole('button', { name: 'Follow' });
    // Same box once loaded: no layout shift.
    await expect(loaded.getBoundingClientRect().width).toBeCloseTo(box.width, 0);
    await expect(loaded).not.toHaveClass('nt-skeleton');
    await expect(canvas.getByText('Ada Lovelace')).toBeVisible();
  },
};

export const DarkMode: Story = {
  render: (args) => (
    <div
      data-nt-mode="dark"
      style={{ background: 'var(--nt-background)', color: 'var(--nt-text)', padding: 'var(--nt-space-6)' }}
    >
      <Stack>
        <ProfileRow loading args={args} />
        <Skeleton {...args} style={{ blockSize: '5rem' }} />
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(12rem, 1fr))',
        gap: 'var(--nt-space-4)',
      }}
    >
      {[1, 2, 3].map((card) => (
        <div
          key={card}
          aria-busy="true"
          style={{
            display: 'grid',
            gap: 'var(--nt-space-2)',
            padding: 'var(--nt-space-4)',
            border: 'var(--nt-border-width) solid var(--nt-border)',
            borderRadius: 'var(--nt-radius-surface)',
          }}
        >
          <Skeleton
            {...args}
            style={{ blockSize: '6rem', '--nt-skeleton-radius': 'var(--nt-radius-md)' } as CSSProperties}
          />
          <Skeleton {...args} shape="text" style={{ inlineSize: '70%' }} />
          <Skeleton {...args} shape="text" style={{ inlineSize: '40%' }} />
        </div>
      ))}
    </div>
  ),
};

export const Accessibility: Story = {
  render: (args) => (
    <section aria-labelledby="team-title" aria-busy="true" style={{ display: 'grid', gap: 'var(--nt-space-3)' }}>
      <h3 id="team-title" style={{ margin: 0, fontSize: 'var(--nt-text-md)' }}>
        Team
      </h3>
      <ProfileRow loading args={args} />
      <Skeleton {...args}>
        <a href="#team">View all members</a>
      </Skeleton>
      <button type="button">After the skeletons</button>
    </section>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Hidden from assistive technology and out of the tab order (inert, checked in a real browser).
    await expect(canvas.queryByRole('link')).toBeNull();
    await expect(canvas.queryByText('Ada Lovelace')).not.toBeNull();
    for (const element of canvasElement.querySelectorAll('.nt-skeleton')) {
      await expect(element).toHaveAttribute('aria-hidden', 'true');
    }
    const link = canvas.getByText('View all members');
    link.focus();
    await expect(link).not.toHaveFocus();
    await expect(link.closest('[inert]')).not.toBeNull();
    // The region says it is busy; the skeletons say nothing.
    await expect(canvas.getByRole('region', { name: 'Team' })).toHaveAttribute('aria-busy', 'true');
  },
};

export const Composition: Story = {
  render: (args) => (
    <Stack>
      <p style={{ margin: 0 }}>
        Signed in as{' '}
        <Skeleton {...args}>
          <strong>Ada Lovelace</strong>
        </Skeleton>
        , last seen <Skeleton {...args}>three minutes ago</Skeleton>.
      </p>
      <table style={{ borderCollapse: 'collapse', inlineSize: '100%' }}>
        <tbody aria-busy="true">
          {[1, 2, 3].map((row) => (
            <tr key={row}>
              <td style={{ padding: 'var(--nt-space-2) 0' }}>
                <Skeleton {...args} shape="text" style={{ inlineSize: '8rem' }} />
              </td>
              <td style={{ padding: 'var(--nt-space-2) 0' }}>
                <Skeleton {...args} shape="text" style={{ inlineSize: '4rem' }} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Stack>
  ),
};

export const Customization: Story = {
  render: (args) => (
    <Stack>
      <Skeleton
        {...args}
        style={
          {
            '--nt-skeleton-bg': 'var(--nt-info-soft)',
            '--nt-skeleton-radius': 'var(--nt-radius-lg)',
            '--nt-skeleton-height': '4rem',
          } as CSSProperties
        }
      />
      <Skeleton {...args} shape="text" style={{ '--nt-skeleton-duration': '0.8s' } as CSSProperties} />
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <Stack>
      <Skeleton {...args}>
        <Button variant="solid" tone="danger">
          A solid danger button loses its colours
        </Button>
      </Skeleton>
      <div style={{ inlineSize: '10rem' }}>
        <Skeleton {...args}>
          A long run of inline text that wraps over several lines keeps a skeleton per line.
        </Skeleton>
      </div>
      <Skeleton {...args} loading={false} />
      <p style={caption}>Above: a loaded skeleton without children renders nothing.</p>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByText('A solid danger button loses its colours').closest('button') as HTMLElement;
    await waitFor(() => expect(getComputedStyle(button).color).toBe('rgba(0, 0, 0, 0)'));
    const wrapped = canvas.getByText(/A long run of inline text/);
    await expect(wrapped.getClientRects().length).toBeGreaterThan(1);
  },
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section
            key={`${theme}-${mode}`}
            data-nt-theme={theme}
            data-nt-mode={mode}
            aria-label={`${theme} ${mode}`}
            style={{ padding: 'var(--nt-space-6)', background: 'var(--nt-background)', color: 'var(--nt-text)' }}
          >
            <p style={{ ...caption, marginBlockEnd: 'var(--nt-space-3)' }}>
              {theme} · {mode}
            </p>
            <Stack>
              <ProfileRow loading args={args} />
              <Skeleton {...args} style={{ blockSize: '3rem' }} />
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
