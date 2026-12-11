import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Una pequeña píldora no interactiva para un estado, un recuento o una categoría. Tres variantes, seis tonos, dos tamaños.',
  whenToUse: [
    'Mostrar un estado («Activo», «Fallido»), una categoría, un recuento o una marca «Nuevo» junto a otro contenido.',
    'Combina el tono con una etiqueta con sentido: el color por sí solo nunca transmite el mensaje.',
  ],
  whenNotToUse: [
    'Cualquier cosa que se pueda pulsar o quitar: usa un Button o un componente chip/tag dedicado.',
    'Anunciar algo que acaba de ocurrir: usa una región live o una alerta.',
  ],
  parts: {
    Badge: {
      description: 'El badge. Acepta las props nativas de `<span>`. Apto para servidor: sin hooks, sin `"use client"`.',
      props: {
        variant: 'Peso visual.',
        tone: 'Intención del color.',
        size: 'Altura, relleno y tamaño de fuente.',
        dot: 'Punto de color al inicio, oculto a las tecnologías de asistencia.',
        asChild: 'Renderiza el único elemento hijo con los estilos del badge (el `dot` no se renderiza).',
      },
      dataAttributes: {
        'data-variant': 'Variante actual.',
        'data-tone': 'Tono actual.',
        'data-size': 'Tamaño actual.',
        'data-dot': { values: 'presente con un punto', description: 'Se renderiza un punto al inicio.' },
      },
    },
  },
  examples: [{ title: 'Estado' }, { title: 'Dentro de un título' }],
  accessibility: {
    keyboard: [],
    notes: [
      'Texto plano en un `<span>`: no recibe el foco, no tiene rol y se lee en el flujo del contenido que lo rodea.',
      'El color nunca es el único portador de significado: incluye siempre una etiqueta de texto (un punto o un color solos no bastan).',
      'El `dot` es decorativo y `aria-hidden`.',
      'El texto usa los tokens semánticos `*-foreground` / `*-text`, con el contraste comprobado en cada tema y modo.',
      'Un badge que cambia en tiempo de ejecución no se anuncia; envuélvelo en una región live si hace falta.',
      'Modo de colores forzados: el borde y el punto pasan a los colores del sistema.',
    ],
  },
  tokens: {
    '--nt-badge-height': 'Altura mínima.',
    '--nt-badge-padding-x': 'Relleno horizontal.',
    '--nt-badge-gap': 'Espacio entre el punto o el icono y la etiqueta.',
    '--nt-badge-radius': 'Radio de las esquinas (píldora por defecto).',
    '--nt-badge-font-size': 'Tamaño de la etiqueta.',
    '--nt-badge-font-weight': 'Peso de la etiqueta.',
    '--nt-badge-border-width': 'Grosor del borde (visible en outline).',
    '--nt-badge-dot-size': 'Diámetro del punto.',
    '--nt-badge-bg': 'Fondo resuelto (definido por la variante y el tono).',
    '--nt-badge-fg': 'Color del texto resuelto (definido por la variante y el tono).',
  },
};
