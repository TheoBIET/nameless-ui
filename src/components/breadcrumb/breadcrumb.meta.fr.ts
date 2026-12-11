import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Le fil des pages parentes qui mène à la page actuelle. Compatible serveur et indépendant du routeur (`asChild`).',
  whenToUse: [
    'Les pages profondes d’une hiérarchie (doc, réglages, un catalogue) : montrez où se situe la page et permettez de remonter.',
  ],
  whenNotToUse: [
    'Les sites à plat, ou l’historique de navigation : un fil d’Ariane suit la hiérarchie.',
    'Les étapes d’un processus : utilisez un Stepper.',
  ],
  parts: {
    Breadcrumb: {
      description: 'Le landmark de navigation. Accepte les props natives de `<nav>`. Compatible serveur.',
      props: {
        'aria-label': 'Nom du landmark. Traduisez-le.',
      },
    },
    BreadcrumbList: {
      description: 'Les étapes, dans l’ordre. Passe à la ligne sur les écrans étroits.',
    },
    BreadcrumbItem: {
      description: 'Une étape : un lien, la page ou des points de suspension.',
    },
    BreadcrumbLink: {
      description: 'Un lien vers une page parente.',
      props: {
        asChild: 'Rend l’unique enfant (le lien de votre routeur).',
      },
    },
    BreadcrumbPage: {
      description: 'La page actuelle : du texte avec `aria-current="page"`.',
      props: {
        asChild: 'Rend l’unique enfant, par exemple un lien.',
      },
    },
    BreadcrumbSeparator: {
      description: 'Entre deux étapes : un chevron masqué.',
      props: {
        children: 'Remplace le chevron, par exemple par `/`.',
      },
    },
    BreadcrumbEllipsis: {
      description: 'Les étapes omises : des points avec un libellé visuellement masqué. Pas encore interactif.',
      props: {
        label: 'Lu à la place des points. Traduisez-le.',
      },
    },
  },
  examples: [{ title: 'Fil d’Ariane' }, { title: 'Lien de routeur et séparateur personnalisé' }],
  accessibility: {
    keyboard: ['Passe d’un lien du fil à l’autre.'],
    notes: [
      'Un landmark `<nav>` (traduisez `aria-label`) autour d’une liste ordonnée. La page actuelle a `aria-current="page"`.',
      'Les séparateurs sont `role="presentation"` et `aria-hidden` ; les points de suspension sont lus avec leur `label`.',
      'Les liens et la page actuelle se distinguent par la couleur et la graisse. Les noms longs sont tronqués ; le nom complet reste accessible.',
      'Le chevron s’inverse en RTL. Couleurs forcées : les liens en `LinkText`, le reste en `CanvasText`.',
    ],
  },
  tokens: {
    '--nt-breadcrumb-font-size': 'Taille du texte du fil.',
    '--nt-breadcrumb-gap': 'Espace entre les étapes et les séparateurs.',
    '--nt-breadcrumb-color': 'Couleur des liens.',
    '--nt-breadcrumb-color-hover': 'Couleur d’un lien au survol et au focus.',
    '--nt-breadcrumb-current-color': 'Couleur de la page actuelle.',
    '--nt-breadcrumb-current-weight': 'Graisse de la page actuelle.',
    '--nt-breadcrumb-separator-color': 'Couleur des séparateurs.',
    '--nt-breadcrumb-icon-size': 'Taille du chevron, des points et des icônes dans les liens.',
    '--nt-breadcrumb-item-max-width': 'Largeur maximale d’une étape avant troncature (100 % : la largeur du fil).',
    '--nt-breadcrumb-radius': 'Rayon des coins de l’anneau de focus autour d’un lien.',
  },
};
