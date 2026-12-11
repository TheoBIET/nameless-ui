'use client';

import { useCallback, useEffect, useRef } from 'react';

const RESET_MS = 1000;

/**
 * Type-to-select: accumulates printable keys for one second and returns the next item whose text starts with the
 * search, starting after the current item and wrapping. Typing the same letter repeatedly cycles through matches.
 */
export function useTypeahead<T>(getText: (item: T) => string) {
  const search = useRef('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return useCallback(
    (key: string, items: T[], current: T | undefined): T | undefined => {
      if (key.length !== 1) return undefined;
      search.current += key.toLowerCase();
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        search.current = '';
      }, RESET_MS);

      const query = search.current;
      const isRepeat = query.length > 1 && [...query].every((char) => char === query[0]);
      const normalized = isRepeat ? (query[0] ?? '') : query;
      const start = current === undefined ? 0 : items.indexOf(current) + (isRepeat || query.length === 1 ? 1 : 0);
      const ordered = [...items.slice(Math.max(start, 0)), ...items.slice(0, Math.max(start, 0))];
      return ordered.find((item) => getText(item).trim().toLowerCase().startsWith(normalized));
    },
    [getText],
  );
}
