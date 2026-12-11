import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Navigation entre les pages d’une longue liste : précédent, suivant, numéros, points de suspension. Compatible serveur, tout lien (`asChild`) ; `getPaginationRange` choisit les pages.',
  whenToUse: [
    'Des résultats, des tableaux ou des archives découpés en pages numérotées, que l’on atteint directement ou que l’on partage par URL.',
  ],
  whenNotToUse: [
    'Un fil lu de haut en bas : chargez la suite à la demande.',
    'Les étapes d’un processus : utilisez un Stepper.',
  ],
  parts: {
    Pagination: {
      description: 'Le landmark. Accepte les props natives de `<nav>`. Compatible serveur.',
      props: {
        'aria-label': 'Nom du landmark. Traduisez-le ; donnez un nom à chacun quand une page en contient deux.',
        size: 'Hauteur et taille de police des liens.',
      },
      dataAttributes: {
        'data-size': 'Taille actuelle.',
      },
    },
    PaginationList: {
      description: 'La liste. Passe à la ligne sur les écrans étroits.',
    },
    PaginationItem: {
      description: 'Une entrée : un lien ou des points de suspension.',
    },
    PaginationLink: {
      description: 'Un lien vers une page. Accepte les props natives de `<a>`.',
      props: {
        current: 'La page affichée : définit `aria-current="page"`.',
        disabled:
          'Sans destination : retire `href`, définit `aria-disabled` et sort de l’ordre de tabulation. Avec `asChild`, omettez `href`.',
        asChild: 'Rend l’unique élément enfant (le lien de votre routeur).',
      },
      dataAttributes: {
        'data-current': { values: 'présent', description: 'La page affichée.' },
        'data-disabled': { values: 'présent', description: 'Sans destination.' },
      },
    },
    PaginationPrevious: {
      description: 'Un `PaginationLink` avec une flèche de retour et un libellé. `disabled` sur la première page.',
      props: {
        children: 'Libellé visible, qui sert aussi de nom.',
        asChild: 'Votre lien porte le libellé ; la flèche y est insérée.',
      },
      dataAttributes: {
        'data-step': 'Marque le lien précédent.',
      },
    },
    PaginationNext: {
      description: 'Un `PaginationLink` avec un libellé et une flèche vers l’avant. `disabled` sur la dernière page.',
      props: {
        children: 'Libellé visible, qui sert aussi de nom.',
        asChild: 'Votre lien porte le libellé ; la flèche y est insérée.',
      },
      dataAttributes: {
        'data-step': 'Marque le lien suivant.',
      },
    },
    PaginationEllipsis: {
      description: 'Les pages omises : des points avec un libellé masqué visuellement.',
      props: {
        label: 'Lu à la place des points. Traduisez-le.',
      },
    },
  },
  examples: [
    {
      title: 'Pages calculées',
      description:
        '`getPaginationRange` renvoie les pages et les points de suspension, dans une liste de longueur stable.',
    },
  ],
  accessibility: {
    keyboard: ['Passe d’un lien à l’autre.', 'Suit le lien qui a le focus.'],
    notes: [
      'Un landmark `<nav>` (traduisez `aria-label`). La page actuelle porte `aria-current="page"` et garde son `href`.',
      'Un lien désactivé n’a pas de `href`, porte `role="link"` et `aria-disabled="true"`, et sort de l’ordre de tabulation.',
      'Précédent et suivant gardent un libellé visible comme nom ; les flèches sont masquées et s’inversent dans les mises en page de droite à gauche.',
      'Un numéro seul est lu « 1, lien » : ajoutez `aria-label="Page 1"`. Pour les points de suspension, c’est leur `label` qui est lu.',
      'La page actuelle se distingue par sa bordure et son fond, pas seulement par la couleur. Couleurs forcées : `LinkText`, `CanvasText`, `GrayText`.',
    ],
  },
  tokens: {
    '--nt-pagination-height': 'Hauteur et largeur minimale d’un lien (définies par `size`).',
    '--nt-pagination-padding-x': 'Marge intérieure horizontale d’un lien (définie par `size`).',
    '--nt-pagination-gap': 'Espace entre les liens.',
    '--nt-pagination-radius': 'Rayon des coins d’un lien.',
    '--nt-pagination-font-size': 'Taille du texte (définie par `size`).',
    '--nt-pagination-font-weight': 'Graisse du texte.',
    '--nt-pagination-icon-size': 'Taille des flèches et des points.',
    '--nt-pagination-color': 'Couleur d’un lien au repos.',
    '--nt-pagination-bg-hover': 'Fond d’un lien au survol.',
    '--nt-pagination-current-bg': 'Fond de la page actuelle.',
    '--nt-pagination-current-color': 'Couleur du texte de la page actuelle.',
    '--nt-pagination-current-border': 'Couleur de la bordure de la page actuelle.',
  },
};
