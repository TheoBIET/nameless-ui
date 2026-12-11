import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'La ruta de páginas superiores que lleva hasta la actual. Apta para servidor e independiente del router (`asChild`).',
  whenToUse: [
    'Páginas profundas de una jerarquía (documentación, ajustes, un catálogo): muestra dónde está la página y permite volver hacia arriba.',
  ],
  whenNotToUse: [
    'Sitios planos, o el historial de navegación: una ruta de navegación sigue la jerarquía.',
    'Los pasos de un proceso: usa un Stepper.',
  ],
  parts: {
    Breadcrumb: {
      description: 'El landmark de navegación. Acepta las props nativas de `<nav>`. Apto para servidor.',
      props: {
        'aria-label': 'Nombre del landmark. Tradúcelo.',
      },
    },
    BreadcrumbList: {
      description: 'Los pasos, en orden. Pasa a varias líneas en pantallas estrechas.',
    },
    BreadcrumbItem: {
      description: 'Un paso: un enlace, la página o unos puntos suspensivos.',
    },
    BreadcrumbLink: {
      description: 'Un enlace a una página superior.',
      props: {
        asChild: 'Renderiza el único hijo (el enlace de tu router).',
      },
    },
    BreadcrumbPage: {
      description: 'La página actual: texto con `aria-current="page"`.',
      props: {
        asChild: 'Renderiza el único hijo, por ejemplo, un enlace.',
      },
    },
    BreadcrumbSeparator: {
      description: 'Entre dos pasos: un chevrón oculto.',
      props: {
        children: 'Sustituye el chevrón, por ejemplo, por `/`.',
      },
    },
    BreadcrumbEllipsis: {
      description: 'Pasos omitidos: puntos con una etiqueta oculta visualmente. Aún no es interactivo.',
      props: {
        label: 'Se lee en lugar de los puntos. Tradúcelo.',
      },
    },
  },
  examples: [{ title: 'Ruta' }, { title: 'Enlace del router y separador personalizado' }],
  accessibility: {
    keyboard: ['Pasa de un enlace de la ruta a otro.'],
    notes: [
      'Un landmark `<nav>` (traduce `aria-label`) alrededor de una lista ordenada. La página actual tiene `aria-current="page"`.',
      'Los separadores son `role="presentation"` y `aria-hidden`; los puntos suspensivos se leen con su `label`.',
      'Los enlaces y la página actual se distinguen por el color y el peso. Los nombres largos se truncan; el nombre completo sigue siendo accesible.',
      'El chevrón se invierte en RTL. Colores forzados: los enlaces en `LinkText`, el resto en `CanvasText`.',
    ],
  },
  tokens: {
    '--nt-breadcrumb-font-size': 'Tamaño del texto de la ruta.',
    '--nt-breadcrumb-gap': 'Espacio entre los pasos y los separadores.',
    '--nt-breadcrumb-color': 'Color de los enlaces.',
    '--nt-breadcrumb-color-hover': 'Color de un enlace al pasar el cursor y con el foco.',
    '--nt-breadcrumb-current-color': 'Color de la página actual.',
    '--nt-breadcrumb-current-weight': 'Peso de la página actual.',
    '--nt-breadcrumb-separator-color': 'Color de los separadores.',
    '--nt-breadcrumb-icon-size': 'Tamaño del chevrón, los puntos y los iconos dentro de los enlaces.',
    '--nt-breadcrumb-item-max-width': 'Ancho máximo de un paso antes de truncarse (100%: el ancho de la ruta).',
    '--nt-breadcrumb-radius': 'Radio de las esquinas del anillo de foco alrededor de un enlace.',
  },
};
