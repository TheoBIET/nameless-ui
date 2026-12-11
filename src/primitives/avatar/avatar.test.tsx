import { act, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FakeImage } from '../__tests__/fake-image.ts';
import { AvatarFallback, AvatarImage, AvatarRoot, type ImageLoadingStatus } from './avatar.tsx';

let restore: () => void;
beforeEach(() => {
  restore = FakeImage.install();
});
afterEach(() => {
  restore();
  vi.useRealTimers();
});

function Basic({
  src = '/ada.jpg',
  delayMs,
  onLoadingStatusChange,
}: {
  src?: string | undefined;
  delayMs?: number;
  onLoadingStatusChange?: (status: ImageLoadingStatus) => void;
}) {
  return (
    <AvatarRoot data-testid="root">
      <AvatarImage src={src} alt="Ada Lovelace" onLoadingStatusChange={onLoadingStatusChange} />
      <AvatarFallback delayMs={delayMs}>AL</AvatarFallback>
    </AvatarRoot>
  );
}

describe('AvatarPrimitive', () => {
  it('shows the fallback while loading, then the image once loaded', () => {
    const onLoadingStatusChange = vi.fn();
    render(<Basic onLoadingStatusChange={onLoadingStatusChange} />);
    expect(screen.getByText('AL')).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByTestId('root')).toHaveAttribute('data-state', 'loading');

    act(() => FakeImage.last().load());

    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toHaveAttribute('src', '/ada.jpg');
    expect(screen.queryByText('AL')).toBeNull();
    expect(screen.getByTestId('root')).toHaveAttribute('data-state', 'loaded');
    expect(onLoadingStatusChange.mock.calls).toEqual([['loading'], ['loaded']]);
  });

  it('keeps the fallback when the image fails, and never renders a broken image', () => {
    const onLoadingStatusChange = vi.fn();
    render(<Basic onLoadingStatusChange={onLoadingStatusChange} />);
    act(() => FakeImage.last().fail());
    expect(screen.getByText('AL')).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByTestId('root')).toHaveAttribute('data-state', 'error');
    expect(onLoadingStatusChange).toHaveBeenLastCalledWith('error');
  });

  it('reports an error without requesting anything when there is no src', () => {
    render(
      <AvatarRoot data-testid="root">
        <AvatarImage alt="Ada Lovelace" />
        <AvatarFallback>AL</AvatarFallback>
      </AvatarRoot>,
    );
    expect(FakeImage.instances).toHaveLength(0);
    expect(screen.getByTestId('root')).toHaveAttribute('data-state', 'error');
    expect(screen.getByText('AL')).toBeInTheDocument();
  });

  it('shows a cached image in the first commit, without a fallback flash', () => {
    FakeImage.cached.add('/ada.jpg');
    render(<Basic />);
    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toBeInTheDocument();
    expect(screen.queryByText('AL')).toBeNull();
  });

  it('settles a complete image without a width through decode()', async () => {
    FakeImage.cachedWithoutWidth.set('/broken.jpg', false);
    FakeImage.cachedWithoutWidth.set('/sizeless.svg', true);
    render(<Basic src="/broken.jpg" />);
    await act(async () => {});
    expect(screen.getByTestId('root')).toHaveAttribute('data-state', 'error');
    expect(screen.getByText('AL')).toBeInTheDocument();
    screen.getByTestId('root').removeAttribute('data-testid');

    render(<Basic src="/sizeless.svg" />);
    await act(async () => {});
    expect(screen.getByTestId('root')).toHaveAttribute('data-state', 'loaded');
    expect(screen.getByRole('img')).toHaveAttribute('src', '/sizeless.svg');
  });

  it('loads with the same request settings as the rendered image', () => {
    render(
      <AvatarRoot>
        <AvatarImage
          src="/a.jpg"
          srcSet="/a.jpg 1x, /a@2x.jpg 2x"
          sizes="40px"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          alt=""
        />
      </AvatarRoot>,
    );
    const image = FakeImage.last();
    expect(image.src).toBe('/a.jpg');
    expect(image.srcset).toBe('/a.jpg 1x, /a@2x.jpg 2x');
    expect(image.sizes).toBe('40px');
    expect(image.crossOrigin).toBe('anonymous');
    expect(image.referrerPolicy).toBe('no-referrer');
  });

  it('waits delayMs before showing the fallback', () => {
    vi.useFakeTimers();
    render(<Basic delayMs={300} />);
    expect(screen.queryByText('AL')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(screen.queryByText('AL')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText('AL')).toBeInTheDocument();
  });

  it('never shows the delayed fallback when the image loads first', () => {
    vi.useFakeTimers();
    render(<Basic delayMs={300} />);
    act(() => FakeImage.last().load());
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByText('AL')).toBeNull();
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('goes back to the fallback while a new src loads, and ignores the old request', () => {
    const { rerender } = render(<Basic src="/one.jpg" />);
    const first = FakeImage.last();
    act(() => first.load());
    expect(screen.getByRole('img')).toHaveAttribute('src', '/one.jpg');

    rerender(<Basic src="/two.jpg" />);
    expect(screen.getByText('AL')).toBeInTheDocument();
    act(() => first.fail());
    expect(screen.getByTestId('root')).toHaveAttribute('data-state', 'loading');
    act(() => FakeImage.last().load());
    expect(screen.getByRole('img')).toHaveAttribute('src', '/two.jpg');
  });

  it('brings the fallback back when the image is removed', () => {
    function Toggle() {
      const [show, setShow] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setShow(false)}>
            remove
          </button>
          <AvatarRoot>
            {show && <AvatarImage src="/ada.jpg" alt="Ada Lovelace" />}
            <AvatarFallback>AL</AvatarFallback>
          </AvatarRoot>
        </>
      );
    }
    render(<Toggle />);
    act(() => FakeImage.last().load());
    expect(screen.queryByText('AL')).toBeNull();
    act(() => screen.getByRole('button').click());
    expect(screen.getByText('AL')).toBeInTheDocument();
  });

  it('forwards refs and supports asChild', () => {
    const root = createRef<HTMLSpanElement>();
    const fallback = createRef<HTMLSpanElement>();
    render(
      <AvatarRoot ref={root}>
        <AvatarFallback ref={fallback}>AL</AvatarFallback>
      </AvatarRoot>,
    );
    expect(root.current).toBeInstanceOf(HTMLSpanElement);
    expect(fallback.current).toHaveTextContent('AL');

    render(
      <AvatarRoot asChild>
        <a href="/ada">
          <AvatarFallback>AL</AvatarFallback>
        </a>
      </AvatarRoot>,
    );
    expect(screen.getByRole('link')).toHaveAttribute('data-state');
  });

  it('throws a helpful error outside AvatarRoot', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<AvatarFallback>AL</AvatarFallback>)).toThrow(
      '`AvatarFallback` must be used within `AvatarRoot`',
    );
    error.mockRestore();
  });

  it('renders the fallback on the server, and the delayed fallback not at all', () => {
    const html = renderToString(<Basic />);
    expect(html).toContain('AL');
    expect(html).toContain('data-state="idle"');
    expect(html).not.toContain('<img');
    expect(renderToString(<Basic delayMs={200} />)).not.toContain('AL');
  });

  it('hydrates without a mismatch, cached image or not', () => {
    for (const cached of [false, true]) {
      FakeImage.cached = new Set(cached ? ['/ada.jpg'] : []);
      const container = document.createElement('div');
      container.innerHTML = renderToString(<Basic />);
      document.body.append(container);
      const onRecoverableError = vi.fn();
      const error = vi.spyOn(console, 'error');
      let root: Root | undefined;
      act(() => {
        root = hydrateRoot(container, <Basic />, { onRecoverableError });
      });
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      expect(container.querySelector('img') !== null).toBe(cached);
      error.mockRestore();
      act(() => root?.unmount());
      container.remove();
    }
  });
});
