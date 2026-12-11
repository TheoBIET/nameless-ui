'use client';

import { useEffect, useState, type HTMLAttributeReferrerPolicy } from 'react';

import { createContext } from '../../utils/create-context.ts';
import { useCallbackRef } from '../../utils/use-callback-ref.ts';
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect.ts';
import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

/** `idle` until the browser starts loading (always the case on the server and in the first client render). */
export type ImageLoadingStatus = 'idle' | 'loading' | 'loaded' | 'error';

interface AvatarContextValue {
  status: ImageLoadingStatus;
  onStatusChange: (status: ImageLoadingStatus) => void;
}

const [AvatarProvider, useAvatarContext] = createContext<AvatarContextValue>('AvatarRoot');

/* ---------------------------------------------------------------------------------------------- Hook */

export interface ImageLoadingOptions {
  srcSet?: string | undefined;
  sizes?: string | undefined;
  crossOrigin?: '' | 'anonymous' | 'use-credentials' | undefined;
  referrerPolicy?: HTMLAttributeReferrerPolicy | undefined;
}

/**
 * Loads `src` off-screen and reports its status. The first render is always `idle`, on the server and in the browser,
 * so hydration never mismatches. An image already in the cache is reported `loaded` in a layout effect, before the
 * first paint: no fallback flash.
 */
export function useImageLoadingStatus(
  src: string | undefined,
  { srcSet, sizes, crossOrigin, referrerPolicy }: ImageLoadingOptions = {},
): ImageLoadingStatus {
  const [status, setStatus] = useState<ImageLoadingStatus>('idle');

  useIsomorphicLayoutEffect(() => {
    if (!src && !srcSet) {
      setStatus('error');
      return;
    }
    let active = true;
    const image = new window.Image();
    const update = (next: ImageLoadingStatus) => {
      if (active) setStatus(next);
    };
    const onLoad = () => update('loaded');
    const onError = () => update('error');
    image.addEventListener('load', onLoad);
    image.addEventListener('error', onError);
    // Same request as the rendered <img>, so the browser reuses it instead of fetching twice.
    if (referrerPolicy) image.referrerPolicy = referrerPolicy;
    if (crossOrigin !== undefined) image.crossOrigin = crossOrigin;
    if (sizes) image.sizes = sizes;
    if (srcSet) image.srcset = srcSet;
    if (src) image.src = src;

    if (image.complete && image.naturalWidth > 0) {
      setStatus('loaded');
    } else if (image.complete) {
      // Complete but without a width: a broken cached image, or an SVG without intrinsic size. decode() tells them
      // apart.
      setStatus('loading');
      image.decode().then(onLoad, onError);
    } else {
      setStatus('loading');
    }

    return () => {
      active = false;
      image.removeEventListener('load', onLoad);
      image.removeEventListener('error', onError);
    };
  }, [src, srcSet, sizes, crossOrigin, referrerPolicy]);

  return status;
}

/* ---------------------------------------------------------------------------------------------- Root */

export interface AvatarRootPrimitiveProps extends PrimitiveProps<'span'> {}

/**
 * Holds the loading status of its `AvatarImage`, shared with `AvatarFallback`. Exposes it as `data-state`
 * (`idle | loading | loaded | error`).
 */
export function AvatarRoot(props: AvatarRootPrimitiveProps) {
  const [status, setStatus] = useState<ImageLoadingStatus>('idle');
  return (
    <AvatarProvider value={{ status, onStatusChange: setStatus }}>
      <Primitive.span data-state={status} {...props} />
    </AvatarProvider>
  );
}

/* ---------------------------------------------------------------------------------------------- Image */

export interface AvatarImagePrimitiveProps extends PrimitiveProps<'img'> {
  /**
   * Called whenever the loading status changes: usually `loading`, then `loaded` or `error`. A cached image reports
   * `loaded` at once, a missing `src` `error` at once.
   */
  onLoadingStatusChange?: ((status: ImageLoadingStatus) => void) | undefined;
}

/** The picture. Rendered only once it has loaded, so a broken image is never shown. */
export function AvatarImage({ src, onLoadingStatusChange, ...props }: AvatarImagePrimitiveProps) {
  const { onStatusChange } = useAvatarContext('AvatarImage');
  const status = useImageLoadingStatus(src, props);
  const handleStatusChange = useCallbackRef((next: ImageLoadingStatus) => {
    onLoadingStatusChange?.(next);
    onStatusChange(next);
  });

  useIsomorphicLayoutEffect(() => {
    if (status !== 'idle') handleStatusChange(status);
  }, [status, handleStatusChange]);

  // Removing the image brings the fallback back.
  useIsomorphicLayoutEffect(() => () => onStatusChange('idle'), [onStatusChange]);

  return status === 'loaded' ? <Primitive.img {...props} src={src} /> : null;
}

/* ---------------------------------------------------------------------------------------------- Fallback */

export interface AvatarFallbackPrimitiveProps extends PrimitiveProps<'span'> {
  /**
   * Wait this long (ms) before showing the fallback, so a fast image does not flash it. Without a delay the fallback
   * is in the server HTML.
   */
  delayMs?: number | undefined;
}

/** Shown while the image is missing, loading or broken: initials, an icon. */
export function AvatarFallback({ delayMs, ...props }: AvatarFallbackPrimitiveProps) {
  const { status } = useAvatarContext('AvatarFallback');
  const [canRender, setCanRender] = useState(!delayMs);

  useEffect(() => {
    if (!delayMs) {
      setCanRender(true);
      return;
    }
    const timer = window.setTimeout(() => setCanRender(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  return canRender && status !== 'loaded' ? <Primitive.span {...props} /> : null;
}
