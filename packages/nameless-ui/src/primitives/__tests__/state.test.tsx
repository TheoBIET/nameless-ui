import { act, render, renderHook, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { useControllableState } from '../../utils/use-controllable-state.ts';
import { useTypeahead } from '../../utils/use-typeahead.ts';
import { Portal } from '../portal/portal.tsx';
import { Presence } from '../presence/presence.tsx';
import { VisuallyHidden } from '../visually-hidden/visually-hidden.tsx';

describe('useControllableState', () => {
  it('works uncontrolled and reports changes once', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultProp: 1, onChange }));
    act(() => result.current[1](2));
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('follows the controlled prop', () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(({ prop }) => useControllableState({ prop, defaultProp: 0, onChange }), {
      initialProps: { prop: 5 },
    });
    act(() => result.current[1]((prev) => prev + 1));
    expect(onChange).toHaveBeenCalledWith(6);
    expect(result.current[0]).toBe(5);
    rerender({ prop: 6 });
    expect(result.current[0]).toBe(6);
  });
});

describe('useTypeahead', () => {
  it('finds items by prefix and cycles on repeated letters', () => {
    const items = ['Apple', 'Apricot', 'Banana', 'Blueberry'];
    const { result } = renderHook(() => useTypeahead<string>((item) => item));
    expect(result.current('b', items, undefined)).toBe('Banana');
    expect(result.current('b', items, 'Banana')).toBe('Blueberry');
  });
});

describe('Portal', () => {
  it('renders into document.body and nothing on the server', () => {
    render(
      <div data-testid="parent">
        <Portal>
          <span>ported</span>
        </Portal>
      </div>,
    );
    expect(screen.getByTestId('parent')).not.toContainElement(screen.getByText('ported'));
    expect(renderToString(<Portal>server</Portal>)).toBe('');
  });
});

describe('Presence', () => {
  it('mounts and unmounts with the present prop when there is no animation', () => {
    const { rerender } = render(
      <Presence present>
        <div>content</div>
      </Presence>,
    );
    expect(screen.getByText('content')).toBeInTheDocument();
    rerender(
      <Presence present={false}>
        <div>content</div>
      </Presence>,
    );
    expect(screen.queryByText('content')).not.toBeInTheDocument();
  });

  it('waits for the exit animation to end', () => {
    const { rerender } = render(
      <Presence present>
        <div style={{ animationName: 'fade-out', animationDuration: '200ms' }}>content</div>
      </Presence>,
    );
    rerender(
      <Presence present={false}>
        <div style={{ animationName: 'fade-out', animationDuration: '200ms' }}>content</div>
      </Presence>,
    );
    const node = screen.getByText('content');
    act(() => {
      node.dispatchEvent(new Event('animationend', { bubbles: true }));
    });
    expect(screen.queryByText('content')).not.toBeInTheDocument();
  });
});

describe('VisuallyHidden', () => {
  it('stays in the accessibility tree', () => {
    render(
      <button type="button">
        <VisuallyHidden>Close</VisuallyHidden>×
      </button>,
    );
    expect(screen.getByRole('button', { name: 'Close ×' })).toBeInTheDocument();
  });
});
