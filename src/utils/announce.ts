import { shared } from './shared.ts';

/**
 * A shared live announcer: speaks short messages to screen readers without moving focus.
 *
 * One announcer per document, shared by every copy of the library on the page: a visually hidden container
 * (`data-nt-announcer`) prepended to `<body>`, holding two regions, `aria-live="polite"` and `aria-live="assertive"`,
 * both `aria-atomic="true"`. Screen readers only speak changes inside a live region that already exists, so the
 * regions stay mounted for the page's lifetime, and the first message waits {@link FIRST_MESSAGE_DELAY} ms after they
 * are inserted (Safari misses earlier changes). Mount them up front with `<LiveAnnouncer />` or `mountAnnouncer()`.
 *
 * Each region has its own queue:
 * - messages are spoken in order, at most one every `minInterval` ms (1000 by default, see `configureAnnouncer`);
 * - a message with an `id` replaces a message with the same id that is not spoken yet, queued or between the clear
 *   and the set of its region ("Running 2 tools" becomes "Running 3 tools");
 * - the region is cleared, then set, so an identical message is spoken again;
 * - the same text is dropped when it is already queued, or was accepted less than {@link DEDUPE_WINDOW} ms ago;
 * - a spoken message is removed from the region after {@link CLEAR_AFTER} ms, so a virtual cursor does not find it.
 *
 * The container is skipped by `hideOthers`, so messages still reach the user while a modal is open.
 */

export type AnnouncePoliteness = 'polite' | 'assertive';

export interface AnnounceOptions {
  /**
   * `'polite'` (default) waits until the screen reader is idle. `'assertive'` interrupts it: keep it for something
   * the user must hear now, such as the result of the action they just took.
   */
  politeness?: AnnouncePoliteness | undefined;
  /**
   * Coalescing key: a message with the same id that is not spoken yet (queued, or in the {@link CLEAR_TO_SET_DELAY}
   * between the clear and the set of its region) is replaced instead of a new one being queued.
   */
  id?: string | undefined;
  /** The document to announce in. Defaults to the global `document`; pass `node.ownerDocument` inside an iframe. */
  document?: Document | undefined;
}

export interface ClearAnnouncerOptions {
  /** Only clear this region. Both by default. */
  politeness?: AnnouncePoliteness | undefined;
  /**
   * Only drop the messages with this id that are not spoken yet, queued or between the clear and the set of their
   * region: a message that no longer holds, such as the error of a field the user just fixed. The other messages, the
   * text a region shows and the interval stay as they are.
   */
  id?: string | undefined;
  document?: Document | undefined;
}

export interface AnnouncerSettings {
  /** The shortest time between two messages of the same region, in ms. 1000 by default. */
  minInterval: number;
}

/** The attribute that marks the announcer's container. Code that hides the page around a modal must skip it. */
export const ANNOUNCER_ATTRIBUTE = 'data-nt-announcer';
/** Delay before the first message after the regions are inserted: Safari misses earlier changes. */
export const FIRST_MESSAGE_DELAY = 100;
/** Gap between clearing a region and setting its next message, so the change is seen as new text. */
export const CLEAR_TO_SET_DELAY = 50;
/** The same text accepted again within this window, in ms, is dropped. */
export const DEDUPE_WINDOW = 500;
/** A spoken message is removed from its region after this time, in ms. */
export const CLEAR_AFTER = 7000;
const DEFAULT_MIN_INTERVAL = 1000;

const POLITENESS: readonly AnnouncePoliteness[] = ['polite', 'assertive'];

interface QueuedMessage {
  message: string;
  id: string | undefined;
}

interface Region {
  node: HTMLElement;
  queue: QueuedMessage[];
  /** The message between the clear and the set: its text can still be replaced by one with the same id. */
  pending: QueuedMessage | undefined;
  /** `false` until {@link FIRST_MESSAGE_DELAY} has passed since the regions were inserted. */
  ready: boolean;
  /**
   * Timers only, never the clock, so a clock change cannot stall the queue.
   * - `gate`: running while the region must wait, for the first delay or for the interval after a message;
   * - `set`: the set that follows a clear;
   * - `expire`: the clear that follows a message;
   * - `recent`: the texts accepted in the last {@link DEDUPE_WINDOW} ms, each with the timer that forgets it.
   */
  gate: Timer | undefined;
  set: Timer | undefined;
  expire: Timer | undefined;
  recent: Map<string, Timer>;
}

type Timer = ReturnType<typeof setTimeout>;

interface Announcer {
  root: HTMLElement;
  regions: Record<AnnouncePoliteness, Region>;
}

const announcers = shared('announcer.v1', () => new WeakMap<Document, Announcer>());
const settings = shared<AnnouncerSettings>('announcer-settings.v1', () => ({ minInterval: DEFAULT_MIN_INTERVAL }));

function defaultDocument(): Document | undefined {
  return typeof document === 'undefined' ? undefined : document;
}

/** Drops the queue, the pending text and the dedupe memory. The first delay keeps running unless `all`. */
function resetRegion(region: Region, all: boolean): void {
  clearTimeout(region.set);
  clearTimeout(region.expire);
  region.set = region.expire = region.pending = undefined;
  for (const timer of region.recent.values()) clearTimeout(timer);
  region.recent.clear();
  region.queue.length = 0;
  if (all || region.ready) {
    clearTimeout(region.gate);
    region.gate = undefined;
  }
}

function createRegion(doc: Document, politeness: AnnouncePoliteness): Region {
  const node = doc.createElement('div');
  node.setAttribute('aria-live', politeness);
  node.setAttribute('aria-atomic', 'true');
  node.setAttribute('aria-relevant', 'additions text');
  node.setAttribute('data-politeness', politeness);
  const region: Region = {
    node,
    queue: [],
    pending: undefined,
    ready: false,
    gate: undefined,
    set: undefined,
    expire: undefined,
    recent: new Map(),
  };
  region.gate = setTimeout(() => {
    region.gate = undefined;
    region.ready = true;
    pump(region);
  }, FIRST_MESSAGE_DELAY);
  return region;
}

/** The document's announcer, created and inserted when missing (or when it was removed from the page). */
function ensureAnnouncer(doc: Document): Announcer | undefined {
  const existing = announcers.get(doc);
  if (existing?.root.isConnected) return existing;
  if (existing) for (const politeness of POLITENESS) resetRegion(existing.regions[politeness], true);
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- a script in <head> runs before <body> exists
  if (!doc.body) return undefined;

  // A container left by a copy of the library whose state we cannot see would duplicate every region: drop it.
  for (const stale of doc.body.querySelectorAll(`:scope > [${ANNOUNCER_ATTRIBUTE}]`)) stale.remove();

  const root = doc.createElement('div');
  root.setAttribute(ANNOUNCER_ATTRIBUTE, '');
  // Inline, so it stays hidden without the stylesheet and inside any theme scope.
  root.style.cssText =
    'position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;' +
    'clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;';
  const regions = { polite: createRegion(doc, 'polite'), assertive: createRegion(doc, 'assertive') };
  root.append(regions.assertive.node, regions.polite.node);
  doc.body.prepend(root);

  const announcer = { root, regions };
  announcers.set(doc, announcer);
  return announcer;
}

function speak(region: Region, item: QueuedMessage): void {
  clearTimeout(region.set);
  clearTimeout(region.expire);
  region.node.textContent = '';
  region.pending = item;
  region.set = setTimeout(() => {
    // Read when set, not when cleared: a message with the same id may have replaced it in between.
    const { message } = item;
    region.set = region.pending = undefined;
    region.node.textContent = message;
    region.expire = setTimeout(() => {
      region.expire = undefined;
      if (region.node.textContent === message) region.node.textContent = '';
    }, CLEAR_AFTER);
  }, CLEAR_TO_SET_DELAY);
}

/** Speaks the next queued message if the region is free, then holds it for the interval. */
function pump(region: Region): void {
  if (!region.ready || region.gate !== undefined) return;
  const item = region.queue.shift();
  if (!item) return;
  speak(region, item);
  region.gate = setTimeout(
    () => {
      region.gate = undefined;
      pump(region);
    },
    Math.max(settings.minInterval, CLEAR_TO_SET_DELAY),
  );
}

function assertPoliteness(value: unknown, caller: string): asserts value is AnnouncePoliteness | undefined {
  if (value === undefined || value === 'polite' || value === 'assertive') return;
  throw new TypeError(`${caller}: politeness must be 'polite' or 'assertive', got ${JSON.stringify(value)}.`);
}

/**
 * Speaks `message` to screen readers, through the document's shared live regions. A no-op on the server, and for an
 * empty message.
 *
 * @example
 * announce('3 results');
 * announce(`Running ${count} tools`, { id: 'tools' }); // replaces the queued "Running 2 tools"
 * announce('Payment failed', { politeness: 'assertive' });
 */
export function announce(message: string, options: AnnounceOptions = {}): void {
  if (typeof message !== 'string') {
    throw new TypeError(`announce: message must be a string, got ${typeof message}. Pass the text to speak.`);
  }
  assertPoliteness(options.politeness, 'announce');
  const text = message.trim();
  if (text === '') return;
  const doc = options.document ?? defaultDocument();
  if (!doc) return;
  const announcer = ensureAnnouncer(doc);
  if (!announcer) return;

  const region = announcer.regions[options.politeness ?? 'polite'];
  const { id } = options;
  if (id !== undefined) {
    // The newest unspoken message with this id: queued, or else cleared and about to be set.
    const unspoken =
      region.queue.find((item) => item.id === id) ?? (region.pending?.id === id ? region.pending : undefined);
    if (unspoken) {
      unspoken.message = text;
      return;
    }
  }

  if (region.recent.has(text) || region.queue.some((item) => item.message === text)) return;
  region.recent.set(
    text,
    setTimeout(() => region.recent.delete(text), DEDUPE_WINDOW),
  );

  region.queue.push({ message: text, id });
  pump(region);
}

/** Drops the unspoken messages with `id`, and forgets their text so it can be announced again at once. */
function dropById(region: Region, id: string): void {
  const dropped: string[] = [];
  if (region.pending?.id === id) {
    clearTimeout(region.set);
    dropped.push(region.pending.message);
    region.set = region.pending = undefined;
  }
  for (let index = region.queue.length - 1; index >= 0; index--) {
    const item = region.queue[index];
    if (item?.id !== id) continue;
    dropped.push(item.message);
    region.queue.splice(index, 1);
  }
  for (const text of dropped) {
    clearTimeout(region.recent.get(text));
    region.recent.delete(text);
  }
}

/**
 * Drops the queued messages and empties the regions (both, or one with `politeness`). The regions stay mounted, and
 * the next message is spoken without waiting for the interval. With `id`, only drops the unspoken messages with that
 * id. A no-op on the server.
 */
export function clearAnnouncer(options: ClearAnnouncerOptions = {}): void {
  assertPoliteness(options.politeness, 'clearAnnouncer');
  const { id } = options;
  if (id !== undefined && typeof id !== 'string') {
    throw new TypeError(`clearAnnouncer: id must be a string, got ${typeof id}. Pass the id given to announce().`);
  }
  const doc = options.document ?? defaultDocument();
  if (!doc) return;
  const announcer = announcers.get(doc);
  if (!announcer) return;
  for (const politeness of options.politeness ? [options.politeness] : POLITENESS) {
    const region = announcer.regions[politeness];
    if (id !== undefined) {
      dropById(region, id);
      continue;
    }
    resetRegion(region, false);
    region.node.textContent = '';
  }
}

/**
 * Inserts the document's live regions now, so that the first message does not have to wait for them. A no-op on the
 * server. `<LiveAnnouncer />` calls it on mount.
 */
export function mountAnnouncer(doc: Document | undefined = defaultDocument()): void {
  if (doc) ensureAnnouncer(doc);
}

/** Changes the announcer's settings for every document on the page. Returns the previous settings. */
export function configureAnnouncer(next: Partial<AnnouncerSettings>): AnnouncerSettings {
  const previous = { ...settings };
  if (next.minInterval !== undefined) {
    if (!Number.isFinite(next.minInterval) || next.minInterval < 0) {
      throw new RangeError(
        `configureAnnouncer: minInterval must be a finite number of ms, 0 or more, got ${next.minInterval}.`,
      );
    }
    settings.minInterval = next.minInterval;
  }
  return previous;
}
