import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description: 'Déclenche une action. Cinq variantes, trois tons, trois tailles, états de chargement et désactivé.',
  whenToUse: [
    'Envoyer un formulaire, confirmer une boîte de dialogue, lancer une action.',
    'Utilisez `tone="danger"` pour les actions destructrices et associez-le à une confirmation.',
  ],
  whenNotToUse: [
    'Navigation : rendez un lien avec `asChild` (`<Button asChild><a href="/">…</a></Button>`) pour qu’il se comporte comme un lien.',
    'Actions avec une icône seule : utilisez `IconButton`, qui exige un libellé accessible.',
  ],
  parts: {
    Button: {
      description: 'Le bouton. Accepte les props natives de `<button>` ; `type` vaut `"button"` par défaut.',
      props: {
        variant: 'Poids visuel.',
        tone: 'Intention de la couleur.',
        size: 'Hauteur, marge intérieure et taille de police.',
        loading:
          'Affiche un indicateur de chargement, conserve la largeur, le focus et le nom accessible, ignore les clics, définit `aria-busy`.',
        loadingLabel:
          'Annoncé quand `loading` s’active pendant que le bouton a le focus ; son nom est annoncé quand il se désactive.',
        startIcon: 'Élément décoratif avant le libellé.',
        endIcon: 'Élément décoratif après le libellé.',
        fullWidth: 'Occupe toute la largeur du conteneur.',
        focusableWhenDisabled:
          'Désactive avec `aria-disabled` pour que le bouton reste focalisable (par exemple pour expliquer pourquoi dans une infobulle).',
        asChild: 'Rend l’unique enfant (par exemple `<a>`) avec les styles et le comportement du bouton.',
      },
      dataAttributes: {
        'data-variant': 'Variante actuelle.',
        'data-tone': 'Ton actuel.',
        'data-size': 'Taille actuelle.',
        'data-loading': { values: 'présent pendant le chargement', description: 'État de chargement.' },
        'data-disabled': { values: 'présent si désactivé', description: 'État désactivé.' },
      },
    },
  },
  examples: [
    { title: 'Variantes' },
    { title: 'Destructeur' },
    {
      title: 'Chargement',
      description:
        'Les utilisateurs de lecteur d’écran entendent `loadingLabel` au début du chargement, puis le nom du bouton à la fin.',
    },
    { title: 'Comme lien', description: 'La navigation conserve la sémantique du lien.' },
  ],
  accessibility: {
    keyboard: ['Active le bouton.', 'Active le bouton.'],
    notes: [
      'Sémantique native de `<button>` ; `type="button"` par défaut pour ne jamais envoyer un formulaire par accident.',
      'Le chargement conserve le focus et le nom accessible et définit `aria-busy` ; les clics sont ignorés.',
      'Les lecteurs d’écran ne lisent pas `aria-busy` : quand `loading` s’active sur le bouton qui a le focus, l’annonceur partagé dit `loadingLabel` (assertive), puis le nom du bouton à la fin. Un chargement de moins d’une seconde n’annonce que le nom.',
      'Les icônes passées en `startIcon` / `endIcon` sont masquées aux technologies d’assistance.',
      'Tab ignore les boutons désactivés, sauf si `focusableWhenDisabled` est défini.',
      'Contour `:focus-visible` visible, issu des tokens d’anneau de focus ; mode couleurs forcées pris en charge.',
    ],
  },
  tokens: {
    '--nt-button-height': 'Hauteur minimale.',
    '--nt-button-padding-x': 'Marge intérieure horizontale.',
    '--nt-button-gap': 'Espace entre l’icône et le libellé.',
    '--nt-button-radius': 'Rayon des coins.',
    '--nt-button-font-size': 'Taille du libellé.',
    '--nt-button-font-weight': 'Graisse du libellé.',
    '--nt-button-border-width': 'Épaisseur de la bordure (visible en outline).',
    '--nt-button-shadow': 'Élévation (la variante solid utilise `--nt-shadow-control`).',
    '--nt-button-press-scale':
      'Échelle pendant l’appui : plus légère en pleine largeur, 1 sur un déclencheur qui ouvre un calque.',
    '--nt-button-press-transform': 'Transformation appliquée pendant l’appui (l’échelle d’appui).',
    '--nt-button-icon-size': 'Taille des icônes dans le bouton.',
    '--nt-button-bg': 'Fond résolu (défini par la variante et le ton).',
    '--nt-button-fg': 'Couleur du texte résolue (définie par la variante et le ton).',
  },
};
