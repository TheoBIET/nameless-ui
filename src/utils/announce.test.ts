import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  ANNOUNCER_ATTRIBUTE,
  CLEAR_AFTER,
  CLEAR_TO_SET_DELAY,
  FIRST_MESSAGE_DELAY,
  announce,
  clearAnnouncer,
  configureAnnouncer,
  mountAnnouncer,
} from './announce.ts';
import { hideOthers, isAlwaysVisible } from './hide-others.ts';

const containers = () => document.querySelectorAll(`[${ANNOUNCER_ATTRIBUTE}]`);
const region = (politeness: 'polite' | 'assertive') =>
  document.querySelector<HTMLElement>(`[${ANNOUNCER_ATTRIBUTE}] [aria-live="${politeness}"]`)!;

/** Every non-empty text a region shows, in order: what a screen reader would speak. */
function record(politeness: 'polite' | 'assertive' = 'polite') {
  const spoken: string[] = [];
  const node = region(politeness);
  const observer = new MutationObserver(() => {
    const text = node.textContent;
    if (spoken.at(-1) !== text) spoken.push(text);
  });
  observer.observe(node, { childList: true, characterData: true, subtree: true });
  return {
    /** The messages set, without the clears between them. */
    get messages() {
      return spoken.filter((text) => text !== '');
    },
    get raw() {
      return spoken;
    },
    stop: () => observer.disconnect(),
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  for (const container of containers()) container.remove();
  configureAnnouncer({ minInterval: 1000 });
});

afterEach(() => {
  clearAnnouncer();
  vi.useRealTimers();
});

describe('announce', () => {
  it('mounts one container with a polite and an assertive atomic region, before any message', () => {
    mountAnnouncer();
    mountAnnouncer();
    expect(containers()).toHaveLength(1);
    const [container] = containers();
    expect(document.body.firstElementChild).toBe(container);
    expect(container).not.toHaveAttribute('aria-live');
    for (const politeness of ['polite', 'assertive'] as const) {
      expect(region(politeness)).toHaveAttribute('aria-atomic', 'true');
      expect(region(politeness)).toBeEmptyDOMElement();
    }
    // Visually hidden without any stylesheet.
    expect((container as HTMLElement).style.position).toBe('absolute');
    expect((container as HTMLElement).style.width).toBe('1px');
  });

  it('waits after inserting the regions before the first message, then sets it', async () => {
    announce('Saved');
    expect(region('polite')).toBeEmptyDOMElement();
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + CLEAR_TO_SET_DELAY - 1);
    expect(region('polite')).toBeEmptyDOMElement();
    await vi.advanceTimersByTimeAsync(1);
    expect(region('polite')).toHaveTextContent('Saved');
  });

  it('speaks queued messages in order, at most one per interval', async () => {
    mountAnnouncer();
    const log = record();
    announce('One');
    announce('Two');
    announce('Three');
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + CLEAR_TO_SET_DELAY);
    expect(log.messages).toEqual(['One']);
    await vi.advanceTimersByTimeAsync(999);
    expect(log.messages).toEqual(['One']);
    await vi.advanceTimersByTimeAsync(1);
    expect(log.messages).toEqual(['One', 'Two']);
    await vi.advanceTimersByTimeAsync(1000);
    expect(log.messages).toEqual(['One', 'Two', 'Three']);
    log.stop();
  });

  it('honours a configured interval', async () => {
    configureAnnouncer({ minInterval: 300 });
    mountAnnouncer();
    const log = record();
    announce('One');
    announce('Two');
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + 300 + CLEAR_TO_SET_DELAY);
    expect(log.messages).toEqual(['One', 'Two']);
    log.stop();
  });

  it('replaces a queued message with the same id', async () => {
    mountAnnouncer();
    const log = record();
    announce('Thinking');
    announce('Running 1 tool', { id: 'tools' });
    announce('Running 2 tools', { id: 'tools' });
    announce('Running 3 tools', { id: 'tools' });
    await vi.advanceTimersByTimeAsync(5000);
    expect(log.messages).toEqual(['Thinking', 'Running 3 tools']);
    log.stop();
  });

  it('replaces a message with the same id between the clear and the set of an idle region', async () => {
    mountAnnouncer();
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY);
    const log = record();
    announce('Loading', { id: 'save' });
    await vi.advanceTimersByTimeAsync(CLEAR_TO_SET_DELAY - 30);
    announce('Save', { id: 'save' });
    await vi.advanceTimersByTimeAsync(5000);
    expect(log.messages).toEqual(['Save']);
    log.stop();
  });

  it('does not replace the message between the clear and the set with one of another id', async () => {
    mountAnnouncer();
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY);
    const log = record();
    announce('Loading', { id: 'save' });
    await vi.advanceTimersByTimeAsync(10);
    announce('Uploaded', { id: 'upload' });
    announce('Done');
    await vi.advanceTimersByTimeAsync(5000);
    expect(log.messages).toEqual(['Loading', 'Uploaded', 'Done']);
    log.stop();
  });

  it('queues a new message when the one with the same id was already spoken', async () => {
    mountAnnouncer();
    const log = record();
    announce('Running 1 tool', { id: 'tools' });
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + CLEAR_TO_SET_DELAY);
    announce('Running 2 tools', { id: 'tools' });
    await vi.advanceTimersByTimeAsync(2000);
    expect(log.messages).toEqual(['Running 1 tool', 'Running 2 tools']);
    log.stop();
  });

  it('clears the region then sets it, so an identical message is spoken again', async () => {
    mountAnnouncer();
    const log = record();
    announce('Copied');
    await vi.advanceTimersByTimeAsync(2000);
    announce('Copied');
    await vi.advanceTimersByTimeAsync(2000);
    expect(log.raw).toEqual(['Copied', '', 'Copied']);
    log.stop();
  });

  it('drops the same text within 500ms, and when it is still queued', async () => {
    mountAnnouncer();
    const log = record();
    announce('Saved');
    announce('Saved');
    await vi.advanceTimersByTimeAsync(400);
    announce('Saved');
    announce('Other');
    await vi.advanceTimersByTimeAsync(200);
    announce('Other'); // older than 500ms but still queued
    await vi.advanceTimersByTimeAsync(5000);
    expect(log.messages).toEqual(['Saved', 'Other']);
    log.stop();
  });

  it('ignores empty messages and trims the text', async () => {
    mountAnnouncer();
    announce('   ');
    announce('');
    await vi.advanceTimersByTimeAsync(2000);
    expect(region('polite')).toBeEmptyDOMElement();
    announce('  Done  ');
    await vi.advanceTimersByTimeAsync(2000);
    expect(region('polite').textContent).toBe('Done');
  });

  it('keeps polite and assertive queues apart', async () => {
    mountAnnouncer();
    const polite = record('polite');
    const assertive = record('assertive');
    announce('Polite one');
    announce('Polite two');
    announce('Urgent', { politeness: 'assertive' });
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + CLEAR_TO_SET_DELAY);
    expect(polite.messages).toEqual(['Polite one']);
    expect(assertive.messages).toEqual(['Urgent']);
    polite.stop();
    assertive.stop();
  });

  it('removes a spoken message from its region after a while', async () => {
    announce('Saved');
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + CLEAR_TO_SET_DELAY);
    expect(region('polite')).toHaveTextContent('Saved');
    await vi.advanceTimersByTimeAsync(CLEAR_AFTER);
    expect(region('polite')).toBeEmptyDOMElement();
  });

  it('inserts the regions again when the page removed them', async () => {
    mountAnnouncer();
    containers()[0]!.remove();
    announce('Back');
    expect(containers()).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + CLEAR_TO_SET_DELAY);
    expect(region('polite')).toHaveTextContent('Back');
  });

  it('announces in the document it is given', async () => {
    const other = document.implementation.createHTMLDocument('frame');
    announce('In the frame', { document: other });
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + CLEAR_TO_SET_DELAY);
    expect(other.querySelector('[aria-live="polite"]')?.textContent).toBe('In the frame');
    expect(containers()).toHaveLength(0);
  });

  it('rejects an unknown politeness and a bad interval with a message that says what to pass', () => {
    // @ts-expect-error -- a JavaScript caller
    expect(() => announce('x', { politeness: 'off' })).toThrow(/'polite' or 'assertive'/);
    // @ts-expect-error -- a JavaScript caller
    expect(() => announce(42)).toThrow(/must be a string/);
    expect(() => configureAnnouncer({ minInterval: -1 })).toThrow(RangeError);
    expect(() => configureAnnouncer({ minInterval: Number.NaN })).toThrow(RangeError);
  });

  it('is shared by every copy of the library on the page', async () => {
    mountAnnouncer();
    vi.resetModules();
    const copy = await import('./announce.ts');
    const log = record();
    announce('From the first copy');
    copy.announce('From the second copy');
    await vi.advanceTimersByTimeAsync(5000);
    expect(containers()).toHaveLength(1);
    expect(log.messages).toEqual(['From the first copy', 'From the second copy']);
    log.stop();
  });
});

describe('clearAnnouncer', () => {
  it('drops the queue and empties the regions, and the next message is spoken at once', async () => {
    mountAnnouncer();
    const log = record();
    announce('One');
    announce('Two');
    announce('Alert', { politeness: 'assertive' });
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + CLEAR_TO_SET_DELAY);
    clearAnnouncer();
    expect(region('polite')).toBeEmptyDOMElement();
    expect(region('assertive')).toBeEmptyDOMElement();
    announce('Three');
    await vi.advanceTimersByTimeAsync(CLEAR_TO_SET_DELAY);
    expect(log.messages).toEqual(['One', 'Three']);
    await vi.advanceTimersByTimeAsync(5000);
    expect(log.messages).toEqual(['One', 'Three']);
    log.stop();
  });

  it('clears one region only', async () => {
    announce('Polite');
    announce('Assertive', { politeness: 'assertive' });
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + CLEAR_TO_SET_DELAY);
    clearAnnouncer({ politeness: 'assertive' });
    expect(region('assertive')).toBeEmptyDOMElement();
    expect(region('polite')).toHaveTextContent('Polite');
  });

  it('drops only the unspoken messages with an id, queued or between the clear and the set', async () => {
    mountAnnouncer();
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY);
    const log = record();
    announce('Invalid email', { id: 'email' });
    announce('Saved');
    announce('Invalid email again', { id: 'email' });
    announce('Too short', { id: 'password' });
    // "Invalid email" was cleared and waits for its set; "Saved" and "Too short" stay queued.
    clearAnnouncer({ id: 'email' });
    await vi.advanceTimersByTimeAsync(5000);
    expect(log.messages).toEqual(['Saved', 'Too short']);
    // The dropped text was never spoken: it is not caught by the dedupe window.
    announce('Invalid email', { id: 'email' });
    await vi.advanceTimersByTimeAsync(1000 + CLEAR_TO_SET_DELAY);
    expect(log.messages).toEqual(['Saved', 'Too short', 'Invalid email']);
    log.stop();
  });

  it('leaves a message with that id alone once it is spoken', async () => {
    announce('Invalid email', { id: 'email' });
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + CLEAR_TO_SET_DELAY);
    clearAnnouncer({ id: 'email' });
    expect(region('polite')).toHaveTextContent('Invalid email');
  });

  it('does nothing before the regions exist', () => {
    expect(() => clearAnnouncer()).not.toThrow();
    expect(containers()).toHaveLength(0);
  });
});

describe('hideOthers and the announcer', () => {
  it('keeps the announcer visible while a modal hides the rest of the page', () => {
    mountAnnouncer();
    const dialog = document.createElement('div');
    const main = document.createElement('main');
    document.body.append(main, dialog);
    const undo = hideOthers(dialog);
    expect(main).toHaveAttribute('aria-hidden', 'true');
    expect(containers()[0]).not.toHaveAttribute('aria-hidden');
    undo();
    main.remove();
    dialog.remove();
  });

  it('leaves alone an announcer inserted while a modal is already open, and every way of hiding skips it', async () => {
    const dialog = document.createElement('div');
    const main = document.createElement('main');
    document.body.append(main, dialog);
    const undo = hideOthers(dialog);
    announce('Saved');
    const [container] = containers();
    expect(container).not.toHaveAttribute('aria-hidden');
    expect(container).not.toHaveAttribute('inert');
    // The one rule an `inert` mode, or the hiding of nodes added later, must also follow.
    expect(isAlwaysVisible(container!)).toBe(true);
    expect(isAlwaysVisible(main)).toBe(false);
    await vi.advanceTimersByTimeAsync(FIRST_MESSAGE_DELAY + CLEAR_TO_SET_DELAY);
    expect(region('polite')).toHaveTextContent('Saved');
    undo();
    main.remove();
    dialog.remove();
  });
});
