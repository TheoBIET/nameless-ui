import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { translateMeta } from './translate.ts';
import type { ComponentMeta, MetaTranslation } from './types.ts';

const meta: ComponentMeta = {
  name: 'Chip',
  slug: 'chip',
  category: 'data-display',
  status: 'stable',
  since: '0.1.0',
  description: 'A small label.',
  whenToUse: ['Tagging.', 'Filtering.'],
  whenNotToUse: ['Actions.'],
  parts: [
    {
      name: 'Chip',
      element: 'span',
      description: 'The chip.',
      props: [
        { name: 'tone', type: "'neutral' | 'primary'", default: "'neutral'", description: 'Colour intent.' },
        { name: 'size', type: "'sm' | 'md'", description: 'Height.' },
      ],
      dataAttributes: [
        { name: 'data-tone', values: 'neutral | primary', description: 'Current tone.' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
      ],
    },
  ],
  examples: [
    { title: 'Basic', code: '<Chip>New</Chip>' },
    { title: 'Tones', description: 'Two tones.', code: '<Chip tone="primary">New</Chip>' },
  ],
  accessibility: { keyboard: [{ keys: 'Tab', description: 'Moves focus.' }], notes: ['Not focusable.'] },
  tokens: [{ name: '--nt-chip-radius', description: 'Corner radius.' }],
  dependencies: { primitives: [], components: [], npm: [] },
};

const fr: MetaTranslation = {
  description: 'Une petite étiquette.',
  whenToUse: ['Étiqueter.'],
  whenNotToUse: ['Des actions.'],
  parts: {
    Chip: {
      description: 'La puce.',
      props: { tone: 'Intention de couleur.' },
      dataAttributes: {
        'data-tone': 'Ton actuel.',
        'data-disabled': { values: 'présent quand désactivé', description: 'État désactivé.' },
      },
    },
  },
  examples: [{ title: 'Simple' }, { title: 'Tons', description: 'Deux tons.' }],
  accessibility: { keyboard: ['Déplace le focus.'], notes: ['Ne reçoit pas le focus.'] },
  tokens: { '--nt-chip-radius': 'Rayon des coins.' },
};

describe('translateMeta', () => {
  const translated = translateMeta(meta, fr);
  const [part] = translated.parts;

  it('replaces the prose and keeps names, types and code', () => {
    expect(translated.description).toBe('Une petite étiquette.');
    expect(part?.description).toBe('La puce.');
    expect(part?.props[0]).toEqual({ ...meta.parts[0]?.props[0], description: 'Intention de couleur.' });
    expect(translated.examples.map((example) => [example.title, example.code])).toEqual([
      ['Simple', '<Chip>New</Chip>'],
      ['Tons', '<Chip tone="primary">New</Chip>'],
    ]);
    expect(translated.accessibility.keyboard).toEqual([{ keys: 'Tab', description: 'Déplace le focus.' }]);
    expect(translated.tokens).toEqual([{ name: '--nt-chip-radius', description: 'Rayon des coins.' }]);
  });

  it('translates attribute values only when given', () => {
    expect(part?.dataAttributes).toEqual([
      { name: 'data-tone', values: 'neutral | primary', description: 'Ton actuel.' },
      { name: 'data-disabled', values: 'présent quand désactivé', description: 'État désactivé.' },
    ]);
  });

  it('keeps the English where the translation has nothing yet', () => {
    expect(translated.whenToUse).toEqual(['Étiqueter.', 'Filtering.']);
    expect(part?.props[1]?.description).toBe('Height.');
  });
});

describe('component translations', () => {
  const components = join(dirname(fileURLToPath(import.meta.url)), '..', 'components');
  const files = readdirSync(components, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.meta\.[a-z]{2}\.ts$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));

  it.each(files)('%s exports a translation', async (file) => {
    const module = (await import(file)) as { translation?: MetaTranslation };
    expect(module.translation?.description).toBeTruthy();
  });
});
