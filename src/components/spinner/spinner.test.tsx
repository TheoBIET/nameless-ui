import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Spinner } from './spinner.tsx';

describe('Spinner', () => {
  it('is a status region with a visually hidden default label', () => {
    render(<Spinner className="custom" />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Loading');
    expect(status).toHaveClass('nt-spinner', 'custom');
    expect(status).toHaveAttribute('data-size', 'md');
    expect(status).not.toHaveAttribute('aria-hidden');
    expect(status.querySelector('.nt-spinner-ring')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Loading')).toHaveStyle({ position: 'absolute', width: '1px', height: '1px' });
  });

  it('takes a custom label and size', () => {
    render(<Spinner label="Loading results" size="lg" />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Loading results');
    expect(status).toHaveAttribute('data-size', 'lg');
  });

  it('is decorative with a null label', () => {
    const { container } = render(
      <p>
        <Spinner label={null} /> Saving…
      </p>,
    );
    expect(screen.queryByRole('status')).toBeNull();
    const spinner = container.querySelector('.nt-spinner');
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(spinner).not.toHaveAttribute('role');
    expect(spinner).toHaveTextContent('');
  });

  it('is not focusable and spreads native props', () => {
    render(<Spinner id="spin" data-testid="spin" title="Busy" />);
    const status = screen.getByRole('status');
    expect(status).not.toHaveAttribute('tabindex');
    expect(status).toHaveAttribute('id', 'spin');
    expect(status).toHaveAttribute('title', 'Busy');
  });

  it('forwards ref to the root span', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Spinner ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('status'));
  });

  it('renders on the server', () => {
    const html = renderToString(<Spinner label="Loading orders" />);
    expect(html).toContain('role="status"');
    expect(html).toContain('Loading orders');
  });
});
