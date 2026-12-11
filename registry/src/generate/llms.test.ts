import type { RegistryIndexComponent } from '../types.ts';
import { LLMS_FULL_BYTES_PER_COMPONENT, llmsFullBudget, renderLlmsTxt } from './llms.ts';

describe('llms-full budget', () => {
  it('scales at ~48 KB per 12 components plus a fixed allowance', () => {
    expect(LLMS_FULL_BYTES_PER_COMPONENT * 12).toBeCloseTo(48 * 1024, -1);
    expect(llmsFullBudget(24) - llmsFullBudget(12)).toBeCloseTo(48 * 1024, -1);
  });
});

describe('llms.txt', () => {
  const component = (slug: string, category: RegistryIndexComponent['category']): RegistryIndexComponent => ({
    slug,
    name: slug,
    category,
    status: category === 'ai' ? 'experimental' : 'stable',
    since: '0.1.0',
    description: `${slug} description.`,
  });
  const render = (components: RegistryIndexComponent[]) =>
    renderLlmsTxt({
      index: {
        name: '@getnothing/ui',
        version: '1.0.0',
        homepage: 'https://ui.example/',
        components,
        themes: [],
        primitives: [],
      },
      metas: [],
      foundationTokens: [],
      packageName: '@getnothing/ui',
      tarballUrl: '',
    });

  it('lists the AI components in their own section, after the others', () => {
    const text = render([component('button', 'forms'), component('streaming-text', 'ai')]);
    const general = text.indexOf('## Components');
    const ai = text.indexOf('## AI components');
    expect(general).toBeGreaterThan(-1);
    expect(ai).toBeGreaterThan(general);
    expect(text.slice(general, ai)).toContain('- [button](https://ui.example/r/button.json)');
    expect(text.slice(general, ai)).not.toContain('streaming-text');
    expect(text.slice(ai)).toMatch(
      /Experimental[^\n]*\n\n- \[streaming-text\]\(https:\/\/ui\.example\/r\/streaming-text\.json\)/,
    );
  });

  it('has no AI section without AI components', () => {
    expect(render([component('button', 'forms')])).not.toContain('## AI components');
  });
});
