import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Une fenêtre au-dessus de la page pour une tâche ou une décision. Modale par défaut : le focus est piégé puis restauré, la page est inerte et ne défile plus ; Escape et un clic sur le voile la ferment. En plein écran sur les viewports étroits.',
  whenToUse: [
    'Une tâche courte qui demande toute l’attention de l’utilisateur : un formulaire, une confirmation, des détails à vérifier.',
    'Un contenu qui doit interrompre le parcours et être traité avant de revenir à la page.',
  ],
  whenNotToUse: [
    'Un contenu ancré à un contrôle, qui peut rester ouvert pendant que l’utilisateur travaille : utilisez un Popover.',
    'Une simple indication : utilisez un Tooltip.',
    'Un message non bloquant : utilisez un Toast ou une Alert en ligne.',
    'Les parcours longs ou en plusieurs étapes : utilisez une page.',
  ],
  parts: {
    Dialog: {
      description: 'Racine. Porte l’état d’ouverture ; ne rend aucun élément.',
      props: {
        open: 'État d’ouverture (contrôlé).',
        defaultOpen: 'État d’ouverture initial (non contrôlé).',
        onOpenChange: 'Appelée quand l’état d’ouverture change.',
        modal:
          'Piège le focus, masque le reste de la page aux technologies d’assistance, bloque les événements de pointeur à l’extérieur, verrouille le défilement et affiche le voile. `false` laisse la page interactive ; interagir à l’extérieur ferme la boîte de dialogue.',
      },
    },
    DialogTrigger: {
      description: 'Ouvre la boîte de dialogue. Sans style : utilisez `asChild` avec un `Button` ou un `IconButton`.',
      props: { asChild: 'Rend l’unique enfant à la place.' },
      dataAttributes: { 'data-state': 'État d’ouverture.' },
    },
    DialogContent: {
      description:
        'La fenêtre et son voile (`.nt-dialog-overlay`), rendus dans un portail vers `document.body`. Centrée ; défile quand elle dépasse la hauteur du viewport ; en plein écran sous 40rem.',
      props: {
        size: 'Largeur : 24rem, 32rem, 44rem, 56rem, ou le viewport moins une marge.',
        mobileLayout: 'Disposition sous 40rem : tout l’écran (zones sûres respectées) ou une fenêtre centrée.',
        container:
          'Cible du portail (`document.body` par défaut). Placez-la dans une portée thémée pour hériter de ce thème.',
        overlayClassName: 'Classe du voile.',
        forceMount:
          'Garde le contenu et le voile montés une fois fermés, pour les bibliothèques d’animation JavaScript qui les démontent à la fin de la sortie. Fermé, le contenu ne prend pas le focus et le voile laisse passer les clics, mais la couche intercepte toujours Escape.',
        onOpenAutoFocus:
          'Avant que le focus n’entre (premier élément atteignable avec Tab) ; `preventDefault()` pour donner le focus à autre chose.',
        onCloseAutoFocus: 'Avant que le focus ne revienne au déclencheur ; `preventDefault()` pour le gérer vous-même.',
        onEscapeKeyDown: '`preventDefault()` la garde ouverte.',
        onPointerDownOutside:
          'Un appui de pointeur sur le voile ou à l’extérieur ; `preventDefault()` la garde ouverte.',
        onFocusOutside: 'Le focus est sorti (non modale uniquement) ; `preventDefault()` la garde ouverte.',
        onInteractOutside: 'Appui de pointeur ou focus à l’extérieur ; `preventDefault()` la garde ouverte.',
      },
      dataAttributes: {
        'data-state': 'Pilote les animations d’entrée / de sortie.',
        'data-size': 'Largeur.',
        'data-mobile-layout': 'Disposition sur viewport étroit.',
      },
    },
    DialogHeader: {
      description: 'Regroupe le titre et la description.',
    },
    DialogTitle: {
      description:
        'Nomme la boîte de dialogue (`aria-labelledby`, relié automatiquement). Obligatoire : enveloppez-le dans `VisuallyHidden` s’il ne doit pas s’afficher.',
      props: { asChild: 'Rend un autre niveau de titre.' },
    },
    DialogDescription: {
      description: 'Décrit la boîte de dialogue (`aria-describedby`, relié automatiquement). Facultatif.',
      props: { asChild: 'Rend l’unique enfant à la place.' },
    },
    DialogBody: {
      description:
        'Le contenu principal ; il défile seul pour que l’en-tête et le pied restent visibles. Tant qu’il déborde, il prend le focus (`tabIndex={0}`), sauf si vous définissez `tabIndex`.',
    },
    DialogFooter: {
      description:
        'Les actions, alignées à la fin. Sous 40rem, elles s’empilent en pleine largeur dans l’ordre inverse : placez l’action principale en dernier.',
    },
    DialogClose: {
      description:
        'Ferme la boîte de dialogue ; le focus revient au déclencheur. Sans style : utilisez `asChild` avec un `Button`.',
      props: { asChild: 'Rend l’unique enfant à la place.' },
    },
  },
  examples: [
    { title: 'Utilisation de base' },
    {
      title: 'La garder ouverte au clic extérieur',
      description: 'Pour les formulaires qui perdraient leur saisie : seuls Escape et les boutons la ferment.',
    },
    { title: 'Contrôlée' },
  ],
  accessibility: {
    keyboard: [
      'Sur le déclencheur : ouvre la boîte de dialogue.',
      'Passe d’un élément atteignable avec Tab à l’autre à l’intérieur, en boucle.',
      'Ferme la boîte de dialogue au premier plan et rend le focus à son déclencheur.',
    ],
    notes: [
      'Un `DialogBody` qui déborde est focalisable : son contenu défile au clavier même s’il ne contient rien de focalisable.',
      'Le contenu est un `dialog` avec `aria-modal="true"`, nommé par `DialogTitle` et décrit par `DialogDescription` (tous deux reliés automatiquement) ; un nom manquant affiche une erreur dans la console.',
      'Le déclencheur porte `aria-haspopup="dialog"`, `aria-expanded`, et `aria-controls` tant qu’elle est ouverte.',
      'À l’ouverture, le focus passe au premier élément atteignable avec Tab (ou à la fenêtre) ; à la fermeture, il revient au déclencheur, ou à l’élément qui avait le focus avant l’ouverture s’il n’y a pas de déclencheur.',
      'Modale : le focus est piégé, le reste de la page est masqué aux technologies d’assistance (`aria-hidden`), les événements de pointeur extérieurs sont bloqués et la page ne défile plus (largeur de la barre de défilement compensée).',
      'Les boîtes de dialogue imbriquées s’empilent : Escape et les clics extérieurs ne ferment que celle du dessus, et le focus revient étape par étape.',
      'Un clic droit sur le voile ne ferme pas la boîte de dialogue ; le focus revient quand même au déclencheur à la fermeture.',
      'Anneau `:focus-visible` visible quand la fenêtre elle-même a le focus ; le mode couleurs forcées conserve la bordure.',
      'Les animations d’entrée / de sortie utilisent les tokens de mouvement et sont supprimées en mouvement réduit.',
    ],
  },
  tokens: {
    '--nt-dialog-bg': 'Fond.',
    '--nt-dialog-fg': 'Couleur du texte.',
    '--nt-dialog-border-color': 'Couleur de la bordure.',
    '--nt-dialog-border-width': 'Épaisseur de la bordure.',
    '--nt-dialog-radius': 'Rayon des coins (`--nt-radius-surface`).',
    '--nt-dialog-shadow': 'Élévation (`--nt-shadow-dialog`).',
    '--nt-dialog-padding': 'Marge intérieure.',
    '--nt-dialog-gap': 'Espace entre l’en-tête, le corps et le pied.',
    '--nt-dialog-width': 'Largeur, définie par `size`.',
    '--nt-dialog-margin': 'Espace minimal conservé autour de la fenêtre.',
    '--nt-dialog-z-index': 'Ordre d’empilement (`--nt-z-modal`).',
    '--nt-dialog-title-size': 'Taille de police du titre.',
    '--nt-dialog-title-weight': 'Graisse du titre.',
    '--nt-dialog-description-color': 'Couleur de la description.',
    '--nt-dialog-enter-duration': 'Durée de l’animation d’entrée.',
    '--nt-dialog-exit-duration': 'Durée de l’animation de sortie.',
    '--nt-dialog-slide': 'Distance parcourue par l’animation d’entrée.',
    '--nt-dialog-overlay-bg': 'Couleur du voile (`--nt-overlay`).',
    '--nt-dialog-overlay-z-index':
      'Ordre d’empilement du voile (`--nt-z-modal`, comme la fenêtre : les boîtes de dialogue imbriquées s’empilent dans l’ordre du DOM).',
    '--nt-dialog-overlay-enter-duration': 'Durée du fondu d’apparition du voile.',
    '--nt-dialog-overlay-exit-duration': 'Durée du fondu de disparition du voile.',
  },
};
