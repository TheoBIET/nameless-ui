import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { hideOthers } from '../../utils/hide-others.ts';
import { useScrollLock } from '../../utils/scroll-lock.ts';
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

  it('leaves focus alone on unmount when its trigger is gone and focus was put back elsewhere', async () => {
    function Harness() {
      const [state, setState] = useState<'closed' | 'open' | 'removed'>('closed');
      return (
        <>
          {state !== 'removed' && (
            <button type="button" onClick={() => setState('open')}>
              open
            </button>
          )}
          <button type="button">replacement</button>
          {state === 'open' && (
            <FocusScope trapped>
              <button type="button" onClick={() => setState('removed')}>
                remove
              </button>
            </FocusScope>
          )}
        </>
      );
    }
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'open' }));
    const replacement = screen.getByRole('button', { name: 'replacement' });
    const bodyFocus = vi.spyOn(document.body, 'focus');
    // The trigger and the scope go in one render; whoever removed the trigger focuses its replacement before the
    // scope restores focus (Feed does it from a MutationObserver, a microtask after the commit).
    fireEvent.click(screen.getByRole('button', { name: 'remove' }));
    act(() => replacement.focus());
    await tick();
    expect(replacement).toHaveFocus();
    expect(bodyFocus).not.toHaveBeenCalled();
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

// A docs site renders stories from the source next to its own UI from the built package: two copies of the library on
// one page. Their focus traps, layers and locks must coordinate as if they were one.
describe('two copies of the library on one page', () => {
  async function secondCopy() {
    vi.resetModules();
    const [focus, layer, scroll] = await Promise.all([
      import('../focus-scope/focus-scope.tsx'),
      import('../dismissable-layer/dismissable-layer.tsx'),
      import('../../utils/scroll-lock.ts'),
    ]);
    return {
      FocusScope: focus.FocusScope,
      DismissableLayer: layer.DismissableLayer,
      useScrollLock: scroll.useScrollLock,
    };
  }

  it('a trap from the other copy, outside the first one, takes over focus, then gives it back', async () => {
    const other = await secondCopy();
    function Harness() {
      const [inner, setInner] = useState(false);
      return (
        <>
          <FocusScope trapped loop>
            <button type="button" onClick={() => setInner(true)}>
              outer
            </button>
          </FocusScope>
          {/* A sibling, as a portaled dialog is: outside the first trap. */}
          {inner && (
            <other.FocusScope trapped loop>
              <input aria-label="search" />
              <button type="button" onClick={() => setInner(false)}>
                close
              </button>
            </other.FocusScope>
          )}
        </>
      );
    }
    const user = userEvent.setup();
    render(<Harness />);
    await tick();
    await user.click(screen.getByRole('button', { name: 'outer' }));
    await tick();
    expect(screen.getByRole('textbox', { name: 'search' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'close' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'close' }));
    await tick();
    expect(screen.getByRole('button', { name: 'outer' })).toHaveFocus();
  });

  it('Escape closes only the top layer, whichever copy it comes from', async () => {
    const other = await secondCopy();
    const bottom = vi.fn();
    const top = vi.fn();
    render(
      <DismissableLayer onEscapeKeyDown={bottom}>
        bottom
        <other.DismissableLayer onEscapeKeyDown={top}>top</other.DismissableLayer>
      </DismissableLayer>,
    );
    await tick();
    await userEvent.setup().keyboard('{Escape}');
    expect(top).toHaveBeenCalledTimes(1);
    expect(bottom).not.toHaveBeenCalled();
  });

  it('scroll locks are counted together', async () => {
    const other = await secondCopy();
    function Lock({ copy }: { copy: 'this' | 'other' }) {
      (copy === 'this' ? useScrollLock : other.useScrollLock)(true);
      return null;
    }
    const a = render(<Lock copy="this" />);
    const b = render(<Lock copy="other" />);
    expect(document.body.style.overflow).toBe('hidden');
    a.unmount();
    expect(document.body.style.overflow).toBe('hidden');
    b.unmount();
    expect(document.body.style.overflow).not.toBe('hidden');
  });
});
