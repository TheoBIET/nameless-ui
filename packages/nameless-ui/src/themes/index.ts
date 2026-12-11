import type { ThemeDefinition } from '../tokens/types.ts';

/**
 * Registered themes. Neutral is the token defaults themselves, so it overrides nothing; it still exists as a theme so
 * `data-nl-theme="neutral"` can reset a subtree inside another theme.
 */
export const neutral: ThemeDefinition = {
  name: 'neutral',
  label: 'Neutral',
  description: 'The default: sober ink-on-paper, system fonts, soft radius and shadows.',
  tokens: {},
};

export const themes: ThemeDefinition[] = [neutral];
