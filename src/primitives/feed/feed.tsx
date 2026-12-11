'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { queryCollection } from '../../utils/collection.ts';
import { composeEventHandlers } from '../../utils/compose-event-handlers.ts';
import { useComposedRefs } from '../../utils/compose-refs.ts';
import { createContext } from '../../utils/create-context.ts';
import { devError } from '../../utils/deprecation.ts';
import { getTabbables } from '../../utils/tabbable.ts';
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

const FEED_ATTR = 'data-nt-feed';
const ARTICLE_ATTR = 'data-nt-feed-article';
const ID_ATTR = 'data-nt-feed-id';

const articleId = (article: Element): string | null => article.getAttribute(ID_ATTR);
const articlesOf = (feed: Element): HTMLElement[] => queryCollection(feed, ARTICLE_ATTR, FEED_ATTR);

/** Keys pressed while an IME composes text belong to the composition (UIL-40). */
const isComposing = (event: KeyboardEvent): boolean => event.nativeEvent.isComposing || event.keyCode === 229;

const NON_TEXT_INPUTS = new Set(['button', 'checkbox', 'color', 'file', 'image', 'radio', 'range', 'reset', 'submit']);

/** Page Up / Page Down and Ctrl+Home / Ctrl+End already mean something in a text field. */
function isTextField(target: EventTarget): boolean {
  if (!(target instanceof Element)) return false;
  if (target instanceof HTMLInputElement) return !NON_TEXT_INPUTS.has(target.type);
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true;
  return target.closest('[contenteditable]:not([contenteditable="false"])') !== null;
}

/** Layers opened on top of the page: focus that moves into one comes back where it left. */
const LAYER = '[role="dialog"], [role="alertdialog"], dialog, [role="menu"]';

/** Whether `element` is inside a layer that does not hold `feed` (a dialog opened from an article, a menu). */
function inLayerOutside(element: Element, feed: HTMLElement): boolean {
  const layer = element.closest(LAYER);
  return layer !== null && !layer.contains(feed);
}

/** The first element reachable with Tab after `feed` (`after`), or the last one before it. */
function tabbableOutside(feed: HTMLElement, side: 'after' | 'before'): HTMLElement | undefined {
  const outside = getTabbables(feed.ownerDocument.body).filter((element) => !feed.contains(element));
  const bit = side === 'after' ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING;
  const candidates = outside.filter((element) => feed.compareDocumentPosition(element) & bit);
  return side === 'after' ? candidates[0] : candidates.at(-1);
}

interface FeedContext {
  setSize: number;
  tabStopId: string | undefined;
}

const [FeedProvider, useFeedContext] = createContext<FeedContext>('FeedRoot');

/* ---------------------------------------------------------------------------------------------- Root */

export interface FeedRootPrimitiveProps extends PrimitiveProps<'div'> {
  /**
   * `true` while articles are added or removed in several DOM operations (a streaming answer, a page of history):
   * sets `aria-busy="true"`, so assistive technology waits for the DOM to settle. Set it back to `false` when done.
   */
  busy?: boolean | undefined;
  /** The number of articles in the whole feed, given to each as `aria-setsize`. `-1` (default) when unknown. */
  setSize?: number | undefined;
  /**
   * Which article is the feed's tab stop until the user focuses one. `last` suits a transcript, where the newest
   * message matters most; the tab stop then follows the newest article as articles arrive.
   */
  tabStop?: 'first' | 'last' | undefined;
}

/**
 * A scrollable list of articles that grows as the user reads (WAI-ARIA APG Feed): a conversation transcript, a
 * notification list, an activity log. A structure, not a live region: new articles are not announced. Page Down
 * and Page Up move between articles, Ctrl+End and Ctrl+Home leave the feed. Name it with `aria-label` or
 * `aria-labelledby`.
 */
export function FeedRoot({
  busy = false,
  setSize = -1,
  tabStop = 'first',
  ref,
  onKeyDown,
  ...props
}: FeedRootPrimitiveProps) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const composedRef = useComposedRefs(ref, setNode);
  const [tabStopId, setTabStopId] = useState<string | undefined>(undefined);
  const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined;

  // The article the user focused last, by id and by index, so a removed one is replaced by its successor.
  const chosen = useRef<{ id: string; index: number } | null>(null);
  const tabStopRef = useRef(tabStop);
  tabStopRef.current = tabStop;

  /** Points the tab stop at a rendered article; returns that article. */
  const syncRef = useRef<(feed: HTMLElement) => HTMLElement | undefined>(() => undefined);
  syncRef.current = (feed) => {
    const articles = articlesOf(feed);
    let target: HTMLElement | undefined;
    if (chosen.current) {
      const { id } = chosen.current;
      const index = articles.findIndex((article) => articleId(article) === id);
      if (index !== -1) {
        chosen.current.index = index;
        target = articles[index];
      } else {
        target = articles[Math.min(chosen.current.index, articles.length - 1)];
        const targetId = target ? articleId(target) : null;
        chosen.current = targetId ? { id: targetId, index: Math.min(chosen.current.index, articles.length - 1) } : null;
      }
    }
    target ??= tabStopRef.current === 'last' ? articles.at(-1) : articles[0];
    const id = target ? (articleId(target) ?? undefined) : undefined;
    setTabStopId(id);
    return target;
  };

  useIsomorphicLayoutEffect(() => {
    if (node) syncRef.current(node);
  });

  // Focus never stays on a removed node: when the focused element leaves the DOM (its article was removed, or a
  // button inside one was replaced), focus moves to its article, or to the article that took its place. The same
  // holds when focus had moved into a dialog or a menu opened from the article, which then deleted it: the layer
  // cannot give focus back to a removed node, so the feed takes it once focus is lost.
  useEffect(() => {
    if (!node) return;
    const document = node.ownerDocument;
    let focused: HTMLElement | null = null;
    let blurTimer: ReturnType<typeof setTimeout> | undefined;
    /** The element of the feed focus left for a layer, while focus stays in layers. */
    let returnTo: HTMLElement | null = null;

    // Watches the page while focus is in a layer: the layer closing (removed from the DOM) is when focus is lost.
    const pageObserver = new MutationObserver(() => {
      if (!returnTo || returnTo.isConnected) return;
      const active = document.activeElement;
      if (active && active !== document.body) return;
      leaveLayer();
      syncRef.current(node)?.focus();
    });
    const leaveLayer = () => {
      returnTo = null;
      pageObserver.disconnect();
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      const articles = articlesOf(node);
      const index = articles.findIndex((article) => article.contains(target));
      const article = articles[index];
      const id = article ? articleId(article) : null;
      if (!article || !id) return;
      clearTimeout(blurTimer);
      leaveLayer();
      focused = target;
      chosen.current = { id, index };
      setTabStopId(id);
    };

    // Focus that moves on to the page, outside every layer, will not come back: forget where it left.
    const onDocumentFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (returnTo && target instanceof Element && !node.contains(target) && !inLayerOutside(target, node)) {
        leaveLayer();
      }
    };

    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget;
      if (next instanceof Node) {
        if (node.contains(next)) return;
        if (focused && next instanceof Element && inLayerOutside(next, node)) {
          returnTo = focused;
          pageObserver.observe(document.body, { childList: true, subtree: true });
        }
        focused = null;
        return;
      }
      // Focus went nowhere: a click on the page, a window switch, or the element was removed. Only a removal is
      // repaired; a blur that leaves the element in place means the user left the feed.
      const left = focused;
      blurTimer = setTimeout(() => {
        if (left && focused === left && left.isConnected && document.activeElement !== left) focused = null;
      }, 0);
    };

    const observer = new MutationObserver(() => {
      // The tab stop is the focused article, or the one that took its place.
      const article = syncRef.current(node);
      if (!focused || focused.isConnected) return;
      const active = document.activeElement;
      if (active && active !== document.body) return;
      focused = null;
      article?.focus();
    });

    node.addEventListener('focusin', onFocusIn);
    node.addEventListener('focusout', onFocusOut);
    document.addEventListener('focusin', onDocumentFocusIn);
    observer.observe(node, { childList: true, subtree: true });
    return () => {
      node.removeEventListener('focusin', onFocusIn);
      node.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('focusin', onDocumentFocusIn);
      observer.disconnect();
      pageObserver.disconnect();
      clearTimeout(blurTimer);
    };
  }, [node]);

  useEffect(() => {
    if (!node || named) return;
    devError(
      'Feed has no accessible name: pass aria-label, or aria-labelledby pointing at a visible heading. ' +
        'https://www.w3.org/WAI/ARIA/apg/patterns/feed/',
    );
  }, [node, named]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (isComposing(event) || isTextField(event.target)) return;
    const { key, ctrlKey, altKey, metaKey, shiftKey } = event;
    if (altKey || metaKey || shiftKey) return;
    const feed = event.currentTarget;
    let target: HTMLElement | undefined;
    if (!ctrlKey && (key === 'PageDown' || key === 'PageUp')) {
      const articles = articlesOf(feed);
      const index = articles.findIndex((article) => article.contains(event.target as Node));
      if (index === -1) return;
      // No wrap: at either end the key keeps its default, so the scroll container can scroll (and load more).
      target = articles[key === 'PageDown' ? index + 1 : index - 1];
    } else if (ctrlKey && (key === 'End' || key === 'Home')) {
      target = tabbableOutside(feed, key === 'End' ? 'after' : 'before');
    }
    if (!target) return;
    event.preventDefault();
    target.focus();
  };

  return (
    <FeedProvider value={{ setSize, tabStopId }}>
      <Primitive.div
        {...{ [FEED_ATTR]: '' }}
        role="feed"
        aria-busy={busy ? true : undefined}
        {...props}
        ref={composedRef}
        onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
      />
    </FeedProvider>
  );
}

/* ---------------------------------------------------------------------------------------------- Article */

interface ArticleContext {
  labelId: string;
  descriptionId: string;
  onLabelChange: (present: boolean) => void;
  onDescriptionChange: (present: boolean) => void;
}

const [ArticleProvider, useArticleContext] = createContext<ArticleContext>('FeedArticle');

export interface FeedArticlePrimitiveProps extends PrimitiveProps<'article'> {
  /** 1-based position in the whole feed (`aria-posinset`), also when only a page of it is rendered. */
  position: number;
}

/**
 * One unit of the feed (`<article>`): a message, a notification, an event. Named by `FeedLabel` and described by
 * `FeedDescription` automatically. Focusable but out of the tab order, except the feed's single tab stop.
 */
export function FeedArticle({ position, ...props }: FeedArticlePrimitiveProps) {
  const context = useFeedContext('FeedArticle');
  const id = useId();
  const labelId = useId();
  const descriptionId = useId();
  const [hasLabel, setHasLabel] = useState(false);
  const [hasDescription, setHasDescription] = useState(false);
  const named = props['aria-label'] !== undefined;

  return (
    <ArticleProvider
      value={{ labelId, descriptionId, onLabelChange: setHasLabel, onDescriptionChange: setHasDescription }}
    >
      <Primitive.article
        {...{ [ARTICLE_ATTR]: '', [ID_ATTR]: id }}
        tabIndex={context.tabStopId === id ? 0 : -1}
        aria-posinset={position}
        aria-setsize={context.setSize}
        aria-labelledby={hasLabel && !named ? labelId : undefined}
        aria-describedby={hasDescription ? descriptionId : undefined}
        {...props}
      />
    </ArticleProvider>
  );
}

/* ---------------------------------------------------------------------------------------------- Label */

export interface FeedLabelPrimitiveProps extends PrimitiveProps<'div'> {}

/** Names its article (`aria-labelledby`): who or what it is from, and when, e.g. "Assistant, 14:02". */
export function FeedLabel(props: FeedLabelPrimitiveProps) {
  const { labelId, onLabelChange } = useArticleContext('FeedLabel');
  useIsomorphicLayoutEffect(() => {
    onLabelChange(true);
    return () => onLabelChange(false);
  }, [onLabelChange]);
  return <Primitive.div id={labelId} {...props} />;
}

/* ---------------------------------------------------------------------------------------------- Description */

export interface FeedDescriptionPrimitiveProps extends PrimitiveProps<'div'> {}

/** Describes its article (`aria-describedby`): its primary content, read after the name. */
export function FeedDescription(props: FeedDescriptionPrimitiveProps) {
  const { descriptionId, onDescriptionChange } = useArticleContext('FeedDescription');
  useIsomorphicLayoutEffect(() => {
    onDescriptionChange(true);
    return () => onDescriptionChange(false);
  }, [onDescriptionChange]);
  return <Primitive.div id={descriptionId} {...props} />;
}
