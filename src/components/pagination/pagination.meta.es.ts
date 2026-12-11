import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Enlaces entre las páginas de una lista larga: anterior, siguiente, números, puntos suspensivos. Apto para servidor, cualquier enlace (`asChild`); `getPaginationRange` elige las páginas.',
  whenToUse: [
    'Resultados, tablas o archivos divididos en páginas numeradas, a las que se salta directamente o que se comparten por URL.',
  ],
  whenNotToUse: [
    'Un feed que se lee de arriba abajo: carga más contenido bajo demanda.',
    'Los pasos de un proceso: usa un Stepper.',
  ],
  parts: {
    Pagination: {
      description: 'El landmark. Acepta las props nativas de `<nav>`. Apto para servidor.',
      props: {
        'aria-label': 'Nombre del landmark. Tradúcelo; ponle nombre a cada uno cuando una página tenga dos.',
        size: 'Altura y tamaño de fuente de los enlaces.',
      },
      dataAttributes: {
        'data-size': 'Tamaño actual.',
      },
    },
    PaginationList: {
      description: 'La lista. Pasa a varias líneas en pantallas estrechas.',
    },
    PaginationItem: {
      description: 'Una entrada: un enlace o unos puntos suspensivos.',
    },
    PaginationLink: {
      description: 'Un enlace a una página. Acepta las props nativas de `<a>`.',
      props: {
        current: 'La página en pantalla: define `aria-current="page"`.',
        disabled:
          'Sin destino: quita `href`, define `aria-disabled` y sale del orden de tabulación. Con `asChild`, omite `href`.',
        asChild: 'Renderiza el único elemento hijo (el enlace de tu router).',
      },
      dataAttributes: {
        'data-current': { values: 'presente', description: 'La página en pantalla.' },
        'data-disabled': { values: 'presente', description: 'Sin destino.' },
      },
    },
    PaginationPrevious: {
      description: 'Un `PaginationLink` con una flecha hacia atrás y una etiqueta. `disabled` en la primera página.',
      props: {
        children: 'Etiqueta visible, que también sirve de nombre.',
        asChild: 'Tu enlace lleva la etiqueta; la flecha se inserta dentro.',
      },
      dataAttributes: {
        'data-step': 'Marca el enlace anterior.',
      },
    },
    PaginationNext: {
      description: 'Un `PaginationLink` con una etiqueta y una flecha hacia delante. `disabled` en la última página.',
      props: {
        children: 'Etiqueta visible, que también sirve de nombre.',
        asChild: 'Tu enlace lleva la etiqueta; la flecha se inserta dentro.',
      },
      dataAttributes: {
        'data-step': 'Marca el enlace siguiente.',
      },
    },
    PaginationEllipsis: {
      description: 'Páginas omitidas: puntos con una etiqueta oculta visualmente.',
      props: {
        label: 'Se lee en lugar de los puntos. Tradúcelo.',
      },
    },
  },
  examples: [
    {
      title: 'Páginas calculadas',
      description:
        '`getPaginationRange` devuelve las páginas y los puntos suspensivos, en una lista de longitud estable.',
    },
  ],
  accessibility: {
    keyboard: ['Se mueve entre los enlaces.', 'Sigue el enlace que tiene el foco.'],
    notes: [
      'Un landmark `<nav>` (traduce `aria-label`). La página actual tiene `aria-current="page"` y conserva su `href`.',
      'Un enlace deshabilitado no tiene `href`, lleva `role="link"` y `aria-disabled="true"`, y sale del orden de tabulación.',
      'Anterior y siguiente conservan una etiqueta visible como nombre; las flechas están ocultas y se invierten en los diseños de derecha a izquierda.',
      'Un número solo se lee como «1, enlace»: añade `aria-label="Page 1"`. De los puntos suspensivos se lee su `label`.',
      'La página actual se distingue por el borde y el fondo, no solo por el color. Colores forzados: `LinkText`, `CanvasText`, `GrayText`.',
    ],
  },
  tokens: {
    '--nt-pagination-height': 'Altura y ancho mínimo de un enlace (definidos por `size`).',
    '--nt-pagination-padding-x': 'Relleno horizontal de un enlace (definido por `size`).',
    '--nt-pagination-gap': 'Espacio entre los enlaces.',
    '--nt-pagination-radius': 'Radio de las esquinas de un enlace.',
    '--nt-pagination-font-size': 'Tamaño del texto (definido por `size`).',
    '--nt-pagination-font-weight': 'Peso del texto.',
    '--nt-pagination-icon-size': 'Tamaño de las flechas y de los puntos.',
    '--nt-pagination-color': 'Color de un enlace en reposo.',
    '--nt-pagination-bg-hover': 'Fondo de un enlace al pasar el cursor.',
    '--nt-pagination-current-bg': 'Fondo de la página actual.',
    '--nt-pagination-current-color': 'Color del texto de la página actual.',
    '--nt-pagination-current-border': 'Color del borde de la página actual.',
  },
};
