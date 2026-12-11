import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { composeRefs } from '../../utils/compose-refs.ts';
import { Primitive } from '../primitive/primitive.tsx';
import { Slot, Slottable } from '../slot/slot.tsx';

describe('Slot', () => {
  it('renders the child with merged props', async () => {
    const slotClick = vi.fn();
    const childClick = vi.fn();
    render(
      <Slot className="slot" style={{ color: 'red', margin: 1 }} onClick={slotClick} data-slot="">
        <a href="/x" className="child" style={{ color: 'blue' }} onClick={childClick}>
          link
        </a>
      </Slot>,
    );
    const link = screen.getByRole('link', { name: 'link' });
    expect(link).toHaveClass('slot', 'child');
    expect(link).toHaveAttribute('data-slot');
    expect(link.style.color).toBe('blue');
    expect(link.style.margin).toBe('1px');
    await userEvent.click(link);
    expect(childClick).toHaveBeenCalledOnce();
    expect(slotClick).toHaveBeenCalledOnce();
  });

  it('composes refs', () => {
    const slotRef = createRef<HTMLElement>();
    const childRef = createRef<HTMLButtonElement>();
    render(
      <Slot ref={slotRef}>
        <button ref={childRef}>b</button>
      </Slot>,
    );
    expect(slotRef.current).toBe(childRef.current);
    expect(slotRef.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('keeps siblings around a Slottable', () => {
    render(
      <Slot className="host">
        <span>icon</span>
        <Slottable>
          <a href="/">label</a>
        </Slottable>
      </Slot>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveClass('host');
    expect(link).toHaveTextContent('iconlabel');
  });
});

describe('Primitive', () => {
  it('renders its element or the child with asChild', () => {
    render(
      <>
        <Primitive.button type="button">plain</Primitive.button>
        <Primitive.button asChild>
          <a href="/">as link</a>
        </Primitive.button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'plain' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'as link' })).toBeInTheDocument();
  });
});

describe('composeRefs', () => {
  it('runs React 19 ref cleanups', () => {
    const cleanup = vi.fn();
    const objectRef = createRef<HTMLDivElement>();
    const callback = composeRefs<HTMLDivElement>(objectRef, () => cleanup);
    const node = document.createElement('div');
    const dispose = callback(node);
    expect(objectRef.current).toBe(node);
    expect(typeof dispose).toBe('function');
    if (typeof dispose === 'function') dispose();
    expect(cleanup).toHaveBeenCalledOnce();
    expect(objectRef.current).toBeNull();
  });
});
