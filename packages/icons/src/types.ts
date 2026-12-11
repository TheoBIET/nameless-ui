import type { ComponentProps } from 'react';

export const iconVariants = ['thin', 'light', 'regular', 'bold', 'fill', 'duotone'] as const;
export type IconVariant = (typeof iconVariants)[number];

export type IconProps = ComponentProps<'svg'> & {
  /** Defaults to the provider's size, then 1em. Explicit width/height take precedence. */
  size?: number | string;
  variant?: IconVariant;
  /** A non-empty title exposes the SVG as an image. Otherwise it is decorative. */
  title?: string;
};

export type IconDefaults = Pick<IconProps, 'size' | 'variant' | 'strokeWidth'>;
export type IconPath = { d: string; secondary?: boolean };
export type IconGeometry = Readonly<Record<IconVariant, readonly IconPath[]>>;
