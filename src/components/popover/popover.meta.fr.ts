import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un contenu riche et interactif dans un panneau flottant ancré à un déclencheur. Non modal par défaut, modal à la demande ; le focus y entre puis revient, Escape et les clics extérieurs le ferment.',
  whenToUse: [
    'Petits formulaires, filtres, réglages ou détails liés à un contrôle, avec lesquels l’utilisateur peut interagir.',
    'Un contenu trop riche pour une infobulle : liens, boutons, champs.',
  ],
  whenNotToUse: [
    'Une simple indication textuelle : utilisez un Tooltip.',
    'Une liste d’actions ou d’options : utilisez un Menu ou un Select (navigation aux flèches, recherche à la frappe).',
    'Une tâche à terminer avant toute autre chose : utilisez un Dialog.',
  ],
  parts: {
    Popover: {
      description: 'Racine. Porte l’état d’ouverture ; ne rend aucun élément.',
      props: {
        open: 'État d’ouverture (contrôlé).',
        defaultOpen: 'État d’ouverture initial (non contrôlé).',
        onOpenChange: 'Appelée quand l’état d’ouverture change.',
        modal:
          'Piège le focus, masque le reste de la page aux technologies d’assistance, bloque les événements de pointeur à l’extérieur et verrouille le défilement.',
      },
    },
    PopoverTrigger: {
      description: 'Ouvre ou ferme le popover. Sans style : utilisez `asChild` avec un `Button` ou un `IconButton`.',
      props: { asChild: 'Rend l’unique enfant à la place.' },
      dataAttributes: { 'data-state': 'État d’ouverture.' },
    },
    PopoverAnchor: {
      description: 'Élément facultatif (ou élément virtuel) par rapport auquel se positionner, au lieu du déclencheur.',
      props: {
        virtualRef:
          'Se positionne par rapport à un rectangle (par exemple une sélection de texte) plutôt qu’à un élément.',
        asChild: 'Rend l’unique enfant à la place.',
      },
    },
    PopoverContent: {
      description:
        'Le panneau, rendu dans un portail et positionné. Utilise les tokens de surface, `--nt-shadow-popover`, `--nt-radius-surface`, `--nt-z-popover`, et ne dépasse jamais l’espace disponible.',
      props: {
        side: 'Côté préféré ; bascule de l’autre côté s’il manque de place.',
        align: 'Alignement sur ce côté.',
        sideOffset: 'Distance par rapport à l’ancre, en px.',
        alignOffset: 'Décalage le long de l’axe d’alignement, en px.',
        avoidCollisions: 'Bascule et se décale pour rester visible.',
        collisionPadding: 'Marge conservée par rapport à la limite.',
        collisionBoundary: 'Limite autre que le viewport.',
        sticky: 'Comportement du décalage.',
        hideWhenDetached: 'Se masque quand l’ancre sort de la vue au défilement.',
        container:
          'Cible du portail (`document.body` par défaut). Placez-la dans une portée thémée pour hériter de ce thème.',
        forceMount: 'Reste monté une fois fermé.',
        onOpenAutoFocus: 'Avant que le focus n’entre ; `preventDefault()` pour donner le focus à autre chose.',
        onCloseAutoFocus: 'Avant que le focus ne revienne au déclencheur ; `preventDefault()` pour le gérer vous-même.',
        onEscapeKeyDown: '`preventDefault()` le garde ouvert.',
        onPointerDownOutside: '`preventDefault()` le garde ouvert.',
        onFocusOutside: '`preventDefault()` le garde ouvert.',
        onInteractOutside: 'Appui de pointeur ou focus à l’extérieur ; `preventDefault()` le garde ouvert.',
      },
      dataAttributes: {
        'data-state': 'Pilote les animations d’entrée / de sortie.',
        'data-side': 'Côté retenu (après bascule).',
        'data-align': 'Alignement retenu.',
      },
    },
    PopoverClose: {
      description:
        'Ferme le popover ; le focus revient au déclencheur. Sans style : utilisez `asChild` avec un `Button`.',
      props: { asChild: 'Rend l’unique enfant à la place.' },
    },
    PopoverArrow: {
      description:
        'Flèche pointée vers l’ancre, remplie avec le fond du panneau et bordée de sa bordure. Décorative (`aria-hidden`).',
      props: {
        width: 'Largeur en px.',
        height: 'Hauteur en px.',
      },
    },
  },
  examples: [
    { title: 'Utilisation de base' },
    { title: 'Modal', description: 'Le focus est piégé et la page reste inerte jusqu’à la fermeture du popover.' },
    { title: 'Contrôlé' },
  ],
  accessibility: {
    keyboard: [
      'Sur le déclencheur : ouvre ou ferme le popover.',
      'Passe d’un élément atteignable avec Tab à l’autre à l’intérieur, en boucle.',
      'Ferme le popover et rend le focus au déclencheur.',
    ],
    notes: [
      'Le déclencheur porte `aria-haspopup="dialog"`, `aria-expanded`, et `aria-controls` tant qu’il est ouvert.',
      'Le contenu est un `dialog` : nommez-le avec `aria-label` ou `aria-labelledby` (un titre à l’intérieur).',
      'À l’ouverture, le focus passe au premier élément atteignable avec Tab (ou au panneau) ; à la fermeture, il revient au déclencheur, sauf si l’utilisateur a cliqué sur un autre contrôle à l’extérieur.',
      'Non modal : cliquer à l’extérieur ou y déplacer le focus le ferme. Cliquer à nouveau sur le déclencheur le ferme.',
      'Modal : le focus est piégé, le reste de la page est masqué aux technologies d’assistance (`aria-hidden`), les événements de pointeur extérieurs sont bloqués et la page ne défile plus.',
      'Anneau `:focus-visible` visible quand le panneau lui-même a le focus ; le mode couleurs forcées conserve la bordure.',
      'Les animations d’entrée / de sortie utilisent les tokens de mouvement et sont supprimées en mouvement réduit.',
    ],
  },
  tokens: {
    '--nt-popover-bg': 'Fond (et remplissage de la flèche).',
    '--nt-popover-fg': 'Couleur du texte.',
    '--nt-popover-border-color': 'Couleur de la bordure.',
    '--nt-popover-border-width': 'Épaisseur de la bordure.',
    '--nt-popover-radius': 'Rayon des coins (`--nt-radius-surface`).',
    '--nt-popover-shadow': 'Élévation (`--nt-shadow-popover`).',
    '--nt-popover-padding': 'Marge intérieure.',
    '--nt-popover-width': 'Largeur (`auto` par défaut).',
    '--nt-popover-max-width': 'Largeur maximale, limitée par l’espace disponible.',
    '--nt-popover-z-index': 'Ordre d’empilement (`--nt-z-popover`).',
    '--nt-popover-enter-duration': 'Durée de l’animation d’entrée.',
    '--nt-popover-exit-duration': 'Durée de l’animation de sortie.',
    '--nt-popover-slide': 'Distance parcourue par l’animation d’entrée.',
  },
};
