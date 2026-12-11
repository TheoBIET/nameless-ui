import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Photo d’une personne ou d’une entité, avec initiales ou icône de repli, six tailles, deux formes et un point de présence. AvatarGroup superpose les avatars et compte le reste.',
  whenToUse: [
    'Des personnes ou des entités (équipes, entreprises) dans des listes, des commentaires, des menus ; AvatarGroup pour montrer qui participe à quelque chose.',
  ],
  whenNotToUse: ['Une image de contenu ou un logo : utilisez un `<img>`. Un statut seul : un Badge avec un point.'],
  parts: {
    Avatar: {
      description:
        'Accepte les props de `<span>` (sauf `children`). Affiche l’image une fois chargée, et le repli en attendant ou en cas d’erreur.',
      props: {
        src: 'URL de la photo. Sans elle, le repli s’affiche.',
        srcSet: 'Sources adaptatives.',
        sizes: 'Tailles pour `srcSet`.',
        crossOrigin: 'Mode CORS.',
        referrerPolicy: 'Politique de référent.',
        alt: 'Nom de l’image et du repli, source des initiales. Vide quand le nom est écrit à côté.',
        fallback: 'Par défaut, les initiales de `alt`, ou une icône de personne.',
        delayMs: 'Délai avant l’affichage du repli, pour qu’une image rapide ne le fasse pas clignoter.',
        size: 'De 24 à 64 px. Par défaut, la taille du groupe.',
        shape: '`square` pour les équipes et les entreprises.',
        status: 'Point de présence : plein, à moitié plein, barré ou vide.',
        statusLabel: 'Nom du point. Par défaut « Online », « Away »…',
        onLoadingStatusChange: '`loaded` ou `error`, après `loading` sauf si l’image est en cache.',
      },
      dataAttributes: {
        'data-state': 'État de l’image (`idle` côté serveur).',
        'data-size': 'Taille actuelle.',
        'data-shape': 'Forme actuelle.',
      },
    },
    AvatarGroup: {
      description: 'Des avatars superposés, puis un compteur « +N ». Un `role="group"` : nommez-le avec `aria-label`.',
      props: {
        max: 'Avatars affichés avant le compteur « +N ».',
        total: 'Nombre total, quand seuls certains sont rendus.',
        size: 'Taille des avatars, sauf si l’un d’eux définit la sienne.',
        shape: 'Forme des avatars, sauf si l’un d’eux définit la sienne.',
        countLabel: 'Nom du compteur (affiché « 99+ » au-delà de 99).',
      },
      dataAttributes: {
        'data-size': 'Taille du groupe.',
      },
    },
  },
  examples: [
    { title: 'Image avec repli sur les initiales' },
    {
      title: 'À côté d’un nom écrit',
      description: 'Le nom est déjà à l’écran : laissez `alt` vide pour qu’il ne soit pas lu deux fois.',
    },
    { title: 'Groupe avec un compteur « +N »' },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Non focalisable ; dans un lien ou un bouton, son nom s’ajoute à celui du contrôle. Une image cassée n’est jamais affichée.',
      'Le repli est un `role="img"` nommé d’après `alt`, pour que les initiales ne soient pas épelées. `alt` vide : décoratif, masqué.',
      'Le point de statut est un `role="img"` nommé « Online »…, avec une forme par statut (aussi en couleurs forcées).',
      'Le compteur « +N » est un `role="img"` nommé « N more » (à traduire avec `countLabel`).',
      'Le rendu côté serveur affiche le repli ; le premier rendu côté client est identique. Une image en cache est visible dès le premier affichage.',
    ],
  },
  tokens: {
    '--nt-avatar-size': 'Largeur et hauteur (selon la taille).',
    '--nt-avatar-font-size': 'Taille des initiales (selon la taille).',
    '--nt-avatar-font-weight': 'Graisse des initiales.',
    '--nt-avatar-radius': 'Rayon des coins (cercle complet, ou l’échelle des rayons pour la forme carrée).',
    '--nt-avatar-bg': 'Fond du repli.',
    '--nt-avatar-fg': 'Couleur des initiales et de l’icône.',
    '--nt-avatar-border-color': 'Filet à l’intérieur du bord.',
    '--nt-avatar-ring-color': 'Anneau autour du point de statut et des avatars groupés : la couleur de la page.',
    '--nt-avatar-ring-width': 'Épaisseur de cet anneau.',
    '--nt-avatar-status-size': 'Diamètre du point de statut (selon la taille).',
    '--nt-avatar-status-color': 'Couleur du point de statut (selon le statut).',
    '--nt-avatar-icon-size': 'Taille de l’icône de personne par défaut.',
    '--nt-avatar-group-overlap': 'Chevauchement de chaque avatar groupé sur le précédent.',
  },
};
