import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, StrictMode, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as Collapsible from './index.ts';

function Example({
  unmountOnClose,
  contentProps,
  ...props
}: Collapsible.RootProps &
  Pick<Collapsible.ContentProps, 'unmountOnClose'> & { contentProps?: Collapsible.ContentProps }) {
  return (
    <Collapsible.Root data-testid="root" {...props}>
      <Collapsible.Trigger>Details</Collapsible.Trigger>
      <Collapsible.Content data-testid="content" unmountOnClose={unmountOnClose} {...contentProps}>
        <input aria-label="Note" />
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

const trigger = () => screen.getByRole('button', { name: 'Details' });
const content = () => screen.getByTestId('content');
/** What the browser does when find-in-page matches inside the content. */
const find = (node: HTMLElement) => node.dispatchEvent(new Event('beforematch', { bubbles: true }));

describe('Collapsible', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('wires the trigger to the content and toggles on click, Enter and Space', async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const user = userEvent.setup();
    render(<Example onOpenChange={onOpenChange} />);
    expect(trigger()).toHaveAttribute('type', 'button');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).toHaveAttribute('aria-controls', content().id);
    expect(screen.getByTestId('root')).toHaveAttribute('data-state', 'closed');
    expect(content()).not.toBeVisible();

    await user.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(content()).not.toHaveAttribute('hidden');
    for (const part of [screen.getByTestId('root'), trigger(), content()])
      expect(part).toHaveAttribute('data-state', 'open');

    await user.keyboard('{Enter}');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard(' ');
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(onOpenChange.mock.calls).toEqual([[true], [false], [true]]);
  });

  it('keeps the children and their state while closed, findable by the browser', async () => {
    const user = userEvent.setup();
    render(<Example defaultOpen />);
    await user.type(screen.getByRole('textbox'), 'kept');
    await user.click(trigger());
    expect(content()).toHaveAttribute('hidden', 'until-found');
    await user.click(trigger());
    expect(screen.getByRole('textbox')).toHaveValue('kept');
  });

  it('unmounts the children with unmountOnClose, and is then plainly hidden', async () => {
    const user = userEvent.setup();
    render(<Example defaultOpen unmountOnClose />);
    await user.click(trigger());
    expect(content()).toBeEmptyDOMElement();
    expect(content()).toHaveAttribute('hidden', '');
  });

  it('keeps the plain hidden attribute where until-found is not supported', () => {
    const { prototype } = HTMLElement;
    const support = Object.getOwnPropertyDescriptor(prototype, 'onbeforematch');
    // oxlint-disable-next-line typescript/no-dynamic-delete
    delete (prototype as Partial<HTMLElement> & { onbeforematch?: unknown }).onbeforematch;
    try {
      render(<Example />);
      expect(content()).toHaveAttribute('hidden', '');
    } finally {
      if (support) Object.defineProperty(prototype, 'onbeforematch', support);
    }
  });

  it('opens synchronously, without animation, when find-in-page matches', async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const user = userEvent.setup();
    render(<Example onOpenChange={onOpenChange} />);
    // Outside act(): the content must be open when the event returns, the browser scrolls right after.
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', false);
    find(content());
    expect(content()).toHaveAttribute('data-state', 'open');
    expect(content()).not.toHaveAttribute('hidden');
    expect(content()).toHaveAttribute('data-instant');
    vi.unstubAllGlobals();
    expect(onOpenChange.mock.calls).toEqual([[true]]);

    await user.click(trigger());
    expect(content()).not.toHaveAttribute('data-instant');
  });

  it('ignores a match inside a nested collapsible that is hidden itself', () => {
    render(
      <Collapsible.Root>
        <Collapsible.Trigger>Outer</Collapsible.Trigger>
        <Collapsible.Content data-testid="outer">
          <Example />
        </Collapsible.Content>
      </Collapsible.Root>,
    );
    act(() => void find(content()));
    expect(content()).toHaveAttribute('data-state', 'open');
    expect(screen.getByTestId('outer')).toHaveAttribute('data-state', 'closed');
  });

  it('does not toggle nor open on find while disabled', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Example />);
    expect(content()).toHaveAttribute('hidden', 'until-found');
    rerender(<Example disabled />);
    expect(trigger()).toBeDisabled();
    expect(trigger()).toHaveAttribute('data-disabled');
    expect(content()).toHaveAttribute('hidden', '');
    await user.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('can be controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Example open={open} onOpenChange={setOpen} />
          <button type="button" onClick={() => setOpen(true)}>
            Show
          </button>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'Show' }));
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    await user.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('stays closed when the parent does not accept the change', async () => {
    const user = userEvent.setup();
    render(<Example open={false} />);
    await user.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('skips the animation on first render only', async () => {
    const user = userEvent.setup();
    render(<Example defaultOpen />);
    expect(content()).toHaveAttribute('data-instant');
    await user.click(trigger());
    expect(content()).not.toHaveAttribute('data-instant');
  });

  it('waits for the closing animation before hiding', async () => {
    const user = userEvent.setup();
    render(<Example defaultOpen contentProps={{ style: { animationName: 'close', animationDuration: '200ms' } }} />);
    await user.click(trigger());
    expect(content()).toHaveAttribute('data-state', 'closed');
    expect(content()).not.toHaveAttribute('hidden');
    fireEvent(content(), new Event('animationend', { bubbles: true }));
    expect(content()).toHaveAttribute('hidden', 'until-found');
  });

  it('hides at once when the animation lasts 0s (reduced motion)', async () => {
    const user = userEvent.setup();
    render(<Example defaultOpen contentProps={{ style: { animationName: 'close', animationDuration: '0s' } }} />);
    await user.click(trigger());
    expect(content()).toHaveAttribute('hidden', 'until-found');
  });

  it('composes handlers, honours preventDefault, forwards refs and supports asChild', async () => {
    const user = userEvent.setup();
    const refs = {
      root: createRef<HTMLDivElement>(),
      trigger: createRef<HTMLButtonElement>(),
      content: createRef<HTMLDivElement>(),
    };
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <Collapsible.Root asChild ref={refs.root}>
        <section>
          <Collapsible.Trigger asChild ref={refs.trigger} onClick={onClick}>
            <button type="button" className="mine">
              Details
            </button>
          </Collapsible.Trigger>
          <Collapsible.Content ref={refs.content}>Text</Collapsible.Content>
        </section>
      </Collapsible.Root>,
    );
    expect(refs.root.current?.tagName).toBe('SECTION');
    expect(refs.trigger.current).toBe(trigger());
    expect(trigger()).toHaveClass('mine');
    expect(refs.content.current).toHaveTextContent('Text');
    await user.click(trigger());
    expect(onClick).toHaveBeenCalledOnce();
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders on the server and hydrates without a warning', () => {
    const error = vi.spyOn(console, 'error');
    const ui = (
      <StrictMode>
        <Example />
      </StrictMode>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(ui);
    document.body.append(container);
    // Readable by search engines, hidden until the script runs.
    expect(content()).toHaveAttribute('hidden', '');
    expect(content().querySelector('input')).not.toBeNull();
    render(ui, { container, hydrate: true });
    expect(content()).toHaveAttribute('hidden', 'until-found');
    expect(error).not.toHaveBeenCalled();
  });

  it('throws a helpful error outside its root', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Collapsible.Trigger />)).toThrow('`CollapsibleTrigger` must be used within `Collapsible`');
  });
});
