import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Des sections de contenu superposées, affichées une à la fois. Variantes underline, pills et enclosed, deux tailles, un indicateur actif animé, horizontal ou vertical, activation automatique ou manuelle.',
  whenToUse: [
    'Passer d’une vue à l’autre dans un même contexte (Vue d’ensemble / Activité / Réglages) sans quitter la page.',
    'Utilisez `activationMode="manual"` quand le rendu d’un panneau est coûteux, pour que le parcours des onglets aux flèches ne les charge pas un par un.',
  ],
  whenNotToUse: [
    'Naviguer entre des pages : utilisez des liens dans un landmark de navigation ; les onglets ne changent pas l’URL.',
    'Des étapes successives que l’utilisateur doit suivre dans l’ordre : utilisez un stepper.',
    'Un contenu que l’utilisateur doit comparer côte à côte : affichez-le ensemble.',
  ],
  parts: {
    Tabs: {
      description: 'Racine. Porte la valeur sélectionnée et le style partagé par toutes les parties.',
      props: {
        value: 'Onglet sélectionné (contrôlé).',
        defaultValue: 'Onglet sélectionné au départ (non contrôlé).',
        onValueChange: 'Appelée quand la sélection change.',
        variant: 'Style de la liste et de l’indicateur actif.',
        size: 'Hauteur, marge intérieure et taille de police des onglets.',
        orientation: 'Disposition, et flèches qui permettent de passer d’un onglet à l’autre.',
        dir: 'Sens de lecture ; inverse Gauche / Droite. Hérité de `DirectionProvider`.',
        activationMode: '`automatic` sélectionne au focus ; `manual` attend Enter, Space ou un clic.',
      },
      dataAttributes: {
        'data-variant': 'Variante actuelle.',
        'data-size': 'Taille actuelle.',
        'data-orientation': 'Orientation.',
      },
    },
    TabsList: {
      description:
        'Les onglets et l’indicateur actif animé. Nommez-la avec `aria-label` quand aucun titre ne la nomme.',
      props: {
        loop: 'Les flèches reviennent du dernier onglet au premier.',
        asChild: 'Rend l’unique enfant à la place.',
      },
      dataAttributes: {
        'data-indicator': { values: 'présent une fois mesuré', description: 'L’indicateur glissant est affiché.' },
      },
    },
    TabsTrigger: {
      description:
        'Un onglet. `aria-selected` et `aria-controls` sont gérés. L’attribut natif `disabled` le rend non sélectionnable et les flèches le sautent.',
      props: {
        value: 'Valeur du panneau qu’il affiche.',
        asChild: 'Rend l’unique enfant à la place.',
      },
      dataAttributes: {
        'data-state': 'Indique si l’onglet est sélectionné.',
        'data-disabled': { values: 'présent si désactivé', description: 'État désactivé.' },
        'data-orientation': 'Orientation.',
      },
    },
    TabsContent: {
      description:
        'Le panneau d’un onglet, nommé par celui-ci et focalisable (`tabIndex=0`). Les panneaux inactifs restent dans le DOM sous forme d’élément `hidden` vide.',
      props: {
        value: 'Valeur de l’onglet qui l’affiche.',
        forceMount:
          'Garde les enfants montés (masqués) tant que le panneau est inactif, par exemple pour conserver l’état d’un formulaire.',
        asChild: 'Rend l’unique enfant à la place.',
      },
      dataAttributes: {
        'data-state': 'Indique si le panneau est affiché.',
        'data-orientation': 'Orientation.',
      },
    },
  },
  examples: [
    { title: 'Utilisation de base' },
    { title: 'Segmenté (enclosed, petit)' },
    {
      title: 'Contrôlé, activation manuelle',
      description: 'Les flèches ne déplacent que le focus ; Enter ou Space affiche le panneau.',
    },
    { title: 'Vertical' },
  ],
  accessibility: {
    keyboard: [
      'Entre dans la liste d’onglets sur l’onglet sélectionné, puis passe au panneau actif.',
      'Horizontal : onglet suivant / précédent, en boucle (inversé en RTL). Le sélectionne en mode automatique.',
      'Vertical : onglet suivant / précédent, en boucle.',
      'Premier / dernier onglet.',
      'Sélectionne l’onglet qui a le focus (mode manuel).',
    ],
    notes: [
      'Rôles `tablist` > `tab` > `tabpanel` ; `aria-selected`, `aria-controls`, `aria-labelledby` et `aria-orientation` sont gérés.',
      'Un seul arrêt de tabulation pour toute la liste (roving tabindex) ; les onglets désactivés sont ignorés.',
      'Les panneaux sont focalisables, pour que les utilisateurs du clavier atteignent ceux qui n’ont pas de contenu interactif.',
      'Nommez la liste avec `aria-label` (ou `aria-labelledby` vers un titre) quand plusieurs jeux d’onglets partagent une page.',
      'L’indicateur est décoratif (`aria-hidden`) ; il glisse selon les tokens de mouvement et saute directement en mouvement réduit.',
      'Le mode couleurs forcées dessine l’indicateur avec `Highlight`.',
      'Le rendu serveur produit le panneau sélectionné et marque l’onglet actif avant le chargement de JavaScript.',
    ],
  },
  tokens: {
    '--nt-tabs-trigger-height': 'Hauteur minimale d’un onglet.',
    '--nt-tabs-trigger-padding-x': 'Marge intérieure horizontale d’un onglet.',
    '--nt-tabs-trigger-gap': 'Espace entre une icône et le libellé.',
    '--nt-tabs-trigger-radius': 'Rayon des coins d’un onglet (pills, enclosed).',
    '--nt-tabs-font-size': 'Taille du libellé.',
    '--nt-tabs-font-weight': 'Graisse du libellé.',
    '--nt-tabs-list-gap': 'Espace entre les onglets.',
    '--nt-tabs-list-padding': 'Marge intérieure de la liste (piste enclosed).',
    '--nt-tabs-list-bg': 'Fond de la liste (piste enclosed).',
    '--nt-tabs-list-radius': 'Rayon des coins de la liste.',
    '--nt-tabs-list-border-color': 'Ligne de base sous la liste (underline).',
    '--nt-tabs-fg': 'Couleur du libellé inactif.',
    '--nt-tabs-fg-hover': 'Couleur du libellé au survol.',
    '--nt-tabs-fg-active': 'Couleur du libellé actif.',
    '--nt-tabs-indicator-color': 'Couleur de l’indicateur (barre, pilule ou segment surélevé).',
    '--nt-tabs-indicator-thickness': 'Épaisseur de la barre de soulignement.',
    '--nt-tabs-indicator-radius': 'Rayon des coins de l’indicateur.',
    '--nt-tabs-indicator-shadow': 'Élévation de l’indicateur (enclosed).',
    '--nt-tabs-indicator-duration': 'Durée du glissement (0 en mouvement réduit).',
    '--nt-tabs-indicator-easing': 'Courbe d’accélération du glissement.',
    '--nt-tabs-content-padding': 'Espace entre la liste et le panneau.',
  },
};
