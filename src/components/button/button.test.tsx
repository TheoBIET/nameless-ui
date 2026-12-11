import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Portal } from '../../primitives/portal/portal.tsx';
import { ANNOUNCER_ATTRIBUTE, announce, clearAnnouncer, mountAnnouncer } from '../../utils/announce.ts';
import { Button } from './button.tsx';

describe('Button', () => {
  it('renders a native button that does not submit by default', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('nt-button');
    expect(button).toHaveAttribute('data-variant', 'solid');
    expect(button).toHaveAttribute('data-tone', 'primary');
    expect(button).toHaveAttribute('data-size', 'md');
  });

  it('exposes variant, tone and size as data attributes and merges className', () => {
    render(
      <Button variant="outline" tone="danger" size="lg" className="custom">
        Delete
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-variant', 'outline');
    expect(button).toHaveAttribute('data-tone', 'danger');
    expect(button).toHaveAttribute('data-size', 'lg');
    expect(button).toHaveClass('nt-button', 'custom');
  });

  it('activates with click, Enter and Space', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={onClick}>Go</Button>);
    await user.click(screen.getByRole('button'));
    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('is natively disabled and skipped by Tab', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Button disabled onClick={onClick}>
        Go
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('data-disabled');
    await user.tab();
    expect(button).not.toHaveFocus();
  });

  it('stays focusable when disabled with focusableWhenDisabled', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Button disabled focusableWhenDisabled onClick={onClick}>
        Go
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps focus and name while loading and ignores activation', async () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    const user = userEvent.setup();
    render(
      <form onSubmit={(event) => onSubmit(event.nativeEvent)}>
        <Button type="submit" loading onClick={onClick}>
          Saving
        </Button>
      </form>,
    );
    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('data-loading');
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('hides decorative icons from assistive technology', () => {
    render(<Button startIcon={<svg data-testid="icon" />}>Add</Button>);
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders as its child with asChild', async () => {
    const user = userEvent.setup();
    render(
      <Button asChild variant="outline" startIcon={<svg />}>
        <a href="/docs">Docs</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveClass('nt-button');
    expect(link).toHaveAttribute('data-variant', 'outline');
    expect(link).not.toHaveAttribute('type');
    await user.tab();
    expect(link).toHaveFocus();
  });

  it('forwards the ref to the DOM node', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Ref</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('renders on the server', () => {
    const html = renderToString(<Button loading>Save</Button>);
    expect(html).toContain('nt-button');
    expect(html).toContain('aria-busy="true"');
  });
});

describe('Button loading announcements', () => {
  const assertive = () => document.querySelector(`[${ANNOUNCER_ATTRIBUTE}] [aria-live="assertive"]`)?.textContent ?? '';
  // Long enough for the first-message delay, the clear-to-set gap and one interval.
  const settle = () => act(() => vi.advanceTimersByTimeAsync(1500));

  // A fresh announcer per test: timers created under fake timers do not survive the switch back to real ones.
  beforeEach(() => {
    for (const container of document.querySelectorAll(`[${ANNOUNCER_ATTRIBUTE}]`)) container.remove();
  });

  afterEach(() => {
    clearAnnouncer();
    vi.useRealTimers();
  });

  it('announces loadingLabel when loading starts on the focused button, then its name when it ends', async () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <Button loadingLabel="Saving" startIcon={<svg />}>
        Save
      </Button>,
    );
    screen.getByRole('button').focus();
    rerender(
      <Button loading loadingLabel="Saving" startIcon={<svg />}>
        Save
      </Button>,
    );
    await settle();
    expect(assertive()).toBe('Saving');
    rerender(
      <Button loadingLabel="Saving" startIcon={<svg />}>
        Save
      </Button>,
    );
    await settle();
    expect(assertive()).toBe('Save');
  });

  it('says "Loading" by default and uses aria-label for the name', async () => {
    vi.useFakeTimers();
    const { rerender } = render(<Button aria-label="Send message">→</Button>);
    screen.getByRole('button').focus();
    rerender(
      <Button aria-label="Send message" loading>
        →
      </Button>,
    );
    await settle();
    expect(assertive()).toBe('Loading');
    rerender(<Button aria-label="Send message">→</Button>);
    await settle();
    expect(assertive()).toBe('Send message');
  });

  it('coalesces a load that ends before its start was spoken into the name alone', async () => {
    vi.useFakeTimers();
    mountAnnouncer();
    await settle();
    const spoken: string[] = [];
    const region = document.querySelector(`[${ANNOUNCER_ATTRIBUTE}] [aria-live="assertive"]`)!;
    const observer = new MutationObserver(() => region.textContent && spoken.push(region.textContent));
    observer.observe(region, { childList: true, subtree: true, characterData: true });
    // Another assertive message holds the region for the interval: both loading messages wait in the queue.
    announce('Draft restored', { politeness: 'assertive' });
    const { rerender } = render(<Button>Save</Button>);
    screen.getByRole('button').focus();
    rerender(<Button loading>Save</Button>);
    rerender(<Button>Save</Button>);
    await settle();
    observer.disconnect();
    expect(spoken).toEqual(['Draft restored', 'Save']);
  });

  it('says only the name for a short load while the region is idle', async () => {
    vi.useFakeTimers();
    mountAnnouncer();
    await settle();
    const spoken: string[] = [];
    const region = document.querySelector(`[${ANNOUNCER_ATTRIBUTE}] [aria-live="assertive"]`)!;
    const observer = new MutationObserver(() => region.textContent && spoken.push(region.textContent));
    observer.observe(region, { childList: true, subtree: true, characterData: true });
    const { rerender } = render(<Button>Save</Button>);
    screen.getByRole('button').focus();
    rerender(<Button loading>Save</Button>);
    // "Loading" left the queue at once and waits for its set: a 20 ms load replaces it there.
    await act(() => vi.advanceTimersByTimeAsync(20));
    rerender(<Button>Save</Button>);
    await settle();
    observer.disconnect();
    expect(spoken).toEqual(['Save']);
  });

  it('names the button from aria-labelledby before aria-label, as the accessible name computation does', async () => {
    vi.useFakeTimers();
    const view = (loading: boolean) => (
      <>
        <span id="send-label">Send to the team</span>
        <Button aria-labelledby="send-label" aria-label="Send" loading={loading}>
          →
        </Button>
      </>
    );
    const { rerender } = render(view(false));
    expect(screen.getByRole('button', { name: 'Send to the team' })).toBeInTheDocument();
    screen.getByRole('button').focus();
    rerender(view(true));
    await settle();
    rerender(view(false));
    await settle();
    expect(assertive()).toBe('Send to the team');
  });

  it('falls back to aria-label when aria-labelledby points at nothing', async () => {
    vi.useFakeTimers();
    const view = (loading: boolean) => (
      <Button aria-labelledby="missing" aria-label="Send" loading={loading}>
        →
      </Button>
    );
    const { rerender } = render(view(false));
    screen.getByRole('button').focus();
    rerender(view(true));
    await settle();
    rerender(view(false));
    await settle();
    expect(assertive()).toBe('Send');
  });

  it('stays silent when the button does not have focus, and on mount', async () => {
    vi.useFakeTimers();
    const { rerender } = render(<Button loading>Save</Button>);
    await settle();
    rerender(<Button>Save</Button>);
    rerender(<Button loading>Save</Button>);
    await settle();
    expect(assertive()).toBe('');
  });

  it('announces from inside a portal and a theme scope', async () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <Portal>
        <div data-nt-scope="">
          <Button>Pay</Button>
        </div>
      </Portal>,
    );
    await act(() => vi.advanceTimersByTimeAsync(0));
    screen.getByRole('button').focus();
    rerender(
      <Portal>
        <div data-nt-scope="">
          <Button loading>Pay</Button>
        </div>
      </Portal>,
    );
    await settle();
    expect(assertive()).toBe('Loading');
    expect(document.querySelector(`[data-nt-scope] [${ANNOUNCER_ATTRIBUTE}]`)).toBeNull();
  });

  it('still forwards the ref and composes it with asChild', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} asChild>
        <a href="/x">Go</a>
      </Button>,
    );
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
  });
});
