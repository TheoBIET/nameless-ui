import tokensJson from '@theobiet/nameless-ui/tokens.json';

export interface Token {
  name: string;
  tier: 'foundation' | 'semantic';
  category: string;
  value: string;
  description: string;
  cssVar: string;
}

/** Every token, as generated into `tokens.json` by the library build. */
export const tokens: Token[] = tokensJson.tokens as Token[];

export const byCategory = (category: string): Token[] => tokens.filter((token) => token.category === category);

/** Tokens of a category whose name starts with a prefix, e.g. `text-` for the type scale. */
export const byPrefix = (category: string, prefix: string): Token[] =>
  byCategory(category).filter((token) => token.name.startsWith(prefix));
