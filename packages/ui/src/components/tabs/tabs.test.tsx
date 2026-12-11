import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import * as TabsPrimitive from '../../primitives/tabs/index.ts';
import { DirectionProvider } from '../../utils/direction.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsProps } from './tabs.tsx';

function Example({ disabledValue, ...props }: Partial<TabsProps> & { disabledValue?: string }) {
  return (
    <Tabs defaultValue="one" {...props}>
      <TabsList aria-label="Sections">
        {['one', 'two', 'three'].map((value) => (
          <TabsTrigger key={value} value={value} disabled={value === disabledValue}>
            Tab {value}
          </TabsTrigger>
        ))}
      </TabsList>
      {['one', 'two', 'three'].map((value) => (
        <TabsContent key={value} value={value}>
          Panel {value}
        </TabsContent>
      ))}
    </Tabs>
  );
}

const tab = (name: string) => screen.getByRole('tab', { name: `Tab ${name}` });

describe('Tabs', () => {
  it('wires tablist, tabs and panels with ARIA', () => {
    render(<Example />);
    const list = screen.getByRole('tablist', { name: 'Sections' });
    expect(list).toHaveAttribute('aria-orientation', 'horizontal');
    expect(screen.getAllByRole('tab')).toHaveLength(3);

    const selected = tab('one');
    expect(selected).toHaveAttribute('aria-selected', 'true');
    expect(selected).toHaveAttribute('data-state', 'active');
    expect(tab('two')).toHaveAttribute('aria-selected', 'false');

    const panel = screen.getByRole('tabpanel', { name: 'Tab one' });
    expect(panel).toHaveTextContent('Panel one');
    expect(panel).toHaveAttribute('tabindex', '0');
    expect(selected).toHaveAttribute('aria-controls', panel.id);
    expect(panel).toHaveAttribute('aria-labelledby', selected.id);

    // Inactive panels stay in the DOM (aria-controls targets exist) but are hidden and empty.
    const hidden = document.getElementById(tab('two').getAttribute('aria-controls') ?? '');
    expect(hidden).toHaveAttribute('hidden');
    expect(hidden).toBeEmptyDOMElement();
  });

  it('has one tab stop, then tabs into the active panel', async () => {
    const user = userEvent.setup();
    render(<Example defaultValue="two" />);
    await user.tab();
    expect(tab('two')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();
    await user.tab({ shift: true });
    expect(tab('two')).toHaveFocus();
  });

  it('selects on focus with arrows, wraps, and supports Home / End (automatic)', async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    const user = userEvent.setup();
    render(<Example onValueChange={onValueChange} />);
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(tab('two')).toHaveFocus();
    expect(tab('two')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel two');
    await user.keyboard('{End}');
    expect(tab('three')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowRight}');
    expect(tab('one')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(tab('three')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(tab('one')).toHaveAttribute('aria-selected', 'true');
    // Up / Down do nothing in a horizontal list.
    await user.keyboard('{ArrowDown}');
    expect(tab('one')).toHaveFocus();
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['two', 'three', 'one', 'three', 'one']);
  });

  it('moves focus without selecting in manual mode; Enter and Space select', async () => {
    const user = userEvent.setup();
    render(<Example activationMode="manual" />);
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(tab('two')).toHaveFocus();
    expect(tab('one')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Enter}');
    expect(tab('two')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowRight}');
    await user.keyboard(' ');
    expect(tab('three')).toHaveAttribute('aria-selected', 'true');
  });

  it('selects on click', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(tab('three'));
    expect(tab('three')).toHaveAttribute('aria-selected', 'true');
    expect(tab('three')).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel three');
  });

  it('uses Up / Down in a vertical list and announces the orientation', async () => {
    const user = userEvent.setup();
    render(<Example orientation="vertical" />);
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(tab('one')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(tab('two')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowUp}');
    expect(tab('one')).toHaveAttribute('aria-selected', 'true');
  });

  it('mirrors Left / Right in RTL (prop or DirectionProvider)', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Example dir="rtl" />);
    await user.tab();
    await user.keyboard('{ArrowLeft}');
    expect(tab('two')).toHaveFocus();
    unmount();

    render(
      <DirectionProvider dir="rtl">
        <Example />
      </DirectionProvider>,
    );
    expect(screen.getByRole('tablist').closest('[dir]')).toHaveAttribute('dir', 'rtl');
    await user.tab();
    await user.keyboard('{ArrowLeft}');
    expect(tab('two')).toHaveFocus();
  });

  it('skips and ignores disabled tabs', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Example disabledValue="two" />);
    expect(tab('two')).toBeDisabled();
    expect(tab('two')).toHaveAttribute('data-disabled');
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(tab('three')).toHaveFocus();
    await user.click(tab('two'));
    expect(tab('three')).toHaveAttribute('aria-selected', 'true');
  });

  it('works controlled', async () => {
    function Controlled() {
      const [value, setValue] = useState('one');
      return (
        <>
          <output>{value}</output>
          <button type="button" onClick={() => setValue('three')}>
            external
          </button>
          <Example value={value} onValueChange={setValue} />
        </>
      );
    }
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(tab('two'));
    expect(screen.getByRole('status')).toHaveTextContent('two');
    await user.click(screen.getByRole('button', { name: 'external' }));
    expect(tab('three')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel three');
  });

  it('ignores user input when controlled without a handler', async () => {
    const user = userEvent.setup();
    render(<Example value="one" />);
    await user.click(tab('two'));
    expect(tab('one')).toHaveAttribute('aria-selected', 'true');
  });

  it('keeps children of forceMount panels mounted but hidden', async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Form">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a" forceMount>
          <input aria-label="Name" />
        </TabsContent>
        <TabsContent value="b">B panel</TabsContent>
      </Tabs>,
    );
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Ada');
    await user.click(screen.getByRole('tab', { name: 'B' }));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'A' }));
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Ada');
  });

  it('exposes variant and size on the parts and renders the indicator', () => {
    render(<Example variant="pills" size="sm" className="custom" />);
    const list = screen.getByRole('tablist');
    const root = list.parentElement;
    expect(root).toHaveClass('nt-tabs', 'custom');
    expect(root).toHaveAttribute('data-variant', 'pills');
    expect(root).toHaveAttribute('data-size', 'sm');
    expect(list).toHaveClass('nt-tabs-list');
    expect(list).toHaveAttribute('data-variant', 'pills');
    expect(tab('one')).toHaveClass('nt-tabs-trigger');
    expect(tab('one')).toHaveAttribute('data-size', 'sm');
    expect(screen.getByRole('tabpanel')).toHaveClass('nt-tabs-content');
    expect(list).toHaveAttribute('data-indicator');
    const indicator = list.querySelector('.nt-tabs-indicator');
    expect(indicator).toHaveAttribute('aria-hidden', 'true');
    expect(indicator?.getAttribute('style')).toContain('--nt-tabs-indicator-width: 0px');
  });

  it('forwards refs to the DOM nodes', () => {
    const root = createRef<HTMLDivElement>();
    const list = createRef<HTMLDivElement>();
    const trigger = createRef<HTMLButtonElement>();
    const content = createRef<HTMLDivElement>();
    render(
      <Tabs ref={root} defaultValue="a">
        <TabsList ref={list} aria-label="Refs">
          <TabsTrigger ref={trigger} value="a">
            A
          </TabsTrigger>
        </TabsList>
        <TabsContent ref={content} value="a">
          A
        </TabsContent>
      </Tabs>,
    );
    expect(root.current).toHaveClass('nt-tabs');
    expect(list.current).toHaveAttribute('role', 'tablist');
    expect(trigger.current).toBeInstanceOf(HTMLButtonElement);
    expect(content.current).toHaveAttribute('role', 'tabpanel');
  });

  it('renders the selected panel on the server', () => {
    const html = renderToString(<Example defaultValue="two" />).replaceAll('<!-- -->', '');
    expect(html).toContain('Panel two');
    expect(html).not.toContain('Panel one');
    expect(html).toContain('role="tablist"');
    // The selected tab is the tab stop before hydration.
    expect(html).toMatch(/<button[^>]*tabindex="0"[^>]*>Tab two<\/button>/i);
  });
});

describe('TabsPrimitive', () => {
  it('is unstyled and composable through the namespace', async () => {
    const user = userEvent.setup();
    render(
      <TabsPrimitive.Root defaultValue="x">
        <TabsPrimitive.List aria-label="Headless" loop={false}>
          <TabsPrimitive.Trigger value="x">X</TabsPrimitive.Trigger>
          <TabsPrimitive.Trigger value="y">Y</TabsPrimitive.Trigger>
        </TabsPrimitive.List>
        <TabsPrimitive.Content value="x">X panel</TabsPrimitive.Content>
        <TabsPrimitive.Content value="y">Y panel</TabsPrimitive.Content>
      </TabsPrimitive.Root>,
    );
    expect(screen.getByRole('tablist')).not.toHaveAttribute('class');
    await user.tab();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'X' })).toHaveFocus();
    await user.keyboard('{End}{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Y' })).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Y panel');
  });

  it('throws a helpful error outside the root', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<TabsPrimitive.Trigger value="a">A</TabsPrimitive.Trigger>)).toThrow(
      '`TabsTrigger` must be used within `Tabs`',
    );
    vi.restoreAllMocks();
  });
});
