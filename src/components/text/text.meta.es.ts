import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Texto de cuerpo en la escala tipográfica: nueve tamaños, cuatro pesos, ocho tonos, truncado y límite de líneas. Cada estilo hereda del texto que lo rodea mientras no se defina.',
  whenToUse: [
    'Párrafos, leyendas, textos de ayuda, números y etiquetas que necesitan un tamaño, un peso o un tono de la escala tipográfica.',
    'Cortar un título o una descripción largos a una línea (`truncate`) o a unas pocas (`lineClamp`) en una tarjeta o una lista.',
  ],
  whenNotToUse: [
    'Un título de sección: usa un Heading, para que forme parte del esquema del documento.',
    'Una etiqueta de formulario: usa el `Label` de Field, que está conectado a su control.',
    'Un estado que debe destacar como unidad: usa un Badge. El color por sí solo nunca transmite significado, sea cual sea el tono.',
  ],
  parts: {
    Text: {
      description:
        'El texto. Renderiza un `<span>` por defecto, un `<p>` o un `<div>` con `as`, y cualquier elemento con `asChild`. Apto para servidor: sin hooks, sin `"use client"`.',
      props: {
        as: 'Elemento que se renderiza. Usa `asChild` para cualquier otro elemento.',
        size: 'Un paso de la escala tipográfica (`--nt-text-<size>`), con la altura de línea correspondiente. Se hereda si no se define.',
        weight: 'Peso de fuente de los tokens de peso. Se hereda si no se define.',
        tone: 'Color de los tokens semánticos de texto (`--nt-text`, `--nt-text-muted`, `--nt-<tone>-text`…). Se hereda si no se define.',
        truncate:
          'Mantiene el texto en una línea, con puntos suspensivos. Convierte un `<span>` en línea en un bloque.',
        lineClamp: 'Limita el texto a este número de líneas, con puntos suspensivos. Tiene prioridad sobre `truncate`.',
        asChild: 'Renderiza el único elemento hijo (`<label>`, `<strong>`, `<li>`, un Link…) con los estilos de texto.',
      },
      dataAttributes: {
        'data-size': 'Tamaño, si está definido.',
        'data-weight': 'Peso, si está definido.',
        'data-tone': 'Tono, si está definido.',
        'data-truncate': {
          values: 'presente si está truncado',
          description: 'El truncado en una línea está activado.',
        },
        'data-line-clamp': { values: 'presente si está limitado', description: 'El límite de líneas está activado.' },
      },
    },
  },
  examples: [{ title: 'Tamaños, pesos y tonos' }, { title: 'Truncar y limitar' }, { title: 'Otro elemento' }],
  accessibility: {
    keyboard: [],
    notes: [
      'Texto plano: sin rol y sin foco. Elige el elemento por su significado (`as="p"` para un párrafo, `asChild` con `<strong>` para la importancia); el tamaño nunca lo implica.',
      'Cada tono usa un token semántico de texto con un contraste de 4,5:1 comprobado sobre las superficies de la página en cada tema y modo.',
      'Un tono nunca transmite significado por sí solo: escribe «El pago ha fallado», no solo texto en rojo.',
      'El texto truncado o limitado sigue entero en el DOM, así que los lectores de pantalla lo leen completo. Quien lo ve pierde el final: ofrece el texto completo de otra forma (un `title`, un tooltip, una vista de detalle) cuando importe.',
      'Los tamaños vienen de la escala tipográfica basada en rem, así que el texto sigue el tamaño de fuente y el zoom del navegador.',
      'Modo de colores forzados: el color de texto del sistema sustituye a todos los tonos.',
    ],
  },
  tokens: {
    '--nt-typography-font-size': 'Tamaño de fuente (por defecto `1em`: hereda).',
    '--nt-typography-line-height': 'Altura de línea, definida con `size`.',
    '--nt-typography-font-weight': 'Peso de fuente, definido con `weight`.',
    '--nt-typography-color': 'Color del texto (por defecto `currentColor`: hereda).',
    '--nt-typography-line-clamp': 'Número de líneas que conserva `lineClamp`.',
  },
};
