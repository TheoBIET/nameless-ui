import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DialogClose, DialogContent, DialogPortal, DialogRoot, DialogTrigger } from '../dialog/dialog.tsx';
import { FeedArticle, FeedDescription, FeedLabel, FeedRoot, type FeedRootPrimitiveProps } from './feed.tsx';

interface Item {
  id: string;
  author: string;
  text: string;
}

const ITEMS: Item[] = [
  { id: 'a', author: 'You', text: 'Hello' },
  { id: 'b', author: 'Assistant', text: 'Hi, how can I help?' },
  { id: 'c', author: 'You', text: 'Summarise this' },
];

function Feed({ items = ITEMS, ...props }: Partial<FeedRootPrimitiveProps> & { items?: Item[] }) {
  return (
    <FeedRoot aria-label="Conversation" {...props}>
      {items.map((item, index) => (
        <FeedArticle key={item.id} position={index + 1} data-testid={item.id}>
          <FeedLabel>{item.author}</FeedLabel>
          <FeedDescription>{item.text}</FeedDescription>
          <button type="button">Copy {item.id}</button>
        </FeedArticle>
      ))}
    </FeedRoot>
  );
}

function Page(props: Partial<FeedRootPrimitiveProps> & { items?: Item[] }) {
  return (
    <>
      <button type="button">Before</button>
      <a href="#x">Before link</a>
      <Feed {...props} />
      <span>not focusable</span>
      <textarea aria-label="Composer" />
      <button type="button">After</button>
    </>
  );
}

const articles = () => screen.getAllByRole('article');

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('Feed primitive: roles and attributes', () => {
  it('renders role feed with articles labelled and described by their parts', () => {
    render(<Feed setSize={3} />);
    const feed = screen.getByRole('feed', { name: 'Conversation' });
    expect(feed).toHaveAttribute('data-nt-feed', '');
    const [first, second] = articles();
    expect(first).toHaveAccessibleName('You');
    expect(first).toHaveAccessibleDescription('Hello');
    expect(second).toHaveAccessibleName('Assistant');
    expect(second).toHaveAccessibleDescription('Hi, how can I help?');
    expect(first).toHaveAttribute('aria-posinset', '1');
    expect(second).toHaveAttribute('aria-posinset', '2');
    for (const article of articles()) expect(article).toHaveAttribute('aria-setsize', '3');
    expect(first?.tagName).toBe('ARTICLE');
  });

  it('defaults aria-setsize to -1 (total unknown)', () => {
    render(<Feed />);
    for (const article of articles()) expect(article).toHaveAttribute('aria-setsize', '-1');
  });

  it('keeps a position that does not start at 1 (a page of history)', () => {
    render(
      <FeedRoot aria-label="History" setSize={120}>
        <FeedArticle position={41}>
          <FeedLabel>Message 41</FeedLabel>
        </FeedArticle>
      </FeedRoot>,
    );
    expect(screen.getByRole('article')).toHaveAttribute('aria-posinset', '41');
    expect(screen.getByRole('article')).toHaveAttribute('aria-setsize', '120');
  });

  it('omits aria-labelledby and aria-describedby when the parts are absent, and lets props win', () => {
    render(
      <FeedRoot aria-labelledby="feed-title">
        <h2 id="feed-title">Activity</h2>
        <FeedArticle position={1} data-testid="bare" />
        <FeedArticle position={2} aria-label="Own name" data-testid="named">
          <FeedLabel>Ignored label</FeedLabel>
        </FeedArticle>
      </FeedRoot>,
    );
    expect(screen.getByRole('feed', { name: 'Activity' })).toBeInTheDocument();
    const bare = screen.getByTestId('bare');
    expect(bare).not.toHaveAttribute('aria-labelledby');
    expect(bare).not.toHaveAttribute('aria-describedby');
    expect(screen.getByTestId('named')).toHaveAccessibleName('Own name');
    expect(screen.getByTestId('named')).not.toHaveAttribute('aria-labelledby');
    render(
      <FeedRoot aria-label="x">
        <FeedArticle position={1} aria-labelledby="custom" data-testid="custom-article">
          <span id="custom">Custom</span>
          <FeedLabel>Part</FeedLabel>
        </FeedArticle>
      </FeedRoot>,
    );
    expect(screen.getByTestId('custom-article')).toHaveAccessibleName('Custom');
  });

  it('sets aria-busy="true" only while busy', () => {
    const { rerender } = render(<Feed />);
    const feed = screen.getByRole('feed');
    expect(feed).not.toHaveAttribute('aria-busy');
    rerender(<Feed busy />);
    expect(feed).toHaveAttribute('aria-busy', 'true');
    rerender(<Feed busy={false} />);
    expect(feed).not.toHaveAttribute('aria-busy');
  });

  it('is not a live region', () => {
    render(<Feed busy />);
    const feed = screen.getByRole('feed');
    expect(feed).not.toHaveAttribute('aria-live');
    expect(feed).not.toHaveAttribute('aria-relevant');
    for (const article of articles()) expect(article).not.toHaveAttribute('aria-live');
  });

  it('reports a feed without an accessible name', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <FeedRoot>
        <FeedArticle position={1} />
      </FeedRoot>,
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining('Feed has no accessible name'));
  });

  it('stays silent about a missing name in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <FeedRoot>
        <FeedArticle position={1} />
      </FeedRoot>,
    );
    expect(error).not.toHaveBeenCalled();
  });

  it('passes the ref and props through, with asChild', () => {
    const rootRef = createRef<HTMLDivElement>();
    const articleRef = createRef<HTMLElement>();
    render(
      <FeedRoot aria-label="x" ref={rootRef} className="feed" asChild>
        <section>
          <FeedArticle position={1} ref={articleRef} className="item" />
        </section>
      </FeedRoot>,
    );
    const feed = screen.getByRole('feed');
    expect(feed.tagName).toBe('SECTION');
    expect(rootRef.current).toBe(feed);
    expect(feed).toHaveClass('feed');
    expect(articleRef.current).toBe(screen.getByRole('article'));
    expect(screen.getByRole('article')).toHaveClass('item');
  });

  it('renders on the server', () => {
    const html = renderToString(<Feed busy setSize={3} />);
    expect(html).toContain('role="feed"');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('aria-posinset="2"');
    expect(html).toContain('aria-setsize="3"');
    expect(html).toContain('<article');
  });
});

describe('Feed primitive: roving tab stop', () => {
  it('makes exactly one article tabbable: the first by default, the last with tabStop="last"', () => {
    const { unmount } = render(<Feed />);
    expect(articles().map((a) => a.tabIndex)).toEqual([0, -1, -1]);
    unmount();
    render(<Feed tabStop="last" />);
    expect(articles().map((a) => a.tabIndex)).toEqual([-1, -1, 0]);
  });

  it('moves the tab stop to the article focus entered last, also through a descendant', async () => {
    const user = userEvent.setup();
    render(<Page />);
    await user.click(screen.getByRole('button', { name: 'Copy b' }));
    expect(articles().map((a) => a.tabIndex)).toEqual([-1, 0, -1]);
    await user.click(screen.getByRole('button', { name: 'After' }));
    expect(articles().map((a) => a.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('is one stop in the tab order, back on the article focused last', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <FeedRoot aria-label="Notifications">
          {ITEMS.map((item, index) => (
            <FeedArticle key={item.id} position={index + 1} data-testid={item.id}>
              <FeedLabel>{item.text}</FeedLabel>
            </FeedArticle>
          ))}
        </FeedRoot>
        <button type="button">After</button>
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Before' }));
    await user.tab();
    expect(screen.getByTestId('a')).toHaveFocus();
    await user.keyboard('{PageDown}{PageDown}');
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByTestId('c')).toHaveFocus();
  });

  it('with tabStop="last", follows the newest article until the user focuses one', () => {
    const { rerender } = render(<Feed tabStop="last" items={ITEMS.slice(0, 2)} />);
    expect(articles().map((a) => a.tabIndex)).toEqual([-1, 0]);
    rerender(<Feed tabStop="last" items={ITEMS} />);
    expect(articles().map((a) => a.tabIndex)).toEqual([-1, -1, 0]);
    act(() => articles()[0]?.focus());
    rerender(<Feed tabStop="last" items={[...ITEMS, { id: 'd', author: 'Assistant', text: 'Done' }]} />);
    expect(articles().map((a) => a.tabIndex)).toEqual([0, -1, -1, -1]);
  });

  it('never leaves the tab stop on a removed article', () => {
    const { rerender } = render(<Feed />);
    act(() => articles()[2]?.focus());
    act(() => screen.getByRole('button', { name: 'Copy b' }).focus());
    rerender(<Feed items={[ITEMS[0] as Item, ITEMS[2] as Item]} />);
    expect(articles().map((a) => a.tabIndex)).toEqual([-1, 0]);
  });
});

describe('Feed primitive: focus repair', () => {
  it('moves focus to the article that took the place of a removed focused one', async () => {
    const { rerender } = render(<Page />);
    act(() => articles()[1]?.focus());
    rerender(<Page items={[ITEMS[0] as Item, ITEMS[2] as Item]} />);
    await act(async () => {});
    expect(screen.getByTestId('c')).toHaveFocus();
  });

  it('moves focus to the previous article when the last one is removed', async () => {
    const { rerender } = render(<Page />);
    act(() => screen.getByRole('button', { name: 'Copy c' }).focus());
    rerender(<Page items={ITEMS.slice(0, 2)} />);
    await act(async () => {});
    expect(screen.getByTestId('b')).toHaveFocus();
  });

  it('moves focus to the article when a focused descendant disappears', async () => {
    function WithDisappearingButton() {
      const [decided, setDecided] = useState(false);
      return (
        <FeedRoot aria-label="Run">
          <FeedArticle position={1} data-testid="approval">
            <FeedLabel>Approval</FeedLabel>
            {decided ? <p>Approved</p> : <button onClick={() => setDecided(true)}>Approve</button>}
          </FeedArticle>
        </FeedRoot>
      );
    }
    const user = userEvent.setup();
    render(<WithDisappearingButton />);
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    await act(async () => {});
    expect(screen.getByTestId('approval')).toHaveFocus();
  });

  it('removes articles changed inside a nested component, not through the root', async () => {
    let remove: () => void = () => {};
    function Items() {
      const [items, setItems] = useState(ITEMS);
      remove = () => setItems((current) => current.slice(1));
      return items.map((item, index) => (
        <FeedArticle key={item.id} position={index + 1} data-testid={item.id}>
          <FeedLabel>{item.author}</FeedLabel>
        </FeedArticle>
      ));
    }
    render(
      <FeedRoot aria-label="Inner state">
        <Items />
      </FeedRoot>,
    );
    act(() => screen.getByTestId('a').focus());
    act(() => remove());
    await act(async () => {});
    expect(screen.getByTestId('b')).toHaveFocus();
    expect(screen.getByTestId('b').tabIndex).toBe(0);
  });

  it('moves focus to the article that took the place of one a dialog opened from it deleted', async () => {
    function Inbox() {
      const [items, setItems] = useState(ITEMS);
      return (
        <FeedRoot aria-label="Inbox">
          {items.map((item, index) => (
            <FeedArticle key={item.id} position={index + 1} data-testid={item.id}>
              <FeedLabel>{item.author}</FeedLabel>
              <DialogRoot>
                <DialogTrigger>Delete {item.id}</DialogTrigger>
                <DialogPortal>
                  <DialogContent aria-label={`Delete ${item.id}?`}>
                    <button type="button" onClick={() => setItems((all) => all.filter(({ id }) => id !== item.id))}>
                      Confirm
                    </button>
                  </DialogContent>
                </DialogPortal>
              </DialogRoot>
            </FeedArticle>
          ))}
        </FeedRoot>
      );
    }
    const user = userEvent.setup();
    render(<Inbox />);
    await user.click(screen.getByRole('button', { name: 'Delete b' }));
    await user.click(await screen.findByRole('button', { name: 'Confirm' }));
    await act(async () => new Promise((resolve) => setTimeout(resolve, 10)));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByTestId('c')).toHaveFocus();
  });

  it('repairs focus when the dialog closes after deleting the article it was opened from', async () => {
    function Inbox() {
      const [items, setItems] = useState(ITEMS);
      const [target, setTarget] = useState<string | null>(null);
      return (
        <>
          <Feed items={items} />
          <DialogRoot open={target !== null} onOpenChange={(open) => !open && setTarget(null)}>
            <DialogPortal>
              <DialogContent aria-label="Delete?">
                <button type="button" onClick={() => setItems((all) => all.filter(({ id }) => id !== target))}>
                  Confirm
                </button>
                <DialogClose>Done</DialogClose>
              </DialogContent>
            </DialogPortal>
          </DialogRoot>
          <button type="button" onClick={() => setTarget('c')}>
            Open for c
          </button>
        </>
      );
    }
    const user = userEvent.setup();
    render(<Inbox />);
    // Open from the last article's button, as a menu item inside it would.
    act(() => screen.getByRole('button', { name: 'Copy c' }).focus());
    act(() => screen.getByRole('button', { name: 'Open for c' }).click());
    await user.click(await screen.findByRole('button', { name: 'Confirm' }));
    expect(screen.queryByTestId('c')).toBeNull();
    // Focus is still in the dialog: nothing to repair yet.
    expect(screen.getByRole('button', { name: 'Confirm' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Done' }));
    await act(async () => new Promise((resolve) => setTimeout(resolve, 10)));
    expect(screen.getByTestId('b')).toHaveFocus();
  });

  it('does not pull focus back when the user had left the feed', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Page />);
    act(() => articles()[1]?.focus());
    await user.click(screen.getByRole('button', { name: 'After' }));
    rerender(<Page items={[ITEMS[0] as Item, ITEMS[2] as Item]} />);
    await act(async () => {});
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('does not pull focus back after leaving the feed, then clicking nothing', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Page />);
    act(() => articles()[1]?.focus());
    await user.click(screen.getByRole('button', { name: 'After' }));
    await user.click(screen.getByText('not focusable'));
    expect(document.body).toHaveFocus();
    rerender(<Page items={[ITEMS[0] as Item, ITEMS[2] as Item]} />);
    await act(async () => {});
    expect(document.body).toHaveFocus();
  });

  it('does not pull focus back after a blur to nothing, then a removal', async () => {
    const { rerender } = render(<Page />);
    act(() => articles()[1]?.focus());
    act(() => (document.activeElement as HTMLElement).blur());
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    rerender(<Page items={[ITEMS[0] as Item, ITEMS[2] as Item]} />);
    await act(async () => {});
    expect(document.body).toHaveFocus();
  });

  it('does not move focus when new articles arrive', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Page />);
    await user.click(screen.getByRole('textbox', { name: 'Composer' }));
    rerender(<Page items={[...ITEMS, { id: 'd', author: 'Assistant', text: 'New' }]} />);
    await act(async () => {});
    expect(screen.getByRole('textbox', { name: 'Composer' })).toHaveFocus();
  });
});

describe('Feed primitive: keyboard', () => {
  it('Page Down and Page Up move focus between articles, from an article or a descendant', async () => {
    const user = userEvent.setup();
    render(<Page />);
    act(() => articles()[0]?.focus());
    await user.keyboard('{PageDown}');
    expect(screen.getByTestId('b')).toHaveFocus();
    await user.keyboard('{PageDown}');
    expect(screen.getByTestId('c')).toHaveFocus();
    await user.keyboard('{PageUp}');
    expect(screen.getByTestId('b')).toHaveFocus();
    act(() => screen.getByRole('button', { name: 'Copy c' }).focus());
    await user.keyboard('{PageUp}');
    expect(screen.getByTestId('b')).toHaveFocus();
  });

  it('stops at both ends without wrapping, and lets the edge key through', () => {
    render(<Page />);
    act(() => articles()[2]?.focus());
    const down = fireEvent.keyDown(articles()[2] as HTMLElement, { key: 'PageDown' });
    expect(screen.getByTestId('c')).toHaveFocus();
    expect(down).toBe(true);
    act(() => articles()[0]?.focus());
    const up = fireEvent.keyDown(articles()[0] as HTMLElement, { key: 'PageUp' });
    expect(screen.getByTestId('a')).toHaveFocus();
    expect(up).toBe(true);
    const moved = fireEvent.keyDown(articles()[0] as HTMLElement, { key: 'PageDown' });
    expect(moved).toBe(false);
  });

  it('Ctrl+End moves to the first focusable element after the feed', async () => {
    const user = userEvent.setup();
    render(<Page />);
    act(() => screen.getByRole('button', { name: 'Copy a' }).focus());
    await user.keyboard('{Control>}{End}{/Control}');
    expect(screen.getByRole('textbox', { name: 'Composer' })).toHaveFocus();
  });

  it('Ctrl+Home moves to the focusable element just before the feed', async () => {
    const user = userEvent.setup();
    render(<Page />);
    act(() => articles()[2]?.focus());
    await user.keyboard('{Control>}{Home}{/Control}');
    expect(screen.getByRole('link', { name: 'Before link' })).toHaveFocus();
  });

  it('Ctrl+End and Ctrl+Home stay inside a modal, skipping the hidden page', async () => {
    render(
      <>
        <button type="button">Page</button>
        <DialogRoot defaultOpen>
          <DialogPortal>
            <DialogContent aria-label="History">
              <Feed />
              <button type="button">Reply</button>
            </DialogContent>
          </DialogPortal>
        </DialogRoot>
      </>,
    );
    await act(async () => {});
    // The modal hides the page with aria-hidden: nothing before the feed is reachable.
    expect(screen.getByRole('button', { name: 'Page', hidden: true }).closest('[aria-hidden="true"]')).not.toBeNull();
    act(() => articles()[1]?.focus());
    expect(fireEvent.keyDown(articles()[1] as HTMLElement, { key: 'Home', ctrlKey: true })).toBe(true);
    expect(screen.getByTestId('b')).toHaveFocus();
    expect(fireEvent.keyDown(articles()[1] as HTMLElement, { key: 'End', ctrlKey: true })).toBe(false);
    expect(screen.getByRole('button', { name: 'Reply' })).toHaveFocus();
  });

  it('Ctrl+End and Ctrl+Home do nothing when there is nothing to reach', () => {
    render(<Feed />);
    act(() => articles()[1]?.focus());
    expect(fireEvent.keyDown(articles()[1] as HTMLElement, { key: 'End', ctrlKey: true })).toBe(true);
    expect(fireEvent.keyDown(articles()[1] as HTMLElement, { key: 'Home', ctrlKey: true })).toBe(true);
    expect(screen.getByTestId('b')).toHaveFocus();
  });

  it('ignores the keys with other modifiers (Ctrl+Page Down switches browser tabs)', () => {
    render(<Page />);
    act(() => articles()[0]?.focus());
    for (const init of [
      { key: 'PageDown', ctrlKey: true },
      { key: 'PageDown', shiftKey: true },
      { key: 'PageDown', altKey: true },
      { key: 'PageDown', metaKey: true },
      { key: 'End', ctrlKey: true, shiftKey: true },
      { key: 'End' },
      { key: 'Home', ctrlKey: true, altKey: true },
    ]) {
      expect(fireEvent.keyDown(articles()[0] as HTMLElement, init)).toBe(true);
      expect(screen.getByTestId('a')).toHaveFocus();
    }
  });

  it('ignores the keys during IME composition (UIL-40)', () => {
    render(<Page />);
    act(() => articles()[0]?.focus());
    expect(fireEvent.keyDown(articles()[0] as HTMLElement, { key: 'PageDown', isComposing: true })).toBe(true);
    expect(fireEvent.keyDown(articles()[0] as HTMLElement, { key: 'PageDown', keyCode: 229 })).toBe(true);
    expect(fireEvent.keyDown(articles()[0] as HTMLElement, { key: 'End', ctrlKey: true, keyCode: 229 })).toBe(true);
    expect(screen.getByTestId('a')).toHaveFocus();
  });

  it('leaves the keys to text fields inside an article', () => {
    render(
      <FeedRoot aria-label="Editable">
        <FeedArticle position={1}>
          <textarea aria-label="Edit message" />
        </FeedArticle>
        <FeedArticle position={2} data-testid="second" />
      </FeedRoot>,
    );
    const field = screen.getByRole('textbox', { name: 'Edit message' });
    act(() => field.focus());
    expect(fireEvent.keyDown(field, { key: 'PageDown' })).toBe(true);
    expect(fireEvent.keyDown(field, { key: 'End', ctrlKey: true })).toBe(true);
    expect(field).toHaveFocus();
  });

  it('respects a user handler that prevents the default', async () => {
    const user = userEvent.setup();
    render(<Page onKeyDown={(event) => event.preventDefault()} />);
    act(() => articles()[0]?.focus());
    await user.keyboard('{PageDown}');
    expect(screen.getByTestId('a')).toHaveFocus();
  });

  it('a nested feed handles its own articles; its edge key reaches the outer feed', async () => {
    const user = userEvent.setup();
    render(
      <FeedRoot aria-label="Outer">
        <FeedArticle position={1} data-testid="outer-1">
          <FeedRoot aria-label="Inner">
            <FeedArticle position={1} data-testid="inner-1" />
            <FeedArticle position={2} data-testid="inner-2" />
          </FeedRoot>
        </FeedArticle>
        <FeedArticle position={2} data-testid="outer-2" />
      </FeedRoot>,
    );
    act(() => screen.getByTestId('inner-1').focus());
    await user.keyboard('{PageDown}');
    expect(screen.getByTestId('inner-2')).toHaveFocus();
    await user.keyboard('{PageDown}');
    expect(screen.getByTestId('outer-2')).toHaveFocus();
  });
});
