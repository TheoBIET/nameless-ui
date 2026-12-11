import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Badge } from './badge.tsx';

describe('Badge', () => {
  it('renders a plain, non-interactive span with defaults', () => {
    render(<Badge>Active</Badge>);
    const badge = screen.getByText('Active');
    expect(badge.tagName).toBe('SPAN');
    expect(badge).toHaveClass('nl-badge');
    expect(badge).toHaveAttribute('data-variant', 'soft');
    expect(badge).toHaveAttribute('data-tone', 'neutral');
    expect(badge).toHaveAttribute('data-size', 'md');
    expect(badge).not.toHaveAttribute('role');
    expect(badge).not.toHaveAttribute('tabindex');
    expect(badge).not.toHaveAttribute('data-dot');
  });

  it('exposes variant, tone and size as data attributes and merges className', () => {
    render(
      <Badge variant="solid" tone="danger" size="sm" className="custom">
        Failed
      </Badge>,
    );
    const badge = screen.getByText('Failed');
    expect(badge).toHaveAttribute('data-variant', 'solid');
    expect(badge).toHaveAttribute('data-tone', 'danger');
    expect(badge).toHaveAttribute('data-size', 'sm');
    expect(badge).toHaveClass('nl-badge', 'custom');
  });

  it('renders a decorative dot hidden from assistive technology', () => {
    const { container } = render(<Badge dot>Online</Badge>);
    const dot = container.querySelector('.nl-badge-dot');
    expect(dot).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Online')).toHaveAttribute('data-dot');
    expect(screen.getByText('Online').textContent).toBe('Online');
  });

  it('passes native attributes through', () => {
    render(
      <Badge aria-label="3 unread" title="Unread" id="b">
        3
      </Badge>,
    );
    expect(screen.getByLabelText('3 unread')).toHaveAttribute('id', 'b');
  });

  it('renders as its child with asChild', () => {
    render(
      <Badge asChild tone="info">
        <strong>Beta</strong>
      </Badge>,
    );
    const badge = screen.getByText('Beta');
    expect(badge.tagName).toBe('STRONG');
    expect(badge).toHaveClass('nl-badge');
    expect(badge).toHaveAttribute('data-tone', 'info');
  });

  it('forwards the ref to the DOM node', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Badge ref={ref}>Ref</Badge>);
    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
  });

  it('renders on the server', () => {
    const html = renderToString(
      <Badge tone="success" dot>
        Active
      </Badge>,
    );
    expect(html).toContain('nl-badge');
    expect(html).toContain('data-tone="success"');
    expect(html).toContain('nl-badge-dot');
  });
});
