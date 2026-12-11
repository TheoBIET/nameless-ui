import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Una ventana sobre la página para una tarea o una decisión. Modal por defecto: el foco queda atrapado y se restaura, la página queda inerte y no se desplaza; Escape y un clic en el fondo lo cierran. A pantalla completa en viewports estrechos.',
  whenToUse: [
    'Una tarea corta que necesita toda la atención del usuario: un formulario, una confirmación, detalles que revisar.',
    'Contenido que debe interrumpir el flujo y resolverse antes de volver a la página.',
  ],
  whenNotToUse: [
    'Contenido anclado a un control que puede quedarse abierto mientras el usuario trabaja: usa un Popover.',
    'Una simple pista: usa un Tooltip.',
    'Un mensaje que no bloquea: usa un Toast o una Alert en línea.',
    'Flujos largos o de varios pasos: usa una página.',
  ],
  parts: {
    Dialog: {
      description: 'Raíz. Guarda el estado de apertura; no renderiza ningún elemento.',
      props: {
        open: 'Estado de apertura (controlado).',
        defaultOpen: 'Estado de apertura inicial (no controlado).',
        onOpenChange: 'Se llama cuando cambia el estado de apertura.',
        modal:
          'Atrapa el foco, oculta el resto de la página a las tecnologías de asistencia, bloquea los eventos de puntero externos, bloquea el desplazamiento y muestra el fondo. `false` mantiene la página interactiva; interactuar fuera cierra el diálogo.',
      },
    },
    DialogTrigger: {
      description: 'Abre el diálogo. Sin estilos: usa `asChild` con un `Button` o un `IconButton`.',
      props: { asChild: 'Renderiza en su lugar el único hijo.' },
      dataAttributes: { 'data-state': 'Estado de apertura.' },
    },
    DialogContent: {
      description:
        'La ventana y su fondo (`.nt-dialog-overlay`), renderizados en un portal en `document.body`. Centrada; se desplaza cuando es más alta que el viewport; a pantalla completa por debajo de 40rem.',
      props: {
        size: 'Ancho: 24rem, 32rem, 44rem, 56rem, o el viewport menos un margen.',
        mobileLayout:
          'Disposición por debajo de 40rem: toda la pantalla (respetando las áreas seguras) o una ventana centrada.',
        container:
          'Destino del portal (por defecto `document.body`). Colócalo dentro de un ámbito con tema para heredar ese tema.',
        overlayClassName: 'Clase del fondo.',
        forceMount:
          'Mantiene montados el contenido y el fondo mientras está cerrado, para librerías de animación JavaScript que los desmontan al terminar la salida. Cerrado, el contenido no toma el foco y el fondo deja pasar los clics, pero la capa sigue capturando Escape.',
        onOpenAutoFocus:
          'Antes de que entre el foco (primer elemento alcanzable con Tab); `preventDefault()` para dar el foco a otra cosa.',
        onCloseAutoFocus: 'Antes de que el foco vuelva al activador; `preventDefault()` para gestionarlo tú.',
        onEscapeKeyDown: '`preventDefault()` lo mantiene abierto.',
        onPointerDownOutside: 'Una pulsación de puntero en el fondo o fuera; `preventDefault()` lo mantiene abierto.',
        onFocusOutside: 'El foco ha salido (solo en modo no modal); `preventDefault()` lo mantiene abierto.',
        onInteractOutside: 'Pulsación de puntero o foco fuera; `preventDefault()` lo mantiene abierto.',
      },
      dataAttributes: {
        'data-state': 'Controla las animaciones de entrada / salida.',
        'data-size': 'Ancho.',
        'data-mobile-layout': 'Disposición en viewports estrechos.',
      },
    },
    DialogHeader: {
      description: 'Agrupa el título y la descripción.',
    },
    DialogTitle: {
      description:
        'Da nombre al diálogo (`aria-labelledby`, conectado automáticamente). Obligatorio: envuélvelo en `VisuallyHidden` si no debe mostrarse.',
      props: { asChild: 'Renderiza otro nivel de encabezado.' },
    },
    DialogDescription: {
      description: 'Describe el diálogo (`aria-describedby`, conectado automáticamente). Opcional.',
      props: { asChild: 'Renderiza en su lugar el único hijo.' },
    },
    DialogBody: {
      description:
        'El contenido principal; se desplaza por sí solo para que la cabecera y el pie sigan a la vista. Mientras desborda, recibe el foco (`tabIndex={0}`), salvo que definas `tabIndex`.',
    },
    DialogFooter: {
      description:
        'Las acciones, alineadas al final. Por debajo de 40rem se apilan a todo el ancho en orden inverso: pon la acción principal la última.',
    },
    DialogClose: {
      description: 'Cierra el diálogo; el foco vuelve al activador. Sin estilos: usa `asChild` con un `Button`.',
      props: { asChild: 'Renderiza en su lugar el único hijo.' },
    },
  },
  examples: [
    { title: 'Uso básico' },
    {
      title: 'Mantenerlo abierto al hacer clic fuera',
      description: 'Para formularios que perderían lo escrito: solo Escape y los botones lo cierran.',
    },
    { title: 'Controlado' },
  ],
  accessibility: {
    keyboard: [
      'En el activador: abre el diálogo.',
      'Recorre los elementos alcanzables con Tab del interior, en bucle.',
      'Cierra el diálogo superior y devuelve el foco a su activador.',
    ],
    notes: [
      'Un `DialogBody` que desborda puede recibir el foco, así que su contenido se desplaza con el teclado aunque no contenga nada enfocable.',
      'El contenido es un `dialog` con `aria-modal="true"`, nombrado por `DialogTitle` y descrito por `DialogDescription` (ambos conectados automáticamente); si falta el nombre, se registra un error en la consola.',
      'El activador tiene `aria-haspopup="dialog"`, `aria-expanded`, y `aria-controls` mientras está abierto.',
      'Al abrir, el foco pasa al primer elemento alcanzable con Tab (o a la ventana); al cerrar vuelve al activador, o al elemento que tenía el foco antes de abrir si no hay activador.',
      'Modal: el foco queda atrapado, el resto de la página se oculta a las tecnologías de asistencia (`aria-hidden`), los eventos de puntero externos se bloquean y la página no se desplaza (se compensa el ancho de la barra de desplazamiento).',
      'Los diálogos anidados se apilan: Escape y los clics fuera cierran solo el superior, y el foco vuelve paso a paso.',
      'Un clic derecho en el fondo no cierra el diálogo; aun así, el foco vuelve al activador al cerrar.',
      'Anillo `:focus-visible` visible cuando la propia ventana tiene el foco; el modo de colores forzados conserva el borde.',
      'Las animaciones de entrada / salida usan los tokens de movimiento y se eliminan con movimiento reducido.',
    ],
  },
  tokens: {
    '--nt-dialog-bg': 'Fondo.',
    '--nt-dialog-fg': 'Color del texto.',
    '--nt-dialog-border-color': 'Color del borde.',
    '--nt-dialog-border-width': 'Grosor del borde.',
    '--nt-dialog-radius': 'Radio de las esquinas (`--nt-radius-surface`).',
    '--nt-dialog-shadow': 'Elevación (`--nt-shadow-dialog`).',
    '--nt-dialog-padding': 'Relleno interior.',
    '--nt-dialog-gap': 'Espacio entre la cabecera, el cuerpo y el pie.',
    '--nt-dialog-width': 'Ancho, definido por `size`.',
    '--nt-dialog-margin': 'Espacio mínimo que se deja alrededor de la ventana.',
    '--nt-dialog-z-index': 'Orden de apilamiento (`--nt-z-modal`).',
    '--nt-dialog-title-size': 'Tamaño de fuente del título.',
    '--nt-dialog-title-weight': 'Peso de fuente del título.',
    '--nt-dialog-description-color': 'Color de la descripción.',
    '--nt-dialog-enter-duration': 'Duración de la animación de entrada.',
    '--nt-dialog-exit-duration': 'Duración de la animación de salida.',
    '--nt-dialog-slide': 'Distancia recorrida por la animación de entrada.',
    '--nt-dialog-overlay-bg': 'Color del fondo (`--nt-overlay`).',
    '--nt-dialog-overlay-z-index':
      'Orden de apilamiento del fondo (`--nt-z-modal`, como la ventana: los diálogos anidados se apilan en el orden del DOM).',
    '--nt-dialog-overlay-enter-duration': 'Duración del fundido de entrada del fondo.',
    '--nt-dialog-overlay-exit-duration': 'Duración del fundido de salida del fondo.',
  },
};
