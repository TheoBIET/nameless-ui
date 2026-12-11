import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Regroupe un libellé, un contrôle, une description et un message d’erreur, et relie leurs ids et leurs états au contrôle. Fournit aussi le `Label` autonome.',
  whenToUse: [
    'Tout contrôle de formulaire qui a besoin d’un libellé visible, d’un texte d’aide ou d’un message de validation.',
    'Définissez `invalid`, `required` ou `disabled` une seule fois sur le champ : le contrôle, le libellé et l’erreur suivent.',
  ],
  whenNotToUse: [
    'Un contrôle nommé uniquement par le contenu qui l’entoure (un champ de recherche dans une barre d’outils) : donnez-lui plutôt `aria-label`.',
    'Un groupe de contrôles (groupe de boutons radio, liste de cases à cocher) : utilisez un `<fieldset>` avec une `<legend>`.',
  ],
  parts: {
    Field: {
      description:
        'Racine. Fournit les ids et les états à `Input`, `Checkbox`, `Switch` et aux parties ci-dessous. Un contrôle est désactivé, obligatoire ou invalide quand lui-même ou son champ l’est.',
      props: {
        invalid: 'Définit `aria-invalid` sur le contrôle et affiche `FieldError`.',
        required: 'Définit `required` sur le contrôle et une marque décorative sur le libellé.',
        disabled: 'Désactive le contrôle et atténue le libellé.',
      },
      dataAttributes: {
        'data-invalid': { values: 'présent si invalide', description: 'État invalide.' },
        'data-required': { values: 'présent si obligatoire', description: 'État obligatoire.' },
        'data-disabled': { values: 'présent si désactivé', description: 'État désactivé.' },
      },
    },
    FieldLabel: {
      description:
        '`<label>` natif dont le `htmlFor` cible le contrôle. Un clic dessus donne le focus au contrôle ou le bascule.',
      dataAttributes: {
        'data-required': { values: 'présent si obligatoire', description: 'Affiche la marque d’obligation.' },
        'data-disabled': { values: 'présent si désactivé', description: 'État désactivé.' },
      },
    },
    FieldDescription: {
      description: 'Texte d’aide, ajouté à l’`aria-describedby` du contrôle tant qu’il est monté.',
    },
    FieldError: {
      description:
        'Message d’erreur, rendu seulement quand le champ est invalide, ajouté à `aria-describedby` et annoncé poliment (polite) par l’annonceur live partagé.',
    },
    Label: {
      description: '`<label>` natif autonome pour les contrôles placés hors d’un `Field`.',
      props: {
        required: 'Affiche une marque d’obligation décorative.',
        disabled: 'Atténue le libellé.',
      },
      dataAttributes: {
        'data-required': { values: 'présent si obligatoire', description: 'Affiche la marque d’obligation.' },
        'data-disabled': { values: 'présent si désactivé', description: 'État désactivé.' },
      },
    },
  },
  examples: [{ title: 'Champ avec validation' }, { title: 'Libellé autonome' }],
  accessibility: {
    keyboard: [],
    notes: [
      'Le libellé est un `<label for>` natif : il nomme le contrôle et agrandit sa zone cliquable.',
      '`aria-describedby` ne liste que la description et l’erreur réellement rendues.',
      'Une erreur qui apparaît après une interaction, ou dont le texte change, est annoncée poliment par l’annonceur live partagé (`announce()`), qu’une modale ne masque pas (jamais `role="alert"`, qui interromprait la saisie) ; une erreur présente au premier rendu est lue avec le contrôle.',
      'L’astérisque d’obligation est décoratif (`content: "*" / ""`) ; le contrôle porte l’état natif `required`.',
      'Un contrôle rendu avec son propre `id` l’enregistre, si bien que le libellé continue de pointer vers lui.',
    ],
  },
  tokens: {
    '--nt-field-gap': 'Espace entre le libellé, le contrôle, la description et l’erreur.',
    '--nt-field-description-color': 'Couleur du texte de description.',
    '--nt-field-description-font-size': 'Taille du texte de description.',
    '--nt-field-error-color': 'Couleur du texte d’erreur.',
    '--nt-field-error-font-size': 'Taille du texte d’erreur.',
    '--nt-label-color': 'Couleur du texte du libellé.',
    '--nt-label-font-size': 'Taille du texte du libellé.',
    '--nt-label-font-weight': 'Graisse du libellé.',
    '--nt-label-required-color': 'Couleur de la marque d’obligation.',
  },
};
