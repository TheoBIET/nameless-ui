import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Texte courant sur l’échelle typographique : neuf tailles, quatre graisses, huit tons, troncature et limite de lignes. Chaque style hérite du texte environnant tant qu’il n’est pas défini.',
  whenToUse: [
    'Paragraphes, légendes, textes d’aide, nombres et libellés qui demandent une taille, une graisse ou un ton de l’échelle typographique.',
    'Couper un long titre ou une longue description à une ligne (`truncate`) ou à quelques-unes (`lineClamp`) dans une carte ou une liste.',
  ],
  whenNotToUse: [
    'Un titre de section : utilisez un Heading, pour qu’il figure dans le plan du document.',
    'Un libellé de formulaire : utilisez le `Label` de Field, relié à son contrôle.',
    'Un statut qui doit ressortir comme un tout : utilisez un Badge. La couleur seule ne porte jamais le sens, quel que soit le ton.',
  ],
  parts: {
    Text: {
      description:
        'Le texte. Rend un `<span>` par défaut, un `<p>` ou un `<div>` avec `as`, n’importe quel élément avec `asChild`. Compatible serveur : aucun hook, pas de `"use client"`.',
      props: {
        as: 'Élément à rendre. Utilisez `asChild` pour tout autre élément.',
        size: 'Un palier de l’échelle typographique (`--nt-text-<size>`), avec la hauteur de ligne assortie. Héritée si non définie.',
        weight: 'Graisse de police issue des tokens de graisse. Héritée si non définie.',
        tone: 'Couleur issue des tokens sémantiques de texte (`--nt-text`, `--nt-text-muted`, `--nt-<tone>-text`…). Héritée si non définie.',
        truncate:
          'Garde le texte sur une ligne, avec des points de suspension. Fait passer un `<span>` en ligne en bloc.',
        lineClamp: 'Limite le texte à ce nombre de lignes, avec des points de suspension. Prioritaire sur `truncate`.',
        asChild: 'Rend l’unique élément enfant (`<label>`, `<strong>`, `<li>`, un Link…) avec les styles de texte.',
      },
      dataAttributes: {
        'data-size': 'Taille, si elle est définie.',
        'data-weight': 'Graisse, si elle est définie.',
        'data-tone': 'Ton, s’il est défini.',
        'data-truncate': { values: 'présent si tronqué', description: 'La troncature sur une ligne est active.' },
        'data-line-clamp': { values: 'présent si limité', description: 'La limite de lignes est active.' },
      },
    },
  },
  examples: [{ title: 'Tailles, graisses et tons' }, { title: 'Tronquer et limiter' }, { title: 'Un autre élément' }],
  accessibility: {
    keyboard: [],
    notes: [
      'Du texte brut : sans rôle, non focalisable. Choisissez l’élément pour son sens (`as="p"` pour un paragraphe, `asChild` avec `<strong>` pour l’importance) ; la taille ne l’implique jamais.',
      'Chaque ton utilise un token sémantique de texte dont le contraste de 4,5:1 est vérifié sur les surfaces de la page, dans chaque thème et chaque mode.',
      'Un ton ne porte jamais le sens à lui seul : écrivez « Le paiement a échoué », pas seulement un texte rouge.',
      'Le texte tronqué ou limité reste entier dans le DOM : les lecteurs d’écran le lisent en entier. Les utilisateurs voyants en perdent la fin : donnez le texte complet autrement (un `title`, une infobulle, une vue détaillée) quand il compte.',
      'Les tailles viennent de l’échelle typographique en rem : le texte suit la taille de police et le zoom du navigateur.',
      'Mode couleurs forcées : la couleur de texte du système remplace tous les tons.',
    ],
  },
  tokens: {
    '--nt-typography-font-size': 'Taille de police (`1em` par défaut : hérite).',
    '--nt-typography-line-height': 'Hauteur de ligne, définie avec `size`.',
    '--nt-typography-font-weight': 'Graisse de police, définie avec `weight`.',
    '--nt-typography-color': 'Couleur du texte (`currentColor` par défaut : hérite).',
    '--nt-typography-line-clamp': 'Nombre de lignes conservées par `lineClamp`.',
  },
};
