import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Une courte description textuelle d’un contrôle, affichée au survol après un délai et immédiatement au focus clavier. Délais partagés entre les infobulles, contenu survolable avec une zone de tolérance, animation depuis son côté.',
  whenToUse: [
    'Nommer l’action d’un bouton à icône seule, en plus de son libellé accessible.',
    'Un raccourci clavier ou une courte indication sur un contrôle.',
  ],
  whenNotToUse: [
    'Une information essentielle ou tout élément interactif (liens, boutons) : utilisez un Popover. Les infobulles ne prennent jamais le focus et les utilisateurs d’écrans tactiles ne les voient jamais.',
    'Le seul nom d’un bouton à icône : donnez au bouton son propre `aria-label` ; l’infobulle est une description.',
    'Les messages de validation : affichez-les à côté du champ.',
  ],
  parts: {
    Tooltip: {
      description: 'Raccourci : enveloppe un seul élément déclencheur. Accepte toutes les props de `TooltipContent`.',
      props: {
        content: 'Ce que dit l’infobulle. Vide, seul le déclencheur est rendu.',
        children: 'Le déclencheur : un seul élément focalisable.',
        arrow: 'Affiche la flèche.',
        open: 'État d’ouverture (contrôlé).',
        defaultOpen: 'État d’ouverture initial (non contrôlé).',
        onOpenChange: 'Appelée quand l’état d’ouverture change.',
        delayDuration: 'Remplace le délai de survol du provider, en ms.',
        disableHoverableContent: 'Ferme dès que le pointeur quitte le déclencheur.',
        side: 'Côté préféré ; bascule de l’autre côté s’il manque de place.',
        align: 'Alignement sur ce côté.',
        sideOffset: 'Distance par rapport au déclencheur, en px.',
        alignOffset: 'Décalage le long de l’axe d’alignement, en px.',
        avoidCollisions: 'Bascule et se décale pour rester visible.',
        collisionPadding: 'Marge conservée par rapport à la limite, en px.',
        collisionBoundary: 'Limite autre que le viewport.',
        'aria-label': 'Annoncé à la place du contenu visible (par exemple « Command S » pour un glyphe ⌘S).',
        container:
          'Cible du portail (`document.body` par défaut). Placez-la dans une portée thémée pour hériter de ce thème.',
      },
    },
    TooltipProvider: {
      description:
        'Partage les délais entre les infobulles. Facultatif ; enveloppez l’application une fois pour les régler.',
      props: {
        delayDuration: 'Durée de survol avant l’ouverture, en ms.',
        skipDelayDuration: 'Après une fermeture, durée pendant laquelle la suivante s’ouvre sans délai, en ms.',
        disableHoverableContent: 'Ferme dès que le pointeur quitte un déclencheur.',
      },
    },
    TooltipRoot: {
      description:
        'Racine composée : `open` / `defaultOpen` / `onOpenChange`, `delayDuration`, `disableHoverableContent`.',
      props: {
        open: 'État d’ouverture (contrôlé).',
        defaultOpen: 'État d’ouverture initial.',
        onOpenChange: 'Appelée quand l’état d’ouverture change.',
        delayDuration: 'Remplace le délai du provider.',
        disableHoverableContent: 'Remplace la valeur du provider.',
      },
    },
    TooltipTrigger: {
      description:
        'Reçoit un `aria-describedby` qui pointe vers le contenu, seulement pendant l’ouverture. Utilisez `asChild` avec votre contrôle.',
      props: { asChild: 'Rend l’unique enfant à la place.' },
      dataAttributes: { 'data-state': 'État d’ouverture.' },
    },
    TooltipContent: {
      description: 'La bulle, rendue dans un portail et positionnée. Utilise `--nt-z-tooltip`.',
      props: {
        side: 'Côté préféré ; bascule de l’autre côté s’il manque de place.',
        align: 'Alignement sur ce côté.',
        sideOffset: 'Distance par rapport au déclencheur, en px.',
        alignOffset: 'Décalage le long de l’axe d’alignement, en px.',
        avoidCollisions: 'Bascule et se décale pour rester visible.',
        collisionPadding: 'Marge conservée par rapport à la limite, en px.',
        collisionBoundary: 'Limite autre que le viewport.',
        'aria-label': 'Annoncé à la place du contenu visible (par exemple « Command S » pour un glyphe ⌘S).',
        container:
          'Cible du portail (`document.body` par défaut). Placez-la dans une portée thémée pour hériter de ce thème.',
        forceMount: 'Reste monté une fois fermé.',
        onEscapeKeyDown: '`preventDefault()` la garde ouverte.',
        onPointerDownOutside: '`preventDefault()` la garde ouverte.',
      },
      dataAttributes: {
        'data-state': 'Seul `delayed-open` déclenche l’animation d’entrée ; `closed` déclenche celle de sortie.',
        'data-side': 'Côté retenu (après bascule).',
        'data-align': 'Alignement retenu.',
      },
    },
    TooltipArrow: {
      description: 'Flèche pointée vers le déclencheur, remplie avec le fond de l’infobulle. Décorative.',
      props: {
        width: 'Largeur en px.',
        height: 'Hauteur en px.',
      },
    },
  },
  examples: [
    { title: 'Utilisation de base' },
    { title: 'Raccourci avec un texte accessible' },
    {
      title: 'Délais partagés',
      description: 'Une fois une infobulle ouverte, le déclencheur suivant affiche la sienne sans attendre.',
    },
    { title: 'Composée' },
  ],
  accessibility: {
    keyboard: [
      'Donner le focus au déclencheur ouvre l’infobulle tout de suite ; le quitter la ferme.',
      'Ferme l’infobulle ; le focus reste sur le déclencheur.',
    ],
    notes: [
      'Le contenu a `role="tooltip"` ; le déclencheur le référence avec `aria-describedby` seulement pendant l’ouverture.',
      'L’infobulle est une description, jamais le nom : les déclencheurs à icône seule ont toujours besoin d’`aria-label`.',
      'Le survol ouvre après `delayDuration` (600 ms) ; le focus clavier ouvre immédiatement ; le toucher ne l’ouvre jamais.',
      'Le pointeur peut passer du déclencheur au contenu (WCAG 1.4.13, survolable) grâce à une zone de tolérance.',
      'Se ferme avec Escape (masquable), à la perte du focus, au clic et à l’appui du pointeur sur le déclencheur, et quand le déclencheur sort de la vue au défilement.',
      'Non focalisable et jamais interactive : n’y placez ni liens ni boutons.',
      'Les animations d’entrée / de sortie utilisent les tokens de mouvement et sont supprimées en mouvement réduit ; le mode couleurs forcées ajoute une bordure.',
    ],
  },
  tokens: {
    '--nt-tooltip-bg': 'Fond (et remplissage de la flèche).',
    '--nt-tooltip-fg': 'Couleur du texte.',
    '--nt-tooltip-radius': 'Rayon des coins.',
    '--nt-tooltip-padding-y': 'Marge intérieure verticale.',
    '--nt-tooltip-padding-x': 'Marge intérieure horizontale.',
    '--nt-tooltip-font-size': 'Taille du texte.',
    '--nt-tooltip-font-weight': 'Graisse du texte.',
    '--nt-tooltip-max-width': 'Largeur maximale avant retour à la ligne (limitée par le viewport).',
    '--nt-tooltip-shadow': 'Élévation.',
    '--nt-tooltip-z-index': 'Ordre d’empilement (`--nt-z-tooltip`).',
    '--nt-tooltip-enter-duration': 'Durée de l’animation d’entrée.',
    '--nt-tooltip-exit-duration': 'Durée de l’animation de sortie.',
    '--nt-tooltip-slide': 'Distance parcourue par l’animation d’entrée.',
  },
};
