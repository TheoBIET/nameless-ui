import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Campo de texto de varias líneas: tres tamaños, estado no válido, ajuste automático de altura opcional entre un mínimo y un máximo de líneas, y contador de caracteres.',
  whenToUse: [
    'Texto libre de más de una línea: mensajes, comentarios, descripciones, direcciones, notas.',
    'Envuélvelo en un `Field` para tener una etiqueta, un texto de ayuda y un mensaje de error conectados para las tecnologías de asistencia.',
  ],
  whenNotToUse: [
    'Una sola línea (un nombre, un correo, una búsqueda): usa `Input`.',
    'Texto con formato (negrita, enlaces, listas): usa un editor de texto enriquecido.',
  ],
  parts: {
    Textarea: {
      description:
        'Un `<textarea>` nativo dentro de un contenedor que también contiene el contador de caracteres opcional. `ref`, `id`, `rows`, `maxLength` y todas las props nativas llegan al `<textarea>`; `className` y `style` van al contenedor.',
      props: {
        size: 'Relleno y tamaño de fuente.',
        invalid: 'Define `aria-invalid` y el borde de peligro. Se hereda de `Field`.',
        rows: 'Líneas de texto visibles. Con `autoResize`, la altura por debajo de la cual nunca se encoge.',
        autoResize:
          'Crece y se encoge con el contenido, con la propiedad CSS `field-sizing: content`; se mide por script en los navegadores que no la admiten. Desactiva el tirador de redimensionado manual.',
        maxRows:
          'Con `autoResize`, el número de líneas en el que deja de crecer; a partir de ahí, el texto se desplaza.',
        showCount:
          'Muestra el número de caracteres debajo del área de texto, como `count/maxLength` cuando `maxLength` está definido.',
        formatCount: 'El contador tal como lo leen las tecnologías de asistencia, por ejemplo, para traducirlo.',
        className: 'Clase del contenedor (`nt-textarea`).',
        style: 'Estilo del contenedor, por ejemplo, los tokens `--nt-textarea-*`.',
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
        'data-auto-resize': {
          values: 'presente con autoResize',
          description: 'El ajuste automático de altura está activado (en el contenedor).',
        },
        'data-state':
          'En el contador (`.nt-textarea-count`), cuando `maxLength` está definido: por debajo del límite, en el límite o por encima.',
      },
    },
  },
  examples: [
    { title: 'En un campo' },
    {
      title: 'Ajuste automático de altura',
      description: 'Empieza con dos líneas y crece hasta ocho; después, se desplaza.',
    },
    { title: 'Contador de caracteres' },
    { title: 'No válido' },
  ],
  accessibility: {
    keyboard: [
      'Lleva el foco al área de texto (se salta si está deshabilitada).',
      'Inserta un salto de línea; nunca envía el formulario.',
    ],
    notes: [
      'Un `<textarea>` nativo: se conserva todo el comportamiento del navegador (autocompletado, IME, corrector ortográfico, envío del formulario, validación, `maxLength`).',
      'Necesita un nombre accesible: un `FieldLabel`, un `Label` con `htmlFor`, o `aria-label`.',
      'Dentro de un `Field`, `aria-describedby` apunta a la descripción renderizada, al error y al contador, y `aria-invalid` sigue al campo.',
      'El contador visible (`12/160`) está oculto a las tecnologías de asistencia; en su lugar, una frase completa («quedan 148 caracteres») describe el área de texto y, con `maxLength`, se anuncia de forma no intrusiva por el anunciador live compartido cuando la escritura se detiene un segundo, nunca con cada pulsación.',
      'El contador es la longitud del valor en unidades de código UTF-16, como la cuenta `maxLength`; un salto de línea cuenta como un carácter, aunque se envía como dos al enviar el formulario.',
      'El ajuste automático de altura usa `field-sizing: content`. Donde no es compatible, el componente mide `scrollHeight` al escribir, al cambiar el valor, al restablecer el formulario y al cambiar el ancho; los límites (`rows`, `maxRows`) son los mismos.',
      'Las áreas de texto no válidas usan el borde y el anillo de foco de peligro, y un borde más grueso en el modo de colores forzados.',
    ],
  },
  tokens: {
    '--nt-textarea-padding-x': 'Relleno horizontal.',
    '--nt-textarea-padding-y': 'Relleno vertical.',
    '--nt-textarea-radius': 'Radio de las esquinas.',
    '--nt-textarea-font-size': 'Tamaño del texto.',
    '--nt-textarea-line-height': 'Altura de línea, que también es la unidad de `rows` y `maxRows`.',
    '--nt-textarea-border-width': 'Grosor del borde.',
    '--nt-textarea-bg': 'Fondo.',
    '--nt-textarea-fg': 'Color del texto.',
    '--nt-textarea-border-color': 'Color del borde (borde de control a 3:1 por defecto).',
    '--nt-textarea-border-color-hover': 'Color del borde al pasar el cursor.',
    '--nt-textarea-placeholder-color': 'Color del placeholder.',
    '--nt-textarea-shadow': 'Elevación del área de texto.',
    '--nt-textarea-count-color': 'Color del contador de caracteres.',
    '--nt-textarea-count-font-size': 'Tamaño del contador de caracteres.',
  },
};
