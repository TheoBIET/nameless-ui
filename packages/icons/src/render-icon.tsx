import type { IconDefaults, IconGeometry, IconProps } from './types.ts';

/** Pure SVG renderer; hook usage and client boundaries live in each icon module. */
export function IconSvg({
  defaults,
  geometry,
  size,
  variant,
  color = 'currentColor',
  title,
  className,
  strokeWidth,
  children,
  ...props
}: IconProps & { defaults: IconDefaults; geometry: IconGeometry }) {
  const resolvedSize = size ?? defaults.size ?? '1em';
  const resolvedVariant = variant ?? defaults.variant ?? 'regular';
  const labelled = Boolean(title?.trim());
  return (
    <svg
      width={resolvedSize}
      height={resolvedSize}
      color={color}
      strokeWidth={strokeWidth ?? defaults.strokeWidth}
      focusable="false"
      {...props}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={['nt-icon', className].filter(Boolean).join(' ')}
      data-variant={resolvedVariant}
      role={labelled ? 'img' : undefined}
      aria-hidden={labelled ? undefined : true}
    >
      {labelled && <title>{title}</title>}
      <g transform="scale(0.09375)">
        {geometry[resolvedVariant].map(({ d, secondary }, index) => (
          <path key={index} d={d} style={secondary ? { opacity: 'var(--nt-icon-duotone-opacity, 0.2)' } : undefined} />
        ))}
      </g>
      {children}
    </svg>
  );
}
