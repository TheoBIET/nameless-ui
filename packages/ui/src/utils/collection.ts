/**
 * DOM-ordered collection lookup. Parts mark themselves with a data attribute; the owner queries them in document
 * order, skipping items that belong to a nested owner marked with the same root attribute. No registration, no
 * re-render, always in sync with what is actually rendered.
 */
export function queryCollection(root: Element, itemAttribute: string, rootAttribute: string): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(`[${itemAttribute}]`)].filter(
    (item) => item.parentElement?.closest(`[${rootAttribute}]`) === root,
  );
}
