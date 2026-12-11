import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un Button carré pour une seule icône. Mêmes variantes, tons, tailles et état de chargement que Button ; le nom accessible est obligatoire.',
  whenToUse: [
    'Des actions compactes dont l’icône est comprise de tous : fermer, réglages, plus, favori.',
    'Les barres d’outils et les lignes denses où un libellé texte ne tient pas. Ajoutez une infobulle pour la découvrabilité.',
  ],
  whenNotToUse: [
    'Les actions principales ou ambiguës : utilisez Button avec un libellé visible (éventuellement avec `startIcon`).',
    'Navigation : rendez un lien avec `asChild` et conservez la sémantique du lien.',
  ],
  parts: {
    IconButton: {
      description:
        'Un Button avec `data-icon-only`. Accepte les props de Button sauf `startIcon`, `endIcon` et `fullWidth` ; l’icône se passe en `children`.',
      props: {
        'aria-label': 'Nom accessible. Exigé par les types, sauf si `aria-labelledby` est fourni.',
        'aria-labelledby': 'Id de l’élément qui nomme le bouton. Alternative à `aria-label`.',
        variant: 'Poids visuel.',
        tone: 'Intention de la couleur.',
        size: 'Largeur et hauteur du carré.',
        loading:
          'Affiche un indicateur de chargement, conserve la taille, le focus et le nom accessible, ignore les clics, définit `aria-busy`.',
        focusableWhenDisabled: 'Désactive avec `aria-disabled` pour que le bouton reste focalisable.',
        asChild: 'Rend l’unique enfant (par exemple `<a>`).',
      },
      dataAttributes: {
        'data-icon-only': {
          values: 'toujours présent',
          description: 'Marque la géométrie carrée, sans marge intérieure.',
        },
        'data-variant': 'Variante actuelle.',
        'data-tone': 'Ton actuel.',
        'data-size': 'Taille actuelle.',
        'data-loading': { values: 'présent pendant le chargement', description: 'État de chargement.' },
        'data-disabled': { values: 'présent si désactivé', description: 'État désactivé.' },
      },
    },
  },
  examples: [{ title: 'Utilisation de base' }, { title: 'Nommé par un autre élément' }, { title: 'Chargement' }],
  accessibility: {
    keyboard: ['Active le bouton.', 'Active le bouton.'],
    notes: [
      'Les types exigent `aria-label` ou `aria-labelledby` : une icône seule ne donne aucun nom accessible.',
      'Décrivez l’action (« Fermer »), pas l’image (« Croix »).',
      'Les icônes de `@getnothing/icons` sont décoratives par défaut et masquées aux technologies d’assistance.',
      'Hérite de Button : `<button>` natif, `type="button"`, le chargement conserve le focus et le nom, contour `:focus-visible`, prise en charge des couleurs forcées.',
      'La zone cliquable couvre tout le carré (au moins la hauteur du contrôle), ce qui respecte les recommandations sur la taille des cibles.',
    ],
  },
  tokens: {
    '--nt-icon-button-size': 'Largeur et hauteur du carré (définies par taille).',
    '--nt-icon-button-icon-size': 'Taille de l’icône.',
  },
};
