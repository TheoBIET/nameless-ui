import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Campo de texto de una sola línea con tres tamaños, un estado no válido y slots de inicio / fin para iconos, prefijos, unidades o botones.',
  whenToUse: [
    'Texto libre y corto: nombres, correos, URL, términos de búsqueda, números con `type="number"`.',
    'Envuélvelo en un `Field` para tener una etiqueta, un texto de ayuda y un mensaje de error conectados para las tecnologías de asistencia.',
  ],
  whenNotToUse: [
    'Texto de varias líneas: usa un `<textarea>` (Textarea está previsto).',
    'Elegir de una lista conocida: usa Select, RadioGroup o Checkbox.',
  ],
  parts: {
    Input: {
      description:
        'Un `<input>` nativo dentro de un contenedor que dibuja el borde y el anillo de foco. `ref`, `id`, `type` y todas las props nativas llegan al `<input>`; `className` y `style` van al contenedor.',
      props: {
        size: 'Altura, relleno y tamaño de fuente.',
        htmlSize: 'Atributo nativo `size` (ancho visible en caracteres).',
        invalid: 'Define `aria-invalid` y el borde de peligro. Se hereda de `Field`.',
        startSlot: 'Contenido antes del texto, dentro del borde (icono, prefijo, botón).',
        endSlot: 'Contenido después del texto, dentro del borde (icono, unidad, botón para borrar o mostrar).',
        className: 'Clase del contenedor (`nt-input`).',
        style: 'Estilo del contenedor, por ejemplo, los tokens `--nt-input-*`.',
      },
      dataAttributes: {
        'data-size': 'Tamaño actual (en el contenedor).',
        'data-invalid': { values: 'presente si no es válido', description: 'Estado no válido (en el contenedor).' },
        'data-disabled': {
          values: 'presente si está deshabilitado',
          description: 'Estado deshabilitado (en el contenedor).',
        },
        'data-readonly': {
          values: 'presente si es de solo lectura',
          description: 'Estado de solo lectura (en el contenedor).',
        },
      },
    },
  },
  examples: [{ title: 'En un campo' }, { title: 'Slots' }, { title: 'No válido' }],
  accessibility: {
    keyboard: ['Lleva el foco al campo (se salta si está deshabilitado).'],
    notes: [
      'Un `<input>` nativo: se conserva todo el comportamiento del navegador (autocompletado, IME, corrector ortográfico, envío del formulario, validación).',
      'Necesita un nombre accesible: un `FieldLabel`, un `Label` con `htmlFor`, o `aria-label`.',
      'Dentro de un `Field`, `aria-describedby` apunta a la descripción y al error renderizados, y `aria-invalid` sigue al campo.',
      'Un único anillo de foco alrededor de todo el campo, slots incluidos (`:focus-within`); los campos no válidos usan el color de peligro, y un borde más grueso en el modo de colores forzados.',
      'El contenido de los slots no se oculta: marca los iconos decorativos con `aria-hidden` y repite también en la etiqueta los prefijos o unidades con significado.',
      'Pulsar un slot no interactivo lleva el foco al campo; los botones de los slots siguen recibiendo el foco por separado.',
    ],
  },
  tokens: {
    '--nt-input-height': 'Altura mínima.',
    '--nt-input-padding-x': 'Relleno horizontal.',
    '--nt-input-gap': 'Espacio entre los slots y el texto.',
    '--nt-input-radius': 'Radio de las esquinas.',
    '--nt-input-font-size': 'Tamaño del texto.',
    '--nt-input-border-width': 'Grosor del borde.',
    '--nt-input-bg': 'Fondo.',
    '--nt-input-fg': 'Color del texto.',
    '--nt-input-border-color': 'Color del borde (borde de control a 3:1 por defecto).',
    '--nt-input-border-color-hover': 'Color del borde al pasar el cursor.',
    '--nt-input-placeholder-color': 'Color del placeholder.',
    '--nt-input-slot-color': 'Color del contenido de los slots.',
    '--nt-input-icon-size': 'Tamaño de los iconos SVG colocados directamente en un slot.',
    '--nt-input-shadow': 'Elevación del contenedor.',
  },
};
