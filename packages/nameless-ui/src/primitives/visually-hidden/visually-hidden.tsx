import type { CSSProperties } from 'react';

import { Primitive, type PrimitiveProps } from '../primitive/primitive.tsx';

/** Styles that hide content visually while keeping it available to assistive technology. */
export const VISUALLY_HIDDEN_STYLE: CSSProperties = {
  position: 'absolute',
  border: 0,
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  wordWrap: 'normal',
};

export type VisuallyHiddenProps = PrimitiveProps<'span'>;

/** Content for screen readers only (e.g. the label of an icon-only control). */
export function VisuallyHidden({ style, ...props }: VisuallyHiddenProps) {
  return <Primitive.span {...props} style={{ ...VISUALLY_HIDDEN_STYLE, ...style }} />;
}
