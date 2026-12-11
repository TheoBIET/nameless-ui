const CANDIDATES = [
  'a[href]',
  'area[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'iframe',
  'audio[controls]',
  'video[controls]',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',');

/**
 * Subtrees out of reach: not rendered, `inert`, or hidden from assistive technology the way a modal hides the page
 * around it (`hideOthers`). Content inside them only counts when the container itself is inside one.
 */
const OUT_OF_REACH = '[hidden], [inert], [aria-hidden="true"]';

function isHidden(element: HTMLElement, container: HTMLElement): boolean {
  if (element.closest(OUT_OF_REACH) && !container.closest(OUT_OF_REACH)) return true;
  for (let node: HTMLElement | null = element; node && node !== container.parentElement; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return true;
  }
  return false;
}

/** Elements inside `container` reachable with Tab, in DOM order. Skips `inert` and `aria-hidden` subtrees. */
export function getTabbables(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(CANDIDATES)].filter(
    (element) =>
      element.tabIndex >= 0 &&
      !(element instanceof HTMLButtonElement && element.disabled) &&
      !element.matches(':disabled') &&
      element.getAttribute('aria-hidden') !== 'true' &&
      !isHidden(element, container),
  );
}

/** Focuses an element without scrolling; returns whether focus actually moved there. */
export function focusElement(element: HTMLElement | null | undefined, { select = false } = {}): boolean {
  if (!element) return false;
  element.focus({ preventScroll: true });
  if (select && element instanceof HTMLInputElement) element.select();
  return document.activeElement === element;
}
