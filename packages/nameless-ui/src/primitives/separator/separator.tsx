import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

export type SeparatorOrientation = 'horizontal' | 'vertical';

export interface SeparatorProps extends PrimitiveProps<'div'> {
  /** Direction of the line. A horizontal separator divides stacked content, a vertical one divides inline content. */
  orientation?: SeparatorOrientation | undefined;
  /**
   * Purely visual (default): rendered with `role="none"`, so assistive technology ignores it. Set to `false` when the
   * line marks a real thematic break between sections and should be exposed as `role="separator"`.
   */
  decorative?: boolean | undefined;
}

/**
 * Headless separator (WAI-ARIA `separator` role, static form). Server-safe: no state, no effects.
 * `aria-orientation` is only written for a non-decorative vertical separator: `horizontal` is the implicit value of
 * the role.
 */
export function Separator({ orientation = 'horizontal', decorative = true, ...props }: SeparatorProps) {
  return (
    <Primitive.div
      {...props}
      role={decorative ? 'none' : 'separator'}
      aria-orientation={!decorative && orientation === 'vertical' ? 'vertical' : undefined}
      data-orientation={orientation}
    />
  );
}
