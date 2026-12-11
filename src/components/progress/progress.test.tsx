import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Progress } from './progress.tsx';

describe('Progress', () => {
  it('renders a named determinate progressbar with value attributes', () => {
    render(<Progress aria-label="Upload" value={42} className="custom" />);
    const bar = screen.getByRole('progressbar', { name: 'Upload' });
    expect(bar).toHaveClass('nt-progress', 'custom');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuenow', '42');
    expect(bar).toHaveAttribute('aria-valuetext', '42%');
    expect(bar).toHaveAttribute('data-state', 'loading');
    expect(bar).toHaveAttribute('data-value', '42');
    expect(bar).toHaveAttribute('data-max', '100');
    expect(bar).toHaveAttribute('data-size', 'md');
    expect(bar).toHaveAttribute('data-tone', 'primary');
    const indicator = bar.querySelector('.nt-progress-indicator') as HTMLElement;
    expect(indicator.style.inlineSize).toBe('42%');
  });

  it('is indeterminate without a value', () => {
    for (const value of [undefined, null, Number.NaN, Number.POSITIVE_INFINITY]) {
      const { unmount } = render(<Progress aria-label="Sync" value={value} />);
      const bar = screen.getByRole('progressbar', { name: 'Sync' });
      expect(bar).toHaveAttribute('data-state', 'indeterminate');
      expect(bar).not.toHaveAttribute('aria-valuenow');
      expect(bar).not.toHaveAttribute('aria-valuetext');
      expect(bar).not.toHaveAttribute('data-value');
      expect(bar).toHaveAttribute('aria-valuemax', '100');
      expect((bar.firstElementChild as HTMLElement).style.inlineSize).toBe('');
      unmount();
    }
  });

  it('reports complete at max and scales to a custom max', () => {
    const { rerender } = render(<Progress aria-label="Steps" value={3} max={3} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('data-state', 'complete');
    expect(bar).toHaveAttribute('aria-valuemax', '3');
    expect(bar).toHaveAttribute('aria-valuetext', '100%');
    rerender(<Progress aria-label="Steps" value={1} max={3} />);
    expect(bar).toHaveAttribute('aria-valuetext', '33%');
    expect((bar.firstElementChild as HTMLElement).style.inlineSize).toMatch(/^33\.33/);
  });

  it('clamps the value and falls back to 100 for an invalid max', () => {
    const { rerender } = render(<Progress aria-label="Clamp" value={250} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '100');
    expect(bar).toHaveAttribute('data-state', 'complete');
    rerender(<Progress aria-label="Clamp" value={-5} />);
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(bar).toHaveAttribute('data-state', 'loading');
    for (const max of [0, -1, Number.NaN]) {
      rerender(<Progress aria-label="Clamp" value={50} max={max} />);
      expect(bar).toHaveAttribute('aria-valuemax', '100');
      expect(bar).toHaveAttribute('aria-valuenow', '50');
    }
  });

  it('uses getValueLabel for aria-valuetext', () => {
    render(
      <Progress aria-label="Files" value={2} max={5} getValueLabel={(value, max) => `${value} of ${max} files`} />,
    );
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '2 of 5 files');
  });

  it('takes its name from a visible label and keeps native props', () => {
    render(
      <>
        <span id="label">Installing</span>
        <Progress aria-labelledby="label" value={10} size="lg" tone="success" id="bar" data-testid="bar" />
      </>,
    );
    const bar = screen.getByRole('progressbar', { name: 'Installing' });
    expect(bar).toHaveAttribute('id', 'bar');
    expect(bar).toHaveAttribute('data-size', 'lg');
    expect(bar).toHaveAttribute('data-tone', 'success');
  });

  it('is not focusable', () => {
    render(<Progress aria-label="Upload" value={5} />);
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('tabindex');
  });

  it('forwards ref to the progressbar', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Progress ref={ref} aria-label="Upload" />);
    expect(ref.current).toBe(screen.getByRole('progressbar'));
  });

  it('renders on the server', () => {
    const html = renderToString(<Progress aria-label="Upload" value={30} />);
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-valuenow="30"');
    expect(html).toContain('inline-size:30%');
  });
});
