import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Des sections empilées, chacune affichée et masquée par son titre. Un seul élément ouvert à la fois ou plusieurs, divided ou enclosed, deux tailles, une hauteur animée, et un contenu fermé que la recherche dans la page ouvre encore.',
  whenToUse: [
    'Un contenu long que l’on parcourt par ses titres et que l’on ouvre en partie : une FAQ, les détails d’un produit, des réglages groupés.',
    'Utilisez `type="multiple"` quand on compare des éléments ou qu’on en ouvre plusieurs à la suite.',
  ],
  whenNotToUse: [
    'Un contenu dont la plupart des lecteurs ont besoin : affichez-le. Un élément fermé passe facilement inaperçu.',
    'Passer d’une vue à l’autre dans un même contexte : utilisez `Tabs`.',
    'Une seule section à afficher et masquer, sans titre : utilisez la primitive sans style `CollapsiblePrimitive`.',
  ],
  parts: {
    Accordion: {
      description: 'Racine. Porte les éléments ouverts et le style partagé par toutes les parties.',
      props: {
        type: '`single` : ouvrir un élément ferme celui qui était ouvert. `multiple` : chaque élément s’ouvre et se ferme seul.',
        value: "Élément ouvert (contrôlé), `''` pour aucun ; un tableau d’éléments avec `multiple`.",
        defaultValue: 'Élément ouvert au départ (non contrôlé) ; un tableau d’éléments avec `multiple`.',
        onValueChange: 'Appelée avec l’élément ouvert, ou le tableau des éléments ouverts avec `multiple`.',
        collapsible:
          '`single` seulement : l’élément ouvert peut être fermé. Avec `false`, un élément reste ouvert jusqu’à ce qu’un autre s’ouvre.',
        disabled: 'Désactive tous les éléments.',
        variant: 'Des filets entre les éléments, ou les mêmes dans une seule surface bordée.',
        size: 'Hauteur des titres, marge intérieure et taille de police.',
        headingLevel:
          'Niveau des titres des éléments dans le plan de la page : un de plus que le titre au-dessus de l’accordéon.',
        asChild: 'Rend l’unique enfant à la place.',
      },
      dataAttributes: {
        'data-variant': 'Variante actuelle.',
        'data-size': 'Taille actuelle.',
        'data-disabled': { values: 'présent quand désactivé', description: 'État désactivé.' },
      },
    },
    AccordionItem: {
      description: 'Une section : un déclencheur et son contenu.',
      props: {
        value: 'Identifie l’élément. Unique, non vide.',
        disabled: 'L’élément ne peut plus être ouvert ni fermé.',
        asChild: 'Rend l’unique enfant à la place.',
      },
      dataAttributes: {
        'data-state': 'Si l’élément est ouvert.',
        'data-disabled': { values: 'présent quand désactivé', description: 'État désactivé.' },
      },
    },
    AccordionTrigger: {
      description:
        'Le titre de l’élément et son bouton, avec un chevron. `ref`, `className` et toutes les props natives vont au bouton ; `aria-expanded` et `aria-controls` sont gérés. Placez les autres actions dans le contenu, pas dans le déclencheur.',
      props: { asChild: 'Rend l’unique enfant à la place.' },
      dataAttributes: {
        'data-state': 'Si l’élément est ouvert.',
        'data-disabled': { values: 'présent quand désactivé', description: 'État désactivé.' },
      },
    },
    AccordionContent: {
      description:
        'Le contenu, nommé par son déclencheur. Les enfants restent dans la page une fois fermé, avec `hidden="until-found"` là où le navigateur le prend en charge. `className` et `style` vont à l’élément extérieur animé.',
      props: {
        unmountOnClose:
          'Démonte les enfants une fois fermé : pour un contenu coûteux. Leur état est perdu et la recherche dans la page ne les trouve plus.',
      },
      dataAttributes: {
        'data-state': 'Si l’élément est ouvert.',
        'data-instant': {
          values: 'présent sans animation',
          description: 'Le premier rendu, ou un élément ouvert par la recherche dans la page : pas d’animation.',
        },
        'data-disabled': { values: 'présent quand désactivé', description: 'État désactivé.' },
      },
    },
  },
  examples: [
    { title: 'Simple' },
    { title: 'Plusieurs éléments ouverts, enclosed' },
    {
      title: 'Contrôlé, un élément toujours ouvert',
      description: 'Le déclencheur de l’élément ouvert est annoncé comme indisponible.',
    },
  ],
  accessibility: {
    keyboard: [
      'Parcourt les déclencheurs et le contenu des éléments ouverts.',
      'Ouvre ou ferme l’élément qui a le focus.',
      'Déclencheur suivant / précédent, en boucle.',
      'Premier / dernier déclencheur.',
    ],
    notes: [
      'Chaque déclencheur est un `button` seul dans un titre : les utilisateurs de lecteurs d’écran passent d’un élément à l’autre par les titres. Accordez `headingLevel` au plan de la page.',
      'Le contenu ouvert est un landmark `region` nommé par son déclencheur dans un accordéon `single`, et un `group` avec `multiple`, où de nombreux landmarks seraient du bruit. Passez `role="region"` pour le changer.',
      'Les éléments fermés restent dans la page : là où le navigateur prend en charge `hidden="until-found"`, la recherche dans la page et les liens vers un fragment ouvrent l’élément visé.',
      'Un champ `required` dans un élément fermé bloque son formulaire sans message visible : ouvrez l’élément quand la validation échoue.',
      'Avec `collapsible={false}`, le déclencheur ouvert a `aria-disabled` et garde le focus possible ; les flèches sautent les éléments désactivés.',
      'La hauteur et l’opacité s’animent avec les tokens de mouvement : rien ne bouge avec `prefers-reduced-motion`.',
      'Le rendu serveur contient le contenu de chaque élément, masqué pour ceux qui sont fermés.',
    ],
  },
  tokens: {
    '--nt-accordion-bg': 'Fond.',
    '--nt-accordion-border-color': 'Couleur des filets et de la bordure.',
    '--nt-accordion-border-width': 'Épaisseur des filets et de la bordure.',
    '--nt-accordion-radius': 'Rayon des coins (enclosed).',
    '--nt-accordion-padding-x': 'Marge intérieure horizontale des déclencheurs et du contenu.',
    '--nt-accordion-trigger-height': 'Hauteur minimale du déclencheur.',
    '--nt-accordion-trigger-padding-y': 'Marge intérieure verticale du déclencheur.',
    '--nt-accordion-trigger-gap': 'Espace entre une icône, le libellé et le chevron.',
    '--nt-accordion-trigger-bg-hover': 'Fond du déclencheur survolé.',
    '--nt-accordion-trigger-fg': 'Couleur du texte du déclencheur.',
    '--nt-accordion-font-size': 'Taille du texte des déclencheurs et du contenu.',
    '--nt-accordion-font-weight': 'Graisse du déclencheur.',
    '--nt-accordion-chevron-color': 'Couleur du chevron.',
    '--nt-accordion-content-fg': 'Couleur du texte du contenu.',
    '--nt-accordion-content-padding-y': 'Marge intérieure verticale du contenu : haut, puis bas.',
    '--nt-accordion-open-duration': 'Durée d’ouverture (0 en mouvement réduit).',
    '--nt-accordion-close-duration': 'Durée de fermeture (0 en mouvement réduit).',
  },
};
