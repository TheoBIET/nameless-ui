'use client';

import { createContext, useContext, type ReactNode } from 'react';

export type Direction = 'ltr' | 'rtl';

const DirectionContext = createContext<Direction | undefined>(undefined);

/** Sets the reading direction for keyboard navigation in every primitive below it. */
export function DirectionProvider({ dir, children }: { dir: Direction; children: ReactNode }) {
  return <DirectionContext value={dir}>{children}</DirectionContext>;
}

export function useDirection(local?: Direction): Direction {
  const global = useContext(DirectionContext);
  return local ?? global ?? 'ltr';
}
