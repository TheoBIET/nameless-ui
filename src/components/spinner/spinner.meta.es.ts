import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Pequeño anillo giratorio para una espera corta de duración desconocida, con una etiqueta para las tecnologías de asistencia. Toma el color del texto. Tres tamaños.',
  whenToUse: [
    'Una espera corta dentro o junto a un control, una tarjeta o una línea de texto.',
    'Acompáñalo de texto visible («Guardando…») cuando haya sitio; la etiqueta es entonces `null`.',
  ],
  whenNotToUse: [
    'Un botón pendiente: usa `Button loading`, que conserva el ancho y el nombre accesible.',
    'Una tarea cuyo progreso puedes medir, o que ocupa toda una región: usa Progress.',
    'Contenido cuya forma conoces: usa un Skeleton.',
  ],
  parts: {
    Spinner: {
      description:
        'Un span con `role="status"` que contiene el anillo y la etiqueta oculta visualmente. Acepta las props nativas de `<span>`. Apto para servidor: sin hooks, sin `"use client"`.',
      props: {
        label:
          'Lo que se está cargando, leído por las tecnologías de asistencia y oculto a la vista. `null` hace que el spinner sea decorativo (`aria-hidden`, sin rol).',
        size: 'Diámetro y grosor del anillo.',
      },
      dataAttributes: {
        'data-size': 'Tamaño actual.',
      },
    },
  },
  examples: [{ title: 'Con etiqueta' }, { title: 'Junto a texto visible' }, { title: 'Con color' }],
  accessibility: {
    keyboard: [],
    notes: [
      'Una región `role="status"` (región live polite) cuyo único texto es la etiqueta oculta visualmente: los lectores de pantalla pueden encontrarla, y la mayoría la anuncian cuando aparece.',
      'El anillo es `aria-hidden`. Con `label={null}` todo el spinner es decorativo, para cuando un texto visible ya dice lo que está pasando.',
      'No recibe el foco. Define `aria-busy="true"` en la región que se está cargando y anuncia el resultado cuando llegue.',
      'Movimiento reducido: el anillo sigue girando, pero despacio (2,4 s por vuelta), para que la espera siga visible sin movimiento rápido.',
      'Modo de colores forzados: el arco se dibuja en CanvasText sobre una pista GrayText.',
    ],
  },
  tokens: {
    '--nt-spinner-size': 'Diámetro (definido por size).',
    '--nt-spinner-thickness': 'Grosor del anillo.',
    '--nt-spinner-color': 'Color del arco (por defecto, el color del texto).',
    '--nt-spinner-track': 'Color de la pista (por defecto, el color del texto al 20%).',
    '--nt-spinner-duration': 'Duración de una vuelta.',
  },
};
