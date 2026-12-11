import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Contenido rico e interactivo en un panel flotante anclado a un activador. No modal por defecto, modal si se pide; el foco entra y vuelve, y Escape y los clics fuera lo cierran.',
  whenToUse: [
    'Formularios pequeños, filtros, ajustes o detalles relacionados con un control, con los que el usuario puede interactuar.',
    'Contenido demasiado rico para un tooltip: enlaces, botones, campos.',
  ],
  whenNotToUse: [
    'Una simple pista de texto: usa un Tooltip.',
    'Una lista de acciones u opciones: usa un Menu o un Select (navegación con flechas, búsqueda al escribir).',
    'Una tarea que hay que completar antes que nada: usa un Dialog.',
  ],
  parts: {
    Popover: {
      description: 'Raíz. Guarda el estado de apertura; no renderiza ningún elemento.',
      props: {
        open: 'Estado de apertura (controlado).',
        defaultOpen: 'Estado de apertura inicial (no controlado).',
        onOpenChange: 'Se llama cuando cambia el estado de apertura.',
        modal:
          'Atrapa el foco, oculta el resto de la página a las tecnologías de asistencia, bloquea los eventos de puntero externos y bloquea el desplazamiento.',
      },
    },
    PopoverTrigger: {
      description: 'Abre o cierra el popover. Sin estilos: usa `asChild` con un `Button` o un `IconButton`.',
      props: { asChild: 'Renderiza en su lugar el único hijo.' },
      dataAttributes: { 'data-state': 'Estado de apertura.' },
    },
    PopoverAnchor: {
      description: 'Elemento opcional (o elemento virtual) respecto al que posicionarse en lugar del activador.',
      props: {
        virtualRef:
          'Se posiciona respecto a un rectángulo (por ejemplo, una selección de texto) en lugar de un elemento.',
        asChild: 'Renderiza en su lugar el único hijo.',
      },
    },
    PopoverContent: {
      description:
        'El panel, renderizado en un portal y posicionado. Usa los tokens de superficie, `--nt-shadow-popover`, `--nt-radius-surface`, `--nt-z-popover`, y nunca crece más allá del espacio disponible.',
      props: {
        side: 'Lado preferido; cambia al lado opuesto si no hay sitio.',
        align: 'Alineación en ese lado.',
        sideOffset: 'Distancia al ancla, en px.',
        alignOffset: 'Desplazamiento a lo largo del eje de alineación, en px.',
        avoidCollisions: 'Cambia de lado y se desplaza para seguir a la vista.',
        collisionPadding: 'Margen que se mantiene respecto al límite.',
        collisionBoundary: 'Límite distinto del viewport.',
        sticky: 'Comportamiento del desplazamiento.',
        hideWhenDetached: 'Se oculta cuando el ancla sale de la vista al desplazarse.',
        container:
          'Destino del portal (por defecto `document.body`). Colócalo dentro de un ámbito con tema para heredar ese tema.',
        forceMount: 'Sigue montado mientras está cerrado.',
        onOpenAutoFocus: 'Antes de que entre el foco; `preventDefault()` para dar el foco a otra cosa.',
        onCloseAutoFocus: 'Antes de que el foco vuelva al activador; `preventDefault()` para gestionarlo tú.',
        onEscapeKeyDown: '`preventDefault()` lo mantiene abierto.',
        onPointerDownOutside: '`preventDefault()` lo mantiene abierto.',
        onFocusOutside: '`preventDefault()` lo mantiene abierto.',
        onInteractOutside: 'Pulsación de puntero o foco fuera; `preventDefault()` lo mantiene abierto.',
      },
      dataAttributes: {
        'data-state': 'Controla las animaciones de entrada / salida.',
        'data-side': 'Lado en el que se ha colocado (tras cambiar de lado).',
        'data-align': 'Alineación aplicada.',
      },
    },
    PopoverClose: {
      description: 'Cierra el popover; el foco vuelve al activador. Sin estilos: usa `asChild` con un `Button`.',
      props: { asChild: 'Renderiza en su lugar el único hijo.' },
    },
    PopoverArrow: {
      description:
        'Flecha que apunta al ancla, rellena con el fondo del panel y contorneada con su borde. Decorativa (`aria-hidden`).',
      props: {
        width: 'Ancho en px.',
        height: 'Alto en px.',
      },
    },
  },
  examples: [
    { title: 'Uso básico' },
    { title: 'Modal', description: 'El foco queda atrapado y la página inerte hasta que el popover se cierra.' },
    { title: 'Controlado' },
  ],
  accessibility: {
    keyboard: [
      'En el activador: abre o cierra el popover.',
      'Recorre los elementos alcanzables con Tab del interior, en bucle.',
      'Cierra el popover y devuelve el foco al activador.',
    ],
    notes: [
      'El activador tiene `aria-haspopup="dialog"`, `aria-expanded`, y `aria-controls` mientras está abierto.',
      'El contenido es un `dialog`: dale nombre con `aria-label` o `aria-labelledby` (un encabezado interior).',
      'Al abrir, el foco pasa al primer elemento alcanzable con Tab (o al panel); al cerrar vuelve al activador, salvo que el usuario haya hecho clic en otro control de fuera.',
      'No modal: hacer clic fuera o mover el foco fuera lo cierra. Volver a hacer clic en el activador lo cierra.',
      'Modal: el foco queda atrapado, el resto de la página se oculta a las tecnologías de asistencia (`aria-hidden`), los eventos de puntero externos se bloquean y la página no se desplaza.',
      'Anillo `:focus-visible` visible cuando el propio panel tiene el foco; el modo de colores forzados conserva el borde.',
      'Las animaciones de entrada / salida usan los tokens de movimiento y se eliminan con movimiento reducido.',
    ],
  },
  tokens: {
    '--nt-popover-bg': 'Fondo (y relleno de la flecha).',
    '--nt-popover-fg': 'Color del texto.',
    '--nt-popover-border-color': 'Color del borde.',
    '--nt-popover-border-width': 'Grosor del borde.',
    '--nt-popover-radius': 'Radio de las esquinas (`--nt-radius-surface`).',
    '--nt-popover-shadow': 'Elevación (`--nt-shadow-popover`).',
    '--nt-popover-padding': 'Relleno interior.',
    '--nt-popover-width': 'Ancho (`auto` por defecto).',
    '--nt-popover-max-width': 'Ancho máximo, limitado por el espacio disponible.',
    '--nt-popover-z-index': 'Orden de apilamiento (`--nt-z-popover`).',
    '--nt-popover-enter-duration': 'Duración de la animación de entrada.',
    '--nt-popover-exit-duration': 'Duración de la animación de salida.',
    '--nt-popover-slide': 'Distancia recorrida por la animación de entrada.',
  },
};
