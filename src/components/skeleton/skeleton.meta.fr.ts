import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un espace réservé à la forme d’un contenu en chargement : un bloc, une ligne de texte, un cercle, ou la boîte exacte du contenu enveloppé. Masqué aux technologies d’assistance.',
  whenToUse: [
    'Le chargement d’un contenu dont vous connaissez la mise en page : une liste, une carte, un profil, une ligne de tableau.',
    'Enveloppez le vrai composant (`<Skeleton loading={isLoading}><Button>…</Button></Skeleton>`) pour que l’espace réservé ait sa taille exacte et que rien ne saute au chargement.',
  ],
  whenNotToUse: [
    'Signaler que quelque chose charge : le skeleton est muet. Ajoutez `aria-busy` sur la région, ou un Spinner ou un Progress avec un libellé.',
    'Une attente dans un contrôle, ou dont la mise en page est inconnue : utilisez un Spinner.',
  ],
  parts: {
    Skeleton: {
      description:
        'Un espace réservé `<span>`, ou son unique élément enfant s’il en a un. Accepte les props natives de `<span>`. Compatible serveur : aucun hook, pas de `"use client"`.',
      props: {
        loading: 'Affiche le skeleton. Une fois à `false`, rend les enfants tels quels, ou rien s’il n’y en a pas.',
        shape:
          'Forme sans enfants : un bloc pleine largeur de 1rem de haut, une ligne à la taille de la police, ou un cercle de 2,5rem. Dimensionnez-le avec `style` ou les tokens.',
      },
      dataAttributes: {
        'data-shape': 'Forme d’un skeleton sans enfants.',
        'data-content': {
          values: 'présent s’il enveloppe des enfants',
          description: 'Le skeleton prend la taille de ses enfants, qui sont masqués et inertes.',
        },
      },
    },
  },
  examples: [
    { title: 'Formes' },
    {
      title: 'Autour du vrai contenu',
      description:
        'L’espace réservé prend la taille exacte du bouton ; une fois le chargement fini, le bouton est rendu tel quel.',
    },
    { title: 'Texte en ligne' },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Toujours `aria-hidden="true"` : un espace réservé n’a rien à dire. Le contenu enveloppé est aussi `inert` : rien ne peut y recevoir le focus, être cliqué ou être lu.',
      'Signalez le chargement ailleurs : `aria-busy="true"` sur la région qui charge, ou un Spinner ou un Progress avec un libellé, et retirez-le quand le contenu arrive.',
      'Envelopper le vrai composant garde la mise en page stable : aucun décalage quand le contenu apparaît (CLS).',
      'Mouvement réduit : la pulsation s’arrête ; le skeleton reste immobile.',
      'Mode couleurs forcées : l’espace réservé est rempli en GrayText pour que sa forme reste visible.',
    ],
  },
  tokens: {
    '--nt-skeleton-bg': 'Couleur de l’espace réservé.',
    '--nt-skeleton-radius': 'Rayon des coins (complet pour `circle`).',
    '--nt-skeleton-width': 'Largeur d’un skeleton seul (100 %, ou la taille du cercle).',
    '--nt-skeleton-height': 'Hauteur d’un skeleton seul (1rem, 0,8em pour le texte).',
    '--nt-skeleton-circle-size': 'Diamètre de la forme `circle`.',
    '--nt-skeleton-duration': 'Durée d’une pulsation.',
  },
};
