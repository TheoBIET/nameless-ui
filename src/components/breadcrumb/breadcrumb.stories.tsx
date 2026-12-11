import { CaretDoubleRightIcon, HouseIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './breadcrumb.tsx';

const meta = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

interface Step {
  label: ReactNode;
  href?: string;
}

const TRAIL: Step[] = [
  { label: 'Home', href: '#home' },
  { label: 'Settings', href: '#settings' },
  { label: 'Billing' },
];

function StepContent({ step, last }: { step: Step; last: boolean }) {
  if (step.label === '…') return <BreadcrumbEllipsis />;
  if (last) return <BreadcrumbPage>{step.label}</BreadcrumbPage>;
  return <BreadcrumbLink href={step.href}>{step.label}</BreadcrumbLink>;
}

/** Renders a trail: every step but the last is a link, separators in between. */
function Trail({
  steps = TRAIL,
  separator,
  ...props
}: ComponentProps<typeof Breadcrumb> & { steps?: Step[]; separator?: ReactNode }) {
  return (
    <Breadcrumb {...props}>
      <BreadcrumbList>
        {steps.flatMap((step, index) => {
          const last = index === steps.length - 1;
          const item = (
            <BreadcrumbItem key={`item-${index}`}>
              <StepContent step={step} last={last} />
            </BreadcrumbItem>
          );
          return last
            ? [item]
            : [item, <BreadcrumbSeparator key={`separator-${index}`}>{separator}</BreadcrumbSeparator>];
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-6)', ...style }}>{children}</div>;
}

export const Default: Story = {
  render: (args) => <Trail {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(within(nav).getAllByRole('listitem')).toHaveLength(3);
    await expect(canvas.getByText('Billing')).toHaveAttribute('aria-current', 'page');
  },
};

export const Collapsed: Story = {
  render: (args) => (
    <Trail
      {...args}
      steps={[
        { label: 'Home', href: '#home' },
        { label: '…' },
        { label: 'nothing', href: '#project' },
        { label: 'Issues', href: '#issues' },
        { label: 'Focus ring clipped in Safari' },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('More pages')).toBeInTheDocument();
  },
};

export const Separators: Story = {
  render: (args) => (
    <Stack>
      <Trail {...args} aria-label="Chevron" />
      <Trail {...args} aria-label="Slash text" separator="/" />
      <Trail {...args} aria-label="Icon from the set" separator={<CaretDoubleRightIcon />} />
    </Stack>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#home">
            <HouseIcon />
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Projects</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
};

export const States: Story = {
  render: (args) => (
    <Stack>
      <Trail {...args} aria-label="One step" steps={[{ label: 'Home' }]} />
      <Trail {...args} aria-label="Two steps" steps={[{ label: 'Home', href: '#home' }, { label: 'Settings' }]} />
      <Trail {...args} aria-label="Three steps" />
    </Stack>
  ),
};

export const DarkMode: Story = {
  render: (args) => (
    <div
      data-nt-mode="dark"
      style={{ background: 'var(--nt-background)', color: 'var(--nt-text)', padding: 'var(--nt-space-6)' }}
    >
      <Stack>
        <Trail {...args} aria-label="Dark" />
        <Trail
          {...args}
          aria-label="Dark collapsed"
          steps={[{ label: 'Home', href: '#home' }, { label: '…' }, { label: 'Issues', href: '#i' }, { label: 'Bug' }]}
        />
      </Stack>
    </div>
  ),
};

const LONG: Step[] = [
  { label: 'Home', href: '#home' },
  { label: 'Organisation settings', href: '#org' },
  { label: 'Members and permissions', href: '#members' },
  { label: 'Role templates', href: '#roles' },
  { label: 'A very long role template name that does not fit on a phone' },
];

export const Responsive: Story = {
  render: (args) => (
    <Stack style={{ maxWidth: 'min(320px, 100%)' }}>
      <Trail {...args} aria-label="Wrapping" steps={LONG} />
      <Trail
        {...args}
        aria-label="Truncated"
        steps={LONG}
        style={{ '--nt-breadcrumb-item-max-width': '9rem' } as CSSProperties}
      />
    </Stack>
  ),
};

export const Accessibility: Story = {
  render: (args) => <Trail {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Settings' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveFocus();
    for (const separator of canvasElement.querySelectorAll('.nt-breadcrumb-separator')) {
      await expect(separator).toHaveAttribute('aria-hidden', 'true');
    }
  },
};

/** Stands for a router's link component (Next.js, React Router, TanStack Router…). */
function RouterLink({ to, ...props }: ComponentProps<'a'> & { to: string }) {
  return <a {...props} href={to} data-router-link="" />;
}

export const Composition: Story = {
  render: (args) => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <RouterLink to="#docs">Docs</RouterLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <RouterLink to="#components">Components</RouterLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage asChild>
            <RouterLink to="#breadcrumb">Breadcrumb</RouterLink>
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'Docs' })).toHaveAttribute('data-router-link');
    await expect(canvas.getByRole('link', { name: 'Breadcrumb' })).toHaveAttribute('aria-current', 'page');
  },
};

export const Customization: Story = {
  render: (args) => (
    <Stack>
      <Trail
        {...args}
        aria-label="Larger"
        style={
          {
            '--nt-breadcrumb-font-size': 'var(--nt-text-md)',
            '--nt-breadcrumb-gap': 'var(--nt-space-2)',
            '--nt-breadcrumb-current-weight': 'var(--nt-weight-semibold)',
          } as CSSProperties
        }
      />
      <Trail
        {...args}
        aria-label="Accent links"
        style={
          {
            '--nt-breadcrumb-color': 'var(--nt-primary-text)',
            '--nt-breadcrumb-separator-color': 'var(--nt-border-control)',
          } as CSSProperties
        }
      />
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <Stack>
      <Trail
        {...args}
        aria-label="Unbroken word"
        steps={[{ label: 'Home', href: '#home' }, { label: 'Supercalifragilisticexpialidocious_file_name.tsx' }]}
        style={{ maxWidth: 200 }}
      />
      <div dir="rtl">
        <Trail
          {...args}
          aria-label="Right to left"
          steps={[{ label: 'الرئيسية', href: '#home' }, { label: 'الإعدادات', href: '#settings' }, { label: 'الفوترة' }]}
        />
      </div>
      <Breadcrumb {...args} aria-label="Translated">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#accueil">Accueil</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis label="Plus de pages" />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Facturation</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </Stack>
  ),
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section
            key={`${theme}-${mode}`}
            data-nt-theme={theme}
            data-nt-mode={mode}
            aria-label={`${theme} ${mode}`}
            style={{ padding: 'var(--nt-space-6)', background: 'var(--nt-background)', color: 'var(--nt-text)' }}
          >
            <Trail
              {...args}
              aria-label={`Breadcrumb ${theme} ${mode}`}
              steps={[
                { label: 'Home', href: '#h' },
                { label: '…' },
                { label: 'Settings', href: '#s' },
                { label: 'Billing' },
              ]}
            />
          </section>
        )),
      )}
    </div>
  ),
};
