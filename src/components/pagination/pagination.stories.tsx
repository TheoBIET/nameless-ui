import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import { getPaginationRange } from './pagination-range.ts';
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
  type PaginationProps,
} from './pagination.tsx';

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  args: { size: 'md' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

interface PagesProps extends PaginationProps {
  page: number;
  pageCount: number;
  siblingCount?: number;
  boundaryCount?: number;
  previous?: ReactNode;
  next?: ReactNode;
}

/** A pagination driven by `getPaginationRange`, with `?page=n` links. */
function Pages({ page, pageCount, siblingCount, boundaryCount, previous, next, ...props }: PagesProps) {
  const href = (n: number) => `#page=${n}`;
  return (
    <Pagination {...props}>
      <PaginationList>
        <PaginationItem>
          <PaginationPrevious href={href(page - 1)} disabled={page <= 1}>
            {previous}
          </PaginationPrevious>
        </PaginationItem>
        {getPaginationRange({ page, pageCount, siblingCount, boundaryCount }).map((item) => (
          <PaginationItem key={item}>
            {typeof item === 'number' ? (
              <PaginationLink href={href(item)} current={item === page} aria-label={`Page ${item}`}>
                {item}
              </PaginationLink>
            ) : (
              <PaginationEllipsis />
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext href={href(page + 1)} disabled={page >= pageCount}>
            {next}
          </PaginationNext>
        </PaginationItem>
      </PaginationList>
    </Pagination>
  );
}

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-6)', justifyItems: 'start', ...style }}>{children}</div>;
}

export const Default: Story = {
  render: (args) => <Pages {...args} page={5} pageCount={10} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: 'Pagination' });
    await expect(nav).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Page 5' })).toHaveAttribute('aria-current', 'page');
    await expect(canvasElement.querySelectorAll('.nt-pagination-ellipsis')).toHaveLength(2);
  },
};

export const Sizes: Story = {
  render: (args) => (
    <Stack>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Pages key={size} {...args} size={size} aria-label={`Pagination ${size}`} page={2} pageCount={5} />
      ))}
    </Stack>
  ),
};

export const States: Story = {
  render: (args) => (
    <Stack>
      <Pages {...args} aria-label="First page" page={1} pageCount={10} />
      <Pages {...args} aria-label="Middle page" page={5} pageCount={10} />
      <Pages {...args} aria-label="Last page" page={10} pageCount={10} />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const first = within(within(canvasElement).getByRole('navigation', { name: 'First page' }));
    const previous = first.getByRole('link', { name: 'Previous' });
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
    await expect(previous).not.toHaveAttribute('href');
  },
};

export const Disabled: Story = {
  render: (args) => <Pages {...args} page={1} pageCount={1} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'Previous' })).toHaveAttribute('aria-disabled', 'true');
    await expect(canvas.getByRole('link', { name: 'Next' })).toHaveAttribute('aria-disabled', 'true');
  },
};

export const DarkMode: Story = {
  render: (args) => (
    <div
      data-nt-mode="dark"
      style={{ background: 'var(--nt-background)', color: 'var(--nt-text)', padding: 'var(--nt-space-6)' }}
    >
      <Stack>
        <Pages {...args} aria-label="Dark first page" page={1} pageCount={10} />
        <Pages {...args} aria-label="Dark middle page" page={5} pageCount={10} />
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <Stack style={{ maxWidth: 'min(320px, 100%)' }}>
      <Pages {...args} aria-label="Wrapping" page={50} pageCount={120} />
      <Pages {...args} aria-label="Compact" size="sm" page={50} pageCount={120} siblingCount={0} />
    </Stack>
  ),
};

export const Accessibility: Story = {
  render: (args) => <Pages {...args} page={1} pageCount={10} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    // Previous is disabled on the first page: it is skipped.
    await expect(canvas.getByRole('link', { name: 'Page 1' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Page 2' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('link', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('link', { name: 'Page 1' })).toHaveFocus();
  },
};

/** Stands for a router's link component (Next.js, React Router, TanStack Router…). */
function RouterLink({ to, ...props }: ComponentProps<'a'> & { to?: string }) {
  return <a {...props} href={to} data-router-link="" />;
}

export const Composition: Story = {
  render: (args) => (
    <Pagination {...args} aria-label="Résultats">
      <PaginationList>
        <PaginationItem>
          <PaginationPrevious asChild>
            <RouterLink to="#page=1">Précédent</RouterLink>
          </PaginationPrevious>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink asChild aria-label="Page 1">
            <RouterLink to="#page=1">1</RouterLink>
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink asChild current aria-label="Page 2">
            <RouterLink to="#page=2">2</RouterLink>
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext asChild disabled>
            <RouterLink>Suivant</RouterLink>
          </PaginationNext>
        </PaginationItem>
      </PaginationList>
    </Pagination>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const previous = canvas.getByRole('link', { name: 'Précédent' });
    await expect(previous).toHaveAttribute('data-router-link');
    await expect(previous.querySelector('svg')).not.toBeNull();
    await expect(canvas.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('link', { name: 'Suivant' })).toHaveAttribute('aria-disabled', 'true');
  },
};

export const Customization: Story = {
  render: (args) => (
    <Stack>
      <Pages
        {...args}
        aria-label="Pills"
        page={3}
        pageCount={6}
        style={
          {
            '--nt-pagination-radius': 'var(--nt-radius-full)',
            '--nt-pagination-gap': 'var(--nt-space-2)',
          } as CSSProperties
        }
      />
      <Pages
        {...args}
        aria-label="Solid current page"
        page={3}
        pageCount={6}
        style={
          {
            '--nt-pagination-current-bg': 'var(--nt-primary)',
            '--nt-pagination-current-color': 'var(--nt-primary-foreground)',
            '--nt-pagination-current-border': 'var(--nt-primary)',
          } as CSSProperties
        }
      />
      <Pages {...args} aria-label="Wider window" page={10} pageCount={20} siblingCount={2} boundaryCount={2} />
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <Stack>
      <Pages {...args} aria-label="Single page" page={1} pageCount={1} />
      <Pages {...args} aria-label="Large numbers" page={4821} pageCount={10000} />
      <Pages {...args} aria-label="Translated" page={2} pageCount={4} previous="Page précédente" next="Page suivante" />
      <div dir="rtl">
        <Pages {...args} aria-label="Right to left" page={2} pageCount={4} previous="السابق" next="التالي" />
      </div>
    </Stack>
  ),
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(480px, 100%), 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section
            key={`${theme}-${mode}`}
            data-nt-theme={theme}
            data-nt-mode={mode}
            aria-label={`${theme} ${mode}`}
            style={{ padding: 'var(--nt-space-6)', background: 'var(--nt-background)', color: 'var(--nt-text)' }}
          >
            <Pages {...args} aria-label={`Pagination ${theme} ${mode}`} page={1} pageCount={10} />
          </section>
        )),
      )}
    </div>
  ),
};
