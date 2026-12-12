import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Une case à cocher à trois états (cochée, non cochée, indéterminée) qui fonctionne dans les formulaires natifs : nom, valeur, validation de champ obligatoire et réinitialisation.',
  whenToUse: [
    'Des choix oui / non indépendants qui prennent effet à l’envoi d’un formulaire.',
    'Sélectionner plusieurs éléments d’une liste ; utilisez `"indeterminate"` pour une case « tout sélectionner » sur une sélection partielle.',
  ],
  whenNotToUse: [
    'Un réglage qui s’applique immédiatement : utilisez `Switch`.',
    'Un choix parmi plusieurs options exclusives : utilisez un RadioGroup.',
  ],
  parts: {
    Checkbox: {
      description:
        'Un `<button role="checkbox">` avec l’indicateur coche / tiret, suivi d’une case native masquée dans les formulaires. Nommez-le avec `Field` + `FieldLabel`, un `<label>` englobant ou `aria-label`.',
      props: {
        checked: 'État contrôlé.',
        defaultChecked: 'État initial en mode non contrôlé ; rétabli par la réinitialisation du formulaire.',
        onCheckedChange: 'Appelée avec le nouvel état. L’état indéterminé passe toujours à `true`.',
        disabled: 'Désactive la case. Héritée de `Field`.',
        required:
          'Doit être cochée pour que le formulaire s’envoie (`aria-required`, validation native). Héritée de `Field`.',
        invalid: 'Définit `aria-invalid` et les couleurs danger. Héritée de `Field`.',
        name: 'Nom envoyé avec le formulaire.',
        value: 'Valeur envoyée quand la case est cochée.',
        form: 'Id du `<form>` propriétaire quand la case se trouve en dehors.',
      },
      dataAttributes: {
        'data-state': 'État actuel.',
        'data-disabled': { values: 'présent si désactivé', description: 'État désactivé.' },
      },
    },
  },
  examples: [
    {
      title: 'Dans un champ',
      description: 'Dans un `Field`, la case est placée avant son libellé, avec la description et l’erreur en dessous.',
    },
    { title: 'Dans un label' },
    { title: 'Tout sélectionner' },
  ],
  accessibility: {
    keyboard: [
      'Coche ou décoche la case. Une case indéterminée devient cochée.',
      'Ne fait rien, comme le prescrit l’APG (et n’envoie rien non plus).',
    ],
    notes: [
      '`role="checkbox"` avec `aria-checked` à `true`, `false` ou `mixed` ; `aria-required` et `aria-invalid` suivent le champ.',
      'Un `<label for>` (par exemple `FieldLabel`) la nomme et la coche au clic.',
      'Dans un formulaire, une case native masquée (`aria-hidden`, non focalisable) reflète l’état pour `FormData`, la validation `required` et la réinitialisation ; elle relance `click`, `input` et `change` pour que les écouteurs du formulaire voient les changements, et une réinitialisation reste silencieuse comme en natif.',
      'Quand la validation native tente de donner le focus à l’input masqué, le focus passe à la case visible.',
      'La zone de pointage déborde de la case pour le tactile ; l’indicateur est un SVG inline masqué aux technologies d’assistance.',
      'Le mode couleurs forcées utilise les couleurs système (`Highlight` une fois cochée) ; la coche se dessine selon les tokens de mouvement et se contente d’un fondu en mouvement réduit.',
    ],
  },
  tokens: {
    '--nt-checkbox-size': 'Largeur et hauteur de la case.',
    '--nt-checkbox-radius': 'Rayon des coins.',
    '--nt-checkbox-border-width': 'Épaisseur de la bordure.',
    '--nt-checkbox-bg': 'Fond quand la case n’est pas cochée.',
    '--nt-checkbox-border-color': 'Couleur de la bordure quand la case n’est pas cochée (bordure de contrôle à 3:1).',
    '--nt-checkbox-border-color-hover': 'Couleur de la bordure au survol.',
    '--nt-checkbox-checked-bg': 'Fond et bordure à l’état coché ou indéterminé.',
    '--nt-checkbox-checked-fg': 'Couleur de l’indicateur.',
    '--nt-checkbox-indicator-stroke': 'Épaisseur du trait de la coche et du tiret (viewBox de 16 unités).',
    '--nt-checkbox-hit-area': 'Zone de pointage supplémentaire autour de la case.',
  },
};
