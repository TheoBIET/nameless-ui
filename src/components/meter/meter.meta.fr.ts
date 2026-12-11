import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Une valeur dans une plage connue (stockage, quota, fenêtre de contexte), avec les états de `<meter>` et une répartition empilée en option. Compatible serveur.',
  whenToUse: [
    'Une mesure rapportée à un maximum connu, où « trop haut » ou « trop bas » compte : consommation, quotas, batterie, robustesse.',
  ],
  whenNotToUse: [
    'L’avancement d’une tâche jusqu’à son terme : utilisez Progress.',
    'Une valeur que l’utilisateur définit : utilisez un Slider.',
  ],
  parts: {
    Meter: {
      description: '`role="meter"` : libellé, texte de la valeur et barre. Accepte les props natives de `<div>`.',
      props: {
        value: 'Ramenée dans la plage. Par défaut, la somme des `segments`.',
        min: 'Borne inférieure.',
        max: 'Borne supérieure, plus grande que `min`.',
        low: 'Haut de la zone basse, comme sur `<meter>`.',
        high: 'Bas de la zone haute, comme sur `<meter>`.',
        optimum: 'La meilleure valeur : sa zone est optimale, la zone opposée critique.',
        label: 'Nom visible, qui est aussi le nom accessible. Traduisez-le.',
        getValueLabel:
          'Texte de la valeur affiché et `aria-valuetext`. `details` contient min, max, le pourcentage et l’état.',
        showValue: 'Affiche le texte de la valeur. L’icône d’état s’affiche dans tous les cas.',
        segments: '`{ value, label, color? }` empilés dans l’ordre. Décrivez-les avec `MeterLegend`.',
        size: 'Épaisseur de la barre.',
      },
      dataAttributes: {
        'data-state': 'Zone de la valeur.',
        'data-size': 'Taille actuelle.',
        'data-segmented': { values: 'présent', description: 'Défini quand `segments` est fourni.' },
      },
    },
    MeterLegend: {
      description: 'Chaque segment en texte : pastille, libellé, valeur. Après la jauge ou dans un Popover.',
      props: {
        segments: 'Les segments de la jauge.',
        formatValue: 'Texte de la valeur, par exemple « 12k ».',
      },
    },
  },
  examples: [{ title: 'Consommation avec seuils' }, { title: 'Répartition' }],
  accessibility: {
    keyboard: [],
    notes: [
      'Un `div` avec `role="meter"`, `aria-valuemin`, `-max`, `-now` et `-valuetext` ; non focalisable. Le libellé et la valeur visibles sont masqués, puisque la jauge les annonce.',
      'Nommée par `label`, `aria-label` ou `aria-labelledby` ; sans aucun des trois, un avertissement s’affiche une fois en développement.',
      'Les états suivent `<meter>`. Une valeur sous-optimale affiche un triangle, une valeur critique un octogone : jamais la couleur seule. Indiquez l’état dans `getValueLabel`.',
      'Les segments sont décrits par `MeterLegend`, une liste lue dans l’ordre de la barre. Les valeurs utilisent des chiffres tabulaires ; la barre ne s’anime pas en mouvement réduit.',
      'Couleurs forcées : barre en `Highlight` avec des espaces entre les segments, piste encadrée.',
    ],
  },
  tokens: {
    '--nt-meter-height': 'Épaisseur de la barre.',
    '--nt-meter-radius': 'Rayon des coins de la barre.',
    '--nt-meter-gap': 'Espace entre l’en-tête et la barre.',
    '--nt-meter-track': 'Couleur de la piste.',
    '--nt-meter-optimum': 'Remplissage d’une valeur optimale.',
    '--nt-meter-suboptimal': 'Remplissage d’une valeur sous-optimale.',
    '--nt-meter-critical': 'Remplissage d’une valeur critique.',
    '--nt-meter-font-size': 'Taille du texte de l’en-tête.',
    '--nt-meter-label-color': 'Couleur du libellé.',
    '--nt-meter-value-color': 'Couleur de la valeur quand elle est optimale.',
    '--nt-meter-segment-gap': 'Espace entre les segments, pris sur la longueur remplie.',
    '--nt-meter-segment-1': 'Palette des segments, de 1 à 4, dérivée de la couleur d’accent.',
    '--nt-meter-segment-2': 'Couleur du deuxième segment.',
    '--nt-meter-segment-3': 'Couleur du troisième segment.',
    '--nt-meter-segment-4': 'Couleur du quatrième segment.',
  },
};
