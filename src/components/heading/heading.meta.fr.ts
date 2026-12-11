import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un titre de section dont le niveau (`<h1>`…`<h6>`) et la taille visuelle sont indépendants : le plan du document reste juste, quoi que demande le design.',
  whenToUse: [
    'Titrer une page, une section, une carte ou le corps d’une boîte de dialogue : chaque titre entre dans le plan que parcourent les utilisateurs de lecteurs d’écran.',
    'Un design qui veut un petit `<h2>` ou un grand `<h4>` : gardez le niveau imposé par la structure et choisissez la `size`.',
  ],
  whenNotToUse: [
    'Un grand texte qui n’ouvre pas de section (un prix, une statistique, une citation) : utilisez Text avec une `size`.',
    'Le titre d’un Dialog : utilisez `DialogTitle` (il nomme la boîte de dialogue), ou enveloppez-le dans `<Heading asChild>` pour les styles.',
  ],
  parts: {
    Heading: {
      description:
        'Le titre. Rend un `<h{level}>`, ou l’unique enfant avec `asChild`. Accepte les props natives des titres. Compatible serveur : aucun hook, pas de `"use client"`.',
      props: {
        level: 'Rang dans le plan du document. Une valeur hors de 1-6 revient à 2.',
        size: 'Taille visuelle sur l’échelle typographique. Par défaut selon le niveau : 1 `4xl`, 2 `3xl`, 3 `2xl`, 4 `xl`, 5 `lg`, 6 `md`.',
        weight: 'Graisse de la police. Par défaut, la graisse des titres du thème (`--nt-font-weight-heading`).',
        tone: 'Couleur issue des tokens sémantiques de texte. Héritée si elle n’est pas définie.',
        truncate: 'Tient sur une ligne, avec des points de suspension.',
        lineClamp: 'Limite le titre à ce nombre de lignes, avec des points de suspension. Prioritaire sur `truncate`.',
        asChild:
          'Rend l’unique enfant avec les styles du titre. L’enfant porte la sémantique ; `level` ne choisit que la taille par défaut.',
      },
      dataAttributes: {
        'data-level': 'Niveau.',
        'data-size': 'Taille résolue.',
        'data-weight': 'Graisse, si elle est définie.',
        'data-tone': 'Ton, s’il est défini.',
        'data-truncate': { values: 'présent si tronqué', description: 'La troncature sur une ligne est active.' },
        'data-line-clamp': { values: 'présent si limité', description: 'La limite de lignes est active.' },
      },
    },
  },
  examples: [
    { title: 'Niveau et taille indépendants' },
    { title: 'Titre de carte, limité en lignes' },
    { title: 'Styles sur un autre titre' },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Rend un `<h1>`…`<h6>` natif : les lecteurs d’écran le listent et passent d’un titre à l’autre par niveau.',
      'Choisissez `level` selon la structure (un seul `<h1>` par page, aucun niveau sauté) et `size` selon le design : la taille ne change jamais le niveau.',
      'Avec `asChild`, l’élément enfant porte la sémantique ; `level` ne fixe alors que la taille par défaut.',
      'Chaque ton utilise un token sémantique de texte dont le contraste de 4,5:1 est vérifié sur les surfaces de la page, dans chaque thème et chaque mode.',
      'Les titres tronqués ou limités restent entiers dans le DOM et dans le plan.',
      '`text-wrap: balance` équilibre les lignes d’un titre sur plusieurs lignes ; les tailles en rem suivent la taille de police et le zoom du navigateur.',
    ],
  },
  tokens: {
    '--nt-heading-font-family': 'Famille de police (par défaut, la famille display).',
    '--nt-heading-font-size': 'Taille de police, définie avec `size`.',
    '--nt-heading-font-weight': 'Graisse de la police (par défaut, la graisse des titres du thème).',
    '--nt-heading-line-height': 'Hauteur de ligne, définie avec `size`.',
    '--nt-heading-color': 'Couleur du texte (par défaut `currentColor` : héritée).',
    '--nt-heading-line-clamp': 'Nombre de lignes conservées par `lineClamp`.',
  },
};
