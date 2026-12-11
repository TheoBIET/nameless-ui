import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Une barre de progression linéaire pour une tâche en cours : déterminée quand la part accomplie est connue, indéterminée sinon. Trois tailles, six tons.',
  whenToUse: [
    'Un envoi de fichier, un import, une installation ou une tâche en plusieurs étapes dont vous pouvez mesurer l’avancement.',
    'Un travail de durée inconnue qui occupe toute une région ou toute une page : omettez `value` pour obtenir la barre indéterminée.',
  ],
  whenNotToUse: [
    'Une courte attente dans un contrôle ou à côté d’un texte : utilisez un Spinner.',
    'Un contenu encore en chargement dont vous connaissez la forme : utilisez un Skeleton.',
    'Une mesure statique dans une plage connue (espace disque, score) : c’est une jauge, pas une progression.',
  ],
  parts: {
    Progress: {
      description:
        'La piste, avec `role="progressbar"` et les attributs de valeur ; affiche son indicateur. Accepte les props natives de `<div>`. Compatible serveur : aucun hook, pas de `"use client"`.',
      props: {
        value:
          'Travail accompli, de 0 à `max`, ramené dans cet intervalle. Omettez-la (ou passez `null`) pour l’état indéterminé.',
        max: 'Valeur d’une tâche terminée. Doit être supérieure à 0.',
        getValueLabel:
          'Construit `aria-valuetext`, par exemple « 3 fichiers sur 8 ». Non appelée tant que la barre est indéterminée.',
        size: 'Épaisseur de la barre.',
        tone: 'Couleur de l’indicateur.',
      },
      dataAttributes: {
        'data-state': '`complete` dès que `value` atteint `max`.',
        'data-value': 'La valeur ramenée dans l’intervalle ; absent tant que la barre est indéterminée.',
        'data-max': 'Le maximum effectif.',
        'data-size': 'Taille actuelle.',
        'data-tone': 'Ton actuel.',
      },
    },
  },
  examples: [{ title: 'Déterminée' }, { title: 'Avec un libellé et une valeur visibles' }, { title: 'Indéterminée' }],
  accessibility: {
    keyboard: [],
    notes: [
      '`role="progressbar"` avec `aria-valuemin="0"`, `aria-valuemax` et `aria-valuenow` ; `aria-valuenow` est omis tant que la barre est indéterminée, ce qui indique aux technologies d’assistance que la quantité est inconnue.',
      '`aria-valuetext` donne la valeur en mots (« 42% » par défaut) ; passez `getValueLabel` pour des unités plus parlantes (« 3 fichiers sur 8 »).',
      'Une barre de progression a besoin d’un nom : `aria-label`, ou `aria-labelledby` qui pointe vers le libellé visible.',
      'Non focalisable et pas une région live : les lecteurs d’écran la lisent quand ils l’atteignent. Annoncez le début et la fin de la tâche (un message de statut, un toast), pas chaque étape.',
      'Définissez `aria-busy="true"` sur la région mise à jour et, si c’est utile, pointez vers la barre avec `aria-describedby`.',
      'L’indicateur atteint un contraste d’au moins 3:1 avec la piste dans chaque thème et chaque mode ; la couleur seule n’indique jamais un succès ou un échec.',
      'Mouvement réduit : la barre indéterminée cesse de glisser et s’estompe lentement sur place ; les changements de la barre déterminée sont instantanés, sans transition.',
      'Mode couleurs forcées : la piste reçoit une bordure CanvasText et l’indicateur est dessiné en Highlight.',
      'De droite à gauche : la barre se remplit depuis le début de la ligne (propriétés logiques).',
    ],
  },
  tokens: {
    '--nt-progress-height': 'Épaisseur de la barre (définie par size).',
    '--nt-progress-radius': 'Rayon des coins de la piste et de l’indicateur.',
    '--nt-progress-track': 'Couleur de la piste.',
    '--nt-progress-indicator': 'Couleur de l’indicateur (définie par tone).',
    '--nt-progress-indeterminate-width': 'Largeur du segment indéterminé qui glisse.',
    '--nt-progress-indeterminate-duration': 'Durée d’un balayage indéterminé.',
  },
};
