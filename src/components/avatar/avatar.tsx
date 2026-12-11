'use client';

import {
  Children,
  createContext,
  isValidElement,
  useContext,
  type ComponentProps,
  type HTMLAttributeReferrerPolicy,
  type ReactNode,
} from 'react';

import { AvatarFallback, AvatarImage, AvatarRoot, type ImageLoadingStatus } from '../../primitives/avatar/avatar.tsx';
import { cx } from '../../utils/cx.ts';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type AvatarShape = 'circle' | 'square';
export type AvatarStatus = 'online' | 'away' | 'busy' | 'offline';

const STATUS_LABELS: Record<AvatarStatus, string> = {
  online: 'Online',
  away: 'Away',
  busy: 'Busy',
  offline: 'Offline',
};

/** Size and shape an AvatarGroup gives the avatars inside it. */
const AvatarGroupContext = createContext<{ size?: AvatarSize | undefined; shape?: AvatarShape | undefined }>({});

/**
 * Up to two initials from a name: the first letter of its first and last words. Letters, not UTF-16 units, so an
 * accented or astral first letter stays whole. Upper-cased without a locale, so the server and the browser agree.
 */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const initial = (word: string | undefined) => (word ? (Array.from(word)[0] ?? '') : '');
  return (initial(words[0]) + (words.length > 1 ? initial(words.at(-1)) : '')).toUpperCase();
}

function PersonIcon() {
  return (
    <svg className="nt-avatar-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <circle cx="12" cy="8.5" r="4.5" />
      <path d="M3.5 21.5c0-4.7 3.8-8 8.5-8s8.5 3.3 8.5 8z" />
    </svg>
  );
}

/* ---------------------------------------------------------------------------------------------- Avatar */

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Picture URL. Without one, or when it fails to load, the fallback shows. */
  src?: string | undefined;
  srcSet?: string | undefined;
  sizes?: string | undefined;
  crossOrigin?: '' | 'anonymous' | 'use-credentials' | undefined;
  referrerPolicy?: HTMLAttributeReferrerPolicy | undefined;
  /**
   * Who or what the avatar shows, e.g. "Ada Lovelace": the image's text alternative and the fallback's name, and the
   * source of the initials. Leave it empty when the name is already written next to the avatar.
   */
  alt?: string | undefined;
  /** What shows without a picture. Defaults to the initials of `alt`, or a person icon. */
  fallback?: ReactNode;
  /** Wait this long (ms) before showing the fallback, so a fast image does not flash it. */
  delayMs?: number | undefined;
  /** 24, 32, 40, 48, 56 or 64 px. Inside an AvatarGroup, the group's size by default. */
  size?: AvatarSize | undefined;
  /** `square` for teams, companies and projects. */
  shape?: AvatarShape | undefined;
  /** Presence dot, drawn with a different shape per status, so colour is never the only cue. */
  status?: AvatarStatus | undefined;
  /** Accessible name of the status dot. Defaults to "Online", "Away", "Busy" or "Offline". */
  statusLabel?: string | undefined;
  onLoadingStatusChange?: ((status: ImageLoadingStatus) => void) | undefined;
}

/**
 * A picture of a person or an entity, with initials or an icon while the picture loads or when it fails. The image
 * is loaded off-screen and shown only once it has loaded; the server renders the fallback.
 */
export function Avatar({
  src,
  srcSet,
  sizes,
  crossOrigin,
  referrerPolicy,
  alt = '',
  fallback,
  delayMs,
  size: sizeProp,
  shape: shapeProp,
  status,
  statusLabel,
  onLoadingStatusChange,
  className,
  ...props
}: AvatarProps) {
  const group = useContext(AvatarGroupContext);
  const size = sizeProp ?? group.size ?? 'md';
  const shape = shapeProp ?? group.shape ?? 'circle';
  const content = fallback ?? (getInitials(alt) || <PersonIcon />);

  return (
    <AvatarRoot {...props} className={cx('nt-avatar', className)} data-size={size} data-shape={shape}>
      <AvatarImage
        className="nt-avatar-image"
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        crossOrigin={crossOrigin}
        referrerPolicy={referrerPolicy}
        alt={alt}
        onLoadingStatusChange={onLoadingStatusChange}
      />
      <AvatarFallback
        className="nt-avatar-fallback"
        delayMs={delayMs}
        // The initials alone would be read letter by letter: the fallback carries the name instead.
        {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      >
        {content}
      </AvatarFallback>
      {status && (
        <span
          className="nt-avatar-status"
          data-status={status}
          role="img"
          aria-label={statusLabel ?? STATUS_LABELS[status]}
        />
      )}
    </AvatarRoot>
  );
}

/* ---------------------------------------------------------------------------------------------- AvatarGroup */

export interface AvatarGroupProps extends ComponentProps<'div'> {
  /** Show at most this many avatars, then a "+N" count for the rest. */
  max?: number | undefined;
  /** How many there are in all, when only some are rendered (e.g. the first page of members). */
  total?: number | undefined;
  /** Size of every avatar in the group, unless an avatar sets its own. */
  size?: AvatarSize | undefined;
  /** Shape of every avatar in the group, unless an avatar sets its own. */
  shape?: AvatarShape | undefined;
  /** Accessible name of the "+N" count. Defaults to "N more". */
  countLabel?: ((count: number) => string) | undefined;
}

const defaultCountLabel = (count: number) => `${count} more`;

/**
 * Overlapping avatars with a "+N" count when there are more than `max`. A `role="group"`: name it with `aria-label`
 * ("Project members").
 */
export function AvatarGroup({
  max,
  total,
  size = 'md',
  shape,
  countLabel = defaultCountLabel,
  className,
  children,
  ...props
}: AvatarGroupProps) {
  const items = Children.toArray(children).filter(isValidElement);
  const limit = max === undefined ? items.length : Math.max(0, Math.floor(max));
  const visible = items.slice(0, limit);
  const hidden = Math.max(0, (total ?? items.length) - visible.length);

  return (
    <AvatarGroupContext value={{ size, shape }}>
      <div role="group" {...props} className={cx('nt-avatar-group', className)} data-size={size}>
        {visible}
        {hidden > 0 && (
          <span
            className="nt-avatar nt-avatar-count"
            data-size={size}
            data-shape={shape ?? 'circle'}
            role="img"
            aria-label={countLabel(hidden)}
          >
            {hidden > 99 ? '99+' : `+${hidden}`}
          </span>
        )}
      </div>
    </AvatarGroupContext>
  );
}
