import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Champ de saisie de texte sur une ligne, avec trois tailles, un état invalide et des emplacements de début / de fin pour des icônes, des préfixes, des unités ou des boutons.',
  whenToUse: [
    'Un texte libre et court : noms, e-mails, URL, termes de recherche, nombres avec `type="number"`.',
    'Placez-le dans un `Field` pour obtenir un libellé, un texte d’aide et un message d’erreur reliés pour les technologies d’assistance.',
  ],
  whenNotToUse: [
    'Le texte sur plusieurs lignes : utilisez un `<textarea>` (Textarea est prévu).',
    'Un choix dans une liste connue : utilisez Select, RadioGroup ou Checkbox.',
  ],
  parts: {
    Input: {
      description:
        'Un `<input>` natif dans un conteneur qui dessine la bordure et l’anneau de focus. `ref`, `id`, `type` et toutes les props natives vont à l’`<input>` ; `className` et `style` vont au conteneur.',
      props: {
        size: 'Hauteur, marge intérieure et taille de police.',
        htmlSize: 'Attribut natif `size` (largeur visible en caractères).',
        invalid: 'Définit `aria-invalid` et la bordure danger. Héritée de `Field`.',
        startSlot: 'Contenu avant le texte, à l’intérieur de la bordure (icône, préfixe, bouton).',
        endSlot: 'Contenu après le texte, à l’intérieur de la bordure (icône, unité, bouton pour effacer ou afficher).',
        className: 'Classe du conteneur (`nt-input`).',
        style: 'Style du conteneur, par exemple les tokens `--nt-input-*`.',
      },
      dataAttributes: {
        'data-size': 'Taille actuelle (sur le conteneur).',
        'data-invalid': { values: 'présent si invalide', description: 'État invalide (sur le conteneur).' },
        'data-disabled': { values: 'présent si désactivé', description: 'État désactivé (sur le conteneur).' },
        'data-readonly': {
          values: 'présent en lecture seule',
          description: 'État lecture seule (sur le conteneur).',
        },
      },
    },
  },
  examples: [{ title: 'Dans un champ' }, { title: 'Emplacements' }, { title: 'Invalide' }],
  accessibility: {
    keyboard: ['Donne le focus au champ (ignoré s’il est désactivé).'],
    notes: [
      'Un `<input>` natif : tous les comportements du navigateur (remplissage automatique, IME, correcteur orthographique, envoi du formulaire, validation) sont conservés.',
      'Exige un nom accessible : un `FieldLabel`, un `Label` avec `htmlFor`, ou `aria-label`.',
      'Dans un `Field`, `aria-describedby` pointe vers la description et l’erreur rendues, et `aria-invalid` suit le champ.',
      'Un seul anneau de focus autour de tout le champ, emplacements compris (`:focus-within`) ; les champs invalides utilisent la couleur danger, et une bordure plus épaisse en mode couleurs forcées.',
      'Le contenu des emplacements n’est pas masqué : marquez les icônes décoratives `aria-hidden` et reprenez aussi dans le libellé les préfixes ou unités qui ont du sens.',
      'Appuyer sur un emplacement non interactif donne le focus au champ ; les boutons placés dans les emplacements restent focalisables séparément.',
    ],
  },
  tokens: {
    '--nt-input-height': 'Hauteur minimale.',
    '--nt-input-padding-x': 'Marge intérieure horizontale.',
    '--nt-input-gap': 'Espace entre les emplacements et le texte.',
    '--nt-input-radius': 'Rayon des coins.',
    '--nt-input-font-size': 'Taille du texte.',
    '--nt-input-border-width': 'Épaisseur de la bordure.',
    '--nt-input-bg': 'Fond.',
    '--nt-input-fg': 'Couleur du texte.',
    '--nt-input-border-color': 'Couleur de la bordure (bordure de contrôle à 3:1 par défaut).',
    '--nt-input-border-color-hover': 'Couleur de la bordure au survol.',
    '--nt-input-placeholder-color': 'Couleur du placeholder.',
    '--nt-input-slot-color': 'Couleur du contenu des emplacements.',
    '--nt-input-icon-size': 'Taille des icônes SVG placées directement dans un emplacement.',
    '--nt-input-shadow': 'Élévation du conteneur.',
  },
};
