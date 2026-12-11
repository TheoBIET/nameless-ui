import { act, render, screen, within } from '@testing-library/react';
import { createRef, type ComponentProps } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FakeImage } from '../../primitives/__tests__/fake-image.ts';
import { Avatar, AvatarGroup, getInitials } from './avatar.tsx';

let restore: () => void;
beforeEach(() => {
  restore = FakeImage.install();
});
afterEach(() => restore());

describe('getInitials', () => {
  it.each([
    ['Ada Lovelace', 'AL'],
    ['ada', 'A'],
    ['  Grace   Brewster Hopper ', 'GH'],
    ['élodie durand', 'ÉD'],
    ['𝒜lice Smith', '𝒜S'],
    ['', ''],
    ['   ', ''],
  ])('%j → %j', (name, initials) => {
    expect(getInitials(name)).toBe(initials);
  });

  it('does not depend on the default locale, so server and browser agree', () => {
    // In Turkish, "i" upper-cases to "İ": simulate a browser whose default locale is tr.
    const spy = vi.spyOn(String.prototype, 'toLocaleUpperCase').mockImplementation(function (this: string) {
      return this.replaceAll('i', 'İ').toUpperCase();
    });
    try {
      expect(getInitials('ilker inan')).toBe('II');
    } finally {
      spy.mockRestore();
    }
  });
});

describe('Avatar', () => {
  it('renders a span with default size and shape, and merges className', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Avatar ref={ref} alt="Ada Lovelace" className="custom" id="a" />);
    const root = ref.current!;
    expect(root.tagName).toBe('SPAN');
    expect(root).toHaveClass('nt-avatar', 'custom');
    expect(root).toHaveAttribute('id', 'a');
    expect(root).toHaveAttribute('data-size', 'md');
    expect(root).toHaveAttribute('data-shape', 'circle');
    expect(root).not.toHaveAttribute('tabindex');
  });

  it('names the initials fallback after alt instead of spelling the letters', () => {
    render(<Avatar alt="Ada Lovelace" />);
    const fallback = screen.getByRole('img', { name: 'Ada Lovelace' });
    expect(fallback).toHaveClass('nt-avatar-fallback');
    expect(fallback).toHaveTextContent('AL');
  });

  it('hides a decorative fallback and draws a person icon when there is no name', () => {
    const { container } = render(<Avatar />);
    expect(screen.queryByRole('img')).toBeNull();
    const fallback = container.querySelector('.nt-avatar-fallback')!;
    expect(fallback).toHaveAttribute('aria-hidden', 'true');
    expect(fallback.querySelector('svg.nt-avatar-icon')).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders a custom fallback', () => {
    render(<Avatar alt="Design team" fallback={<span data-testid="icon">★</span>} />);
    expect(screen.getByRole('img', { name: 'Design team' })).toContainElement(screen.getByTestId('icon'));
  });

  it('swaps the fallback for the image once it loads, with the alt text', () => {
    const onLoadingStatusChange = vi.fn();
    render(<Avatar src="/ada.jpg" alt="Ada Lovelace" onLoadingStatusChange={onLoadingStatusChange} />);
    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toHaveClass('nt-avatar-fallback');
    act(() => FakeImage.last().load());
    const image = screen.getByRole('img', { name: 'Ada Lovelace' });
    expect(image.tagName).toBe('IMG');
    expect(image).toHaveClass('nt-avatar-image');
    expect(image).toHaveAttribute('src', '/ada.jpg');
    expect(onLoadingStatusChange).toHaveBeenLastCalledWith('loaded');
  });

  it('keeps the initials when the image fails', () => {
    render(<Avatar src="/missing.jpg" alt="Ada Lovelace" />);
    act(() => FakeImage.last().fail());
    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toHaveTextContent('AL');
  });

  it('delays the fallback with delayMs', () => {
    vi.useFakeTimers();
    render(<Avatar src="/ada.jpg" alt="Ada Lovelace" delayMs={500} />);
    expect(screen.queryByRole('img')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toHaveTextContent('AL');
    vi.useRealTimers();
  });

  it('exposes size and shape as data attributes', () => {
    render(<Avatar alt="Acme" size="2xl" shape="square" data-testid="a" />);
    expect(screen.getByTestId('a')).toHaveAttribute('data-size', '2xl');
    expect(screen.getByTestId('a')).toHaveAttribute('data-shape', 'square');
  });

  it('labels the status dot, by default and with statusLabel', () => {
    const { rerender } = render(<Avatar alt="Ada Lovelace" status="online" />);
    const dot = screen.getByRole('img', { name: 'Online' });
    expect(dot).toHaveClass('nt-avatar-status');
    expect(dot).toHaveAttribute('data-status', 'online');

    rerender(<Avatar alt="Ada Lovelace" status="busy" statusLabel="In a meeting" />);
    expect(screen.getByRole('img', { name: 'In a meeting' })).toHaveAttribute('data-status', 'busy');
  });

  it('keeps the status announced when the avatar itself is decorative', () => {
    render(<Avatar status="away" />);
    expect(screen.getByRole('img', { name: 'Away' })).toBeInTheDocument();
  });

  it('renders on the server with the fallback and no image', () => {
    const html = renderToString(<Avatar src="/ada.jpg" alt="Ada Lovelace" status="offline" />);
    expect(html).toContain('nt-avatar-fallback');
    expect(html).toContain('aria-label="Ada Lovelace"');
    expect(html).toContain('>AL<');
    expect(html).toContain('data-status="offline"');
    expect(html).not.toContain('<img');
  });
});

describe('AvatarGroup', () => {
  const PEOPLE = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Edsger Dijkstra'];

  function Team(props: Partial<ComponentProps<typeof AvatarGroup>>) {
    return (
      <AvatarGroup aria-label="Project members" {...props}>
        {PEOPLE.map((name) => (
          <Avatar key={name} alt={name} />
        ))}
      </AvatarGroup>
    );
  }

  it('is a named group that shows every avatar without max', () => {
    render(<Team />);
    const group = screen.getByRole('group', { name: 'Project members' });
    expect(group).toHaveClass('nt-avatar-group');
    expect(within(group).getAllByRole('img')).toHaveLength(5);
    expect(group.querySelector('.nt-avatar-count')).toBeNull();
  });

  it('shows max avatars and a labelled "+N" count for the rest', () => {
    render(<Team max={3} />);
    const group = screen.getByRole('group');
    expect(group.querySelectorAll('.nt-avatar-fallback')).toHaveLength(3);
    const count = within(group).getByRole('img', { name: '2 more' });
    expect(count).toHaveTextContent('+2');
    expect(count).toHaveClass('nt-avatar', 'nt-avatar-count');
  });

  it('counts from total when only some avatars are rendered', () => {
    render(<Team max={4} total={128} />);
    expect(screen.getByRole('img', { name: '124 more' })).toHaveTextContent('99+');
  });

  it('localises the count label', () => {
    render(<Team max={2} countLabel={(n) => `${n} autres membres`} />);
    expect(screen.getByRole('img', { name: '3 autres membres' })).toBeInTheDocument();
  });

  it('gives its size and shape to the avatars, unless an avatar sets its own', () => {
    render(
      <AvatarGroup size="sm" shape="square" max={1} total={3}>
        <Avatar alt="Ada" data-testid="inherit" />
        <Avatar alt="Grace" size="lg" shape="circle" data-testid="own" />
      </AvatarGroup>,
    );
    expect(screen.getByTestId('inherit')).toHaveAttribute('data-size', 'sm');
    expect(screen.getByTestId('inherit')).toHaveAttribute('data-shape', 'square');
    expect(screen.queryByTestId('own')).toBeNull();
    const count = screen.getByRole('img', { name: '2 more' });
    expect(count).toHaveAttribute('data-size', 'sm');
    expect(count).toHaveAttribute('data-shape', 'square');
  });

  it('forwards the ref and ignores non-element children', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <AvatarGroup ref={ref} max={1}>
        {null}
        {false}
        <Avatar alt="Ada" />
        <Avatar alt="Grace" />
      </AvatarGroup>,
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByRole('img', { name: '1 more' })).toBeInTheDocument();
  });

  it('renders on the server', () => {
    const html = renderToString(<Team max={2} />);
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="3 more"');
    expect(html).toContain('+3');
  });
});
