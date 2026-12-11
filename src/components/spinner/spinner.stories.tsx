import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../button/button.tsx';
import { Spinner } from './spinner.tsx';

const meta = {
  title: 'Components/Spinner',
  component: Spinner,
  args: { label: 'Loading' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    label: { control: 'text' },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

function Row({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--nt-space-5)', ...style }}>
      {children}
    </div>
  );
}

const muted: CSSProperties = { fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' };

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status');
    await expect(status).toHaveTextContent('Loading');
    const ring = status.querySelector('.nt-spinner-ring') as HTMLElement;
    await expect(ring).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(ring).animationName).toBe('nt-spinner-spin');
    // The label is in the accessibility tree but takes no room.
    await expect(within(canvasElement).getByText('Loading').getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};

export const Sizes: Story = {
  render: (args) => (
    <Row>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Spinner key={size} {...args} size={size} label={`Loading, size ${size}`} />
      ))}
    </Row>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [sm, md, lg] = ['sm', 'md', 'lg'].map(
      (size) => canvas.getByText(`Loading, size ${size}`).parentElement?.getBoundingClientRect().width ?? 0,
    );
    await expect(sm).toBeLessThan(md ?? 0);
    await expect(md).toBeLessThan(lg ?? 0);
  },
};

export const Variants: Story = {
  render: (args) => (
    <Row>
      {(['text', 'primary', 'success', 'warning', 'danger', 'info'] as const).map((tone) => (
        <span key={tone} style={{ color: tone === 'text' ? 'var(--nt-text)' : `var(--nt-${tone}-text)` }}>
          <Spinner {...args} label={`Loading, ${tone}`} />
        </span>
      ))}
    </Row>
  ),
};

export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-4)' }}>
      <Row>
        <Spinner {...args} label="Loading results" />
        <span style={muted}>Labelled: a status region named “Loading results”.</span>
      </Row>
      <Row>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--nt-space-2)' }}>
          <Spinner {...args} label={null} size="sm" />
          Saving your changes…
        </span>
        <span style={muted}>Decorative: the visible text says it all.</span>
      </Row>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('status')).toHaveLength(1);
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading results');
    await expect(canvasElement.querySelector('.nt-spinner[aria-hidden="true"]')).not.toBeNull();
  },
};

function LoadOnDemand() {
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <div style={{ display: 'grid', gap: 'var(--nt-space-3)', justifyItems: 'start' }}>
      <Button
        variant="outline"
        onClick={() => {
          setLoading(true);
          setTimeout(() => {
            setLoading(false);
            setLoaded(true);
          }, 400);
        }}
      >
        Load comments
      </Button>
      <div aria-busy={loading} aria-live="polite" style={{ minBlockSize: '1.5rem' }}>
        {loading && <Spinner label="Loading comments" />}
        {loaded && !loading && <p style={{ margin: 0 }}>3 comments loaded.</p>}
      </div>
    </div>
  );
}

export const Loading: Story = {
  render: () => <LoadOnDemand />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Load comments' }));
    await expect(await canvas.findByRole('status')).toHaveTextContent('Loading comments');
    await waitFor(() => expect(canvas.getByText('3 comments loaded.')).toBeVisible());
    await expect(canvas.queryByRole('status')).toBeNull();
  },
};

export const DarkMode: Story = {
  render: (args) => (
    <div
      data-nt-mode="dark"
      style={{ background: 'var(--nt-background)', color: 'var(--nt-text)', padding: 'var(--nt-space-6)' }}
    >
      <Row>
        <Spinner {...args} size="sm" />
        <Spinner {...args} />
        <Spinner {...args} size="lg" />
      </Row>
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-3)' }}>
      <p style={{ margin: 0, fontSize: 'var(--nt-text-sm)' }}>
        <Spinner {...args} size="sm" label="Loading" /> Inline with small text, aligned on the middle of the line.
      </p>
      <p style={{ margin: 0, fontSize: 'var(--nt-text-xl)' }}>
        <Spinner
          {...args}
          label="Loading"
          style={{ '--nt-spinner-size': '1em', '--nt-spinner-thickness': '0.12em' } as CSSProperties}
        />{' '}
        Sized in em to follow the text.
      </p>
    </div>
  ),
};

export const Accessibility: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-4)' }}>
      <Spinner {...args} label="Loading invoices" />
      <p style={muted}>
        Screen readers find a status region named by its hidden label. The ring is hidden from them; the spinner never
        takes focus. Under reduced motion it turns slowly instead of stopping.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status');
    await expect(status).toHaveTextContent('Loading invoices');
    await expect(status).not.toHaveAttribute('tabindex');
    await userEvent.tab();
    await expect(status).not.toHaveFocus();
  },
};

export const Composition: Story = {
  render: (args) => (
    <div
      aria-busy="true"
      style={{
        display: 'grid',
        placeItems: 'center',
        gap: 'var(--nt-space-3)',
        minBlockSize: '10rem',
        maxWidth: 420,
        border: 'var(--nt-border-width) dashed var(--nt-border-strong)',
        borderRadius: 'var(--nt-radius-surface)',
        color: 'var(--nt-text-muted)',
      }}
    >
      <div style={{ display: 'grid', placeItems: 'center', gap: 'var(--nt-space-2)' }}>
        <Spinner {...args} size="lg" label={null} />
        <span style={{ fontSize: 'var(--nt-text-sm)' }}>Fetching the latest builds…</span>
      </div>
    </div>
  ),
};

export const Customization: Story = {
  render: (args) => (
    <Row>
      <Spinner
        {...args}
        label="Thick"
        style={{ '--nt-spinner-size': '2.5rem', '--nt-spinner-thickness': '5px' } as CSSProperties}
      />
      <Spinner
        {...args}
        label="Custom colours"
        size="lg"
        style={
          {
            '--nt-spinner-color': 'var(--nt-info)',
            '--nt-spinner-track': 'var(--nt-info-soft)',
          } as CSSProperties
        }
      />
      <Spinner {...args} label="Slow" size="lg" style={{ '--nt-spinner-duration': '1.6s' } as CSSProperties} />
    </Row>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-4)' }}>
      <Button variant="outline">
        <Spinner {...args} size="sm" label={null} /> Inside a button, decorative
      </Button>
      <div style={{ display: 'flex', inlineSize: '1rem', overflow: 'hidden' }}>
        <Spinner {...args} label="In a narrow flex box" size="lg" />
      </div>
      <Spinner {...args} label={<span lang="fr">Chargement</span>} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const narrow = canvas.getByText('In a narrow flex box').parentElement as HTMLElement;
    // flex-shrink: 0 keeps the ring round even in a box narrower than it.
    const box = narrow.getBoundingClientRect();
    await expect(box.width).toBeCloseTo(box.height, 0);
    await expect(canvas.getByText('Chargement')).toHaveAttribute('lang', 'fr');
  },
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section
            key={`${theme}-${mode}`}
            data-nt-theme={theme}
            data-nt-mode={mode}
            aria-label={`${theme} ${mode}`}
            style={{ padding: 'var(--nt-space-6)', background: 'var(--nt-background)', color: 'var(--nt-text)' }}
          >
            <p style={{ margin: '0 0 var(--nt-space-3)', ...muted }}>
              {theme} · {mode}
            </p>
            <Row>
              <Spinner {...args} size="sm" />
              <Spinner {...args} />
              <Spinner {...args} size="lg" />
              <span style={{ color: 'var(--nt-primary-text)' }}>
                <Spinner {...args} />
              </span>
            </Row>
          </section>
        )),
      )}
    </div>
  ),
};
