export type PaginationRangeItem = number | 'ellipsis-start' | 'ellipsis-end';

export interface PaginationRangeOptions {
  /** Current page, counted from 1. Clamped to `1…pageCount`. */
  page: number;
  /** Number of pages. Zero or less gives an empty range. */
  pageCount: number;
  /** Pages shown on each side of the current one. Default 1. */
  siblingCount?: number | undefined;
  /** Pages always shown at each end. Default 1. */
  boundaryCount?: number | undefined;
}

/**
 * The pages to show in a pagination, with an ellipsis where pages are left out: `[1, 'ellipsis-start', 4, 5, 6,
 * 'ellipsis-end', 10]`. Always the same length for a given `pageCount` so the control does not jump as the page
 * changes, and an ellipsis never hides a single page (that page is shown instead). Pure: safe on the server.
 */
export function getPaginationRange({
  page,
  pageCount,
  siblingCount = 1,
  boundaryCount = 1,
}: PaginationRangeOptions): PaginationRangeItem[] {
  const count = Math.max(0, Math.floor(pageCount));
  if (count === 0) return [];
  const siblings = Math.max(0, Math.floor(siblingCount));
  const boundaries = Math.max(0, Math.floor(boundaryCount));
  const current = Math.min(Math.max(1, Math.floor(page)), count);

  // Boundaries + siblings + current + two ellipses: below this, every page fits.
  const slots = boundaries * 2 + siblings * 2 + 3;
  if (count <= slots) return range(1, count);

  const startPages = range(1, boundaries);
  const endPages = range(count - boundaries + 1, count);

  // The sibling window slides between the boundaries, keeping room for an ellipsis (or the one page it would hide).
  const siblingsStart = Math.max(Math.min(current - siblings, count - boundaries - siblings * 2 - 1), boundaries + 2);
  const siblingsEnd = Math.min(Math.max(current + siblings, boundaries + siblings * 2 + 2), count - boundaries - 1);

  return [
    ...startPages,
    siblingsStart > boundaries + 2 ? 'ellipsis-start' : boundaries + 1,
    ...range(siblingsStart, siblingsEnd),
    siblingsEnd < count - boundaries - 1 ? 'ellipsis-end' : count - boundaries,
    ...endPages,
  ];
}

function range(start: number, end: number): number[] {
  return Array.from({ length: Math.max(0, end - start + 1) }, (_, index) => start + index);
}
