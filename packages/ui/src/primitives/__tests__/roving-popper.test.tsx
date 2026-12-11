import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { DirectionProvider } from '../../utils/direction.tsx';
import { Popper, PopperAnchor, PopperArrow, PopperContent } from '../popper/popper.tsx';
import { RovingFocusGroup, RovingFocusItem } from '../roving-focus/roving-focus.tsx';

function Toolbar({ orientation = 'horizontal' as const, loop = true }) {
  return (
    <RovingFocusGroup orientation={orientation} loop={loop} aria-label="toolbar">
      <RovingFocusItem asChild>
        <button type="button">one</button>
      </RovingFocusItem>
      <RovingFocusItem asChild focusable={false}>
        <button type="button">disabled</button>
      </RovingFocusItem>
      <RovingFocusItem asChild active>
        <button type="button">two</button>
      </RovingFocusItem>
      <RovingFocusItem asChild>
        <button type="button">three</button>
      </RovingFocusItem>
    </RovingFocusGroup>
  );
}

describe('RovingFocusGroup', () => {
  it('has a single tab stop on the active item and moves with arrows, skipping unfocusable items', async () => {
    const user = userEvent.setup();
    render(<Toolbar />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'two' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'one' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'three' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('button', { name: 'one' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: 'one' })).toHaveFocus();
    expect(screen.getAllByRole('button').filter((button) => button.tabIndex === 0)).toHaveLength(1);
  });

  it('does not wrap without loop and mirrors arrows in RTL', async () => {
    const user = userEvent.setup();
    render(
      <DirectionProvider dir="rtl">
        <Toolbar loop={false} />
      </DirectionProvider>,
    );
    await user.tab();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'three' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'three' })).toHaveFocus();
  });

  it('renders on the server', () => {
    expect(renderToString(<Toolbar />)).toContain('one');
  });
});

describe('Popper', () => {
  it('positions content and exposes side and align', async () => {
    render(
      <Popper>
        <PopperAnchor>anchor</PopperAnchor>
        <PopperContent side="top" align="start" sideOffset={4}>
          content
          <PopperArrow />
        </PopperContent>
      </Popper>,
    );
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    const content = screen.getByText('content');
    expect(content).toHaveAttribute('data-side');
    expect(content).toHaveAttribute('data-align', 'start');
    const wrapper = content.parentElement;
    expect(wrapper).toHaveAttribute('data-nt-popper-content-wrapper');
    expect(wrapper?.style.position).toBe('fixed');
  });

  it('places the arrow outside the content on every side', async () => {
    const sides = ['top', 'right', 'bottom', 'left'] as const;
    render(
      <>
        {sides.map((side) => (
          <Popper key={side}>
            <PopperAnchor>{side} anchor</PopperAnchor>
            <PopperContent side={side} avoidCollisions={false}>
              {side} content
              <PopperArrow data-testid={`${side}-arrow`} />
            </PopperContent>
          </Popper>
        ))}
      </>,
    );
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    const transforms = sides.map((side) => screen.getByTestId(`${side}-arrow`).parentElement?.style.transform);
    // Each transform moves the downward-pointing svg past the content edge facing the anchor.
    expect(transforms).toEqual([
      'translateY(100%)',
      'translateY(50%) rotate(90deg) translateX(-50%)',
      'rotate(180deg)',
      'translateY(50%) rotate(-90deg) translateX(50%)',
    ]);
  });
});
