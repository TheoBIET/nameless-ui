import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un lien texte sur un `<a>` natif, ou sur le lien du routeur avec `asChild`. Souligné par défaut, trois tons, et un mode `external` qui ouvre un nouvel onglet et l’annonce.',
  whenToUse: [
    'Naviguer vers une autre page ou un autre endroit : dans le texte courant, une liste, un pied de page, une cellule de tableau.',
    'Routage côté client : `<Link asChild><RouterLink to="/">…</RouterLink></Link>` garde le comportement du routeur avec ces styles.',
    'Un lien qui ouvre un autre site dans un nouvel onglet : `external` ajoute l’icône et le texte masqué « (opens in a new tab) ».',
  ],
  whenNotToUse: [
    'Une action qui ne navigue pas (enregistrer, ouvrir une boîte de dialogue) : utilisez un Button, avec `variant="link"` pour le même aspect.',
    'Un appel à l’action bien visible qui navigue : utilisez `<Button asChild><a href>…</a></Button>`.',
  ],
  parts: {
    Link: {
      description:
        'Le lien. Accepte les props natives de `<a>` (`href`, `target`, `rel`, `aria-current`…). Compatible serveur : aucun hook, pas de `"use client"`.',
      props: {
        tone: 'Couleur. `inherit` reprend la couleur du texte environnant.',
        underline:
          '`always` garde les liens du texte courant reconnaissables sans la couleur. `hover` sert aux listes de navigation, où le contexte indique qu’il s’agit de liens.',
        external:
          'Ouvre un nouvel onglet : `target="_blank"` et `rel="noopener noreferrer"` sauf s’ils sont fournis, une icône de flèche, et `externalLabel` dans le nom accessible.',
        externalLabel: 'Texte visuellement masqué ajouté au nom accessible d’un lien `external`. Traduisez-le.',
        asChild:
          'Rend l’unique enfant (un lien de routeur) avec les styles du lien ; l’indication externe et l’icône vont à l’intérieur.',
      },
      dataAttributes: {
        'data-tone': 'Ton actuel.',
        'data-underline': 'Mode de soulignement.',
        'data-external': { values: 'présent si externe', description: 'Le lien s’ouvre dans un nouvel onglet.' },
      },
    },
  },
  examples: [{ title: 'Dans le texte courant' }, { title: 'Externe' }, { title: 'Avec un lien de routeur' }],
  accessibility: {
    keyboard: ['Suit le lien (comportement natif de `<a href>`).'],
    notes: [
      'Un `<a href>` natif : focalisable, annoncé comme un lien, ouvert avec Enter, présent dans la liste des liens du lecteur d’écran. Sans `href`, ce n’est pas un lien : fournissez-en toujours un.',
      'Souligné par défaut, pour que les liens du texte courant ne se distinguent pas par la seule couleur (WCAG 1.4.1). Réservez `underline="hover"` à la navigation, où le contexte rend les liens évidents.',
      '`external` ajoute un texte visuellement masqué au nom accessible (« Source on GitHub (opens in a new tab) ») et une icône décorative (`aria-hidden`), pour qu’un changement de contexte ne soit jamais une surprise (WCAG 3.2.5).',
      'Signalez la page actuelle dans une navigation avec `aria-current="page"` ; l’attribut est transmis.',
      'L’anneau de focus utilise les tokens partagés d’anneau de focus.',
      'Mode couleurs forcées : la couleur système des liens (`LinkText`) et un soulignement plein.',
    ],
  },
  tokens: {
    '--nt-link-color': 'Couleur du texte (définie par `tone`).',
    '--nt-link-color-hover': 'Couleur du texte au survol (la même par défaut).',
    '--nt-link-underline-color': 'Couleur du soulignement au repos (un `currentColor` adouci).',
    '--nt-link-underline-color-hover': 'Couleur du soulignement au survol (`currentColor` par défaut).',
    '--nt-link-underline-thickness': 'Épaisseur du soulignement.',
    '--nt-link-underline-offset': 'Distance entre le texte et le soulignement.',
    '--nt-link-icon-size': 'Taille de l’icône de lien externe.',
    '--nt-link-icon-gap': 'Espace entre le dernier mot et l’icône de lien externe.',
    '--nt-link-radius': 'Rayon des coins de l’anneau de focus.',
  },
};
