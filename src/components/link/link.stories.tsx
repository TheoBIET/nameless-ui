import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import { Link } from './link.tsx';

const meta = {
  title: 'Components/Link',
  component: Link,
  args: { href: '#docs', children: 'Read the docs' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['primary', 'neutral', 'inherit'] },
    underline: { control: 'inline-radio', options: ['always', 'hover'] },
    external: { control: 'boolean' },
  },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-4)', ...style }}>{children}</div>;
}

/** Stands in for a router's link component (React Router, Next.js…): renders an `<a>` and forwards everything. */
function RouterLink({ to, ...props }: ComponentProps<'a'> & { to: string }) {
  return <a href={to} {...props} />;
}

const Paragraph = ({ children }: { children: ReactNode }) => <p style={{ margin: 0, maxWidth: '36rem' }}>{children}</p>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Read the docs' });
    await expect(link).toHaveAttribute('data-underline', 'always');
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};

export const Variants: Story = {
  name: 'Tones',
  render: () => (
    <Stack>
      <Paragraph>
        A <Link href="#primary">primary link</Link> in running text, the default.
      </Paragraph>
      <Paragraph>
        A{' '}
        <Link href="#neutral" tone="neutral">
          neutral link
        </Link>{' '}
        in the text colour.
      </Paragraph>
      <p style={{ margin: 0, color: 'var(--nt-success-text)' }}>
        Saved.{' '}
        <Link href="#inherit" tone="inherit">
          View the change
        </Link>{' '}
        takes the colour around it.
      </p>
    </Stack>
  ),
};

export const States: Story = {
  render: () => (
    <Stack>
      <Paragraph>
        Underlined always (default): <Link href="#always">in running text</Link>.
      </Paragraph>
      <nav aria-label="Footer">
        <ul style={{ display: 'flex', gap: 'var(--nt-space-4)', margin: 0, padding: 0, listStyle: 'none' }}>
          {['Pricing', 'Changelog', 'Status'].map((label) => (
            <li key={label}>
              <Link href={`#${label.toLowerCase()}`} tone="neutral" underline="hover">
                {label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="#docs" tone="neutral" underline="hover" aria-current="page">
              Docs
            </Link>
          </li>
        </ul>
      </nav>
    </Stack>
  ),
};

export const External: Story = {
  render: () => (
    <Stack>
      <Paragraph>
        The source is{' '}
        <Link href="https://github.com/getnothing/ui" external>
          on GitHub
        </Link>
        .
      </Paragraph>
      <Paragraph>
        <Link href="https://getnothing.github.io/ui/" external externalLabel="(ouvre un nouvel onglet)" lang="fr">
          Documentation
        </Link>
      </Paragraph>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: 'on GitHub (opens in a new tab)' });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(canvas.getByRole('link', { name: 'Documentation (ouvre un nouvel onglet)' })).toBeInTheDocument();
  },
};

export const DarkMode: Story = {
  render: () => (
    <div
      data-nt-mode="dark"
      style={{ background: 'var(--nt-background)', color: 'var(--nt-text)', padding: 'var(--nt-space-6)' }}
    >
      <Stack>
        <Paragraph>
          A <Link href="#a">primary link</Link>, a{' '}
          <Link href="#b" tone="neutral">
            neutral link
          </Link>{' '}
          and an{' '}
          <Link href="https://example.com" external>
            external link
          </Link>
          .
        </Paragraph>
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: () => (
    <div style={{ maxWidth: 220 }}>
      <Paragraph>
        A long link that wraps:{' '}
        <Link href="https://example.com" external>
          the complete guide to theming with custom properties
        </Link>
        .
      </Paragraph>
    </div>
  ),
};

export const Accessibility: Story = {
  render: () => (
    <Stack>
      <Paragraph>
        Links are underlined in running text, so they never depend on colour alone. See the{' '}
        <Link href="#guide">accessibility guide</Link>.
      </Paragraph>
      <Paragraph>
        <Link href="https://www.w3.org/WAI/WCAG22/quickref/" external>
          WCAG quick reference
        </Link>
      </Paragraph>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const external = canvas.getByRole('link', { name: 'WCAG quick reference (opens in a new tab)' });
    await expect(external.querySelector('.nt-link-external')).toHaveAttribute('aria-hidden', 'true');
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'accessibility guide' })).toHaveFocus();
    await userEvent.tab();
    await expect(external).toHaveFocus();
  },
};

export const Composition: Story = {
  name: 'Composition (router link)',
  render: () => (
    <Stack>
      <Paragraph>
        <Link asChild>
          <RouterLink to="#settings">Settings (router link through asChild)</RouterLink>
        </Link>
      </Paragraph>
      <Paragraph>
        <Link asChild external>
          <RouterLink to="https://example.com">Partner site (router link, external)</RouterLink>
        </Link>
      </Paragraph>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: /Partner site.*\(opens in a new tab\)/ });
    await expect(link).toHaveClass('nt-link');
    await expect(link).toHaveAttribute('target', '_blank');
  },
};

export const Customization: Story = {
  render: () => (
    <Paragraph>
      A link with{' '}
      <Link
        href="#custom"
        style={
          {
            '--nt-link-color': 'var(--nt-info-text)',
            '--nt-link-underline-thickness': '2px',
            '--nt-link-underline-offset': '0.3em',
          } as CSSProperties
        }
      >
        custom tokens
      </Link>
      .
    </Paragraph>
  ),
};

export const EdgeCases: Story = {
  render: () => (
    <Stack style={{ maxWidth: 240 }}>
      <Paragraph>
        <Link
          href="https://example.com/a/very/long/url/without/any/space/to/break"
          style={{ overflowWrap: 'anywhere' }}
        >
          https://example.com/a/very/long/url/without/any/space/to/break
        </Link>
      </Paragraph>
      <h2 style={{ margin: 0, fontSize: 'var(--nt-text-2xl)' }}>
        <Link href="#heading" tone="inherit">
          A link inside a heading
        </Link>
      </h2>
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
            <Paragraph>
              {theme} · {mode}: a <Link href="#p">primary link</Link>, a{' '}
              <Link href="#n" tone="neutral">
                neutral link
              </Link>{' '}
              and an{' '}
              <Link href="https://example.com" external>
                external one
              </Link>
              .
            </Paragraph>
          </section>
        )),
      )}
    </div>
  ),
};
