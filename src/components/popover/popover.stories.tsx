import { GearIcon, XIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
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

const meta = {
  title: 'Components/Popover',
  component: Popover,
  args: { onOpenChange: fn() },
  argTypes: { modal: { control: 'boolean' } },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

// A function: stories are also rendered on the server (docs site), where there is no document.
const page = () => within(document.body);

/** Portals open popovers into the story (inside its theme scope) so the accessibility checks see them. */
function Scope({ children, style }: { children: (container: HTMLElement | null) => ReactNode; style?: CSSProperties }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setContainer} style={style}>
      {children(container)}
    </div>
  );
}

function Row({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--nt-space-4)', ...style }}>
      {children}
    </div>
  );
}

const fieldStyle: CSSProperties = {
  display: 'grid',
  gap: 'var(--nt-space-1)',
  fontSize: 'var(--nt-text-sm)',
};

const inputStyle: CSSProperties = {
  font: 'inherit',
  padding: 'var(--nt-space-1-5) var(--nt-space-2)',
  border: 'var(--nt-border-width) solid var(--nt-border-control)',
  borderRadius: 'var(--nt-radius-control)',
  background: 'var(--nt-surface)',
  color: 'var(--nt-text)',
};

/** A small, realistic popover body: a heading that names the dialog, a field and actions. */
function DimensionsForm({ id }: { id: string }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--nt-space-3)', minWidth: 220 }}>
      <h3 id={id} style={{ margin: 0, fontSize: 'var(--nt-text-md)' }}>
        Dimensions
      </h3>
      <label style={fieldStyle}>
        Width
        <input defaultValue="100%" style={inputStyle} />
      </label>
      <label style={fieldStyle}>
        Height
        <input defaultValue="auto" style={inputStyle} />
      </label>
      <Row style={{ justifyContent: 'flex-end', gap: 'var(--nt-space-2)' }}>
        <PopoverClose asChild>
          <Button size="sm" variant="ghost" tone="neutral">
            Cancel
          </Button>
        </PopoverClose>
        <PopoverClose asChild>
          <Button size="sm">Apply</Button>
        </PopoverClose>
      </Row>
    </div>
  );
}

function Example({
  label = 'Dimensions',
  contentProps,
  ...props
}: PopoverProps & { label?: string; contentProps?: Partial<PopoverContentProps> }) {
  const id = `${label.replaceAll(' ', '-')}-title`;
  return (
    <Popover {...props}>
      <PopoverTrigger asChild>
        <Button variant="outline" tone="neutral">
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-labelledby={id} {...contentProps}>
        <DimensionsForm id={id} />
        <PopoverArrow />
      </PopoverContent>
    </Popover>
  );
}

/** Static open popovers must not steal focus from each other or from the page. */
const keepFocus = { onOpenAutoFocus: (event: { preventDefault(): void }) => event.preventDefault() };

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

export const Default: Story = {
  render: (args) => <Example {...args} />,
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Dimensions' });
    await userEvent.click(trigger);
    const dialog = await page().findByRole('dialog', { name: 'Dimensions' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(page().getByRole('textbox', { name: 'Width' })).toHaveFocus();
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

/** Every side, open, with the arrow pointing at the trigger. */
export const Variants: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <Scope style={{ display: 'grid', placeItems: 'center', minHeight: 760 }}>
      {(container) => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, auto)', gap: 'var(--nt-space-24)' }}>
          {SIDES.map((side) => (
            <Popover key={side} {...args} defaultOpen>
              <PopoverTrigger asChild>
                <Button variant="outline" tone="neutral">
                  {side}
                </Button>
              </PopoverTrigger>
              <PopoverContent aria-label={`On the ${side}`} side={side} container={container} {...keepFocus}>
                On the {side}
                <PopoverArrow />
              </PopoverContent>
            </Popover>
          ))}
        </div>
      )}
    </Scope>
  ),
};

/** Width follows the content up to `--nt-popover-max-width`; set `--nt-popover-width` for a fixed size. */
export const Sizes: Story = {
  render: (args) => (
    <Scope style={{ paddingBottom: 220 }}>
      {(container) => (
        <Row style={{ gap: 'var(--nt-space-16)', alignItems: 'flex-start' }}>
          <Popover {...args} defaultOpen>
            <PopoverTrigger asChild>
              <Button variant="soft">Compact</Button>
            </PopoverTrigger>
            <PopoverContent
              aria-label="Compact"
              container={container}
              style={{ '--nt-popover-padding': 'var(--nt-space-2)' } as CSSProperties}
              {...keepFocus}
            >
              Saved.
            </PopoverContent>
          </Popover>
          <Popover {...args} defaultOpen>
            <PopoverTrigger asChild>
              <Button variant="soft">Wide</Button>
            </PopoverTrigger>
            <PopoverContent
              aria-label="Wide"
              container={container}
              style={{ '--nt-popover-width': '20rem' } as CSSProperties}
              {...keepFocus}
            >
              A fixed 20rem panel: longer explanations wrap inside it instead of stretching the popover across the page.
            </PopoverContent>
          </Popover>
        </Row>
      )}
    </Scope>
  ),
};

export const States: Story = {
  render: (args) => (
    <Scope style={{ paddingBottom: 280 }}>
      {(container) => (
        <Row style={{ gap: 'var(--nt-space-24)', alignItems: 'flex-start' }}>
          <Example {...args} label="Closed" />
          <Example {...args} label="Open" defaultOpen contentProps={{ container, ...keepFocus }} />
          <Popover {...args} defaultOpen>
            <PopoverTrigger asChild>
              <Button variant="outline" tone="neutral">
                No arrow
              </Button>
            </PopoverTrigger>
            <PopoverContent aria-label="No arrow" container={container} {...keepFocus}>
              A popover without an arrow.
            </PopoverContent>
          </Popover>
        </Row>
      )}
    </Scope>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger asChild>
        <Button variant="outline" tone="neutral" disabled>
          Unavailable
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Never shown">Never shown.</PopoverContent>
    </Popover>
  ),
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Unavailable' });
    await expect(trigger).toBeDisabled();
    await userEvent.click(trigger, { pointerEventsCheck: 0 });
    await expect(page().queryByRole('dialog')).toBeNull();
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
};

export const DarkMode: Story = {
  // At 400 % zoom the actions fall below the viewport: a popover with an arrow does not scroll.
  parameters: { reflow: { knownIssue: 'UIL-136' } },
  render: (args) => (
    <div
      data-nt-mode="dark"
      style={{
        padding: 'var(--nt-space-8) var(--nt-space-24) 320px',
        background: 'var(--nt-background)',
        color: 'var(--nt-text)',
      }}
    >
      <Scope>
        {(container) => <Example {...args} label="Dark" defaultOpen contentProps={{ container, ...keepFocus }} />}
      </Scope>
    </div>
  ),
};

/** Taller than the room left: capped by the available height and scrollable. */
export const Responsive: Story = {
  parameters: { layout: 'fullscreen' },
  // At 200 % and 400 % zoom the content scrolls, but not with the keyboard (axe scrollable-region-focusable): UIL-137.
  tags: ['known-issue-zoom-200', 'known-issue-zoom-400'],
  render: (args) => (
    <Scope style={{ padding: 'var(--nt-space-4)' }}>
      {(container) => (
        <Popover {...args} defaultOpen>
          <PopoverTrigger asChild>
            <Button variant="outline" tone="neutral">
              Changelog
            </Button>
          </PopoverTrigger>
          <PopoverContent aria-label="Changelog" container={container} {...keepFocus}>
            <ol style={{ margin: 0, paddingInlineStart: 'var(--nt-space-5)' }}>
              {Array.from({ length: 40 }, (_, index) => (
                <li key={index}>Release note number {index + 1}</li>
              ))}
            </ol>
          </PopoverContent>
        </Popover>
      )}
    </Scope>
  ),
};

export const Accessibility: Story = {
  render: (args) => <Example {...args} />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Dimensions' });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await userEvent.keyboard('{Enter}');
    const dialog = await page().findByRole('dialog', { name: 'Dimensions' });
    await expect(trigger).toHaveAttribute('aria-controls', dialog.id);
    await expect(page().getByRole('textbox', { name: 'Width' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(page().getByRole('button', { name: 'Apply' })).toHaveFocus();
    await userEvent.tab();
    await expect(page().getByRole('textbox', { name: 'Width' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

/** Modal: focus trapped, page hidden from assistive technology and inert, scroll locked. */
export const Modal: Story = {
  args: { modal: true },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-4)', justifyItems: 'center' }}>
      <Example {...args} />
      <a href="#elsewhere">A link outside</a>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Dimensions' }));
    await page().findByRole('dialog');
    await waitFor(() => expect(canvas.getByText('A link outside').closest('[aria-hidden="true"]')).not.toBeNull());
    await expect(document.body.style.pointerEvents).toBe('none');
    await userEvent.click(page().getByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(document.body.style.pointerEvents).toBe('');
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Dimensions' })).toHaveFocus());
  },
};

export const Composition: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [saved, setSaved] = useState(0);
    return (
      <div style={{ display: 'grid', gap: 'var(--nt-space-3)', justifyItems: 'center' }}>
        <Popover {...args} open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <IconButton aria-label="Settings" variant="outline" tone="neutral">
              <GearIcon />
            </IconButton>
          </PopoverTrigger>
          <PopoverContent aria-label="Settings" side="right" align="start">
            <form
              style={{ display: 'grid', gap: 'var(--nt-space-3)' }}
              onSubmit={(event) => {
                event.preventDefault();
                setSaved((count) => count + 1);
                setOpen(false);
              }}
            >
              <Row style={{ justifyContent: 'space-between' }}>
                <strong>Settings</strong>
                <PopoverClose asChild>
                  <IconButton aria-label="Close" size="sm" variant="ghost" tone="neutral">
                    <XIcon />
                  </IconButton>
                </PopoverClose>
              </Row>
              <label style={fieldStyle}>
                Display name
                <input defaultValue="Ada" style={inputStyle} />
              </label>
              <Button type="submit" size="sm">
                Save
              </Button>
            </form>
          </PopoverContent>
        </Popover>
        <output>Saved {saved} times</output>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Settings' }));
    await userEvent.click(await page().findByRole('button', { name: 'Save' }));
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(canvas.getByRole('status')).toHaveTextContent('Saved 1 times');
  },
};

export const Customization: Story = {
  render: (args) => (
    <Scope style={{ paddingBottom: 300 }}>
      {(container) => (
        <Example
          {...args}
          label="Branded"
          defaultOpen
          contentProps={{
            container,
            ...keepFocus,
            style: {
              '--nt-popover-radius': 'var(--nt-radius-xl)',
              '--nt-popover-border-color': 'var(--nt-primary-border)',
              '--nt-popover-padding': 'var(--nt-space-6)',
              '--nt-popover-shadow': 'var(--nt-shadow-xl)',
            } as CSSProperties,
          }}
        />
      )}
    </Scope>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-6)', justifyItems: 'start' }}>
      <Popover {...args}>
        <PopoverAnchor
          style={{
            display: 'flex',
            gap: 'var(--nt-space-2)',
            padding: 'var(--nt-space-2)',
            border: 'var(--nt-border-width) dashed var(--nt-border-strong)',
            borderRadius: 'var(--nt-radius-md)',
          }}
        >
          <span style={{ alignSelf: 'center' }}>Anchored to this whole group</span>
          <PopoverTrigger asChild>
            <Button size="sm">Open</Button>
          </PopoverTrigger>
        </PopoverAnchor>
        <PopoverContent aria-label="Anchored" align="start">
          Positioned against the dashed group, not the button.
        </PopoverContent>
      </Popover>
      <Popover {...args}>
        <PopoverTrigger asChild>
          <Button variant="outline" tone="neutral">
            Nothing focusable inside
          </Button>
        </PopoverTrigger>
        <PopoverContent aria-label="Read only">The panel itself receives focus.</PopoverContent>
      </Popover>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Nothing focusable inside' });
    await userEvent.click(trigger);
    const dialog = await page().findByRole('dialog', { name: 'Read only' });
    await waitFor(() => expect(dialog).toHaveFocus());
    // Clicking the trigger again closes it instead of closing and reopening.
    await userEvent.click(trigger);
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
  },
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, open, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  // At 400 % zoom the actions fall below the viewport: a popover with an arrow does not scroll.
  parameters: { layout: 'fullscreen', reflow: { knownIssue: 'UIL-136' } },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section
            key={`${theme}-${mode}`}
            data-nt-theme={theme}
            data-nt-mode={mode}
            aria-label={`${theme} ${mode}`}
            style={{
              minHeight: 380,
              padding: 'var(--nt-space-6)',
              background: 'var(--nt-background)',
              color: 'var(--nt-text)',
            }}
          >
            <p
              style={{ margin: '0 0 var(--nt-space-3)', fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' }}
            >
              {theme} · {mode}
            </p>
            <Scope>
              {(container) => (
                <Example
                  {...args}
                  label={`Dimensions ${theme} ${mode}`}
                  defaultOpen
                  contentProps={{ container, align: 'start', ...keepFocus }}
                />
              )}
            </Scope>
          </section>
        )),
      )}
    </div>
  ),
};
