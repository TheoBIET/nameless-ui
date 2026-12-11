import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un encabezado de sección con el nivel (`<h1>`…`<h6>`) y el tamaño visual por separado, para que el esquema del documento sea correcto pida lo que pida el diseño.',
  whenToUse: [
    'Titular una página, una sección, una tarjeta o el cuerpo de un diálogo: cada encabezado entra en el esquema por el que navegan los usuarios de lectores de pantalla.',
    'Un diseño que pide un `<h2>` pequeño o un `<h4>` grande: mantén el nivel que marca la estructura y elige el `size`.',
  ],
  whenNotToUse: [
    'Texto grande que no abre una sección (un precio, una estadística, una cita): usa Text con un `size`.',
    'El título de un Dialog: usa `DialogTitle` (da nombre al diálogo), o envuélvelo con `<Heading asChild>` para los estilos.',
  ],
  parts: {
    Heading: {
      description:
        'El encabezado. Renderiza `<h{level}>`, o el único hijo con `asChild`. Acepta las props nativas de los encabezados. Apto para servidor: sin hooks, sin `"use client"`.',
      props: {
        level: 'Rango en el esquema del documento. Un valor fuera de 1-6 vuelve a 2.',
        size: 'Tamaño visual en la escala tipográfica. Por defecto según el nivel: 1 `4xl`, 2 `3xl`, 3 `2xl`, 4 `xl`, 5 `lg`, 6 `md`.',
        weight: 'Peso de la fuente. Por defecto, el peso de los encabezados del tema (`--nt-font-weight-heading`).',
        tone: 'Color de los tokens semánticos de texto. Se hereda si no se define.',
        truncate: 'Mantiene una sola línea con puntos suspensivos.',
        lineClamp: 'Limita el texto a este número de líneas con puntos suspensivos. Tiene prioridad sobre `truncate`.',
        asChild:
          'Renderiza el único hijo con los estilos del encabezado. El hijo define la semántica; `level` solo elige el tamaño por defecto.',
      },
      dataAttributes: {
        'data-level': 'Nivel.',
        'data-size': 'Tamaño resuelto.',
        'data-weight': 'Peso, si se define.',
        'data-tone': 'Tono, si se define.',
        'data-truncate': { values: 'presente si se trunca', description: 'El truncado en una línea está activo.' },
        'data-line-clamp': { values: 'presente si se limita', description: 'La limitación de líneas está activa.' },
      },
    },
  },
  examples: [
    { title: 'Nivel y tamaño por separado' },
    { title: 'Título de tarjeta, limitado' },
    { title: 'Estilos en otro encabezado' },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Renderiza un `<h1>`…`<h6>` nativo: los lectores de pantalla lo listan y saltan entre encabezados por nivel.',
      'Elige `level` según la estructura (un solo `<h1>` por página, sin saltar niveles) y `size` según el diseño: el tamaño nunca cambia el nivel.',
      'Con `asChild`, el elemento hijo aporta la semántica; `level` entonces solo define el tamaño por defecto.',
      'Cada tono usa un token semántico de texto con un contraste de 4,5:1 comprobado sobre las superficies de la página en cada tema y modo.',
      'Los encabezados truncados o limitados siguen completos en el DOM y en el esquema.',
      '`text-wrap: balance` equilibra las líneas de un encabezado que ocupa varias líneas; los tamaños en rem siguen el tamaño de fuente y el zoom del navegador.',
    ],
  },
  tokens: {
    '--nt-heading-font-family': 'Familia tipográfica (por defecto, la familia display).',
    '--nt-heading-font-size': 'Tamaño de fuente, definido con `size`.',
    '--nt-heading-font-weight': 'Peso de la fuente (por defecto, el peso de los encabezados del tema).',
    '--nt-heading-line-height': 'Altura de línea, definida con `size`.',
    '--nt-heading-color': 'Color del texto (por defecto `currentColor`: se hereda).',
    '--nt-heading-line-clamp': 'Número de líneas que conserva `lineClamp`.',
  },
};
