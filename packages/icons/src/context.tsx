'use client';

import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';

import type { IconDefaults } from './types.ts';

const IconContext = createContext<IconDefaults>({ variant: 'regular', size: '1em' });

export type IconProviderProps = IconDefaults & { children?: ReactNode };

/** Nested providers inherit defaults that they do not explicitly replace. */
export function IconProvider({ children, variant, size, strokeWidth }: IconProviderProps) {
  const parent = useIconContext();
  const value = useMemo(
    () => ({
      variant: variant ?? parent.variant,
      size: size ?? parent.size,
      strokeWidth: strokeWidth ?? parent.strokeWidth,
    }),
    [parent, variant, size, strokeWidth],
  );
  return <IconContext value={value}>{children}</IconContext>;
}

export function useIconContext(): IconDefaults {
  return useContext(IconContext);
}
