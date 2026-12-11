import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { FeedArticle, FeedDescription, FeedLabel, FeedRoot } from './feed.tsx';

const meta = {
  title: 'Primitives/Feed',
  component: FeedRoot,
  parameters: {
    docs: {
      description: {
        component:
          'Headless APG Feed: `role="feed"` with `article`s. Page Down and Page Up move between articles, Ctrl+End ' +
          'and Ctrl+Home leave the feed. Not a live region: new articles are not announced.',
      },
    },
  },
} satisfies Meta<typeof FeedRoot>;

export default meta;
type Story = StoryObj<typeof meta>;

const feedStyle: CSSProperties = {
  display: 'grid',
  gap: 'var(--nt-space-3)',
  width: 'min(100%, 480px)',
  maxHeight: 360,
  overflowY: 'auto',
  padding: 'var(--nt-space-2)',
};

const articleStyle: CSSProperties = {
  display: 'grid',
  gap: 'var(--nt-space-1)',
  padding: 'var(--nt-space-3)',
  border: '1px solid var(--nt-color-border)',
  borderRadius: 'var(--nt-radius-md)',
  color: 'var(--nt-color-fg)',
  background: 'var(--nt-color-bg)',
};

const labelStyle: CSSProperties = { fontWeight: 600 };

interface Notification {
  id: number;
  title: string;
  body: string;
}

const NOTIFICATIONS: Notification[] = [
  { id: 1, title: 'Build passed, 09:12', body: 'main is green after 14 checks.' },
  { id: 2, title: 'Review requested, 09:40', body: 'Ada asked you to review “Add Feed primitive”.' },
  { id: 3, title: 'Deploy finished, 10:05', body: 'Version 0.19.2 is live.' },
  { id: 4, title: 'Comment, 10:31', body: 'Grace replied to your comment on the roadmap.' },
];

function Notifications() {
  const [items, setItems] = useState(NOTIFICATIONS);
  return (
    <div style={{ display: 'grid', gap: 'var(--nt-space-3)' }}>
      <button type="button">Before the feed</button>
      <h2 id="notifications-title" style={{ margin: 0 }}>
        Notifications
      </h2>
      <FeedRoot aria-labelledby="notifications-title" setSize={items.length} style={feedStyle}>
        {items.map((item, index) => (
          <FeedArticle key={item.id} position={index + 1} style={articleStyle}>
            <FeedLabel style={labelStyle}>{item.title}</FeedLabel>
            <FeedDescription>{item.body}</FeedDescription>
            <button
              type="button"
              style={{ justifySelf: 'start' }}
              onClick={() => setItems((current) => current.filter((other) => other.id !== item.id))}
            >
              Dismiss
            </button>
          </FeedArticle>
        ))}
      </FeedRoot>
      <button type="button">After the feed</button>
    </div>
  );
}

/** A notification list: every notification is an article; Dismiss removes it and focus moves to the next one. */
export const Default: Story = {
  render: () => <Notifications />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const feed = canvas.getByRole('feed', { name: 'Notifications' });
    const articles = () => within(feed).getAllByRole('article');
    await expect(articles()[0]).toHaveAccessibleName('Build passed, 09:12');
    await expect(articles()[0]).toHaveAccessibleDescription('main is green after 14 checks.');
    await expect(articles().map((article) => article.tabIndex)).toEqual([0, -1, -1, -1]);

    await userEvent.click(canvas.getByRole('button', { name: 'Before the feed' }));
    await userEvent.tab();
    await expect(articles()[0]).toHaveFocus();
    await userEvent.keyboard('{PageDown}{PageDown}');
    await expect(articles()[2]).toHaveFocus();
    await userEvent.keyboard('{PageUp}');
    await expect(articles()[1]).toHaveFocus();
    await userEvent.keyboard('{Control>}{End}{/Control}');
    await expect(canvas.getByRole('button', { name: 'After the feed' })).toHaveFocus();
    // Back into the last article's button: that article becomes the feed's tab stop.
    await userEvent.tab({ shift: true });
    await expect(within(articles()[3] as HTMLElement).getByRole('button', { name: 'Dismiss' })).toHaveFocus();
    await expect(articles().map((article) => article.tabIndex)).toEqual([-1, -1, -1, 0]);
    await userEvent.keyboard('{Control>}{Home}{/Control}');
    await expect(canvas.getByRole('button', { name: 'Before the feed' })).toHaveFocus();

    // Dismissing removes the focused button with its article: focus goes to the article that took its place.
    await userEvent.click(within(articles()[1] as HTMLElement).getByRole('button', { name: 'Dismiss' }));
    await waitFor(() => expect(articles()).toHaveLength(3));
    await waitFor(() => expect(articles()[1]).toHaveFocus());
    await expect(articles()[1]).toHaveAccessibleName('Deploy finished, 10:05');
    // The last one: focus goes back to the previous article.
    await userEvent.click(within(articles()[2] as HTMLElement).getByRole('button', { name: 'Dismiss' }));
    await waitFor(() => expect(articles()[1]).toHaveFocus());
    await expect(articles().map((article) => article.getAttribute('aria-setsize'))).toEqual(['2', '2']);
  },
};

const ANSWER = 'A feed is a structure, not a live region. New articles are not announced; the reader moves to them.';

function TranscriptDemo() {
  const [messages, setMessages] = useState([
    { id: 1, author: 'You', text: 'What is an APG feed?' },
    { id: 2, author: 'Assistant', text: 'A list of articles that loads more as you read.' },
  ]);
  const [streaming, setStreaming] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  const ask = () => {
    if (streaming) return;
    const id = Date.now();
    setMessages((current) => [
      ...current,
      { id, author: 'You', text: 'Is it announced?' },
      { id: id + 1, author: 'Assistant', text: '' },
    ]);
    setStreaming(true);
    const words = ANSWER.split(' ');
    let count = 0;
    timer.current = setInterval(() => {
      count += 1;
      setMessages((current) =>
        current.map((message) =>
          message.id === id + 1 ? { ...message, text: words.slice(0, count).join(' ') } : message,
        ),
      );
      if (count >= words.length) {
        clearInterval(timer.current);
        setStreaming(false);
      }
    }, 60);
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--nt-space-3)' }}>
      <FeedRoot aria-label="Conversation" busy={streaming} tabStop="last" style={feedStyle}>
        {messages.map((message, index) => (
          <FeedArticle key={message.id} position={index + 1} style={articleStyle}>
            <FeedLabel style={labelStyle}>{message.author}</FeedLabel>
            <FeedDescription>{message.text || '…'}</FeedDescription>
          </FeedArticle>
        ))}
      </FeedRoot>
      <button type="button" onClick={ask}>
        Ask a question
      </button>
    </div>
  );
}

/**
 * A transcript: `tabStop="last"` keeps the tab stop on the newest message, and `busy` sets `aria-busy` while an
 * answer streams in. Focus stays on the button while messages arrive.
 */
export const Transcript: Story = {
  render: () => <TranscriptDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const feed = canvas.getByRole('feed', { name: 'Conversation' });
    const articles = () => within(feed).getAllByRole('article');
    await expect(articles().map((article) => article.tabIndex)).toEqual([-1, 0]);
    const ask = canvas.getByRole('button', { name: 'Ask a question' });
    await userEvent.click(ask);
    await expect(feed).toHaveAttribute('aria-busy', 'true');
    await expect(articles().map((article) => article.tabIndex)).toEqual([-1, -1, -1, 0]);
    await waitFor(() => expect(feed).not.toHaveAttribute('aria-busy'), { timeout: 5000 });
    await expect(articles()[3]).toHaveAccessibleDescription(ANSWER);
    await expect(feed).not.toHaveAttribute('aria-live');
    await expect(ask).toHaveFocus();
  },
};
