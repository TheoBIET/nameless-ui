import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description: 'Une ligne horizontale ou verticale qui sépare du contenu, avec un libellé centré en option.',
  whenToUse: [
    'Séparer des groupes de contenus liés dans un menu, une carte, une barre d’outils ou un formulaire (« ou » entre des options de connexion).',
    'Utilisez `decorative={false}` quand la ligne marque une vraie rupture thématique qui doit être exposée aux technologies d’assistance.',
  ],
  whenNotToUse: [
    'L’espacement : utilisez des marges ou des gaps. Une ligne n’est pas un outil de mise en page.',
    'Les titres : un séparateur avec libellé est un séparateur visuel, pas un titre de section. Utilisez un titre pour la structure.',
  ],
  parts: {
    Separator: {
      description:
        'Le séparateur, construit sur la primitive sans style (headless) `Separator`. Accepte les props natives de `<div>`. Compatible serveur.',
      props: {
        orientation: 'Direction de la ligne. Un séparateur vertical s’étire à la hauteur de son conteneur flex.',
        decorative:
          'Décoratif : `role="none"`. Avec `false` : `role="separator"`, plus `aria-orientation="vertical"` s’il est vertical.',
        label:
          'Texte visible centré entre deux lignes. Rendu en texte brut ; le séparateur est alors toujours `role="none"`.',
        asChild: 'Rend l’unique enfant (par exemple `<hr>`).',
      },
      dataAttributes: {
        'data-orientation': 'Orientation actuelle.',
        'data-labelled': { values: 'présent avec un libellé', description: 'Un libellé est rendu.' },
      },
    },
  },
  examples: [
    { title: 'Entre des sections' },
    { title: 'Avec libellé' },
    { title: 'Vertical, dans une barre d’outils' },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Séparateur statique : non focalisable, aucune interaction au clavier.',
      'Décoratif par défaut (`role="none"`), pour que les lecteurs d’écran n’annoncent pas un « séparateur » vide de sens.',
      'Non décoratif : `role="separator"` ; `aria-orientation="vertical"` n’est écrit que pour les séparateurs verticaux (horizontal est la valeur implicite).',
      'Un libellé est du texte visible, jamais un `aria-label` : les enfants de `role="separator"` sont présentationnels, ce qui masquerait le texte aux technologies d’assistance. Les lignes sont des pseudo-éléments CSS.',
      'La couleur de la ligne est décorative (`--nt-border`) ; le texte du libellé utilise `--nt-text-muted` (AA sur la page).',
      'Mode couleurs forcées : les lignes utilisent `CanvasText`.',
    ],
  },
  tokens: {
    '--nt-separator-color': 'Couleur de la ligne.',
    '--nt-separator-thickness': 'Épaisseur de la ligne.',
    '--nt-separator-gap': 'Espace entre le libellé et les lignes.',
    '--nt-separator-margin': 'Marge extérieure.',
    '--nt-separator-label-color': 'Couleur du texte du libellé.',
    '--nt-separator-label-font-size': 'Taille du texte du libellé.',
  },
};
