import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Petit anneau rotatif pour une courte attente de durée inconnue, avec un libellé pour les technologies d’assistance. Prend la couleur du texte. Trois tailles.',
  whenToUse: [
    'Une courte attente dans ou à côté d’un contrôle, d’une carte ou d’une ligne de texte.',
    'Associez-le à un texte visible (« Enregistrement… ») quand la place le permet ; le libellé vaut alors `null`.',
  ],
  whenNotToUse: [
    'Un bouton en attente : utilisez `Button loading`, qui conserve la largeur et le nom accessible.',
    'Une tâche dont vous pouvez mesurer l’avancement, ou qui occupe toute une région : utilisez Progress.',
    'Un contenu dont vous connaissez la forme : utilisez un Skeleton.',
  ],
  parts: {
    Spinner: {
      description:
        'Un span `role="status"` qui contient l’anneau et le libellé masqué visuellement. Accepte les props natives de `<span>`. Compatible serveur : aucun hook, pas de `"use client"`.',
      props: {
        label:
          'Ce qui charge, lu par les technologies d’assistance et masqué à l’écran. `null` rend le spinner décoratif (`aria-hidden`, sans rôle).',
        size: 'Diamètre et épaisseur de l’anneau.',
      },
      dataAttributes: {
        'data-size': 'Taille actuelle.',
      },
    },
  },
  examples: [{ title: 'Avec un libellé' }, { title: 'À côté d’un texte visible' }, { title: 'En couleur' }],
  accessibility: {
    keyboard: [],
    notes: [
      'Une région `role="status"` (région live polite) dont le seul texte est le libellé masqué visuellement : les lecteurs d’écran peuvent la trouver, et la plupart l’annoncent quand elle apparaît.',
      'L’anneau est `aria-hidden`. Avec `label={null}`, tout le spinner est décoratif : utile quand un texte visible dit déjà ce qui se passe.',
      'Non focalisable. Définissez `aria-busy="true"` sur la région en cours de chargement, et annoncez le résultat quand il arrive.',
      'Mouvement réduit : l’anneau continue de tourner, mais lentement (2,4 s par tour), pour que l’attente reste visible sans mouvement rapide.',
      'Mode couleurs forcées : l’arc est dessiné en CanvasText sur une piste GrayText.',
    ],
  },
  tokens: {
    '--nt-spinner-size': 'Diamètre (défini par size).',
    '--nt-spinner-thickness': 'Épaisseur de l’anneau.',
    '--nt-spinner-color': 'Couleur de l’arc (la couleur du texte par défaut).',
    '--nt-spinner-track': 'Couleur de la piste (la couleur du texte à 20 % par défaut).',
    '--nt-spinner-duration': 'Durée d’un tour.',
  },
};
