import { afterEach, describe, expect, it, vi } from 'vitest';

import { resetDeprecationWarnings, warnDeprecated } from './deprecation.ts';

describe('warnDeprecated', () => {
  afterEach(() => {
    resetDeprecationWarnings();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('warns once per key outside production', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warnDeprecated('Dialog.closeOnOverlay', 'use `dismissible`; removed in 0.13.0.');
    warnDeprecated('Dialog.closeOnOverlay', 'use `dismissible`; removed in 0.13.0.');
    warnDeprecated('Button.loadingText', 'use `aria-label`; removed in 0.13.0.');
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenNthCalledWith(
      1,
      '[@getnothing/ui] Dialog.closeOnOverlay is deprecated: use `dismissible`; removed in 0.13.0.',
    );
  });

  it('is silent in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warnDeprecated('Dialog.closeOnOverlay', 'use `dismissible`.');
    expect(warn).not.toHaveBeenCalled();
  });
});
