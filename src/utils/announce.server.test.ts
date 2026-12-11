// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { announce, clearAnnouncer, mountAnnouncer } from './announce.ts';

describe('announce on the server', () => {
  it('is a no-op without a document', () => {
    expect(typeof document).toBe('undefined');
    expect(() => {
      mountAnnouncer();
      announce('Saved');
      announce('Saved', { politeness: 'assertive', id: 'save' });
      clearAnnouncer();
    }).not.toThrow();
  });
});
