import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Separator } from './separator.tsx';

describe('Separator', () => {
  it('is decorative by default and styled', () => {
    const { container } = render(<Separator className="custom" />);
    const node = container.firstElementChild;
    expect(node).toHaveClass('nt-separator', 'custom');
    expect(node).toHaveAttribute('role', 'none');
    expect(node).toHaveAttribute('data-orientation', 'horizontal');
    expect(node).not.toHaveAttribute('data-labelled');
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it('exposes role separator and aria-orientation when not decorative', () => {
    render(<Separator decorative={false} orientation="vertical" />);
    const separator = screen.getByRole('separator');
    expect(separator).toHaveAttribute('aria-orientation', 'vertical');
    expect(separator).toHaveAttribute('data-orientation', 'vertical');
  });

  it('renders the label as visible text between decorative lines', () => {
    const { container } = render(<Separator label="or" />);
    const node = container.firstElementChild;
    expect(node).toHaveAttribute('data-labelled');
    expect(node).toHaveAttribute('role', 'none');
    expect(screen.getByText('or')).toHaveClass('nt-separator-label');
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it('keeps a labelled separator out of the separator role even when decorative is false', () => {
    render(<Separator label="Today" decorative={false} />);
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
    expect(screen.getByText('Today')).toBeVisible();
  });

  it('forwards the ref to the DOM node', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Separator ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('renders on the server', () => {
    const html = renderToString(<Separator label="or" orientation="vertical" />);
    expect(html).toContain('nt-separator');
    expect(html).toContain('data-labelled');
    expect(html).toContain('role="none"');
  });
});
