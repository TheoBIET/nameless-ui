import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { IconButton } from './icon-button.tsx';

const Icon = () => <svg data-testid="icon" aria-hidden="true" />;

describe('IconButton', () => {
  it('is a button named by aria-label', () => {
    render(
      <IconButton aria-label="Close">
        <Icon />
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('nt-button', 'nt-icon-button');
    expect(button).toHaveAttribute('data-icon-only');
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('can be named by aria-labelledby', () => {
    render(
      <>
        <span id="name">Settings</span>
        <IconButton aria-labelledby="name">
          <Icon />
        </IconButton>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
  });

  it('requires an accessible name in the types', () => {
    // @ts-expect-error neither aria-label nor aria-labelledby
    const unnamed = <IconButton>x</IconButton>;
    expect(unnamed).toBeTruthy();
  });

  it('exposes variant, tone and size and merges className', () => {
    render(
      <IconButton aria-label="Delete" variant="outline" tone="danger" size="lg" className="custom">
        <Icon />
      </IconButton>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-variant', 'outline');
    expect(button).toHaveAttribute('data-tone', 'danger');
    expect(button).toHaveAttribute('data-size', 'lg');
    expect(button).toHaveClass('custom');
  });

  it('activates with click and keyboard, and not when disabled', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <IconButton aria-label="Go" onClick={onClick}>
        <Icon />
      </IconButton>,
    );
    await user.click(screen.getByRole('button'));
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(2);
    rerender(
      <IconButton aria-label="Go" onClick={onClick} disabled>
        <Icon />
      </IconButton>,
    );
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('keeps its name and focus while loading', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <IconButton aria-label="Saving" loading onClick={onClick}>
        <Icon />
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders as a link with asChild', () => {
    render(
      <IconButton asChild aria-label="Home">
        <a href="/">
          <Icon />
        </a>
      </IconButton>,
    );
    const link = screen.getByRole('link', { name: 'Home' });
    expect(link).toHaveAttribute('data-icon-only');
  });

  it('forwards the ref to the DOM node', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <IconButton aria-label="Ref" ref={ref}>
        <Icon />
      </IconButton>,
    );
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('renders on the server', () => {
    const html = renderToString(
      <IconButton aria-label="Close">
        <Icon />
      </IconButton>,
    );
    expect(html).toContain('nt-icon-button');
    expect(html).toContain('aria-label="Close"');
    expect(html).toContain('data-icon-only');
  });
});
