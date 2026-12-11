import { LLMS_FULL_BYTES_PER_COMPONENT, llmsFullBudget } from './llms.ts';

describe('llms-full budget', () => {
  it('scales at ~40 KB per 12 components plus a fixed allowance', () => {
    expect(LLMS_FULL_BYTES_PER_COMPONENT * 12).toBeCloseTo(40 * 1024, -1);
    expect(llmsFullBudget(24) - llmsFullBudget(12)).toBeCloseTo(40 * 1024, -1);
  });
});
