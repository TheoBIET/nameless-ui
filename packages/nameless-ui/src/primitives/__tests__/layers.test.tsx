import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { hideOthers } from '../../utils/hide-others.ts';
import { DismissableLayer } from '../dismissable-layer/dismissable-layer.tsx';
import { FocusScope } from '../focus-scope/focus-scope.tsx';

const tick = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

describe('FocusScope', () => {
  it('focuses the first tabbable, loops with Tab and restores focus on unmount', async () => {
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            open
          </button>
          {open && (
            <FocusScope trapped loop>
              <button type="button">first</button>
              <button type="button" onClick={() => setOpen(false)}>
                last
              </button>
            </FocusScope>
          )}
        </>
      );
    }
    const user = userEvent.setup();
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'open' });
    await user.click(trigger);
    expect(screen.getByRole('button', { name: 'first' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'last' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'first' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'last' })).toHaveFocus();
    await user.keyboard('{Enter}');
    await tick();
    expect(trigger).toHaveFocus();
  });
});

describe('DismissableLayer', () => {
  it('dismisses on Escape and outside pointer down, top layer first', async () => {
    const outer = vi.fn();
    const inner = vi.fn();
    const user = userEvent.setup();
    render(
      <>
        <button type="button">outside</button>
        <DismissableLayer onDismiss={outer}>
          outer
          <DismissableLayer onDismiss={inner}>inner</DismissableLayer>
        </DismissableLayer>
      </>,
    );
    await tick();
    await user.keyboard('{Escape}');
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();

    await user.click(screen.getByText('inner'));
    expect(outer).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'outside' }));
    expect(outer).toHaveBeenCalled();
  });

  it('lets handlers prevent dismissal', async () => {
    const onDismiss = vi.fn();
    const user = userEvent.setup();
    render(
      <DismissableLayer onDismiss={onDismiss} onEscapeKeyDown={(event) => event.preventDefault()}>
        layer
      </DismissableLayer>,
    );
    await tick();
    await user.keyboard('{Escape}');
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('blocks outside pointer events while modal', async () => {
    const { unmount } = render(<DismissableLayer disableOutsidePointerEvents>modal</DismissableLayer>);
    await tick();
    expect(document.body.style.pointerEvents).toBe('none');
    unmount();
    expect(document.body.style.pointerEvents).toBe('');
  });
});

describe('hideOthers', () => {
  it('hides siblings from assistive technology and restores them', () => {
    render(
      <>
        <main data-testid="main">page</main>
        <div data-testid="dialog">dialog</div>
        <div aria-live="polite" data-testid="live" />
      </>,
    );
    const undo = hideOthers(screen.getByTestId('dialog'));
    expect(screen.getByTestId('main').closest('[aria-hidden="true"]')).not.toBeNull();
    expect(screen.getByTestId('dialog').closest('[aria-hidden="true"]')).toBeNull();
    expect(screen.getByTestId('live')).not.toHaveAttribute('aria-hidden');
    undo();
    expect(screen.getByTestId('main').closest('[aria-hidden="true"]')).toBeNull();
  });
});
