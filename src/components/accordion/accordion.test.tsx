import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import * as AccordionPrimitive from '../../primitives/accordion/index.ts';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, type AccordionProps } from './accordion.tsx';

function Example({ disabledValue, ...props }: AccordionProps & { disabledValue?: string }) {
  return (
    <Accordion {...props}>
      {['one', 'two', 'three'].map((value) => (
        <AccordionItem key={value} value={value} disabled={value === disabledValue}>
          <AccordionTrigger>Item {value}</AccordionTrigger>
          <AccordionContent>
            Content {value} <button type="button">Action {value}</button>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

const trigger = (name: string) => screen.getByRole('button', { name: `Item ${name}` });
const openItems = () =>
  screen
    .getAllByRole('button', { name: /^Item/ })
    .filter((button) => button.getAttribute('aria-expanded') === 'true')
    .map((button) => button.textContent);

describe('Accordion', () => {
  it('wires headings, triggers and named regions', () => {
    render(<Example defaultValue="one" />);
    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings.map((heading) => heading.textContent)).toEqual(['Item one', 'Item two', 'Item three']);
    // The trigger is the only element of its heading (APG).
    expect(headings[0]?.children).toHaveLength(1);
    expect(within(headings[0] as HTMLElement).getByRole('button')).toBe(trigger('one'));
    const region = screen.getByRole('region', { name: 'Item one' });
    expect(region).toHaveTextContent('Content one');
    expect(trigger('one')).toHaveAttribute('aria-controls', region.id);
    // `until-found` does not take the element itself out of the accessibility tree: no landmark while closed.
    expect(document.querySelectorAll('[role="region"], [aria-labelledby]')).toHaveLength(1);
  });

  it('renders the headings at the level asked for', () => {
    render(<Example headingLevel={4} />);
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(3);
  });

  it('opens one item at a time and closes the open one', async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    const user = userEvent.setup();
    render(<Example onValueChange={onValueChange} />);
    expect(openItems()).toEqual([]);
    await user.click(trigger('one'));
    await user.click(trigger('two'));
    expect(openItems()).toEqual(['Item two']);
    await user.click(trigger('two'));
    expect(openItems()).toEqual([]);
    expect(onValueChange.mock.calls).toEqual([['one'], ['two'], ['']]);
  });

  it('keeps one item open with collapsible={false}, and says so', async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    const user = userEvent.setup();
    render(<Example defaultValue="one" collapsible={false} onValueChange={onValueChange} />);
    expect(trigger('one')).toHaveAttribute('aria-disabled', 'true');
    expect(trigger('two')).not.toHaveAttribute('aria-disabled');
    await user.click(trigger('one'));
    expect(openItems()).toEqual(['Item one']);
    expect(onValueChange).not.toHaveBeenCalled();
    await user.click(trigger('two'));
    expect(openItems()).toEqual(['Item two']);
    expect(trigger('one')).not.toHaveAttribute('aria-disabled');
  });

  it('opens several items with type="multiple", as groups rather than landmarks', async () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    const user = userEvent.setup();
    render(<Example type="multiple" defaultValue={['three']} onValueChange={onValueChange} />);
    await user.click(trigger('one'));
    expect(openItems()).toEqual(['Item one', 'Item three']);
    await user.click(trigger('three'));
    expect(openItems()).toEqual(['Item one']);
    expect(onValueChange.mock.calls).toEqual([[['three', 'one']], [['one']]]);
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Item one' })).toBeInTheDocument();
  });

  it('keeps both items when two open in the same update', () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(<Example type="multiple" onValueChange={onValueChange} />);
    act(() => {
      trigger('one').click();
      trigger('two').click();
    });
    expect(openItems()).toEqual(['Item one', 'Item two']);
  });

  it('can be controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <>
          <Example value={value} onValueChange={setValue} />
          <output>{value}</output>
          <button type="button" onClick={() => setValue('three')}>
            Last
          </button>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'Last' }));
    expect(openItems()).toEqual(['Item three']);
    await user.click(trigger('one'));
    expect(screen.getByRole('status')).toHaveTextContent('one');
  });

  it('toggles with Enter and Space, every trigger being a tab stop', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(trigger('one')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(openItems()).toEqual(['Item one']);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Action one' })).toHaveFocus();
    await user.tab();
    expect(trigger('two')).toHaveFocus();
    await user.keyboard(' ');
    expect(openItems()).toEqual(['Item two']);
  });

  it('moves between triggers with arrows, Home and End, skipping disabled ones', async () => {
    const user = userEvent.setup();
    render(<Example disabledValue="two" />);
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(trigger('three')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(trigger('one')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(trigger('three')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(trigger('one')).toHaveFocus();
    await user.keyboard('{End}');
    expect(trigger('three')).toHaveFocus();
    // Browser shortcuts (Alt+Arrow, Ctrl+Home…) are left alone.
    await user.keyboard('{Control>}{Home}{/Control}');
    expect(trigger('three')).toHaveFocus();
    expect(openItems()).toEqual([]);
  });

  it('leaves the keys of the content alone, and those of a nested accordion to it', async () => {
    const user = userEvent.setup();
    render(
      <Accordion defaultValue="outer">
        <AccordionItem value="outer">
          <AccordionTrigger>Outer</AccordionTrigger>
          <AccordionContent>
            <input aria-label="Text" defaultValue="abc" />
            <Example />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="last">
          <AccordionTrigger>Last</AccordionTrigger>
          <AccordionContent>Last content</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    await user.click(screen.getByRole('textbox'));
    await user.keyboard('{Home}{ArrowDown}');
    expect(screen.getByRole('textbox')).toHaveFocus();

    await user.click(trigger('one'));
    expect(openItems()).toEqual(['Item one']);
    await user.keyboard('{ArrowUp}');
    expect(trigger('three')).toHaveFocus();
    screen.getByRole('button', { name: 'Outer' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus();
  });

  it('disables one item, or all of them', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Example disabledValue="two" />);
    expect(trigger('two')).toBeDisabled();
    await user.click(trigger('two'));
    expect(openItems()).toEqual([]);
    rerender(<Example disabled />);
    for (const button of screen.getAllByRole('button', { name: /^Item/ })) expect(button).toBeDisabled();
  });

  it('opens the item find-in-page matches, closing the other', () => {
    render(<Example defaultValue="one" />);
    const target = document.getElementById(trigger('three').getAttribute('aria-controls') ?? '');
    expect(target).toHaveAttribute('hidden', 'until-found');
    act(() => void target?.dispatchEvent(new Event('beforematch', { bubbles: true })));
    expect(openItems()).toEqual(['Item three']);
  });

  it('merges className, sets variant and size, forwards refs', () => {
    const refs = {
      root: createRef<HTMLDivElement>(),
      item: createRef<HTMLDivElement>(),
      trigger: createRef<HTMLButtonElement>(),
      content: createRef<HTMLDivElement>(),
    };
    render(
      <Accordion ref={refs.root} variant="enclosed" size="sm" className="mine" defaultValue="a">
        <AccordionItem ref={refs.item} value="a" className="item">
          <AccordionTrigger ref={refs.trigger} className="trigger">
            Title
          </AccordionTrigger>
          <AccordionContent ref={refs.content} className="content">
            Body
          </AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    expect(refs.root.current).toHaveClass('nt-accordion', 'mine');
    expect(refs.root.current).toHaveAttribute('data-variant', 'enclosed');
    expect(refs.root.current).toHaveAttribute('data-size', 'sm');
    expect(refs.item.current).toHaveClass('nt-accordion-item', 'item');
    expect(refs.trigger.current).toBe(screen.getByRole('button', { name: 'Title' }));
    expect(refs.trigger.current).toHaveClass('nt-accordion-trigger', 'trigger');
    expect(refs.content.current).toHaveClass('nt-accordion-content', 'content');
  });

  it('renders on the server with the open item visible and every content in the HTML', () => {
    const html = renderToString(<Example defaultValue="two" />);
    expect(html.match(/hidden=""/g)).toHaveLength(2);
    for (const value of ['one', 'two', 'three']) expect(html).toContain(`Action <!-- -->${value}`);
  });

  it('has headless parts', async () => {
    const user = userEvent.setup();
    render(
      <AccordionPrimitive.Root>
        <AccordionPrimitive.Item value="a">
          <AccordionPrimitive.Header asChild>
            <p>
              <AccordionPrimitive.Trigger>Bare</AccordionPrimitive.Trigger>
            </p>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content>Text</AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      </AccordionPrimitive.Root>,
    );
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Bare' }));
    expect(screen.getByRole('region', { name: 'Bare' })).toHaveTextContent('Text');
  });
});
