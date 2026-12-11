import { ChartLineIcon, FolderOpenIcon, MagnifyingGlassIcon, PlusIcon, TrayIcon, UsersIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import { announce } from '../../utils/announce.ts';
import { Button } from '../button/button.tsx';
import { Card, CardContent, CardHeader, CardTitle } from '../card/card.tsx';
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
} from './empty-state.tsx';

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  args: { variant: 'inline' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['inline', 'page'] },
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIANTS = ['inline', 'page'] as const;

const frame: CSSProperties = {
  width: 'min(640px, 100%)',
  border: 'var(--nt-border-width) dashed var(--nt-border)',
  borderRadius: 'var(--nt-radius-surface)',
};

function Projects(props: Parameters<typeof EmptyState>[0]) {
  return (
    <EmptyState {...props}>
      <EmptyStateIcon>
        <FolderOpenIcon />
      </EmptyStateIcon>
      <EmptyStateTitle>No projects yet</EmptyStateTitle>
      <EmptyStateDescription>Projects group your tasks, files and people in one place.</EmptyStateDescription>
      <EmptyStateActions>
        <Button size={props.variant === 'page' ? 'md' : 'sm'}>
          <PlusIcon />
          New project
        </Button>
        <Button size={props.variant === 'page' ? 'md' : 'sm'} variant="ghost" tone="neutral">
          Import
        </Button>
      </EmptyStateActions>
    </EmptyState>
  );
}

export const Default: Story = {
  render: (args) => (
    <div style={frame}>
      <Projects {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const title = canvas.getByRole('heading', { level: 2, name: 'No projects yet' });
    const root = title.closest('.nt-empty-state');
    await expect(root).not.toHaveAttribute('role');
    await expect(root).not.toHaveAttribute('aria-live');
    await expect(root?.querySelector('.nt-empty-state-icon')).toHaveAttribute('aria-hidden', 'true');
    await expect(canvas.getAllByRole('button')).toHaveLength(2);
  },
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-6)', width: 'min(640px, 100%)' }}>
      {VARIANTS.map((variant) => (
        <div key={variant} style={{ ...frame, width: '100%' }}>
          <Projects variant={variant} />
        </div>
      ))}
    </div>
  ),
};

const INVOICES = [
  { id: 'INV-1042', client: 'Atlas', amount: '$1,200.00' },
  { id: 'INV-1043', client: 'Beacon', amount: '$480.00' },
  { id: 'INV-1044', client: 'Compass', amount: '$2,950.00' },
];

/**
 * No live region in the component: the code that filters announces the empty result with `announce()`, once, when
 * the result changes. Type "zzz" to empty the table.
 */
export const Accessibility: Story = {
  render: function Render() {
    const [query, setQuery] = useState('');
    const rows = INVOICES.filter((row) => `${row.id} ${row.client}`.toLowerCase().includes(query.toLowerCase()));
    const empty = rows.length === 0;

    useEffect(() => {
      if (empty) announce(`No invoices match “${query}”`);
    }, [empty, query]);

    return (
      <section
        aria-labelledby="invoices-title"
        style={{ display: 'grid', gap: 'var(--nt-space-3)', width: 'min(640px, 100%)' }}
      >
        <h2 id="invoices-title" style={{ margin: 0, fontSize: 'var(--nt-text-lg)' }}>
          Invoices
        </h2>
        <label style={{ display: 'grid', gap: 'var(--nt-space-1)', fontSize: 'var(--nt-text-sm)' }}>
          Search invoices
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            style={{ font: 'inherit', padding: 'var(--nt-space-2)', maxWidth: '100%' }}
          />
        </label>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--nt-text-sm)' }}>
          <thead>
            <tr style={{ textAlign: 'start' }}>
              <th scope="col">Invoice</th>
              <th scope="col">Client</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {empty ? (
              <tr>
                <td colSpan={3}>
                  <EmptyState>
                    <EmptyStateIcon>
                      <MagnifyingGlassIcon />
                    </EmptyStateIcon>
                    <EmptyStateTitle level={3}>No invoices match “{query}”</EmptyStateTitle>
                    <EmptyStateDescription>Check the spelling or clear the search.</EmptyStateDescription>
                    <EmptyStateActions>
                      <Button size="sm" variant="outline" tone="neutral" onClick={() => setQuery('')}>
                        Clear search
                      </Button>
                    </EmptyStateActions>
                  </EmptyState>
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.client}</td>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}>{row.amount}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search invoices' }), 'zzz');
    const title = await canvas.findByRole('heading', { level: 3, name: 'No invoices match “zzz”' });
    await expect(title.closest('[aria-live], [role="status"], [role="alert"]')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }));
    await expect(canvas.getAllByRole('row')).toHaveLength(INVOICES.length + 1);
  },
};

function ChartFrame({ children }: { children: ReactNode }) {
  return (
    <figure style={{ margin: 0, display: 'grid', gap: 'var(--nt-space-2)' }}>
      <figcaption style={{ fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' }}>
        Signups, last 7 days
      </figcaption>
      <div
        style={{
          display: 'grid',
          minHeight: 200,
          borderInlineStart: 'var(--nt-border-width) solid var(--nt-border)',
          borderBlockEnd: 'var(--nt-border-width) solid var(--nt-border)',
          backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0 49px, var(--nt-border) 49px 50px)',
        }}
      >
        {children}
      </div>
    </figure>
  );
}

export const Composition: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
        gap: 'var(--nt-space-6)',
        width: 'min(960px, 100%)',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle asChild>
            <h2>Team</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState style={{ '--nt-empty-state-padding-block': 'var(--nt-space-4)' } as CSSProperties}>
            <EmptyStateIcon>
              <UsersIcon />
            </EmptyStateIcon>
            <EmptyStateTitle level={3}>Invite your team</EmptyStateTitle>
            <EmptyStateDescription>Work on projects together.</EmptyStateDescription>
            <EmptyStateActions>
              <Button size="sm">Invite people</Button>
            </EmptyStateActions>
          </EmptyState>
        </CardContent>
      </Card>

      <ChartFrame>
        <EmptyState>
          <EmptyStateIcon>
            <ChartLineIcon />
          </EmptyStateIcon>
          <EmptyStateTitle asChild>
            <p>No signups in this range</p>
          </EmptyStateTitle>
          <EmptyStateDescription>Pick a longer range to see the trend.</EmptyStateDescription>
        </EmptyState>
      </ChartFrame>

      <ul aria-label="Notifications" style={{ listStyle: 'none', margin: 0, padding: 0, ...frame, width: '100%' }}>
        <EmptyState asChild>
          <li>
            <EmptyStateIcon>
              <TrayIcon />
            </EmptyStateIcon>
            <EmptyStateTitle asChild>
              <p>You are all caught up</p>
            </EmptyStateTitle>
            <EmptyStateDescription>New notifications show up here.</EmptyStateDescription>
          </li>
        </EmptyState>
      </ul>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 3, name: 'Invite your team' })).toBeVisible();
    await expect(canvas.queryByRole('heading', { name: 'No signups in this range' })).toBeNull();
    await expect(canvas.getByRole('listitem')).toHaveClass('nt-empty-state');
  },
};

export const DarkMode: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div
      data-nt-mode="dark"
      style={{ background: 'var(--nt-background)', color: 'var(--nt-text)', padding: 'var(--nt-space-6)' }}
    >
      <div style={{ ...frame, marginInline: 'auto' }}>
        <Projects variant="page" />
      </div>
    </div>
  ),
};

export const Responsive: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-6)', padding: 'var(--nt-space-4)' }}>
      {['min(280px, 100%)', 'min(480px, 100%)', '100%'].map((width) => (
        <div key={width} style={{ ...frame, width }}>
          <Projects variant="page" />
        </div>
      ))}
    </div>
  ),
};

export const Customization: Story = {
  render: () => (
    <div style={frame}>
      <EmptyState
        variant="page"
        style={
          {
            '--nt-empty-state-icon-bg': 'var(--nt-primary-soft)',
            '--nt-empty-state-icon-fg': 'var(--nt-primary-text)',
            '--nt-empty-state-icon-radius': 'var(--nt-radius-full)',
            '--nt-empty-state-text-max-width': '32ch',
          } as CSSProperties
        }
      >
        <EmptyStateIcon>
          <TrayIcon />
        </EmptyStateIcon>
        <EmptyStateTitle>Inbox zero</EmptyStateTitle>
        <EmptyStateDescription>
          Round tile, accent colours and a shorter line, through the tokens.
        </EmptyStateDescription>
      </EmptyState>
    </div>
  ),
};

export const EdgeCases: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-4)', width: 'min(480px, 100%)' }}>
      <div style={{ ...frame, width: '100%' }}>
        <EmptyState>
          <EmptyStateTitle level={3}>Title only</EmptyStateTitle>
        </EmptyState>
      </div>
      <div style={{ ...frame, width: '100%' }}>
        <EmptyState>
          <EmptyStateIcon>
            <MagnifyingGlassIcon />
          </EmptyStateIcon>
          <EmptyStateTitle level={3}>
            No results for “supercalifragilisticexpialidocious-and-a-very-long-unbroken-search-query”
          </EmptyStateTitle>
          <EmptyStateDescription>
            A description that runs longer than one line wraps and stays centred, under the maximum line length of the
            empty state.
          </EmptyStateDescription>
          <EmptyStateActions>
            <Button size="sm" variant="outline" tone="neutral">
              Clear every filter and the search query
            </Button>
            <Button size="sm" variant="ghost" tone="neutral">
              Save this search for later
            </Button>
          </EmptyStateActions>
        </EmptyState>
      </div>
      <div style={{ ...frame, width: '100%' }}>
        <EmptyState>
          <EmptyStateIcon>
            {/* A plain SVG with its own width and height is sized to the tile. */}
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="9" />
            </svg>
          </EmptyStateIcon>
          <EmptyStateTitle level={3}>Any SVG</EmptyStateTitle>
        </EmptyState>
      </div>
    </div>
  ),
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section
            key={`${theme}-${mode}`}
            data-nt-theme={theme}
            data-nt-mode={mode}
            aria-label={`${theme} ${mode}`}
            style={{ padding: 'var(--nt-space-4)', background: 'var(--nt-background)', color: 'var(--nt-text)' }}
          >
            <EmptyState>
              <EmptyStateIcon>
                <FolderOpenIcon />
              </EmptyStateIcon>
              <EmptyStateTitle level={3}>
                No projects ({theme} {mode})
              </EmptyStateTitle>
              <EmptyStateDescription>Muted description text on the page background.</EmptyStateDescription>
              <EmptyStateActions>
                <Button size="sm">New project</Button>
              </EmptyStateActions>
            </EmptyState>
          </section>
        )),
      )}
    </div>
  ),
};
