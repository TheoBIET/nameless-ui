'use client';

import { useEffect } from 'react';

import { mountAnnouncer } from '../../utils/announce.ts';

/**
 * Inserts the document's shared live regions on mount, so they exist before the first `announce()`: screen readers
 * only speak changes inside a live region that already exists. Render it once near the root of the app. It renders
 * nothing, and the regions stay for the page's lifetime. Without it, the first `announce()` inserts them and waits
 * 100 ms before speaking.
 */
export function LiveAnnouncer(): null {
  useEffect(() => mountAnnouncer(), []);
  return null;
}
