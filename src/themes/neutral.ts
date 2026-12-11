import { DEFAULT_CHART_HUE } from '../tokens/chart.ts';
import type { ThemeDefinition } from '../tokens/types.ts';

/**
 * Neutral is the token defaults themselves, so it overrides nothing; it still exists as a theme so
 * `data-nt-theme="neutral"` can reset a subtree inside another theme.
 */
export const neutral: ThemeDefinition = {
  name: 'neutral',
  label: 'Neutral',
  description: 'The default: sober ink-on-paper, system fonts, soft radius and shadows.',
  tokens: {},
  // Its accent is grey ink, which has no hue to seed the chart palette with.
  chartHue: DEFAULT_CHART_HUE,
};
