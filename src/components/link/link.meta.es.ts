import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un enlace de texto en un `<a>` nativo, o en el de tu router con `asChild`. Subrayado por defecto, tres tonos y un modo `external` que abre una pestaña nueva y lo avisa.',
  whenToUse: [
    'Navegar a otra página o a otro lugar: en el texto corrido, una lista, un pie de página, una celda de tabla.',
    'Enrutamiento en el cliente: `<Link asChild><RouterLink to="/">…</RouterLink></Link>` conserva el comportamiento del router con estos estilos.',
    'Un enlace que abre otro sitio en una pestaña nueva: `external` añade el icono y el texto oculto «(opens in a new tab)».',
  ],
  whenNotToUse: [
    'Una acción que no navega (guardar, abrir un diálogo): usa un Button, con `variant="link"` para el mismo aspecto.',
    'Una llamada a la acción destacada que navega: usa `<Button asChild><a href>…</a></Button>`.',
  ],
  parts: {
    Link: {
      description:
        'El enlace. Acepta las props nativas de `<a>` (`href`, `target`, `rel`, `aria-current`…). Apto para servidor: sin hooks, sin `"use client"`.',
      props: {
        tone: 'Color. `inherit` toma el color del texto que lo rodea.',
        underline:
          '`always` mantiene los enlaces del texto corrido reconocibles sin depender del color. `hover` es para listas de navegación, donde el contexto deja claro que son enlaces.',
        external:
          'Abre en una pestaña nueva: `target="_blank"` y `rel="noopener noreferrer"` salvo que los indiques, un icono de flecha y `externalLabel` en el nombre accesible.',
        externalLabel: 'Texto oculto visualmente que se añade al nombre accesible de un enlace `external`. Tradúcelo.',
        asChild:
          'Renderiza el único hijo (un enlace del router) con los estilos del enlace; la indicación de enlace externo y el icono van dentro.',
      },
      dataAttributes: {
        'data-tone': 'Tono actual.',
        'data-underline': 'Modo de subrayado.',
        'data-external': { values: 'presente si es externo', description: 'El enlace se abre en una pestaña nueva.' },
      },
    },
  },
  examples: [{ title: 'En texto corrido' }, { title: 'Externo' }, { title: 'Con un enlace del router' }],
  accessibility: {
    keyboard: ['Sigue el enlace (comportamiento nativo de `<a href>`).'],
    notes: [
      'Un `<a href>` nativo: recibe el foco, se anuncia como enlace, se abre con Enter y aparece en la lista de enlaces del lector de pantalla. Sin `href` no es un enlace: indica siempre uno.',
      'Subrayado por defecto, para que los enlaces del texto corrido no se distingan solo por el color (WCAG 1.4.1). Reserva `underline="hover"` para la navegación, donde el contexto hace evidentes los enlaces.',
      '`external` añade texto oculto visualmente al nombre accesible («Source on GitHub (opens in a new tab)») y un icono decorativo (`aria-hidden`), para que un cambio de contexto nunca sorprenda (WCAG 3.2.5).',
      'Marca la página actual en una navegación con `aria-current="page"`; el atributo se transmite.',
      'El anillo de foco usa los tokens compartidos del anillo de foco.',
      'Modo de colores forzados: el color de enlace del sistema (`LinkText`) y un subrayado continuo.',
    ],
  },
  tokens: {
    '--nt-link-color': 'Color del texto (definido por `tone`).',
    '--nt-link-color-hover': 'Color del texto al pasar el cursor (el mismo por defecto).',
    '--nt-link-underline-color': 'Color del subrayado en reposo (un `currentColor` atenuado).',
    '--nt-link-underline-color-hover': 'Color del subrayado al pasar el cursor (`currentColor` por defecto).',
    '--nt-link-underline-thickness': 'Grosor del subrayado.',
    '--nt-link-underline-offset': 'Distancia entre el texto y el subrayado.',
    '--nt-link-icon-size': 'Tamaño del icono de enlace externo.',
    '--nt-link-icon-gap': 'Espacio entre la última palabra y el icono de enlace externo.',
    '--nt-link-radius': 'Radio de las esquinas del anillo de foco.',
  },
};
