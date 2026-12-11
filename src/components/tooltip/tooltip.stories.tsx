import { CopyIcon, FloppyDiskIcon, PencilSimpleIcon, ShareIcon, TrashIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  type TooltipProps,
} from './tooltip.tsx';

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  args: { content: 'Save changes', onOpenChange: fn(), children: <Button>Save</Button> },
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
    content: { control: 'text' },
    children: { control: false },
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

// A function: stories are also rendered on the server (docs site), where there is no document.
const page = () => within(document.body);

/** Portals open tooltips into the story (inside its theme scope) so the accessibility checks see them. */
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

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Save' });
    await userEvent.hover(trigger);
    const tooltip = await page().findByRole('tooltip', {}, { timeout: 2000 });
    await expect(tooltip).toHaveTextContent('Save changes');
    await expect(trigger).toHaveAccessibleDescription('Save changes');
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
    await userEvent.unhover(trigger);
    await userEvent.pointer({ coords: { clientX: 0, clientY: 0 }, target: document.body });
    await waitFor(() => expect(page().queryByRole('tooltip')).toBeNull());
  },
};

/** Every side, open, with the arrow pointing at the trigger. */
export const Variants: Story = {
  render: (args: TooltipProps) => (
    <Scope style={{ padding: 'var(--nt-space-16) var(--nt-space-24)' }}>
      {(container) => (
        <Row style={{ gap: 'var(--nt-space-24)' }}>
          {SIDES.map((side) => (
            <Tooltip key={side} {...args} content={`On the ${side}`} side={side} defaultOpen container={container}>
              <Button variant="outline" tone="neutral">
                {side}
              </Button>
            </Tooltip>
          ))}
        </Row>
      )}
    </Scope>
  ),
};

/** Short labels stay on one line; long descriptions wrap at `--nt-tooltip-max-width`. */
export const Sizes: Story = {
  render: (args: TooltipProps) => (
    <Scope style={{ padding: 'var(--nt-space-16) 0' }}>
      {(container) => (
        <Row style={{ gap: 'var(--nt-space-24)', alignItems: 'flex-start' }}>
          <Tooltip {...args} content="Copy" side="bottom" defaultOpen container={container}>
            <Button variant="soft">Short</Button>
          </Tooltip>
          <Tooltip
            {...args}
            content="Copies the share link with view-only access. Anyone with the link can open the document."
            side="bottom"
            defaultOpen
            container={container}
          >
            <Button variant="soft">Long description</Button>
          </Tooltip>
        </Row>
      )}
    </Scope>
  ),
};

export const States: Story = {
  render: (args: TooltipProps) => (
    <Scope style={{ padding: 'var(--nt-space-16) 0' }}>
      {(container) => (
        <Row style={{ gap: 'var(--nt-space-16)' }}>
          <Tooltip {...args} content="Hover or focus me">
            <Button variant="outline" tone="neutral">
              Closed
            </Button>
          </Tooltip>
          <Tooltip {...args} content="Open" side="bottom" defaultOpen container={container}>
            <Button variant="outline" tone="neutral">
              Open
            </Button>
          </Tooltip>
          <Tooltip {...args} content="No arrow" side="bottom" arrow={false} defaultOpen container={container}>
            <Button variant="outline" tone="neutral">
              Without arrow
            </Button>
          </Tooltip>
        </Row>
      )}
    </Scope>
  ),
};

/** Disabled buttons get no pointer or focus events: keep them focusable so the tooltip can explain why. */
export const Disabled: Story = {
  render: (args: TooltipProps) => (
    <Tooltip {...args} content="You need edit rights to publish">
      <Button disabled focusableWhenDisabled>
        Publish
      </Button>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Publish' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(await page().findByRole('tooltip')).toHaveTextContent('You need edit rights to publish');
    await expect(button).toHaveAttribute('aria-disabled', 'true');
  },
};

export const DarkMode: Story = {
  render: (args: TooltipProps) => (
    <div
      data-nt-mode="dark"
      style={{
        padding: 'var(--nt-space-16) var(--nt-space-24)',
        background: 'var(--nt-background)',
        color: 'var(--nt-text)',
      }}
    >
      <Scope>
        {(container) => (
          <Tooltip {...args} content="Dark tooltip" defaultOpen container={container}>
            <Button>Dark mode</Button>
          </Tooltip>
        )}
      </Scope>
    </div>
  ),
};

/** Near the viewport edge the tooltip shifts and flips to stay readable. */
export const Responsive: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args: TooltipProps) => (
    <Scope style={{ display: 'flex', justifyContent: 'flex-end', padding: 'var(--nt-space-2)' }}>
      {(container) => (
        <Tooltip
          {...args}
          content="Pinned to the right edge: shifted inside the viewport and flipped below."
          side="top"
          defaultOpen
          container={container}
        >
          <IconButton aria-label="Share" variant="ghost" tone="neutral">
            <ShareIcon />
          </IconButton>
        </Tooltip>
      )}
    </Scope>
  ),
};

export const Accessibility: Story = {
  render: (args: TooltipProps) => (
    <Tooltip {...args} content="Delete the selected rows">
      <IconButton aria-label="Delete" tone="danger" variant="soft">
        <TrashIcon />
      </IconButton>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Delete' });
    await expect(button).not.toHaveAttribute('aria-describedby');
    // Keyboard focus opens without delay.
    await userEvent.tab();
    const tooltip = page().getByRole('tooltip');
    await expect(button).toHaveAttribute('aria-describedby', tooltip.id);
    await expect(button).toHaveAccessibleName('Delete');
    await expect(button).toHaveAccessibleDescription('Delete the selected rows');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('tooltip')).toBeNull());
    await expect(button).toHaveFocus();
    await expect(button).not.toHaveAttribute('aria-describedby');
  },
};

/** A toolbar sharing delays: once one tooltip is open, the next shows instantly. */
export const Composition: Story = {
  render: () => (
    <TooltipProvider delayDuration={300}>
      <div
        role="toolbar"
        aria-label="Document"
        style={{ display: 'flex', gap: 'var(--nt-space-1)', padding: 'var(--nt-space-1)' }}
      >
        <Tooltip content="Save (⌘S)" aria-label="Save, Command S">
          <IconButton aria-label="Save" variant="ghost" tone="neutral">
            <FloppyDiskIcon />
          </IconButton>
        </Tooltip>
        <Tooltip content="Copy">
          <IconButton aria-label="Copy" variant="ghost" tone="neutral">
            <CopyIcon />
          </IconButton>
        </Tooltip>
        <TooltipRoot>
          <TooltipTrigger asChild>
            <IconButton aria-label="Edit" variant="ghost" tone="neutral">
              <PencilSimpleIcon />
            </IconButton>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            Edit (compound API)
            <TooltipArrow />
          </TooltipContent>
        </TooltipRoot>
      </div>
    </TooltipProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole('button', { name: 'Save' }));
    await expect(await page().findByRole('tooltip', {}, { timeout: 2000 })).toHaveTextContent('Save (⌘S)');
    await userEvent.hover(canvas.getByRole('button', { name: 'Copy' }));
    // Skip delay: no waiting, and only one tooltip at a time.
    await waitFor(() => expect(page().getAllByRole('tooltip')).toHaveLength(1), { timeout: 200 });
    await expect(page().getByRole('tooltip')).toHaveTextContent('Copy');
  },
};

export const Customization: Story = {
  render: (args: TooltipProps) => (
    <Scope style={{ padding: 'var(--nt-space-16) var(--nt-space-24)' }}>
      {(container) => (
        <Row style={{ gap: 'var(--nt-space-24)' }}>
          <Tooltip
            {...args}
            content="Primary tooltip via tokens"
            defaultOpen
            container={container}
            style={
              {
                '--nt-tooltip-bg': 'var(--nt-primary)',
                '--nt-tooltip-fg': 'var(--nt-primary-foreground)',
                '--nt-tooltip-radius': 'var(--nt-radius-full)',
                '--nt-tooltip-padding-x': 'var(--nt-space-3)',
              } as CSSProperties
            }
          >
            <Button variant="outline">Tokens</Button>
          </Tooltip>
          <Tooltip
            {...args}
            content={<kbd style={{ fontFamily: 'inherit' }}>⌘ ⇧ P</kbd>}
            aria-label="Command Shift P"
            side="bottom"
            sideOffset={12}
            defaultOpen
            container={container}
          >
            <Button variant="outline">Shortcut</Button>
          </Tooltip>
        </Row>
      )}
    </Scope>
  ),
};

export const EdgeCases: Story = {
  render: (args: TooltipProps) => (
    <Row style={{ gap: 'var(--nt-space-8)' }}>
      <Tooltip {...args} content="">
        <Button variant="ghost" tone="neutral">
          Empty content: no tooltip
        </Button>
      </Tooltip>
      <Tooltip {...args} content="Instant" delayDuration={0}>
        <Button variant="ghost" tone="neutral">
          No delay
        </Button>
      </Tooltip>
      <Tooltip {...args} content="Closes when the pointer leaves the trigger" disableHoverableContent>
        <Button variant="ghost" tone="neutral">
          Not hoverable
        </Button>
      </Tooltip>
      <Tooltip {...args} content="Wraps a link">
        <a href="#docs">A link trigger</a>
      </Tooltip>
    </Row>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const empty = canvas.getByRole('button', { name: /Empty content/ });
    await userEvent.hover(empty);
    await new Promise((resolve) => setTimeout(resolve, 700));
    await expect(page().queryByRole('tooltip')).toBeNull();
    await expect(empty).not.toHaveAttribute('aria-describedby');
    await userEvent.hover(canvas.getByRole('button', { name: 'No delay' }));
    await expect(await page().findByRole('tooltip')).toHaveTextContent('Instant');
  },
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, open, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args: TooltipProps) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section
            key={`${theme}-${mode}`}
            data-nt-theme={theme}
            data-nt-mode={mode}
            aria-label={`${theme} ${mode}`}
            style={{
              padding: 'var(--nt-space-6) var(--nt-space-6) var(--nt-space-16)',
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
                <Tooltip {...args} content={`Tooltip in ${theme}`} side="right" defaultOpen container={container}>
                  <Button variant="outline" tone="neutral">
                    Trigger
                  </Button>
                </Tooltip>
              )}
            </Scope>
          </section>
        )),
      )}
    </div>
  ),
};
