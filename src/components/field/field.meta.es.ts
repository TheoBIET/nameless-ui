import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Agrupa una etiqueta, un control, una descripción y un mensaje de error, y conecta sus ids y estados con el control. Incluye también el `Label` independiente.',
  whenToUse: [
    'Cualquier control de formulario que necesite una etiqueta visible, un texto de ayuda o un mensaje de validación.',
    'Define `invalid`, `required` o `disabled` una sola vez en el campo: el control, la etiqueta y el error lo siguen.',
  ],
  whenNotToUse: [
    'Un control nombrado solo por el contenido que lo rodea (un cuadro de búsqueda en una barra de herramientas): dale `aria-label` en su lugar.',
    'Un grupo de controles (grupo de radios, lista de casillas): usa un `<fieldset>` con un `<legend>`.',
  ],
  parts: {
    Field: {
      description:
        'Raíz. Proporciona ids y estados a `Input`, `Checkbox`, `Switch` y a las partes siguientes. Un control está deshabilitado, es obligatorio o no es válido cuando lo es él o su campo.',
      props: {
        invalid: 'Define `aria-invalid` en el control y renderiza `FieldError`.',
        required: 'Define `required` en el control y una marca decorativa en la etiqueta.',
        disabled: 'Deshabilita el control y atenúa la etiqueta.',
      },
      dataAttributes: {
        'data-invalid': { values: 'presente si no es válido', description: 'Estado no válido.' },
        'data-required': { values: 'presente si es obligatorio', description: 'Estado obligatorio.' },
        'data-disabled': { values: 'presente si está deshabilitado', description: 'Estado deshabilitado.' },
      },
    },
    FieldLabel: {
      description:
        '`<label>` nativo cuyo `htmlFor` apunta al control. Al hacer clic en él, el control recibe el foco o se alterna.',
      dataAttributes: {
        'data-required': { values: 'presente si es obligatorio', description: 'Muestra la marca de obligatorio.' },
        'data-disabled': { values: 'presente si está deshabilitado', description: 'Estado deshabilitado.' },
      },
    },
    FieldDescription: {
      description: 'Texto de ayuda, añadido al `aria-describedby` del control mientras está montado.',
    },
    FieldError: {
      description:
        'Mensaje de error, renderizado solo mientras el campo no es válido, añadido a `aria-describedby` y anunciado de forma no intrusiva (polite) por el anunciador live compartido.',
    },
    Label: {
      description: '`<label>` nativo independiente para controles fuera de un `Field`.',
      props: {
        required: 'Muestra una marca de obligatorio decorativa.',
        disabled: 'Atenúa la etiqueta.',
      },
      dataAttributes: {
        'data-required': { values: 'presente si es obligatorio', description: 'Muestra la marca de obligatorio.' },
        'data-disabled': { values: 'presente si está deshabilitado', description: 'Estado deshabilitado.' },
      },
    },
  },
  examples: [{ title: 'Campo con validación' }, { title: 'Etiqueta independiente' }],
  accessibility: {
    keyboard: [],
    notes: [
      'La etiqueta es un `<label for>` nativo: da nombre al control y amplía su área de clic.',
      '`aria-describedby` solo lista la descripción y el error que se renderizan de verdad.',
      'Un error que aparece tras una interacción, o cuyo texto cambia, se anuncia de forma no intrusiva por el anunciador live compartido (`announce()`), que un modal no oculta (nunca `role="alert"`, que interrumpiría la escritura); un error presente en el primer renderizado se lee junto con el control.',
      'El asterisco de obligatorio es decorativo (`content: "*" / ""`); el control lleva el estado nativo `required`.',
      'Un control renderizado con su propio `id` lo registra, así que la etiqueta sigue apuntando a él.',
    ],
  },
  tokens: {
    '--nt-field-gap': 'Espacio entre la etiqueta, el control, la descripción y el error.',
    '--nt-field-description-color': 'Color del texto de la descripción.',
    '--nt-field-description-font-size': 'Tamaño del texto de la descripción.',
    '--nt-field-error-color': 'Color del texto de error.',
    '--nt-field-error-font-size': 'Tamaño del texto de error.',
    '--nt-label-color': 'Color del texto de la etiqueta.',
    '--nt-label-font-size': 'Tamaño del texto de la etiqueta.',
    '--nt-label-font-weight': 'Peso de la etiqueta.',
    '--nt-label-required-color': 'Color de la marca de obligatorio.',
  },
};
