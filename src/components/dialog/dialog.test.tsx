import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as DialogPrimitive from '../../primitives/dialog/index.ts';
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  type DialogContentProps,
  type DialogProps,
} from './dialog.tsx';

/** Lets DismissableLayer register its outside listeners and FocusScope restore focus (both wait a tick). */
const tick = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

function Example({ contentProps, ...props }: Partial<DialogProps> & { contentProps?: Partial<DialogContentProps> }) {
  return (
    <>
      <button type="button">Before</button>
      <Dialog {...props}>
        <DialogTrigger>Edit profile</DialogTrigger>
        <DialogContent {...contentProps}>
          <DialogHeader>
            <DialogTitle>Profile</DialogTitle>
            <DialogDescription>Visible to your team.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <label>
              Name <input />
            </label>
          </DialogBody>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <button type="button">After</button>
    </>
  );
}

// `hidden`: while a modal dialog is open the trigger is aria-hidden with the rest of the page.
const trigger = () => screen.getByRole('button', { name: 'Edit profile', hidden: true });
const overlay = () => document.querySelector<HTMLElement>('.nt-dialog-overlay');

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('Dialog', () => {
  it('opens from the trigger, named and described by its title and description', async () => {
    const user = userEvent.setup();
    render(<Example />);
    expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).not.toHaveAttribute('aria-controls');
    expect(trigger()).toHaveAttribute('type', 'button');

    await user.click(trigger());
    const dialog = screen.getByRole('dialog', { name: 'Profile', description: 'Visible to your team.' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveClass('nt-dialog-content');
    expect(dialog).toHaveAttribute('data-state', 'open');
    expect(dialog).toHaveAttribute('data-size', 'md');
    expect(dialog).toHaveAttribute('data-mobile-layout', 'fullscreen');
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(trigger()).toHaveAttribute('aria-controls', dialog.id);
    expect(overlay()).toHaveAttribute('data-state', 'open');
    expect(screen.getByRole('heading', { level: 2, name: 'Profile' })).toHaveClass('nt-dialog-title');
  });

  it('moves focus in on open, traps it, and returns it to the trigger on close', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    await tick();
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await user.tab();
    expect(input).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();

    await user.keyboard('{Enter}');
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it('hides the page, blocks outside pointer events and locks scroll while open', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    await tick();
    const dialog = screen.getByRole('dialog');
    expect(document.body.style.pointerEvents).toBe('none');
    expect(document.body).toHaveAttribute('data-nt-scroll-locked');
    expect(screen.getByRole('button', { name: 'Before', hidden: true }).closest('[aria-hidden="true"]')).not.toBeNull();
    expect(dialog.closest('[aria-hidden="true"]')).toBeNull();

    // Focus forced outside comes back in.
    act(() => screen.getByRole('button', { name: 'Before', hidden: true }).focus());
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard('{Escape}');
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(overlay()).toBeNull();
    expect(document.body.style.pointerEvents).toBe('');
    expect(document.body).not.toHaveAttribute('data-nt-scroll-locked');
    expect(screen.getByRole('button', { name: 'Before' }).closest('[aria-hidden="true"]')).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it('closes on a pointer down on the backdrop, but not on a right click', async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(<Example onOpenChange={onOpenChange} />);
    await user.click(trigger());
    await tick();
    fireEvent.pointerDown(overlay()!, { button: 2 });
    await tick();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(overlay()!);
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(trigger()).toHaveFocus();
  });

  it('still returns focus to the trigger after a right click on the backdrop', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    await tick();
    fireEvent.pointerDown(overlay()!, { button: 2 });
    await user.keyboard('{Escape}');
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it('keeps focus inside when `modal` is toggled while open', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Example />);
    await user.click(trigger());
    await tick();
    rerender(<Example modal={false} />);
    await tick();
    await tick();
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
    expect(document.body).not.toHaveAttribute('data-nt-scroll-locked');
    expect(screen.getByRole('button', { name: 'Before' }).closest('[aria-hidden="true"]')).toBeNull();
  });

  it('lets handlers keep it open and choose the initial focus', async () => {
    const user = userEvent.setup();
    render(
      <Example
        contentProps={{
          onOpenAutoFocus: (event) => {
            event.preventDefault();
            screen.getByRole('button', { name: 'Cancel' }).focus();
          },
          onEscapeKeyDown: (event) => event.preventDefault(),
          onPointerDownOutside: (event) => event.preventDefault(),
        }}
      />,
    );
    await user.click(trigger());
    await tick();
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await user.keyboard('{Escape}');
    await user.click(overlay()!);
    await tick();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('works controlled, and restores focus to the previous element without a trigger', async () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <output>{open ? 'open' : 'closed'}</output>
          <button type="button" onClick={() => setOpen(true)}>
            External
          </button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
              <DialogTitle>Controlled</DialogTitle>
              <DialogClose>Close</DialogClose>
            </DialogContent>
          </Dialog>
        </>
      );
    }
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'External' }));
    expect(screen.getByRole('dialog', { name: 'Controlled' })).toBeInTheDocument();
    await tick();
    await user.keyboard('{Escape}');
    await tick();
    expect(screen.getByRole('status')).toHaveTextContent('closed');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'External' })).toHaveFocus();
  });

  it('stays open when controlled without a handler', async () => {
    const user = userEvent.setup();
    render(<Example open />);
    await tick();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('stacks nested dialogs: Escape closes the topmost one and focus returns step by step', async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger>Settings</DialogTrigger>
        <DialogContent>
          <DialogTitle>Settings</DialogTitle>
          <Dialog>
            <DialogTrigger>Delete account</DialogTrigger>
            <DialogContent size="sm">
              <DialogTitle>Delete account?</DialogTitle>
              <DialogClose>Keep it</DialogClose>
            </DialogContent>
          </Dialog>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    await tick();
    await user.click(screen.getByRole('button', { name: 'Delete account' }));
    await tick();
    const inner = screen.getByRole('dialog', { name: 'Delete account?' });
    expect(screen.getByRole('button', { name: 'Keep it' })).toHaveFocus();
    // The outer dialog is hidden from assistive technology behind the inner one.
    expect(screen.queryByRole('dialog', { name: 'Settings' })).not.toBeInTheDocument();
    expect(inner.closest('[aria-hidden="true"]')).toBeNull();

    await user.keyboard('{Escape}');
    await tick();
    expect(screen.queryByRole('dialog', { name: 'Delete account?' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete account' })).toHaveFocus();
    expect(document.body).toHaveAttribute('data-nt-scroll-locked');

    await user.keyboard('{Escape}');
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Settings' })).toHaveFocus();
    expect(document.body).not.toHaveAttribute('data-nt-scroll-locked');
  });

  it('logs an error when the dialog has no accessible name', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { rerender } = render(
      <Dialog defaultOpen>
        <DialogContent>Untitled</DialogContent>
      </Dialog>,
    );
    await tick();
    expect(error).toHaveBeenCalledWith(expect.stringContaining('DialogContent has no accessible name'));
    error.mockClear();
    rerender(
      <Dialog defaultOpen>
        <DialogContent aria-label="Named">Untitled</DialogContent>
      </Dialog>,
    );
    await tick();
    expect(error).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Named' })).not.toHaveAttribute('aria-describedby');
  });

  it('stays silent about a missing name in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <Dialog defaultOpen>
        <DialogContent>Untitled</DialogContent>
      </Dialog>,
    );
    await tick();
    expect(error).not.toHaveBeenCalled();
  });

  it('is non-modal on demand: no backdrop, page interactive, closes on outside click', async () => {
    const user = userEvent.setup();
    render(<Example modal={false} />);
    await user.click(trigger());
    await tick();
    const dialog = screen.getByRole('dialog');
    expect(dialog).not.toHaveAttribute('aria-modal');
    expect(overlay()).toBeNull();
    expect(document.body.style.pointerEvents).toBe('');
    expect(document.body).not.toHaveAttribute('data-nt-scroll-locked');
    await user.click(screen.getByRole('button', { name: 'After' }));
    await tick();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('applies size, mobile layout and class names, and portals into a container', async () => {
    const container = document.createElement('div');
    document.body.append(container);
    render(
      <Dialog defaultOpen>
        <DialogContent
          size="lg"
          mobileLayout="centered"
          container={container}
          className="custom"
          overlayClassName="custom-overlay"
        >
          <DialogTitle className="title">Sized</DialogTitle>
          <DialogFooter className="footer" data-testid="footer" />
        </DialogContent>
      </Dialog>,
    );
    await tick();
    const dialog = screen.getByRole('dialog', { name: 'Sized' });
    expect(container).toContainElement(dialog);
    expect(dialog).toHaveAttribute('data-size', 'lg');
    expect(dialog).toHaveAttribute('data-mobile-layout', 'centered');
    expect(dialog).toHaveClass('nt-dialog-content', 'custom');
    expect(container.querySelector('.nt-dialog-overlay')).toHaveClass('custom-overlay');
    expect(screen.getByTestId('footer')).toHaveClass('nt-dialog-footer', 'footer');
    container.remove();
  });

  it('forwards refs to the trigger, the content and the title', async () => {
    const triggerRef = createRef<HTMLButtonElement>();
    const contentRef = createRef<HTMLDivElement>();
    const titleRef = createRef<HTMLHeadingElement>();
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger ref={triggerRef}>Open</DialogTrigger>
        <DialogContent ref={contentRef}>
          <DialogTitle ref={titleRef}>Refs</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(triggerRef.current).toBe(screen.getByRole('button', { name: 'Open' }));
    await user.click(triggerRef.current!);
    expect(contentRef.current).toBe(screen.getByRole('dialog'));
    expect(titleRef.current).toBe(screen.getByRole('heading', { name: 'Refs' }));
    // No tabbable inside: the window itself takes focus.
    expect(contentRef.current).toHaveFocus();
  });

  it('renders on the server without the content', () => {
    const html = renderToString(<Example defaultOpen />);
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).not.toContain('role="dialog"');
  });
});

describe('DialogPrimitive', () => {
  it('force-mounted: takes no focus while closed, moves it in on open and back on close', async () => {
    const user = userEvent.setup();
    render(
      <DialogPrimitive.Root>
        <DialogPrimitive.Trigger>Open</DialogPrimitive.Trigger>
        <DialogPrimitive.Portal forceMount>
          <DialogPrimitive.Overlay data-testid="overlay" />
          <DialogPrimitive.Content>
            <DialogPrimitive.Title>Forced</DialogPrimitive.Title>
            <DialogPrimitive.Close>Close</DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>,
    );
    await tick();
    const open = screen.getByRole('button', { name: 'Open' });
    expect(document.activeElement).toBe(document.body);
    expect(screen.getByTestId('overlay')).toHaveStyle({ pointerEvents: 'none' });
    await user.click(open);
    await tick();
    expect(screen.getByRole('button', { name: 'Close', hidden: true })).toHaveFocus();
    expect(screen.getByTestId('overlay')).toHaveStyle({ pointerEvents: 'auto' });
    await user.keyboard('{Enter}');
    await tick();
    expect(open).toHaveFocus();
  });

  it('is unstyled, supports asChild triggers and forceMount', async () => {
    const user = userEvent.setup();
    render(
      <DialogPrimitive.Root>
        <DialogPrimitive.Trigger asChild>
          <a href="#x">Link trigger</a>
        </DialogPrimitive.Trigger>
        <DialogPrimitive.Portal forceMount>
          <DialogPrimitive.Overlay data-testid="overlay" />
          <DialogPrimitive.Content data-testid="content">
            <DialogPrimitive.Title>Headless</DialogPrimitive.Title>
            <DialogPrimitive.Description>Unstyled.</DialogPrimitive.Description>
            <DialogPrimitive.Close>Close</DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>,
    );
    const link = screen.getByRole('link', { name: 'Link trigger' });
    expect(link).not.toHaveAttribute('type');
    expect(screen.getByTestId('content')).toHaveAttribute('data-state', 'closed');
    expect(screen.getByTestId('overlay')).toHaveAttribute('data-state', 'closed');
    expect(screen.getByTestId('content')).not.toHaveAttribute('class');
    await user.click(link);
    expect(screen.getByTestId('content')).toHaveAttribute('data-state', 'open');
    expect(screen.getByRole('dialog', { name: 'Headless', description: 'Unstyled.' })).toBeInTheDocument();
  });
});

describe('DialogBody', () => {
  /** jsdom has no layout: give every element a content height and a box height. */
  function layout(content: number, box: number) {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(content);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(box);
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('takes focus when its content overflows, so keyboard users can scroll it', () => {
    layout(800, 200);
    render(<DialogBody data-testid="body">Long text</DialogBody>);
    expect(screen.getByTestId('body')).toHaveAttribute('tabindex', '0');
  });

  it('adds no tab stop when everything fits', () => {
    layout(200, 200);
    render(<DialogBody data-testid="body">Short text</DialogBody>);
    expect(screen.getByTestId('body')).not.toHaveAttribute('tabindex');
  });

  it('keeps a tabIndex given by the user and still forwards its ref', () => {
    layout(800, 200);
    const ref = createRef<HTMLDivElement>();
    render(
      <DialogBody ref={ref} tabIndex={-1} data-testid="body">
        Long text
      </DialogBody>,
    );
    expect(screen.getByTestId('body')).toHaveAttribute('tabindex', '-1');
    expect(ref.current).toBe(screen.getByTestId('body'));
  });
});
