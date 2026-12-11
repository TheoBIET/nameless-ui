import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un marcador con la forma del contenido que se está cargando: un bloque, una línea de texto, un círculo o la caja exacta del contenido que envuelve. Oculto a las tecnologías de asistencia.',
  whenToUse: [
    'Contenido que se está cargando y cuya disposición conoces: una lista, una tarjeta, un perfil, una fila de tabla.',
    'Envuelve el componente real (`<Skeleton loading={isLoading}><Button>…</Button></Skeleton>`) para que el marcador tenga su tamaño exacto y nada salte al cargar.',
  ],
  whenNotToUse: [
    'Avisar de que algo se está cargando: el skeleton no dice nada. Añade `aria-busy` en la región, o un Spinner o un Progress con etiqueta.',
    'Una espera dentro de un control, o con una disposición desconocida: usa un Spinner.',
  ],
  parts: {
    Skeleton: {
      description:
        'Un marcador `<span>`, o su único elemento hijo si lo tiene. Acepta las props nativas de `<span>`. Apto para servidor: sin hooks, sin `"use client"`.',
      props: {
        loading: 'Muestra el skeleton. Con `false`, renderiza los hijos sin tocarlos, o nada si no los hay.',
        shape:
          'Forma sin hijos: un bloque a todo el ancho de 1rem de alto, una línea del tamaño de la fuente o un círculo de 2,5rem. Dale tamaño con `style` o con los tokens.',
      },
      dataAttributes: {
        'data-shape': 'Forma de un skeleton sin hijos.',
        'data-content': {
          values: 'presente cuando envuelve hijos',
          description: 'El skeleton toma el tamaño de sus hijos, que quedan ocultos e inertes.',
        },
      },
    },
  },
  examples: [
    { title: 'Formas' },
    {
      title: 'Envolviendo el contenido real',
      description:
        'El marcador toma el tamaño exacto del botón; al terminar la carga, el botón se renderiza sin cambios.',
    },
    { title: 'Texto en línea' },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Siempre `aria-hidden="true"`: un marcador no tiene nada que decir. El contenido envuelto también es `inert`, así que nada en él puede recibir el foco, pulsarse ni leerse.',
      'Comunica el estado de carga en otro sitio: `aria-busy="true"` en la región que se carga, o un Spinner o un Progress con etiqueta, y quítalo cuando llegue el contenido.',
      'Envolver el componente real mantiene estable la disposición: nada se desplaza cuando aparece el contenido (CLS).',
      'Movimiento reducido: el pulso se detiene; el skeleton se queda quieto.',
      'Modo de colores forzados: el marcador se rellena con GrayText para que su forma siga visible.',
    ],
  },
  tokens: {
    '--nt-skeleton-bg': 'Color del marcador.',
    '--nt-skeleton-radius': 'Radio de las esquinas (completo para `circle`).',
    '--nt-skeleton-width': 'Ancho de un skeleton suelto (100%, o el tamaño del círculo).',
    '--nt-skeleton-height': 'Altura de un skeleton suelto (1rem, 0,8em para texto).',
    '--nt-skeleton-circle-size': 'Diámetro de la forma `circle`.',
    '--nt-skeleton-duration': 'Duración de un pulso.',
  },
};
