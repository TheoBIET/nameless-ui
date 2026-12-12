import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Una casilla de verificación de tres estados (marcada, desmarcada, indeterminada) que funciona en formularios nativos: nombre, valor, validación de campo obligatorio y restablecimiento.',
  whenToUse: [
    'Opciones de sí / no independientes que se aplican al enviar un formulario.',
    'Seleccionar varios elementos de una lista; usa `"indeterminate"` para una casilla «seleccionar todo» sobre una selección parcial.',
  ],
  whenNotToUse: [
    'Un ajuste que se aplica al instante: usa `Switch`.',
    'Una opción entre varias excluyentes: usa un RadioGroup.',
  ],
  parts: {
    Checkbox: {
      description:
        'Un `<button role="checkbox">` con el indicador de marca / guion, seguido de una casilla nativa oculta dentro de los formularios. Dale nombre con `Field` + `FieldLabel`, un `<label>` que lo envuelva o `aria-label`.',
      props: {
        checked: 'Estado controlado.',
        defaultChecked: 'Estado inicial en modo no controlado; lo restablece el reset del formulario.',
        onCheckedChange: 'Se llama con el nuevo estado. El estado indeterminado siempre pasa a `true`.',
        disabled: 'Deshabilita la casilla. Se hereda de `Field`.',
        required:
          'Debe estar marcada para que el formulario se envíe (`aria-required`, validación nativa). Se hereda de `Field`.',
        invalid: 'Define `aria-invalid` y los colores de peligro. Se hereda de `Field`.',
        name: 'Nombre enviado con el formulario.',
        value: 'Valor enviado cuando está marcada.',
        form: 'Id del `<form>` al que pertenece cuando la casilla está fuera de él.',
      },
      dataAttributes: {
        'data-state': 'Estado actual.',
        'data-disabled': { values: 'presente si está deshabilitado', description: 'Estado deshabilitado.' },
      },
    },
  },
  examples: [
    {
      title: 'En un campo',
      description:
        'Dentro de un `Field`, la casilla se coloca antes de su etiqueta, con la descripción y el error debajo.',
    },
    { title: 'Envuelta en un label' },
    { title: 'Seleccionar todo' },
  ],
  accessibility: {
    keyboard: [
      'Marca o desmarca la casilla. Una casilla indeterminada pasa a marcada.',
      'No hace nada, como prescribe la APG (tampoco envía nada).',
    ],
    notes: [
      '`role="checkbox"` con `aria-checked` a `true`, `false` o `mixed`; `aria-required` y `aria-invalid` siguen al campo.',
      'Un `<label for>` (por ejemplo, `FieldLabel`) le da nombre y la alterna al hacer clic.',
      'Dentro de un formulario, una casilla nativa oculta (`aria-hidden`, sin foco) refleja el estado para `FormData`, la validación `required` y el restablecimiento; vuelve a emitir `click`, `input` y `change` para que los listeners del formulario vean los cambios, y un restablecimiento no emite nada, como uno nativo.',
      'Cuando la validación nativa intenta dar el foco al input oculto, el foco pasa a la casilla visible.',
      'El área de pulsación se extiende más allá de la casilla para pantallas táctiles; el indicador es un SVG en línea oculto a las tecnologías de asistencia.',
      'El modo de colores forzados usa los colores del sistema (`Highlight` cuando está marcada); la marca se dibuja con los tokens de movimiento y solo se funde con movimiento reducido.',
    ],
  },
  tokens: {
    '--nt-checkbox-size': 'Ancho y alto de la casilla.',
    '--nt-checkbox-radius': 'Radio de las esquinas.',
    '--nt-checkbox-border-width': 'Grosor del borde.',
    '--nt-checkbox-bg': 'Fondo cuando está desmarcada.',
    '--nt-checkbox-border-color': 'Color del borde cuando está desmarcada (borde de control a 3:1).',
    '--nt-checkbox-border-color-hover': 'Color del borde al pasar el cursor.',
    '--nt-checkbox-checked-bg': 'Fondo y borde cuando está marcada o indeterminada.',
    '--nt-checkbox-checked-fg': 'Color del indicador.',
    '--nt-checkbox-indicator-stroke': 'Grosor del trazo de la marca y del guion (viewBox de 16 unidades).',
    '--nt-checkbox-hit-area': 'Área de pulsación adicional alrededor de la casilla.',
  },
};
