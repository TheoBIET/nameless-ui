import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un interrupteur marche / arrêt pour les réglages qui prennent effet tout de suite. Deux tailles, et la prise en charge des formulaires natifs : nom, valeur, validation de champ obligatoire et réinitialisation.',
  whenToUse: [
    'Activer ou désactiver immédiatement une fonctionnalité ou une préférence (notifications, mode sombre, Wi-Fi).',
  ],
  whenNotToUse: [
    'Un choix confirmé plus tard par l’envoi d’un formulaire, ou une case « J’accepte » : utilisez `Checkbox`.',
    'Un état partiel ou mixte : utilisez `Checkbox` avec `"indeterminate"`.',
  ],
  parts: {
    Switch: {
      description:
        'Un `<button role="switch">` avec un curseur qui glisse, suivi d’une case native masquée dans les formulaires. Nommez-le avec `Field` + `FieldLabel`, un `<label>` englobant ou `aria-label`.',
      props: {
        checked: 'État contrôlé.',
        defaultChecked: 'État initial en mode non contrôlé ; rétabli par la réinitialisation du formulaire.',
        onCheckedChange: 'Appelée avec le nouvel état.',
        size: 'Taille de la piste et du curseur.',
        disabled: 'Désactive l’interrupteur. Héritée de `Field`.',
        required:
          'Doit être activé pour que le formulaire s’envoie (`aria-required`, validation native). Héritée de `Field`.',
        invalid: 'Définit `aria-invalid` et les couleurs danger. Héritée de `Field`.',
        name: 'Nom envoyé avec le formulaire.',
        value: 'Valeur envoyée quand l’interrupteur est activé.',
        form: 'Id du `<form>` propriétaire quand l’interrupteur se trouve en dehors.',
      },
      dataAttributes: {
        'data-state': 'État actuel (aussi sur le curseur).',
        'data-size': 'Taille actuelle.',
        'data-disabled': { values: 'présent si désactivé', description: 'État désactivé.' },
      },
    },
  },
  examples: [
    {
      title: 'Dans un champ',
      description:
        'Dans un `Field`, l’interrupteur est placé avant son libellé, avec la description et l’erreur en dessous.',
    },
    { title: 'Contrôlé' },
  ],
  accessibility: {
    keyboard: ['Bascule l’interrupteur.', 'Bascule l’interrupteur.'],
    notes: [
      '`role="switch"` avec `aria-checked` à `true` ou `false` ; `aria-required` et `aria-invalid` suivent le champ.',
      'Un `<label for>` (par exemple `FieldLabel`) le nomme et le bascule au clic. Gardez un libellé fixe ; ne le changez pas pour décrire l’état.',
      'Dans un formulaire, une case native masquée (`aria-hidden`, non focalisable) reflète l’état pour `FormData`, la validation `required` et la réinitialisation, comme pour Checkbox (`BubbleInput`).',
      'L’état ne passe pas que par la couleur : la position du curseur change aussi, et le mode couleurs forcées utilise les couleurs système.',
      'Le curseur glisse selon les tokens de mouvement, il se déplace donc instantanément sous `prefers-reduced-motion`. Les mises en page de droite à gauche le font glisser dans l’autre sens.',
      'La zone de pointage déborde de la piste pour le tactile.',
    ],
  },
  tokens: {
    '--nt-switch-width': 'Largeur de la piste.',
    '--nt-switch-height': 'Hauteur de la piste ; la taille du curseur en découle.',
    '--nt-switch-padding': 'Écart entre le bord de la piste et le curseur.',
    '--nt-switch-border-width': 'Épaisseur de la bordure de la piste.',
    '--nt-switch-radius': 'Rayon de la piste et du curseur.',
    '--nt-switch-track-bg': 'Couleur de la piste à l’arrêt (couleur de contrôle à 3:1).',
    '--nt-switch-track-checked-bg': 'Couleur de la piste en marche.',
    '--nt-switch-border-color':
      'Couleur de la bordure de la piste (suit la piste ; couleur danger si l’interrupteur est invalide).',
    '--nt-switch-thumb-bg': 'Couleur du curseur à l’arrêt.',
    '--nt-switch-thumb-checked-bg': 'Couleur du curseur en marche.',
    '--nt-switch-thumb-shadow': 'Élévation du curseur (aucune par défaut).',
    '--nt-switch-thumb-size': 'Diamètre du curseur (calculé).',
    '--nt-switch-duration': 'Durée des transitions de glissement et de couleur.',
    '--nt-switch-hit-area': 'Zone de pointage supplémentaire autour de la piste.',
  },
};
