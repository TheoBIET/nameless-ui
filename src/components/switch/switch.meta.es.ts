import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un interruptor de encendido / apagado para ajustes que se aplican al instante. Dos tamaños y compatibilidad con formularios nativos: nombre, valor, validación de campo obligatorio y restablecimiento.',
  whenToUse: [
    'Activar o desactivar al momento una funcionalidad o una preferencia (notificaciones, modo oscuro, Wi-Fi).',
  ],
  whenNotToUse: [
    'Una opción que se confirma después al enviar un formulario, o una casilla «Acepto»: usa `Checkbox`.',
    'Un estado parcial o mixto: usa `Checkbox` con `"indeterminate"`.',
  ],
  parts: {
    Switch: {
      description:
        'Un `<button role="switch">` con un tirador que se desliza, seguido de una casilla nativa oculta dentro de los formularios. Dale nombre con `Field` + `FieldLabel`, un `<label>` que lo envuelva o `aria-label`.',
      props: {
        checked: 'Estado controlado.',
        defaultChecked: 'Estado inicial en modo no controlado; lo restablece el reset del formulario.',
        onCheckedChange: 'Se llama con el nuevo estado.',
        size: 'Tamaño de la pista y del tirador.',
        disabled: 'Deshabilita el interruptor. Se hereda de `Field`.',
        required:
          'Debe estar activado para que el formulario se envíe (`aria-required`, validación nativa). Se hereda de `Field`.',
        invalid: 'Define `aria-invalid` y los colores de peligro. Se hereda de `Field`.',
        name: 'Nombre enviado con el formulario.',
        value: 'Valor enviado cuando está activado.',
        form: 'Id del `<form>` al que pertenece cuando el interruptor está fuera de él.',
      },
      dataAttributes: {
        'data-state': 'Estado actual (también en el tirador).',
        'data-size': 'Tamaño actual.',
        'data-disabled': { values: 'presente si está deshabilitado', description: 'Estado deshabilitado.' },
      },
    },
  },
  examples: [
    {
      title: 'En un campo',
      description:
        'Dentro de un `Field`, el interruptor se coloca antes de su etiqueta, con la descripción y el error debajo.',
    },
    { title: 'Controlado' },
  ],
  accessibility: {
    keyboard: ['Alterna el interruptor.', 'Alterna el interruptor.'],
    notes: [
      '`role="switch"` con `aria-checked` a `true` o `false`; `aria-required` y `aria-invalid` siguen al campo.',
      'Un `<label for>` (por ejemplo, `FieldLabel`) le da nombre y lo alterna al hacer clic. Mantén la etiqueta fija; no la cambies para describir el estado.',
      'Dentro de un formulario, una casilla nativa oculta (`aria-hidden`, sin foco) refleja el estado para `FormData`, la validación `required` y el restablecimiento, compartida con Checkbox (`BubbleInput`).',
      'El estado no se transmite solo con el color: la posición del tirador también cambia, y el modo de colores forzados usa los colores del sistema.',
      'El tirador se desliza con los tokens de movimiento, así que se mueve al instante con `prefers-reduced-motion`. En los diseños de derecha a izquierda se desliza en sentido contrario.',
      'El área de pulsación se extiende más allá de la pista para pantallas táctiles.',
    ],
  },
  tokens: {
    '--nt-switch-width': 'Ancho de la pista.',
    '--nt-switch-height': 'Altura de la pista; el tamaño del tirador se deriva de ella.',
    '--nt-switch-padding': 'Separación entre el borde de la pista y el tirador.',
    '--nt-switch-border-width': 'Grosor del borde de la pista.',
    '--nt-switch-radius': 'Radio de la pista y del tirador.',
    '--nt-switch-track-bg': 'Color de la pista cuando está apagado (color de control a 3:1).',
    '--nt-switch-track-checked-bg': 'Color de la pista cuando está encendido.',
    '--nt-switch-border-color': 'Color del borde de la pista (sigue a la pista; de peligro si no es válido).',
    '--nt-switch-thumb-bg': 'Color del tirador cuando está apagado.',
    '--nt-switch-thumb-checked-bg': 'Color del tirador cuando está encendido.',
    '--nt-switch-thumb-shadow': 'Elevación del tirador (ninguna por defecto).',
    '--nt-switch-thumb-size': 'Diámetro del tirador (derivado).',
    '--nt-switch-duration': 'Duración de las transiciones de deslizamiento y de color.',
    '--nt-switch-hit-area': 'Área de pulsación adicional alrededor de la pista.',
  },
};
