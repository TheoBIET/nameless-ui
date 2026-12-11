import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Secciones de contenido superpuestas que se muestran de una en una. Variantes underline, pills y enclosed, dos tamaños, un indicador activo animado, horizontal o vertical, activación automática o manual.',
  whenToUse: [
    'Cambiar entre vistas relacionadas de un mismo contexto (Visión general / Actividad / Ajustes) sin salir de la página.',
    'Usa `activationMode="manual"` cuando renderizar un panel sea costoso, para que recorrer las pestañas con las flechas no las cargue una a una.',
  ],
  whenNotToUse: [
    'Navegar entre páginas: usa enlaces dentro de un landmark de navegación; las pestañas no cambian la URL.',
    'Pasos sucesivos que el usuario debe completar en orden: usa un stepper.',
    'Contenido que el usuario necesita comparar lado a lado: muéstralo junto.',
  ],
  parts: {
    Tabs: {
      description: 'Raíz. Guarda el valor seleccionado y el estilo que comparten todas las partes.',
      props: {
        value: 'Pestaña seleccionada (controlado).',
        defaultValue: 'Pestaña seleccionada al inicio (no controlado).',
        onValueChange: 'Se llama cuando cambia la selección.',
        variant: 'Estilo de la lista y del indicador activo.',
        size: 'Altura, relleno y tamaño de fuente de las pestañas.',
        orientation: 'Disposición, y qué flechas mueven entre pestañas.',
        dir: 'Dirección de lectura; invierte Izquierda / Derecha. Se hereda de `DirectionProvider`.',
        activationMode: '`automatic` selecciona al recibir el foco; `manual` espera a Enter, Space o un clic.',
      },
      dataAttributes: {
        'data-variant': 'Variante actual.',
        'data-size': 'Tamaño actual.',
        'data-orientation': 'Orientación.',
      },
    },
    TabsList: {
      description:
        'Las pestañas y el indicador activo animado. Dale nombre con `aria-label` cuando ningún encabezado la nombre.',
      props: {
        loop: 'Las flechas vuelven de la última pestaña a la primera.',
        asChild: 'Renderiza en su lugar el único hijo.',
      },
      dataAttributes: {
        'data-indicator': {
          values: 'presente una vez medido',
          description: 'Se muestra el indicador deslizante.',
        },
      },
    },
    TabsTrigger: {
      description:
        'Una pestaña. `aria-selected` y `aria-controls` se gestionan solos. El atributo nativo `disabled` la hace no seleccionable y las flechas se la saltan.',
      props: {
        value: 'Valor del panel que muestra.',
        asChild: 'Renderiza en su lugar el único hijo.',
      },
      dataAttributes: {
        'data-state': 'Indica si la pestaña está seleccionada.',
        'data-disabled': { values: 'presente si está deshabilitado', description: 'Estado deshabilitado.' },
        'data-orientation': 'Orientación.',
      },
    },
    TabsContent: {
      description:
        'El panel de una pestaña, nombrado por ella y que puede recibir el foco (`tabIndex=0`). Los paneles inactivos se quedan en el DOM como un elemento `hidden` vacío.',
      props: {
        value: 'Valor de la pestaña que lo muestra.',
        forceMount:
          'Mantiene montados los hijos (ocultos) mientras está inactivo, por ejemplo, para conservar el estado de un formulario.',
        asChild: 'Renderiza en su lugar el único hijo.',
      },
      dataAttributes: {
        'data-state': 'Indica si el panel se muestra.',
        'data-orientation': 'Orientación.',
      },
    },
  },
  examples: [
    { title: 'Uso básico' },
    { title: 'Segmentado (enclosed, pequeño)' },
    {
      title: 'Controlado, activación manual',
      description: 'Las flechas solo mueven el foco; Enter o Space muestra el panel.',
    },
    { title: 'Vertical' },
  ],
  accessibility: {
    keyboard: [
      'Entra en la lista de pestañas sobre la pestaña seleccionada y luego pasa al panel activo.',
      'Horizontal: pestaña siguiente / anterior, en bucle (invertido en RTL). La selecciona en modo automático.',
      'Vertical: pestaña siguiente / anterior, en bucle.',
      'Primera / última pestaña.',
      'Selecciona la pestaña que tiene el foco (modo manual).',
    ],
    notes: [
      'Roles `tablist` > `tab` > `tabpanel`; `aria-selected`, `aria-controls`, `aria-labelledby` y `aria-orientation` se gestionan solos.',
      'Una sola parada de tabulación para toda la lista (roving tabindex); las pestañas deshabilitadas se saltan.',
      'Los paneles pueden recibir el foco, así quienes usan el teclado llegan a los paneles sin contenido interactivo.',
      'Da nombre a la lista con `aria-label` (o `aria-labelledby` hacia un encabezado) cuando varios grupos de pestañas comparten una página.',
      'El indicador es decorativo (`aria-hidden`); se desliza con los tokens de movimiento y salta directamente con movimiento reducido.',
      'El modo de colores forzados dibuja el indicador con `Highlight`.',
      'El renderizado en servidor genera el panel seleccionado y marca la pestaña activa antes de que cargue JavaScript.',
    ],
  },
  tokens: {
    '--nt-tabs-trigger-height': 'Altura mínima de una pestaña.',
    '--nt-tabs-trigger-padding-x': 'Relleno horizontal de una pestaña.',
    '--nt-tabs-trigger-gap': 'Espacio entre un icono y la etiqueta.',
    '--nt-tabs-trigger-radius': 'Radio de las esquinas de una pestaña (pills, enclosed).',
    '--nt-tabs-font-size': 'Tamaño de la etiqueta.',
    '--nt-tabs-font-weight': 'Peso de la etiqueta.',
    '--nt-tabs-list-gap': 'Espacio entre pestañas.',
    '--nt-tabs-list-padding': 'Relleno de la lista (pista enclosed).',
    '--nt-tabs-list-bg': 'Fondo de la lista (pista enclosed).',
    '--nt-tabs-list-radius': 'Radio de las esquinas de la lista.',
    '--nt-tabs-list-border-color': 'Línea base bajo la lista (underline).',
    '--nt-tabs-fg': 'Color de la etiqueta inactiva.',
    '--nt-tabs-fg-hover': 'Color de la etiqueta al pasar el cursor.',
    '--nt-tabs-fg-active': 'Color de la etiqueta activa.',
    '--nt-tabs-indicator-color': 'Color del indicador (barra, píldora o segmento elevado).',
    '--nt-tabs-indicator-thickness': 'Grosor de la barra de subrayado.',
    '--nt-tabs-indicator-radius': 'Radio de las esquinas del indicador.',
    '--nt-tabs-indicator-shadow': 'Elevación del indicador (enclosed).',
    '--nt-tabs-indicator-duration': 'Duración del deslizamiento (0 con movimiento reducido).',
    '--nt-tabs-indicator-easing': 'Curva de aceleración del deslizamiento.',
    '--nt-tabs-content-padding': 'Espacio entre la lista y el panel.',
  },
};
