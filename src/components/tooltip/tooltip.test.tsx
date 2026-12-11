import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as TooltipPrimitive from '../../primitives/tooltip/index.ts';
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  type TooltipProps,
} from './tooltip.tsx';

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const setup = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

function Example(props: Partial<TooltipProps>) {
  return (
    <>
      <Tooltip content="Save the document" {...props}>
        <button type="button">Save</button>
      </Tooltip>
      <button type="button">Elsewhere</button>
    </>
  );
}

const trigger = () => screen.getByRole('button', { name: 'Save' });

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
});

afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
});

describe('Tooltip', () => {
  it('opens on hover after the default 600 ms delay and describes the trigger only while open', async () => {
    const user = setup();
    render(<Example />);
    expect(trigger()).not.toHaveAttribute('aria-describedby');
    await user.hover(trigger());
    await advance(500);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    await advance(100);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Save the document');
    expect(tooltip).toHaveClass('nt-tooltip-content');
    expect(tooltip).toHaveAttribute('data-state', 'delayed-open');
    expect(tooltip).toHaveAttribute('data-side', 'top');
    expect(trigger()).toHaveAttribute('aria-describedby', tooltip.id);
    expect(trigger()).toHaveAccessibleDescription('Save the document');
    // The tooltip describes; it never names.
    expect(trigger()).toHaveAccessibleName('Save');
  });

  it('cancels the delayed open when the pointer leaves first', async () => {
    const user = setup();
    render(<Example />);
    await user.hover(trigger());
    await advance(300);
    await user.unhover(trigger());
    await advance(1000);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('opens immediately on keyboard focus and closes on blur', async () => {
    const user = setup();
    render(<Example />);
    await user.tab();
    expect(trigger()).toHaveFocus();
    expect(screen.getByRole('tooltip')).toHaveAttribute('data-state', 'instant-open');
    await user.tab();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(trigger()).not.toHaveAttribute('aria-describedby');
  });

  it('closes on Escape without moving focus', async () => {
    const onOpenChange = vi.fn();
    const user = setup();
    render(<Example onOpenChange={onOpenChange} />);
    await user.tab();
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('closes on trigger click and pointer down, and does not reopen from the click focus', async () => {
    const user = setup();
    render(<Example />);
    await user.hover(trigger());
    await advance(600);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.click(trigger());
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it('never opens from touch', async () => {
    const user = setup();
    render(<Example />);
    await user.pointer({ keys: '[TouchA]', target: trigger() });
    await advance(1000);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    // A long press: down, wait, up.
    await user.pointer({ keys: '[TouchA>]', target: trigger() });
    await advance(1000);
    await user.pointer({ keys: '[/TouchA]', target: trigger() });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('skips the delay when moving to another trigger, then waits again after skipDelayDuration', async () => {
    const user = setup();
    render(
      <TooltipProvider delayDuration={200} skipDelayDuration={300}>
        <Tooltip content="First tip" disableHoverableContent>
          <button type="button">First</button>
        </Tooltip>
        <Tooltip content="Second tip" disableHoverableContent>
          <button type="button">Second</button>
        </Tooltip>
      </TooltipProvider>,
    );
    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });
    await user.hover(first);
    await advance(200);
    expect(screen.getByRole('tooltip')).toHaveTextContent('First tip');
    await user.hover(second);
    // Instantly, and only one tooltip at a time.
    expect(screen.getByRole('tooltip')).toHaveTextContent('Second tip');
    expect(screen.getByRole('tooltip')).toHaveAttribute('data-state', 'instant-open');
    await user.unhover(second);
    await advance(400);
    await user.hover(first);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    await advance(200);
    expect(screen.getByRole('tooltip')).toHaveTextContent('First tip');
  });

  it('lets a root override the provider delay', async () => {
    const user = setup();
    render(
      <TooltipProvider delayDuration={1000}>
        <Tooltip content="Quick" delayDuration={0}>
          <button type="button">Fast</button>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.hover(screen.getByRole('button', { name: 'Fast' }));
    await advance(0);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Quick');
  });

  it('stays open while the pointer moves onto the content, closes when it leaves the grace area', async () => {
    const user = setup();
    render(<Example />);
    await user.hover(trigger());
    await advance(600);
    const tooltip = screen.getByRole('tooltip');
    fireEvent.pointerLeave(trigger(), { clientX: 10, clientY: 0 });
    fireEvent.pointerMove(tooltip, { clientX: 10, clientY: -10 });
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.pointerLeave(tooltip, { clientX: 10, clientY: -20 });
    fireEvent.pointerMove(document.body, { clientX: 500, clientY: 500 });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('closes as soon as the pointer leaves with disableHoverableContent', async () => {
    const user = setup();
    render(<Example disableHoverableContent />);
    await user.hover(trigger());
    await advance(600);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.unhover(trigger());
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('works controlled', async () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <output>{open ? 'open' : 'closed'}</output>
          <Tooltip content="Controlled tip" open={open} onOpenChange={setOpen}>
            <button type="button">Save</button>
          </Tooltip>
        </>
      );
    }
    const user = setup();
    render(<Controlled />);
    await user.tab();
    expect(screen.getByRole('status')).toHaveTextContent('open');
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('status')).toHaveTextContent('closed');
  });

  it('stays open when controlled without a handler', async () => {
    const user = setup();
    render(<Example open />);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('announces aria-label instead of the visible content', () => {
    render(
      <Tooltip content={<kbd>⌘S</kbd>} aria-label="Command S" defaultOpen>
        <button type="button">Save</button>
      </Tooltip>,
    );
    const tooltip = screen.getByRole('tooltip', { name: 'Command S' });
    expect(tooltip.textContent).toContain('⌘S');
    expect(screen.getByText('⌘S').closest('[aria-hidden="true"]')).not.toBeNull();
    expect(trigger()).toHaveAccessibleDescription('Command S');
  });

  it('merges an existing aria-describedby on the trigger', () => {
    render(
      <>
        <p id="hint">Extra hint</p>
        <Tooltip content="Tip" defaultOpen>
          <button type="button" aria-describedby="hint">
            Save
          </button>
        </Tooltip>
      </>,
    );
    expect(trigger().getAttribute('aria-describedby')).toBe(`hint ${screen.getByRole('tooltip').id}`);
  });

  it('renders the arrow and positions with the given side and offset', () => {
    render(<Example defaultOpen side="right" align="start" className="custom" />);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveClass('nt-tooltip-content', 'custom');
    expect(tooltip).toHaveAttribute('data-align', 'start');
    expect(tooltip.querySelector('svg.nt-tooltip-arrow')).toHaveAttribute('aria-hidden', 'true');
  });

  it('can be portaled into a container and hide its arrow', () => {
    const container = document.createElement('div');
    document.body.append(container);
    render(<Example defaultOpen arrow={false} container={container} />);
    expect(container).toContainElement(screen.getByRole('tooltip'));
    expect(screen.getByRole('tooltip').querySelector('svg')).toBeNull();
    container.remove();
  });

  it('renders only the trigger when content is empty', () => {
    render(<Example content="" defaultOpen />);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(trigger()).toBeInTheDocument();
  });

  it('keeps the trigger ref and forwards the content ref', () => {
    const triggerRef = createRef<HTMLButtonElement>();
    const contentRef = createRef<HTMLDivElement>();
    render(
      <TooltipRoot defaultOpen>
        <TooltipTrigger ref={triggerRef}>Save</TooltipTrigger>
        <TooltipContent ref={contentRef}>
          Tip
          <TooltipArrow />
        </TooltipContent>
      </TooltipRoot>,
    );
    expect(triggerRef.current).toBe(trigger());
    expect(trigger()).toHaveAttribute('type', 'button');
    expect(contentRef.current).toBe(screen.getByRole('tooltip'));
  });

  it('renders on the server without the tooltip', () => {
    const html = renderToString(<Example defaultOpen />);
    expect(html).toContain('Save');
    expect(html).toContain('data-state="instant-open"');
    expect(html).not.toContain('role="tooltip"');
  });
});

describe('TooltipPrimitive', () => {
  it('is unstyled and supports forceMount through the portal', async () => {
    const user = setup();
    render(
      <TooltipPrimitive.Provider delayDuration={0}>
        <TooltipPrimitive.Root>
          <TooltipPrimitive.Trigger>Info</TooltipPrimitive.Trigger>
          <TooltipPrimitive.Portal forceMount>
            <TooltipPrimitive.Content data-testid="content">
              Details
              <TooltipPrimitive.Arrow />
            </TooltipPrimitive.Content>
          </TooltipPrimitive.Portal>
        </TooltipPrimitive.Root>
      </TooltipPrimitive.Provider>,
    );
    const content = screen.getByTestId('content');
    expect(content).toHaveAttribute('data-state', 'closed');
    expect(content).not.toHaveAttribute('class');
    await user.tab();
    expect(content).toHaveAttribute('data-state', 'instant-open');
  });
});
