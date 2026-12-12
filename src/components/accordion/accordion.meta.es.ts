import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Secciones apiladas, cada una mostrada y ocultada por su encabezado. Un solo elemento abierto a la vez o varios, divided o enclosed, dos tamaños, una altura animada y un contenido cerrado que la búsqueda en la página aún abre.',
  whenToUse: [
    'Contenido largo que se recorre por sus encabezados y se abre en parte: unas preguntas frecuentes, los detalles de un producto, ajustes agrupados.',
    'Usa `type="multiple"` cuando se comparan elementos o se abren varios seguidos.',
  ],
  whenNotToUse: [
    'Contenido que la mayoría de los lectores necesita: muéstralo. Un elemento cerrado pasa fácilmente desapercibido.',
    'Cambiar entre vistas de un mismo contexto: usa `Tabs`.',
    'Una sola sección que mostrar y ocultar, sin encabezado: usa la primitiva sin estilos `CollapsiblePrimitive`.',
  ],
  parts: {
    Accordion: {
      description: 'Raíz. Guarda los elementos abiertos y el estilo que comparten todas las partes.',
      props: {
        type: '`single`: abrir un elemento cierra el que estaba abierto. `multiple`: cada elemento se abre y se cierra por su cuenta.',
        value: "Elemento abierto (controlado), `''` para ninguno; un array de elementos con `multiple`.",
        defaultValue: 'Elemento abierto al inicio (no controlado); un array de elementos con `multiple`.',
        onValueChange: 'Se llama con el elemento abierto, o con el array de elementos abiertos con `multiple`.',
        collapsible:
          'Solo `single`: el elemento abierto se puede cerrar. Con `false`, un elemento sigue abierto hasta que se abre otro.',
        disabled: 'Desactiva todos los elementos.',
        variant: 'Líneas finas entre los elementos, o las mismas dentro de una sola superficie con borde.',
        size: 'Altura de los encabezados, relleno y tamaño de letra.',
        headingLevel:
          'Nivel de los encabezados de los elementos en el esquema de la página: uno más que el encabezado situado sobre el acordeón.',
        asChild: 'Renderiza el único hijo en su lugar.',
      },
      dataAttributes: {
        'data-variant': 'Variante actual.',
        'data-size': 'Tamaño actual.',
        'data-disabled': { values: 'presente si está desactivado', description: 'Estado desactivado.' },
      },
    },
    AccordionItem: {
      description: 'Una sección: un disparador y su contenido.',
      props: {
        value: 'Identifica el elemento. Único, no vacío.',
        disabled: 'El elemento ya no se puede abrir ni cerrar.',
        asChild: 'Renderiza el único hijo en su lugar.',
      },
      dataAttributes: {
        'data-state': 'Si el elemento está abierto.',
        'data-disabled': { values: 'presente si está desactivado', description: 'Estado desactivado.' },
      },
    },
    AccordionTrigger: {
      description:
        'El encabezado del elemento y su botón, con un chevron. `ref`, `className` y todas las props nativas llegan al botón; `aria-expanded` y `aria-controls` se gestionan solos. Pon las demás acciones en el contenido, no en el disparador.',
      props: { asChild: 'Renderiza el único hijo en su lugar.' },
      dataAttributes: {
        'data-state': 'Si el elemento está abierto.',
        'data-disabled': { values: 'presente si está desactivado', description: 'Estado desactivado.' },
      },
    },
    AccordionContent: {
      description:
        'El contenido, nombrado por su disparador. Los hijos siguen en la página al cerrarse, con `hidden="until-found"` donde el navegador lo admite. `className` y `style` van al elemento exterior animado.',
      props: {
        unmountOnClose:
          'Desmonta los hijos al cerrarse: para contenido costoso. Pierden su estado y la búsqueda en la página ya no los encuentra.',
      },
      dataAttributes: {
        'data-state': 'Si el elemento está abierto.',
        'data-instant': {
          values: 'presente sin animación',
          description: 'El primer renderizado, o un elemento abierto por la búsqueda en la página: sin animación.',
        },
        'data-disabled': { values: 'presente si está desactivado', description: 'Estado desactivado.' },
      },
    },
  },
  examples: [
    { title: 'Básico' },
    { title: 'Varios elementos abiertos, enclosed' },
    {
      title: 'Controlado, un elemento siempre abierto',
      description: 'El disparador del elemento abierto se anuncia como no disponible.',
    },
  ],
  accessibility: {
    keyboard: [
      'Recorre los disparadores y el contenido de los elementos abiertos.',
      'Abre o cierra el elemento que tiene el foco.',
      'Disparador siguiente / anterior, en bucle.',
      'Primer / último disparador.',
    ],
    notes: [
      'Cada disparador es un `button` solo dentro de un encabezado: quienes usan lectores de pantalla saltan de un elemento a otro por los encabezados. Ajusta `headingLevel` al esquema de la página.',
      'El contenido abierto es un landmark `region` nombrado por su disparador en un acordeón `single`, y un `group` con `multiple`, donde muchos landmarks serían ruido. Pasa `role="region"` para cambiarlo.',
      'Los elementos cerrados siguen en la página: donde el navegador admite `hidden="until-found"`, la búsqueda en la página y los enlaces a un fragmento abren el elemento al que llegan.',
      'Un campo `required` en un elemento cerrado bloquea su formulario sin mensaje visible: abre el elemento cuando falle la validación.',
      'Con `collapsible={false}`, el disparador abierto tiene `aria-disabled` y sigue pudiendo recibir el foco; las flechas saltan los elementos desactivados.',
      'La altura y la opacidad se animan con los tokens de movimiento: nada se mueve con `prefers-reduced-motion`.',
      'El renderizado en el servidor incluye el contenido de cada elemento, oculto en los cerrados.',
    ],
  },
  tokens: {
    '--nt-accordion-bg': 'Fondo.',
    '--nt-accordion-border-color': 'Color de las líneas y del borde.',
    '--nt-accordion-border-width': 'Grosor de las líneas y del borde.',
    '--nt-accordion-radius': 'Radio de las esquinas (enclosed).',
    '--nt-accordion-padding-x': 'Relleno horizontal de los disparadores y del contenido.',
    '--nt-accordion-trigger-height': 'Altura mínima del disparador.',
    '--nt-accordion-trigger-padding-y': 'Relleno vertical del disparador.',
    '--nt-accordion-trigger-gap': 'Espacio entre un icono, la etiqueta y el chevron.',
    '--nt-accordion-trigger-bg-hover': 'Fondo del disparador al pasar el puntero.',
    '--nt-accordion-trigger-fg': 'Color del texto del disparador.',
    '--nt-accordion-font-size': 'Tamaño del texto de los disparadores y del contenido.',
    '--nt-accordion-font-weight': 'Grosor del texto del disparador.',
    '--nt-accordion-chevron-color': 'Color del chevron.',
    '--nt-accordion-content-fg': 'Color del texto del contenido.',
    '--nt-accordion-content-padding-y': 'Relleno vertical del contenido: arriba y luego abajo.',
    '--nt-accordion-open-duration': 'Duración de la apertura (0 con movimiento reducido).',
    '--nt-accordion-close-duration': 'Duración del cierre (0 con movimiento reducido).',
  },
};
