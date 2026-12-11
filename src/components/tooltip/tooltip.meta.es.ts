import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Una breve descripción en texto de un control, que se muestra al pasar el cursor tras una espera y al instante con el foco del teclado. Esperas compartidas entre tooltips, contenido sobre el que se puede pasar el cursor con un área de tolerancia y animación desde su lado.',
  whenToUse: [
    'Nombrar la acción de un botón con solo un icono, además de su etiqueta accesible.',
    'Un atajo de teclado o una pista breve sobre un control.',
  ],
  whenNotToUse: [
    'Información esencial o cualquier cosa interactiva (enlaces, botones): usa un Popover. Los tooltips nunca reciben el foco y en pantallas táctiles no se ven nunca.',
    'El único nombre de un botón de icono: dale al botón su propio `aria-label`; el tooltip es una descripción.',
    'Mensajes de validación: muéstralos junto al campo.',
  ],
  parts: {
    Tooltip: {
      description: 'Atajo: envuelve un único elemento activador. Acepta todas las props de `TooltipContent`.',
      props: {
        content: 'Lo que dice el tooltip. Si está vacío, solo se renderiza el activador.',
        children: 'El activador: un único elemento que pueda recibir el foco.',
        arrow: 'Muestra la flecha.',
        open: 'Estado de apertura (controlado).',
        defaultOpen: 'Estado de apertura inicial (no controlado).',
        onOpenChange: 'Se llama cuando cambia el estado de apertura.',
        delayDuration: 'Sustituye la espera al pasar el cursor del provider, en ms.',
        disableHoverableContent: 'Se cierra en cuanto el puntero sale del activador.',
        side: 'Lado preferido; cambia al lado opuesto si no hay sitio.',
        align: 'Alineación en ese lado.',
        sideOffset: 'Distancia al activador, en px.',
        alignOffset: 'Desplazamiento a lo largo del eje de alineación, en px.',
        avoidCollisions: 'Cambia de lado y se desplaza para seguir a la vista.',
        collisionPadding: 'Margen que se mantiene respecto al límite, en px.',
        collisionBoundary: 'Límite distinto del viewport.',
        'aria-label': 'Se anuncia en lugar del contenido visible (por ejemplo, «Command S» para un glifo ⌘S).',
        container:
          'Destino del portal (por defecto `document.body`). Colócalo dentro de un ámbito con tema para heredar ese tema.',
      },
    },
    TooltipProvider: {
      description: 'Comparte las esperas entre tooltips. Opcional; envuelve la aplicación una vez para ajustarlas.',
      props: {
        delayDuration: 'Tiempo con el cursor encima antes de abrir, en ms.',
        skipDelayDuration: 'Tras cerrarse uno, cuánto tiempo se abre el siguiente sin espera, en ms.',
        disableHoverableContent: 'Se cierra en cuanto el puntero sale de un activador.',
      },
    },
    TooltipRoot: {
      description:
        'Raíz compuesta: `open` / `defaultOpen` / `onOpenChange`, `delayDuration`, `disableHoverableContent`.',
      props: {
        open: 'Estado de apertura (controlado).',
        defaultOpen: 'Estado de apertura inicial.',
        onOpenChange: 'Se llama cuando cambia el estado de apertura.',
        delayDuration: 'Sustituye la espera del provider.',
        disableHoverableContent: 'Sustituye el valor del provider.',
      },
    },
    TooltipTrigger: {
      description:
        'Recibe un `aria-describedby` que apunta al contenido solo mientras está abierto. Usa `asChild` con tu control.',
      props: { asChild: 'Renderiza en su lugar el único hijo.' },
      dataAttributes: { 'data-state': 'Estado de apertura.' },
    },
    TooltipContent: {
      description: 'La burbuja, renderizada en un portal y posicionada. Usa `--nt-z-tooltip`.',
      props: {
        side: 'Lado preferido; cambia al lado opuesto si no hay sitio.',
        align: 'Alineación en ese lado.',
        sideOffset: 'Distancia al activador, en px.',
        alignOffset: 'Desplazamiento a lo largo del eje de alineación, en px.',
        avoidCollisions: 'Cambia de lado y se desplaza para seguir a la vista.',
        collisionPadding: 'Margen que se mantiene respecto al límite, en px.',
        collisionBoundary: 'Límite distinto del viewport.',
        'aria-label': 'Se anuncia en lugar del contenido visible (por ejemplo, «Command S» para un glifo ⌘S).',
        container:
          'Destino del portal (por defecto `document.body`). Colócalo dentro de un ámbito con tema para heredar ese tema.',
        forceMount: 'Sigue montado mientras está cerrado.',
        onEscapeKeyDown: '`preventDefault()` lo mantiene abierto.',
        onPointerDownOutside: '`preventDefault()` lo mantiene abierto.',
      },
      dataAttributes: {
        'data-state': 'Solo `delayed-open` tiene animación de entrada; `closed` tiene animación de salida.',
        'data-side': 'Lado en el que se ha colocado (tras cambiar de lado).',
        'data-align': 'Alineación aplicada.',
      },
    },
    TooltipArrow: {
      description: 'Flecha que apunta al activador, rellena con el fondo del tooltip. Decorativa.',
      props: {
        width: 'Ancho en px.',
        height: 'Alto en px.',
      },
    },
  },
  examples: [
    { title: 'Uso básico' },
    { title: 'Atajo con un texto accesible' },
    {
      title: 'Esperas compartidas',
      description: 'Con un tooltip ya abierto, el siguiente activador muestra el suyo sin esperar.',
    },
    { title: 'Compuesto' },
  ],
  accessibility: {
    keyboard: [
      'Dar el foco al activador abre el tooltip al instante; salir de él lo cierra.',
      'Cierra el tooltip; el foco se queda en el activador.',
    ],
    notes: [
      'El contenido tiene `role="tooltip"`; el activador lo referencia con `aria-describedby` solo mientras está abierto.',
      'El tooltip es una descripción, nunca el nombre: los activadores con solo un icono siguen necesitando `aria-label`.',
      'Al pasar el cursor se abre tras `delayDuration` (600 ms); con el foco del teclado se abre al instante; al tocar no se abre nunca.',
      'El puntero puede pasar del activador al contenido (WCAG 1.4.13, contenido sobre el que se puede pasar el cursor) a través de un área de tolerancia.',
      'Se cierra con Escape (descartable), al perder el foco, al hacer clic o pulsar con el puntero en el activador, y cuando el activador sale de la vista al desplazarse.',
      'No recibe el foco y nunca es interactivo: no pongas enlaces ni botones dentro.',
      'Las animaciones de entrada / salida usan los tokens de movimiento y se eliminan con movimiento reducido; el modo de colores forzados añade un borde.',
    ],
  },
  tokens: {
    '--nt-tooltip-bg': 'Fondo (y relleno de la flecha).',
    '--nt-tooltip-fg': 'Color del texto.',
    '--nt-tooltip-radius': 'Radio de las esquinas.',
    '--nt-tooltip-padding-y': 'Relleno vertical.',
    '--nt-tooltip-padding-x': 'Relleno horizontal.',
    '--nt-tooltip-font-size': 'Tamaño del texto.',
    '--nt-tooltip-font-weight': 'Peso del texto.',
    '--nt-tooltip-max-width': 'Ancho máximo antes de saltar de línea (limitado por el viewport).',
    '--nt-tooltip-shadow': 'Elevación.',
    '--nt-tooltip-z-index': 'Orden de apilamiento (`--nt-z-tooltip`).',
    '--nt-tooltip-enter-duration': 'Duración de la animación de entrada.',
    '--nt-tooltip-exit-duration': 'Duración de la animación de salida.',
    '--nt-tooltip-slide': 'Distancia recorrida por la animación de entrada.',
  },
};
