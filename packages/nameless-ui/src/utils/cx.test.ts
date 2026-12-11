import { describe, expect, it } from 'vitest';

import { cx } from './cx.ts';

describe('cx', () => {
  it('joins truthy values', () => {
    expect(cx('a', false, 'b', null, undefined, '', 'c')).toBe('a b c');
  });

  it('returns undefined when nothing is truthy', () => {
    expect(cx(false, null)).toBeUndefined();
  });
});
