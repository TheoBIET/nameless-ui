import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Une petite pastille non interactive pour un statut, un nombre ou une catégorie. Trois variantes, six tons, deux tailles.',
  whenToUse: [
    'Afficher un statut (« Actif », « Échec »), une catégorie, un nombre ou une marque « Nouveau » à côté d’un autre contenu.',
    'Associez le ton à un libellé explicite : la couleur seule ne porte jamais le message.',
  ],
  whenNotToUse: [
    'Tout ce qui se clique ou se supprime : utilisez un Button ou un composant chip/tag dédié.',
    'Annoncer ce qui vient de se produire : utilisez une région live ou une alerte.',
  ],
  parts: {
    Badge: {
      description:
        'Le badge. Accepte les props natives de `<span>`. Compatible serveur : aucun hook, pas de `"use client"`.',
      props: {
        variant: 'Poids visuel.',
        tone: 'Intention de la couleur.',
        size: 'Hauteur, marge intérieure et taille de police.',
        dot: 'Point coloré en tête, masqué aux technologies d’assistance.',
        asChild: 'Rend l’unique élément enfant avec les styles du badge (le `dot` n’est pas rendu).',
      },
      dataAttributes: {
        'data-variant': 'Variante actuelle.',
        'data-tone': 'Ton actuel.',
        'data-size': 'Taille actuelle.',
        'data-dot': { values: 'présent avec un point', description: 'Un point est rendu en tête.' },
      },
    },
  },
  examples: [{ title: 'Statut' }, { title: 'Dans un titre' }],
  accessibility: {
    keyboard: [],
    notes: [
      'Du texte brut dans un `<span>` : non focalisable, sans rôle, lu dans le fil du contenu qui l’entoure.',
      'La couleur n’est jamais le seul vecteur de sens : incluez toujours un libellé texte (un point ou une couleur seuls ne suffisent pas).',
      'Le `dot` est décoratif et `aria-hidden`.',
      'Le texte utilise les tokens sémantiques `*-foreground` / `*-text`, dont le contraste est vérifié dans chaque thème et chaque mode.',
      'Un badge qui change à l’exécution n’est pas annoncé ; placez-le dans une région live si nécessaire.',
      'Mode couleurs forcées : la bordure et le point se rabattent sur les couleurs système.',
    ],
  },
  tokens: {
    '--nt-badge-height': 'Hauteur minimale.',
    '--nt-badge-padding-x': 'Marge intérieure horizontale.',
    '--nt-badge-gap': 'Espace entre le point ou l’icône et le libellé.',
    '--nt-badge-radius': 'Rayon des coins (pilule par défaut).',
    '--nt-badge-font-size': 'Taille du libellé.',
    '--nt-badge-font-weight': 'Graisse du libellé.',
    '--nt-badge-border-width': 'Épaisseur de la bordure (visible en outline).',
    '--nt-badge-dot-size': 'Diamètre du point.',
    '--nt-badge-bg': 'Fond résolu (défini par la variante et le ton).',
    '--nt-badge-fg': 'Couleur du texte résolue (définie par la variante et le ton).',
  },
};
