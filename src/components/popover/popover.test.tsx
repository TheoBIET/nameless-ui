import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import * as PopoverPrimitive from '../../primitives/popover/index.ts';
import {
  Popover,
  PopoverAnchor,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
  type PopoverProps,
} from './popover.tsx';

/** Lets DismissableLayer register its outside listeners and FocusScope restore focus (both wait a tick). */
const tick = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

function Example({ contentProps, ...props }: Partial<PopoverProps> & { contentProps?: Partial<PopoverContentProps> }) {
  return (
    <>
      <button type="button">Before</button>
      <Popover {...props}>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent aria-label="Filters" {...contentProps}>
          <label>
            Name <input />
          </label>
          <PopoverClose>Done</PopoverClose>
          <PopoverArrow />
        </PopoverContent>
      </Popover>
      <button type="button">After</button>
    </>
  );
}

const trigger = () => screen.getByRole('button', { name: 'Filters' });

describe('Popover', () => {
  it('toggles from the trigger with the dialog ARIA wiring', async () => {
    const user = userEvent.setup();
    render(<Example />);
    expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).toHaveAttribute('data-state', 'closed');
    expect(trigger()).not.toHaveAttribute('aria-controls');
    expect(trigger()).toHaveAttribute('type', 'button');

    await user.click(trigger());
    const dialog = screen.getByRole('dialog', { name: 'Filters' });
    expect(dialog).toHaveClass('nt-popover-content');
    expect(dialog).toHaveAttribute('data-state', 'open');
    expect(dialog).toHaveAttribute('data-side', 'bottom');
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(trigger()).toHaveAttribute('aria-controls', dialog.id);
    expect(trigger()).toHaveAttribute('data-state', 'open');
    expect(dialog.querySelector('svg.nt-popover-arrow')).not.toBeNull();
  });

  it('moves focus in on open and back to the trigger on close', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Done' }));
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it('opens with Enter / Space and closes with Escape, restoring focus', async () => {
    const user = userEvent.setup();
    render(<Example />);
    trigger().focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await tick();
    await user.keyboard('{Escape}');
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('closes when the trigger is clicked again (no close-then-reopen)', async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(<Example onOpenChange={onOpenChange} />);
    await user.click(trigger());
    await tick();
    await user.click(trigger());
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('closes on outside click and keeps focus where the user clicked', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    await tick();
    await user.click(screen.getByRole('button', { name: 'After' }));
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('closes when focus leaves (non-modal) and loops Tab inside', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    await tick();
    const input = screen.getByRole('textbox', { name: 'Name' });
    await user.tab();
    expect(screen.getByRole('button', { name: 'Done' })).toHaveFocus();
    await user.tab();
    expect(input).toHaveFocus();
    // Focus moved out programmatically (e.g. a shortcut) dismisses a non-modal popover.
    act(() => screen.getByRole('button', { name: 'Before' }).focus());
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('traps focus, hides the page and locks scroll when modal', async () => {
    const user = userEvent.setup();
    render(<Example modal />);
    await user.click(trigger());
    await tick();
    const dialog = screen.getByRole('dialog');
    expect(document.body.style.pointerEvents).toBe('none');
    expect(document.body).toHaveAttribute('data-nt-scroll-locked');
    expect(screen.getByRole('button', { name: 'Before', hidden: true }).closest('[aria-hidden="true"]')).not.toBeNull();
    expect(dialog.closest('[aria-hidden="true"]')).toBeNull();

    act(() => screen.getByRole('button', { name: 'Before', hidden: true }).focus());
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.pointerEvents).toBe('');
    expect(document.body).not.toHaveAttribute('data-nt-scroll-locked');
    expect(screen.getByRole('button', { name: 'Before' }).closest('[aria-hidden="true"]')).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it('works controlled', async () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <output>{open ? 'open' : 'closed'}</output>
          <button type="button" onClick={() => setOpen(true)}>
            External
          </button>
          <Example open={open} onOpenChange={setOpen} />
        </>
      );
    }
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'External' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await tick();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('status')).toHaveTextContent('closed');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('stays open when controlled without a handler', async () => {
    const user = userEvent.setup();
    render(<Example open />);
    await tick();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('lets handlers prevent auto focus and dismissal', async () => {
    const user = userEvent.setup();
    render(
      <Example
        contentProps={{
          onOpenAutoFocus: (event) => event.preventDefault(),
          onEscapeKeyDown: (event) => event.preventDefault(),
        }}
      />,
    );
    await user.click(trigger());
    await tick();
    expect(trigger()).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('positions against a custom anchor and portals into a container', async () => {
    const container = document.createElement('div');
    document.body.append(container);
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverAnchor data-testid="anchor">
          <PopoverTrigger>Open</PopoverTrigger>
        </PopoverAnchor>
        <PopoverContent aria-label="Anchored" container={container} side="top" align="start">
          Body
        </PopoverContent>
      </Popover>,
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(container).toContainElement(screen.getByRole('dialog', { name: 'Anchored' }));
    expect(screen.getByRole('dialog')).toHaveAttribute('data-align', 'start');
    container.remove();
  });

  it('forwards refs to the trigger and the content', async () => {
    const triggerRef = createRef<HTMLButtonElement>();
    const contentRef = createRef<HTMLDivElement>();
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger ref={triggerRef}>Open</PopoverTrigger>
        <PopoverContent ref={contentRef} aria-label="Refs">
          Body
        </PopoverContent>
      </Popover>,
    );
    expect(triggerRef.current).toBe(screen.getByRole('button', { name: 'Open' }));
    await user.click(triggerRef.current!);
    expect(contentRef.current).toBe(screen.getByRole('dialog'));
    // No tabbable inside: the panel itself takes focus.
    expect(contentRef.current).toHaveFocus();
  });

  it('renders on the server without the content', () => {
    const html = renderToString(<Example defaultOpen />);
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).not.toContain('role="dialog"');
  });
});

describe('PopoverPrimitive', () => {
  it('is unstyled, supports asChild triggers and forceMount', async () => {
    const user = userEvent.setup();
    render(
      <PopoverPrimitive.Root>
        <PopoverPrimitive.Trigger asChild>
          <a href="#x">Link trigger</a>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal forceMount>
          <PopoverPrimitive.Content aria-label="Headless" data-testid="content">
            <PopoverPrimitive.Close>Close</PopoverPrimitive.Close>
            <PopoverPrimitive.Arrow />
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>,
    );
    const link = screen.getByRole('link', { name: 'Link trigger' });
    expect(link).not.toHaveAttribute('type');
    expect(screen.getByTestId('content')).toHaveAttribute('data-state', 'closed');
    expect(screen.getByTestId('content')).not.toHaveAttribute('class');
    await user.click(link);
    expect(screen.getByTestId('content')).toHaveAttribute('data-state', 'open');
  });
});
