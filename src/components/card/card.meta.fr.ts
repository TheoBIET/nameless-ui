import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Une surface pour le contenu et les actions d’un même sujet. Parties compatibles serveur, chacune avec `asChild` ; trois variantes, trois tailles. `CardLink` rend toute la carte cliquable sans imbriquer d’éléments interactifs.',
  whenToUse: [
    'Un élément d’une collection (un projet, une offre) avec un résumé et ses actions, ou une section de réglages.',
    'Un résumé cliquable qui mène à une page de détail : un seul `CardLink` dans le titre.',
  ],
  whenNotToUse: [
    'La mise en page : des cartes dans des cartes, ou chaque section encadrée, aplatissent la hiérarchie. Utilisez l’espacement et les titres.',
    'Des lignes de données comparables : utilisez un tableau ou une liste.',
  ],
  parts: {
    Card: {
      description: 'La surface. Porte l’anneau de focus de son `CardLink`.',
      props: {
        variant: 'Bordure, bordure et ombre, ou fond teinté.',
        size: 'Marge intérieure, espacement et taille du titre.',
        asChild: 'Rend l’unique enfant à la place : `<article>`, `<section>`, `<li>`.',
      },
      dataAttributes: {
        'data-variant': 'Variante actuelle.',
        'data-size': 'Taille actuelle.',
      },
    },
    CardHeader: {
      description: 'Regroupe le titre et la description.',
      props: { asChild: 'Rend l’unique enfant à la place.' },
    },
    CardTitle: {
      description: 'Le titre.',
      props: { asChild: 'Rend l’unique enfant à la place : un autre niveau de titre.' },
    },
    CardDescription: {
      description: 'Texte atténué sous le titre.',
      props: { asChild: 'Rend l’unique enfant à la place.' },
    },
    CardContent: {
      description: 'Le contenu principal.',
      props: { asChild: 'Rend l’unique enfant à la place.' },
    },
    CardFooter: {
      description: 'Les actions, sur une rangée qui passe à la ligne, poussées en bas d’une carte étirée.',
      props: { asChild: 'Rend l’unique enfant à la place.' },
    },
    CardLink: {
      description:
        'L’unique lien d’une carte interactive, dans `CardTitle`. Sa zone cliquable s’étend sur toute la carte.',
      props: { asChild: 'Rend l’unique enfant à la place : le lien d’un routeur.' },
    },
  },
  examples: [{ title: 'Carte' }, { title: 'Carte interactive' }, { title: 'Niveau de titre et lien de routeur' }],
  accessibility: {
    keyboard: ['Va au `CardLink` (anneau autour de la carte), puis aux autres actions.'],
    notes: [
      'Un `<div>` sans rôle : utilisez `asChild` avec `<article>`, `<section>` ou `<li>` pour un landmark ou un élément de liste.',
      '`CardTitle` est un `<h3>` ; changez le niveau avec `asChild` pour respecter le plan du document.',
      'Carte interactive : un vrai lien dans le titre, étiré par un pseudo-élément. Son nom reste le titre, et aucun élément interactif n’est imbriqué dans un lien. N’enveloppez jamais la carte dans un lien.',
      'Les autres actions passent au-dessus de la zone cliquable et gardent leur propre cible et leur arrêt de tabulation.',
      'La zone cliquable couvre le texte, qui ne peut pas être sélectionné au pointeur.',
      'Couleurs forcées : bordure `CanvasText`, lien `LinkText`.',
    ],
  },
  tokens: {
    '--nt-card-bg': 'Fond.',
    '--nt-card-fg': 'Couleur du texte.',
    '--nt-card-border-color': 'Couleur de la bordure.',
    '--nt-card-border-width': 'Épaisseur de la bordure.',
    '--nt-card-radius': 'Rayon des coins.',
    '--nt-card-shadow': 'Ombre au repos.',
    '--nt-card-padding': 'Marge intérieure.',
    '--nt-card-gap': 'Espace entre les parties.',
    '--nt-card-header-gap': 'Espace entre le titre et la description.',
    '--nt-card-title-size': 'Taille du titre.',
    '--nt-card-title-weight': 'Graisse du titre.',
    '--nt-card-description-color': 'Couleur de la description.',
    '--nt-card-description-size': 'Taille de la description.',
    '--nt-card-hover-border-color': 'Bordure d’une carte interactive au survol.',
    '--nt-card-hover-shadow': 'Ombre d’une carte interactive au survol.',
  },
};
