import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Link } from './link.tsx';

/** Stands in for a router's link component: renders an `<a>` and forwards everything. */
function RouterLink({ to, ...props }: ComponentProps<'a'> & { to: string }) {
  return <a href={to} data-router="" {...props} />;
}

describe('Link', () => {
  it('renders a native, underlined primary link', () => {
    render(<Link href="/docs">Docs</Link>);
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/docs');
    expect(link).toHaveClass('nt-link');
    expect(link).toHaveAttribute('data-tone', 'primary');
    expect(link).toHaveAttribute('data-underline', 'always');
    expect(link).not.toHaveAttribute('data-external');
    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('rel');
  });

  it('exposes tone and underline and merges className', () => {
    render(
      <Link href="/" tone="neutral" underline="hover" className="custom">
        Home
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Home' });
    expect(link).toHaveAttribute('data-tone', 'neutral');
    expect(link).toHaveAttribute('data-underline', 'hover');
    expect(link).toHaveClass('nt-link', 'custom');
  });

  it('opens an external link in a new tab and says so', () => {
    const { container } = render(
      <Link href="https://example.com" external>
        Example
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Example (opens in a new tab)' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute('data-external', '');
    const icon = container.querySelector('.nt-link-external');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon?.textContent).toBe('\u2060');
    expect(icon?.querySelector('svg')).toHaveAttribute('focusable', 'false');
  });

  it('keeps a given target and rel on an external link, and translates the hint', () => {
    render(
      <Link href="https://example.com" external target="docs" rel="me" externalLabel="(nouvel onglet)">
        Exemple
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Exemple (nouvel onglet)' });
    expect(link).toHaveAttribute('target', 'docs');
    expect(link).toHaveAttribute('rel', 'me');
  });

  it('renders a router link with asChild', () => {
    render(
      <Link asChild tone="inherit">
        <RouterLink to="/settings">Settings</RouterLink>
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Settings' });
    expect(link).toHaveAttribute('href', '/settings');
    expect(link).toHaveAttribute('data-router', '');
    expect(link).toHaveClass('nt-link');
    expect(link).toHaveAttribute('data-tone', 'inherit');
  });

  it('puts the external hint and icon inside the child with asChild', () => {
    render(
      <Link asChild external>
        <RouterLink to="https://example.com">Partner</RouterLink>
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Partner (opens in a new tab)' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.querySelector('.nt-link-external-icon')).not.toBeNull();
  });

  it('is reachable with Tab and follows with Enter', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <Link href="/next" onClick={onClick}>
        Next
      </Link>,
    );
    await user.tab();
    expect(screen.getByRole('link', { name: 'Next' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('passes aria-current through', () => {
    render(
      <Link href="/" aria-current="page">
        Home
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  });

  it('forwards the ref to the anchor', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <Link href="/" ref={ref}>
        Ref
      </Link>,
    );
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
  });

  it('renders on the server', () => {
    const html = renderToString(
      <Link href="https://example.com" external>
        Example
      </Link>,
    );
    expect(html).toContain('class="nt-link"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('(opens in a new tab)');
    expect(html).toContain('nt-link-external-icon');
  });
});
