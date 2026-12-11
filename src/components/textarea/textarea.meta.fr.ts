import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Saisie de texte sur plusieurs lignes : trois tailles, état invalide, redimensionnement automatique facultatif entre un minimum et un maximum de lignes, compteur de caractères.',
  whenToUse: [
    'Un texte libre de plus d’une ligne : messages, commentaires, descriptions, adresses, notes.',
    'Placez-le dans un `Field` pour obtenir un libellé, un texte d’aide et un message d’erreur reliés pour les technologies d’assistance.',
  ],
  whenNotToUse: [
    'Une seule ligne (un nom, un e-mail, une recherche) : utilisez `Input`.',
    'Du texte mis en forme (gras, liens, listes) : utilisez un éditeur de texte enrichi.',
  ],
  parts: {
    Textarea: {
      description:
        'Un `<textarea>` natif dans un conteneur qui porte aussi le compteur de caractères facultatif. `ref`, `id`, `rows`, `maxLength` et toutes les props natives vont au `<textarea>` ; `className` et `style` vont au conteneur.',
      props: {
        size: 'Marge intérieure et taille de police.',
        invalid: 'Définit `aria-invalid` et la bordure danger. Héritée de `Field`.',
        rows: 'Lignes de texte visibles. Avec `autoResize`, la hauteur en dessous de laquelle le champ ne descend jamais.',
        autoResize:
          'S’agrandit et se réduit avec le contenu, grâce à la propriété CSS `field-sizing: content` ; mesuré par script dans les navigateurs qui ne la prennent pas en charge. Désactive la poignée de redimensionnement manuel.',
        maxRows: 'Avec `autoResize`, le nombre de lignes où le champ cesse de grandir ; au-delà, le texte défile.',
        showCount:
          'Affiche le nombre de caractères sous la zone de texte, sous la forme `count/maxLength` quand `maxLength` est défini.',
        formatCount: 'Le compteur tel que le lisent les technologies d’assistance, par exemple pour le traduire.',
        className: 'Classe du conteneur (`nt-textarea`).',
        style: 'Style du conteneur, par exemple les tokens `--nt-textarea-*`.',
      },
      dataAttributes: {
        'data-size': 'Taille actuelle (sur le conteneur).',
        'data-invalid': { values: 'présent si invalide', description: 'État invalide (sur le conteneur).' },
        'data-disabled': { values: 'présent si désactivé', description: 'État désactivé (sur le conteneur).' },
        'data-readonly': {
          values: 'présent en lecture seule',
          description: 'État lecture seule (sur le conteneur).',
        },
        'data-auto-resize': {
          values: 'présent avec autoResize',
          description: 'Le redimensionnement automatique est actif (sur le conteneur).',
        },
        'data-state':
          'Sur le compteur (`.nt-textarea-count`), quand `maxLength` est défini : sous la limite, à la limite ou au-delà.',
      },
    },
  },
  examples: [
    { title: 'Dans un champ' },
    {
      title: 'Redimensionnement automatique',
      description: 'Commence à deux lignes et grandit jusqu’à huit, puis défile.',
    },
    { title: 'Compteur de caractères' },
    { title: 'Invalide' },
  ],
  accessibility: {
    keyboard: [
      'Donne le focus à la zone de texte (ignorée si elle est désactivée).',
      'Insère un saut de ligne ; n’envoie jamais le formulaire.',
    ],
    notes: [
      'Un `<textarea>` natif : tous les comportements du navigateur (remplissage automatique, IME, correcteur orthographique, envoi du formulaire, validation, `maxLength`) sont conservés.',
      'Exige un nom accessible : un `FieldLabel`, un `Label` avec `htmlFor`, ou `aria-label`.',
      'Dans un `Field`, `aria-describedby` pointe vers la description rendue, l’erreur et le compteur, et `aria-invalid` suit le champ.',
      'Le compteur visible (`12/160`) est masqué aux technologies d’assistance ; une phrase complète (« 148 caractères restants ») décrit la zone de texte à la place et, avec `maxLength`, elle est annoncée poliment par l’annonceur live partagé dès que la saisie marque une pause d’une seconde, jamais à chaque frappe.',
      'Le compteur donne la longueur de la valeur en unités de code UTF-16, comme la compte `maxLength` ; un saut de ligne compte pour un caractère, mais il est envoyé comme deux lors de l’envoi du formulaire.',
      'Le redimensionnement automatique utilise `field-sizing: content`. Là où il n’est pas pris en charge, le composant mesure `scrollHeight` à la saisie, aux changements de valeur, à la réinitialisation du formulaire et aux changements de largeur ; les bornes (`rows`, `maxRows`) restent les mêmes.',
      'Les zones de texte invalides utilisent la bordure et l’anneau de focus danger, et une bordure plus épaisse en mode couleurs forcées.',
    ],
  },
  tokens: {
    '--nt-textarea-padding-x': 'Marge intérieure horizontale.',
    '--nt-textarea-padding-y': 'Marge intérieure verticale.',
    '--nt-textarea-radius': 'Rayon des coins.',
    '--nt-textarea-font-size': 'Taille du texte.',
    '--nt-textarea-line-height': 'Hauteur de ligne, qui sert aussi d’unité à `rows` et `maxRows`.',
    '--nt-textarea-border-width': 'Épaisseur de la bordure.',
    '--nt-textarea-bg': 'Fond.',
    '--nt-textarea-fg': 'Couleur du texte.',
    '--nt-textarea-border-color': 'Couleur de la bordure (bordure de contrôle à 3:1 par défaut).',
    '--nt-textarea-border-color-hover': 'Couleur de la bordure au survol.',
    '--nt-textarea-placeholder-color': 'Couleur du placeholder.',
    '--nt-textarea-shadow': 'Élévation de la zone de texte.',
    '--nt-textarea-count-color': 'Couleur du compteur de caractères.',
    '--nt-textarea-count-font-size': 'Taille du compteur de caractères.',
  },
};
