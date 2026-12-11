import { ANNOUNCER_ATTRIBUTE } from './announce.ts';
import { shared } from './shared.ts';

const ALWAYS_VISIBLE = `script, style, template, [aria-live], [${ANNOUNCER_ATTRIBUTE}]`;

/**
 * Whether `hideOthers` must leave `element` alone: live regions and the shared announcer, so messages still reach the
 * user while a modal is open, and elements that render nothing. Every way of hiding the page around a modal goes
 * through it: `aria-hidden` today, and `inert` or the hiding of nodes added after the modal opened when they come.
 * The announcer is inserted lazily by the first `announce()`, possibly while a modal is already open.
 */
export function isAlwaysVisible(element: Element): boolean {
  return element.matches(ALWAYS_VISIBLE);
}

/**
 * Hides everything outside `targets` from assistive technology (`aria-hidden="true"` on the siblings of each
 * ancestor, up to <body>). Nested calls are ref-counted. Returns an undo function. Elements added to the DOM later
 * (e.g. a popover portaled from inside a modal) are left untouched. Live regions and the shared announcer stay
 * visible, so messages still reach the user while a modal is open.
 */
const counts = shared('hide-others-counts.v1', () => new WeakMap<Element, number>());
const original = shared('hide-others-original.v1', () => new WeakMap<Element, string | null>());

export function hideOthers(...targets: Element[]): () => void {
  const keep = new Set<Element>();
  for (const target of targets) {
    for (let node: Element | null = target; node && node !== document.body; node = node.parentElement) keep.add(node);
  }
  const hidden: Element[] = [];

  const walk = (parent: Element) => {
    for (const child of parent.children) {
      if (keep.has(child)) {
        if (!targets.includes(child)) walk(child);
        continue;
      }
      if (isAlwaysVisible(child)) continue;
      const count = counts.get(child) ?? 0;
      if (count === 0) original.set(child, child.getAttribute('aria-hidden'));
      counts.set(child, count + 1);
      child.setAttribute('aria-hidden', 'true');
      hidden.push(child);
    }
  };
  walk(document.body);

  return () => {
    for (const element of hidden) {
      const count = (counts.get(element) ?? 1) - 1;
      counts.set(element, count);
      if (count > 0) continue;
      const value = original.get(element);
      if (value === null || value === undefined) element.removeAttribute('aria-hidden');
      else element.setAttribute('aria-hidden', value);
    }
  };
}
