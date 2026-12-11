import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { EmptyStateTitleLevel } from './empty-state.tsx';
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
} from './empty-state.tsx';

function Example(props: Parameters<typeof EmptyState>[0]) {
  return (
    <EmptyState data-testid="root" {...props}>
      <EmptyStateIcon data-testid="icon">
        <svg viewBox="0 0 24 24" />
      </EmptyStateIcon>
      <EmptyStateTitle>No projects yet</EmptyStateTitle>
      <EmptyStateDescription>Projects group your tasks and files.</EmptyStateDescription>
      <EmptyStateActions data-testid="actions">
        <button type="button">New project</button>
        <button type="button">Import</button>
      </EmptyStateActions>
    </EmptyState>
  );
}

describe('EmptyState', () => {
  it('renders each part as its element with its class', () => {
    render(<Example />);
    const root = screen.getByTestId('root');
    expect(root.tagName).toBe('DIV');
    expect(root).toHaveClass('nt-empty-state');
    expect(screen.getByTestId('icon').tagName).toBe('DIV');
    expect(screen.getByTestId('icon')).toHaveClass('nt-empty-state-icon');
    expect(screen.getByRole('heading', { level: 2, name: 'No projects yet' })).toHaveClass('nt-empty-state-title');
    const description = screen.getByText('Projects group your tasks and files.');
    expect(description.tagName).toBe('P');
    expect(description).toHaveClass('nt-empty-state-description');
    expect(screen.getByTestId('actions')).toHaveClass('nt-empty-state-actions');
  });

  it('defaults to the inline variant and exposes it as a data attribute', () => {
    const { rerender } = render(<Example />);
    expect(screen.getByTestId('root')).toHaveAttribute('data-variant', 'inline');
    rerender(<Example variant="page" />);
    expect(screen.getByTestId('root')).toHaveAttribute('data-variant', 'page');
  });

  it('has no role, no live region and is not focusable', () => {
    render(<Example />);
    const root = screen.getByTestId('root');
    expect(root).not.toHaveAttribute('role');
    expect(root).not.toHaveAttribute('aria-live');
    expect(root).not.toHaveAttribute('tabindex');
    expect(root.querySelector('[role="status"], [role="alert"], [aria-live]')).toBeNull();
  });

  it('hides the icon tile from assistive technology', () => {
    render(<Example />);
    expect(screen.getByTestId('icon')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it.each([1, 2, 3, 4, 5, 6] as const)('renders the title as an h%i with level', (level) => {
    render(<EmptyStateTitle level={level}>Empty</EmptyStateTitle>);
    expect(screen.getByRole('heading', { level, name: 'Empty' }).tagName).toBe(`H${level}`);
  });

  it('falls back to an h2 for a level outside 1-6', () => {
    render(<EmptyStateTitle level={9 as EmptyStateTitleLevel}>Empty</EmptyStateTitle>);
    expect(screen.getByRole('heading', { level: 2, name: 'Empty' })).toHaveClass('nt-empty-state-title');
  });

  it('renders the title as a paragraph with asChild, out of the outline', () => {
    render(
      <EmptyStateTitle asChild>
        <p>No data for this range</p>
      </EmptyStateTitle>,
    );
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.getByText('No data for this range').tagName).toBe('P');
    expect(screen.getByText('No data for this range')).toHaveClass('nt-empty-state-title');
  });

  it('merges className and passes native attributes through', () => {
    render(
      <EmptyState className="custom" id="empty" aria-labelledby="empty-title">
        <EmptyStateTitle id="empty-title" className="title">
          Nothing here
        </EmptyStateTitle>
      </EmptyState>,
    );
    const title = screen.getByRole('heading', { name: 'Nothing here' });
    expect(title).toHaveClass('nt-empty-state-title', 'title');
    expect(title.parentElement).toHaveClass('nt-empty-state', 'custom');
    expect(title.parentElement).toHaveAttribute('id', 'empty');
  });

  it('lets the consumer override aria-hidden on the icon', () => {
    render(
      <EmptyStateIcon data-testid="icon" aria-hidden={false}>
        <svg role="img" aria-label="Inbox" />
      </EmptyStateIcon>,
    );
    expect(screen.getByTestId('icon')).toHaveAttribute('aria-hidden', 'false');
    expect(screen.getByRole('img', { name: 'Inbox' })).toBeInTheDocument();
  });

  it('renders every part as its child with asChild', () => {
    render(
      <EmptyState asChild variant="page">
        <section aria-labelledby="t">
          <EmptyStateIcon asChild>
            <span data-testid="icon" />
          </EmptyStateIcon>
          <EmptyStateTitle asChild>
            <h1 id="t">No messages</h1>
          </EmptyStateTitle>
          <EmptyStateDescription asChild>
            <div>Your inbox is clear.</div>
          </EmptyStateDescription>
          <EmptyStateActions asChild>
            <footer>Actions</footer>
          </EmptyStateActions>
        </section>
      </EmptyState>,
    );
    const region = screen.getByRole('region', { name: 'No messages' });
    expect(region).toHaveClass('nt-empty-state');
    expect(region).toHaveAttribute('data-variant', 'page');
    expect(screen.getByTestId('icon').tagName).toBe('SPAN');
    expect(screen.getByTestId('icon')).toHaveClass('nt-empty-state-icon');
    expect(screen.getByTestId('icon')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('nt-empty-state-title');
    expect(screen.getByText('Your inbox is clear.').tagName).toBe('DIV');
    expect(screen.getByText('Your inbox is clear.')).toHaveClass('nt-empty-state-description');
    expect(screen.getByText('Actions').tagName).toBe('FOOTER');
    expect(screen.getByText('Actions')).toHaveClass('nt-empty-state-actions');
  });

  it('forwards refs to the DOM nodes', () => {
    const refs = {
      root: createRef<HTMLDivElement>(),
      icon: createRef<HTMLDivElement>(),
      title: createRef<HTMLHeadingElement>(),
      description: createRef<HTMLParagraphElement>(),
      actions: createRef<HTMLDivElement>(),
    };
    render(
      <EmptyState ref={refs.root}>
        <EmptyStateIcon ref={refs.icon} />
        <EmptyStateTitle ref={refs.title}>A</EmptyStateTitle>
        <EmptyStateDescription ref={refs.description}>B</EmptyStateDescription>
        <EmptyStateActions ref={refs.actions}>C</EmptyStateActions>
      </EmptyState>,
    );
    expect(refs.root.current).toBeInstanceOf(HTMLDivElement);
    expect(refs.icon.current).toBeInstanceOf(HTMLDivElement);
    expect(refs.title.current).toBeInstanceOf(HTMLHeadingElement);
    expect(refs.description.current).toBeInstanceOf(HTMLParagraphElement);
    expect(refs.actions.current).toBeInstanceOf(HTMLDivElement);
  });

  it('keeps the actions as tab stops in order', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'New project' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Import' })).toHaveFocus();
  });

  it('renders on the server', () => {
    const html = renderToString(<Example variant="page" />);
    expect(html).toContain('class="nt-empty-state"');
    expect(html).toContain('data-variant="page"');
    expect(html).toMatch(/<div aria-hidden="true"[^>]*class="nt-empty-state-icon">/);
    expect(html).toContain('<h2 class="nt-empty-state-title">No projects yet</h2>');
  });

  it('stays server-safe: no "use client" directive', () => {
    const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'empty-state.tsx'), 'utf8');
    expect(source).not.toMatch(/^\s*['"]use client['"]/);
  });
});
