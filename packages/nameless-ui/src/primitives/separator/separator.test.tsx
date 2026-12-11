import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Separator } from './separator.tsx';

describe('Separator primitive', () => {
  it('is decorative by default: role none, no aria-orientation', () => {
    const { container } = render(<Separator />);
    const node = container.firstElementChild;
    expect(node).toHaveAttribute('role', 'none');
    expect(node).toHaveAttribute('data-orientation', 'horizontal');
    expect(node).not.toHaveAttribute('aria-orientation');
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it('exposes role separator when not decorative', () => {
    render(<Separator decorative={false} />);
    const separator = screen.getByRole('separator');
    expect(separator).toHaveAttribute('data-orientation', 'horizontal');
    expect(separator).not.toHaveAttribute('aria-orientation');
  });

  it('sets aria-orientation for a non-decorative vertical separator only', () => {
    const { rerender } = render(<Separator decorative={false} orientation="vertical" />);
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
    expect(screen.getByRole('separator')).toHaveAttribute('data-orientation', 'vertical');
    rerender(<Separator orientation="vertical" />);
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it('supports asChild, props and the ref', () => {
    const ref = createRef<HTMLHRElement>();
    render(
      <Separator asChild decorative={false} ref={ref as never} id="s">
        <hr />
      </Separator>,
    );
    const hr = screen.getByRole('separator');
    expect(hr.tagName).toBe('HR');
    expect(hr).toHaveAttribute('id', 's');
    expect(ref.current).toBe(hr);
  });

  it('renders on the server', () => {
    const html = renderToString(<Separator decorative={false} orientation="vertical" />);
    expect(html).toContain('role="separator"');
    expect(html).toContain('aria-orientation="vertical"');
  });
});
