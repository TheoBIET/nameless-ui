'use client';

import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';

export interface PortalProps {
  children?: ReactNode;
  /** Where to render. Defaults to `document.body`. `null` renders nothing until a container exists. */
  container?: Element | DocumentFragment | null | undefined;
}

/** Renders children into another part of the DOM (default `document.body`). Renders nothing on the server. */
export function Portal({ children, container }: PortalProps) {
  const [mounted, setMounted] = useState(false);
  useIsomorphicLayoutEffect(() => setMounted(true), []);
  let target = container;
  if (target === undefined) target = mounted ? document.body : null;
  return target ? createPortal(children, target) : null;
}
