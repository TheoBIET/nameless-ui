import type { ComponentMeta, MetaTranslation } from './types.ts';

/**
 * The meta with its prose in another language, for the docs page of that language. Names, types, code and keys are
 * the meta's; a string the translation lacks stays English.
 */
export function translateMeta(meta: ComponentMeta, translation: MetaTranslation): ComponentMeta {
  const list = (english: string[], translated: string[]) => english.map((item, index) => translated[index] ?? item);
  return {
    ...meta,
    description: translation.description,
    whenToUse: list(meta.whenToUse, translation.whenToUse),
    whenNotToUse: list(meta.whenNotToUse, translation.whenNotToUse),
    parts: meta.parts.map((part) => {
      const words = translation.parts[part.name];
      return {
        ...part,
        description: words?.description ?? part.description,
        props: part.props.map((prop) => ({ ...prop, description: words?.props?.[prop.name] ?? prop.description })),
        dataAttributes: part.dataAttributes?.map((attribute) => {
          const entry = words?.dataAttributes?.[attribute.name];
          if (entry === undefined) return attribute;
          return typeof entry === 'string' ? { ...attribute, description: entry } : { ...attribute, ...entry };
        }),
      };
    }),
    examples: meta.examples.map((example, index) => {
      const words = translation.examples[index];
      return words
        ? { ...example, title: words.title, description: words.description ?? example.description }
        : example;
    }),
    accessibility: {
      ...meta.accessibility,
      keyboard: meta.accessibility.keyboard.map((entry, index) => ({
        ...entry,
        description: translation.accessibility.keyboard[index] ?? entry.description,
      })),
      notes: list(meta.accessibility.notes, translation.accessibility.notes),
    },
    tokens: meta.tokens.map((token) => ({
      ...token,
      description: translation.tokens?.[token.name] ?? token.description,
    })),
  };
}
