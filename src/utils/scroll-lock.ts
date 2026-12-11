'use client';

import { useEffect } from 'react';

import { shared } from './shared.ts';

const state = shared('scroll-lock.v1', () => ({ locks: 0, restore: null as (() => void) | null }));

function lock() {
  if (state.locks++ > 0) return;
  const { body, documentElement } = document;
  const scrollbar = window.innerWidth - documentElement.clientWidth;
  const previous = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
  const padding = Number.parseFloat(getComputedStyle(body).paddingRight) || 0;
  body.style.overflow = 'hidden';
  // Compensate the disappearing scrollbar so the page does not shift.
  if (scrollbar > 0) body.style.paddingRight = `${padding + scrollbar}px`;
  body.setAttribute('data-nt-scroll-locked', '');
  state.restore = () => {
    body.style.overflow = previous.overflow;
    body.style.paddingRight = previous.paddingRight;
    body.removeAttribute('data-nt-scroll-locked');
  };
}

function unlock() {
  if (--state.locks > 0) return;
  state.locks = 0;
  state.restore?.();
  state.restore = null;
}

/** Prevents the page from scrolling while `enabled` (ref-counted across nested modals). */
export function useScrollLock(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    lock();
    return unlock;
  }, [enabled]);
}
