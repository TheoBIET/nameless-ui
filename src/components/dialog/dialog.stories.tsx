import { XIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { VisuallyHidden } from '../../primitives/visually-hidden/visually-hidden.tsx';
import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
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
  type DialogSize,
} from './dialog.tsx';

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  args: { onOpenChange: fn() },
  argTypes: { modal: { control: 'boolean' } },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

// A function: stories are also rendered on the server (docs site), where there is no document.
const page = () => within(document.body);

const fieldStyle: CSSProperties = { display: 'grid', gap: 'var(--nt-space-1)', fontSize: 'var(--nt-text-sm)' };

const inputStyle: CSSProperties = {
  font: 'inherit',
  padding: 'var(--nt-space-1-5) var(--nt-space-2)',
  border: 'var(--nt-border-width) solid var(--nt-border-control)',
  borderRadius: 'var(--nt-radius-control)',
  background: 'var(--nt-surface)',
  color: 'var(--nt-text)',
};

/** A realistic dialog: title, description, two fields, actions (primary last). */
function ProfileDialog({
  label = 'Edit profile',
  contentProps,
  ...props
}: DialogProps & { label?: string; contentProps?: Partial<DialogContentProps> }) {
  return (
    <Dialog {...props}>
      <DialogTrigger asChild>
        <Button>{label}</Button>
      </DialogTrigger>
      <DialogContent {...contentProps}>
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>Your name and role are visible to everyone on the team.</DialogDescription>
        </DialogHeader>
        <DialogBody style={{ display: 'grid', gap: 'var(--nt-space-3)' }}>
          <label style={fieldStyle}>
            Name
            <input defaultValue="Ada Lovelace" style={inputStyle} />
          </label>
          <label style={fieldStyle}>
            Role
            <input defaultValue="Analyst" style={inputStyle} />
          </label>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" tone="neutral">
              Cancel
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Save</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Shows an open dialog inside a frame instead of over the whole page: the frame's transform makes it the containing
 * block of the fixed backdrop and window. Static showcases are non-modal (several are open at once, and a modal one
 * would hide the others from assistive technology), so the backdrop is drawn by the frame.
 */
function Frame({
  children,
  height = 440,
  style,
}: {
  children: (container: HTMLElement | null) => ReactNode;
  height?: number;
  style?: CSSProperties;
}) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div
      ref={setContainer}
      style={{
        position: 'relative',
        transform: 'translateZ(0)',
        overflow: 'hidden',
        height,
        background: 'var(--nt-background)',
        color: 'var(--nt-text)',
        ...style,
      }}
    >
      <div className="nt-dialog-overlay" data-state="open" aria-hidden="true" />
      {children(container)}
    </div>
  );
}

/** Open, non-modal, not stealing focus and not closing when the reader interacts with the rest of the story. */
const staticProps = {
  onOpenAutoFocus: (event: { preventDefault(): void }) => event.preventDefault(),
  onInteractOutside: (event: { preventDefault(): void }) => event.preventDefault(),
};

function StaticDialog({
  container,
  title,
  description,
  children,
  style,
  ...contentProps
}: Partial<DialogContentProps> & { title: string; description?: string }) {
  return (
    <Dialog defaultOpen modal={false}>
      <DialogContent
        container={container}
        mobileLayout="centered"
        // Capped by the frame, its containing block, instead of the viewport: the footer stays in the frame.
        style={{ maxHeight: 'calc(100% - var(--nt-dialog-margin) * 2)', ...style }}
        {...staticProps}
        {...contentProps}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        {children}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" tone="neutral">
              Cancel
            </Button>
          </DialogClose>
          <Button>Confirm</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export const Default: Story = {
  // At 400 % zoom the body overflows and takes the initial focus instead of the Name field: UIL-138.
  tags: ['known-issue-zoom-400'],
  render: (args) => <ProfileDialog {...args} />,
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Edit profile' });
    await userEvent.click(trigger);
    const dialog = await page().findByRole('dialog', { name: 'Edit profile' });
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog).toHaveAccessibleDescription('Your name and role are visible to everyone on the team.');
    await waitFor(() => expect(page().getByRole('textbox', { name: 'Name' })).toHaveFocus());
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

const SIZES: DialogSize[] = ['sm', 'md', 'lg', 'xl', 'full'];

/** Opens each width: `sm` 24rem, `md` 32rem, `lg` 44rem, `xl` 56rem, `full` the viewport less a margin. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--nt-space-3)' }}>
      {SIZES.map((size) => (
        <ProfileDialog key={size} {...args} label={`Size ${size}`} contentProps={{ size }} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Size lg' }));
    const dialog = await page().findByRole('dialog', { name: 'Size lg' });
    await expect(dialog).toHaveAttribute('data-size', 'lg');
    await userEvent.click(page().getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
  },
};

/** With and without a description, and a long body that scrolls between a fixed header and footer. */
export const States: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))' }}>
      <Frame>
        {(container) => (
          <StaticDialog
            container={container}
            size="sm"
            title="Archive project?"
            description="It leaves the sidebar; you can restore it from Settings."
          />
        )}
      </Frame>
      <Frame>{(container) => <StaticDialog container={container} size="sm" title="Title only" />}</Frame>
      <Frame>
        {(container) => (
          <StaticDialog container={container} title="Terms of service" description="Scroll to read them all.">
            <DialogBody>
              {Array.from({ length: 12 }, (_, index) => (
                <p key={index} style={{ margin: '0 0 var(--nt-space-3)' }}>
                  Clause {index + 1}. The service is provided as is, without warranty of any kind.
                </p>
              ))}
            </DialogBody>
          </StaticDialog>
        )}
      </Frame>
    </div>
  ),
};

export const DarkMode: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div data-nt-mode="dark">
      <Frame>
        {(container) => (
          <StaticDialog
            container={container}
            title="Dark mode"
            description="Surface, border, backdrop and shadow follow the mode."
          />
        )}
      </Frame>
    </div>
  ),
};

/**
 * Taller than the viewport: the window is capped and the body scrolls. Under 40rem wide (try the viewport toolbar:
 * a phone, or the 200 % and 400 % zoom viewports) the dialog takes the whole screen and the footer actions stack,
 * primary on top. The story tests run it on a desktop window and at both zoom levels.
 */
export const Responsive: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger asChild>
        <Button variant="outline" tone="neutral">
          Release notes
        </Button>
      </DialogTrigger>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Release notes</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <ol style={{ margin: 0, paddingInlineStart: 'var(--nt-space-5)' }}>
            {Array.from({ length: 60 }, (_, index) => (
              <li key={index}>Release note number {index + 1}</li>
            ))}
          </ol>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Got it</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Release notes' }));
    const dialog = await page().findByRole('dialog', { name: 'Release notes' });
    // Measure the settled window: the entrance animation scales it.
    await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
    const rect = dialog.getBoundingClientRect();
    await expect(rect.height).toBeLessThanOrEqual(window.innerHeight);
    const body = dialog.querySelector('.nt-dialog-body')!;
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    const footer = dialog.querySelector<HTMLElement>('.nt-dialog-footer')!;
    const action = page().getByRole('button', { name: 'Got it' });
    const viewport = { width: document.documentElement.clientWidth, height: window.innerHeight };
    if (window.matchMedia('(max-width: 40rem)').matches) {
      // Full screen: edge to edge, square corners, no border; the actions stack and fill the width.
      await expect([rect.left, rect.top, rect.width, rect.height].map(Math.round)).toEqual([
        0,
        0,
        viewport.width,
        viewport.height,
      ]);
      await expect(getComputedStyle(dialog).borderRadius).toBe('0px');
      await expect(getComputedStyle(dialog).borderTopWidth).toBe('0px');
      await expect(getComputedStyle(footer).flexDirection).toBe('column-reverse');
      await expect(Math.round(action.getBoundingClientRect().width)).toBe(Math.round(footer.clientWidth));
    } else {
      // Centred with its margin, at most the `lg` width.
      await expect(rect.left).toBeGreaterThan(0);
      await expect(Math.abs(rect.left - (viewport.width - rect.right))).toBeLessThanOrEqual(1);
      await expect(rect.width).toBeLessThanOrEqual(44 * 16);
      await expect(getComputedStyle(footer).flexDirection).toBe('row');
    }
    await userEvent.click(page().getByRole('button', { name: 'Got it' }));
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
  },
};

export const Accessibility: Story = {
  // At 400 % zoom the body overflows and takes the initial focus instead of the Name field: UIL-138.
  tags: ['known-issue-zoom-400'],
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-4)', justifyItems: 'center' }}>
      <ProfileDialog {...args} />
      <a href="#elsewhere">A link outside</a>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Edit profile' });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await userEvent.keyboard('{Enter}');
    const dialog = await page().findByRole('dialog', { name: 'Edit profile' });
    await expect(trigger).toHaveAttribute('aria-controls', dialog.id);
    await waitFor(() => expect(page().getByRole('textbox', { name: 'Name' })).toHaveFocus());
    // The page behind is hidden from assistive technology, inert and does not scroll.
    await expect(canvas.getByText('A link outside').closest('[aria-hidden="true"]')).not.toBeNull();
    await expect(document.body.style.pointerEvents).toBe('none');
    await expect(document.body).toHaveAttribute('data-nt-scroll-locked');
    // Tab loops inside.
    await userEvent.tab({ shift: true });
    await expect(page().getByRole('button', { name: 'Save' })).toHaveFocus();
    await userEvent.tab();
    await expect(page().getByRole('textbox', { name: 'Name' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(document.body.style.pointerEvents).toBe('');
    await expect(canvas.getByText('A link outside').closest('[aria-hidden="true"]')).toBeNull();
  },
};

/** A confirmation opened from inside another dialog: Escape closes the topmost one, focus returns step by step. */
export const Composition: Story = {
  render: function Render(args) {
    const [deleted, setDeleted] = useState(false);
    return (
      <div style={{ display: 'grid', gap: 'var(--nt-space-3)', justifyItems: 'center' }}>
        <Dialog {...args}>
          <DialogTrigger asChild>
            <Button variant="outline" tone="neutral">
              Account settings
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'start' }}>
              <DialogTitle>Account settings</DialogTitle>
              <DialogClose asChild>
                <IconButton aria-label="Close" size="sm" variant="ghost" tone="neutral">
                  <XIcon />
                </IconButton>
              </DialogClose>
            </DialogHeader>
            <DialogBody>
              <p style={{ margin: 0 }}>Deleting your account removes every project and cannot be undone.</p>
            </DialogBody>
            <DialogFooter>
              <Dialog>
                <DialogTrigger asChild>
                  <Button tone="danger" variant="soft">
                    Delete account
                  </Button>
                </DialogTrigger>
                <DialogContent size="sm" mobileLayout="centered">
                  <DialogHeader>
                    <DialogTitle>Delete account?</DialogTitle>
                    <DialogDescription>This cannot be undone.</DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="ghost" tone="neutral">
                        Keep account
                      </Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button tone="danger" onClick={() => setDeleted(true)}>
                        Delete
                      </Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <output>{deleted ? 'Account deleted' : 'Account active'}</output>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Account settings' }));
    await userEvent.click(await page().findByRole('button', { name: 'Delete account' }));
    await page().findByRole('dialog', { name: 'Delete account?' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog', { name: 'Delete account?' })).toBeNull());
    await waitFor(() => expect(page().getByRole('button', { name: 'Delete account' })).toHaveFocus());
    await userEvent.click(page().getByRole('button', { name: 'Delete account' }));
    await userEvent.click(await page().findByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(page().getByRole('button', { name: 'Delete account' })).toHaveFocus());
    await userEvent.click(page().getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(canvas.getByRole('status')).toHaveTextContent('Account deleted');
  },
};

export const Customization: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Frame>
      {(container) => (
        <StaticDialog
          container={container}
          title="Branded"
          description="Component tokens override radius, border, padding and shadow."
          style={
            {
              '--nt-dialog-radius': 'var(--nt-radius-xl)',
              '--nt-dialog-border-color': 'var(--nt-primary-border)',
              '--nt-dialog-padding': 'var(--nt-space-8)',
              '--nt-dialog-title-size': 'var(--nt-text-2xl)',
            } as CSSProperties
          }
        />
      )}
    </Frame>
  ),
};

/**
 * Opened without a trigger (focus returns where it was), kept open on outside clicks, a visually hidden title, and
 * nothing focusable inside (the window takes focus).
 */
export const EdgeCases: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--nt-space-3)' }}>
        <Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
          Open without a trigger
        </Button>
        <Dialog {...args} open={open} onOpenChange={setOpen}>
          <DialogContent size="sm" onPointerDownOutside={(event) => event.preventDefault()}>
            <VisuallyHidden asChild>
              <DialogTitle>Session expiring</DialogTitle>
            </VisuallyHidden>
            <p style={{ margin: 0 }}>Your session expires in two minutes. Only Escape closes this.</p>
          </DialogContent>
        </Dialog>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Open without a trigger' });
    await userEvent.click(button);
    const dialog = await page().findByRole('dialog', { name: 'Session expiring' });
    await waitFor(() => expect(dialog).toHaveFocus());
    // The last backdrop is this dialog's: earlier ones may be decorative frames of other stories on a docs page.
    await userEvent.click([...document.querySelectorAll<HTMLElement>('.nt-dialog-overlay')].at(-1)!);
    await expect(dialog).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
  },
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, open, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(460px, 100%), 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section key={`${theme}-${mode}`} data-nt-theme={theme} data-nt-mode={mode} aria-label={`${theme} ${mode}`}>
            <Frame height={380}>
              {(container) => (
                <StaticDialog
                  container={container}
                  size="sm"
                  title={`Publish (${theme}, ${mode})?`}
                  description="Everyone with the link will see the latest version."
                />
              )}
            </Frame>
          </section>
        )),
      )}
    </div>
  ),
};
