import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description: 'Lanza una acción. Cinco variantes, tres tonos, tres tamaños, estados de carga y deshabilitado.',
  whenToUse: [
    'Enviar un formulario, confirmar un diálogo, iniciar una acción.',
    'Usa `tone="danger"` para las acciones destructivas y acompáñalo de una confirmación.',
  ],
  whenNotToUse: [
    'Navegación: renderiza un enlace con `asChild` (`<Button asChild><a href="/">…</a></Button>`) para que se comporte como un enlace.',
    'Acciones con solo un icono: usa `IconButton`, que exige una etiqueta accesible.',
  ],
  parts: {
    Button: {
      description: 'El botón. Acepta las props nativas de `<button>`; `type` es `"button"` por defecto.',
      props: {
        variant: 'Peso visual.',
        tone: 'Intención del color.',
        size: 'Altura, relleno y tamaño de fuente.',
        loading:
          'Muestra un indicador de carga, conserva el ancho, el foco y el nombre accesible, ignora los clics y define `aria-busy`.',
        loadingLabel:
          'Se anuncia cuando `loading` se activa mientras el botón tiene el foco; al desactivarse se anuncia su nombre.',
        startIcon: 'Elemento decorativo antes de la etiqueta.',
        endIcon: 'Elemento decorativo después de la etiqueta.',
        fullWidth: 'Ocupa todo el ancho del contenedor.',
        focusableWhenDisabled:
          'Deshabilita con `aria-disabled` para que el botón siga recibiendo el foco (por ejemplo, para explicar el motivo en un tooltip).',
        asChild: 'Renderiza el único hijo (por ejemplo, `<a>`) con los estilos y el comportamiento del botón.',
      },
      dataAttributes: {
        'data-variant': 'Variante actual.',
        'data-tone': 'Tono actual.',
        'data-size': 'Tamaño actual.',
        'data-loading': { values: 'presente durante la carga', description: 'Estado de carga.' },
        'data-disabled': { values: 'presente si está deshabilitado', description: 'Estado deshabilitado.' },
      },
    },
  },
  examples: [
    { title: 'Variantes' },
    { title: 'Destructivo' },
    {
      title: 'Cargando',
      description:
        'Quien usa un lector de pantalla oye `loadingLabel` al empezar la carga y el nombre del botón al terminar.',
    },
    { title: 'Como enlace', description: 'La navegación conserva la semántica de enlace.' },
  ],
  accessibility: {
    keyboard: ['Activa el botón.', 'Activa el botón.'],
    notes: [
      'Semántica nativa de `<button>`; `type="button"` por defecto para que nunca envíe un formulario por accidente.',
      'La carga conserva el foco y el nombre accesible y define `aria-busy`; los clics se ignoran.',
      'Los lectores de pantalla no leen `aria-busy`: cuando `loading` se activa en el botón con el foco, el anunciador compartido dice `loadingLabel` (assertive) y, al terminar, el nombre del botón. Una carga de menos de un segundo solo anuncia el nombre.',
      'Los iconos pasados como `startIcon` / `endIcon` quedan ocultos a las tecnologías de asistencia.',
      'Tab se salta los botones deshabilitados, salvo que `focusableWhenDisabled` esté activado.',
      'Contorno `:focus-visible` visible a partir de los tokens del anillo de foco; compatible con el modo de colores forzados.',
    ],
  },
  tokens: {
    '--nt-button-height': 'Altura mínima.',
    '--nt-button-padding-x': 'Relleno horizontal.',
    '--nt-button-gap': 'Espacio entre el icono y la etiqueta.',
    '--nt-button-radius': 'Radio de las esquinas.',
    '--nt-button-font-size': 'Tamaño de la etiqueta.',
    '--nt-button-font-weight': 'Peso de la etiqueta.',
    '--nt-button-border-width': 'Grosor del borde (visible en outline).',
    '--nt-button-shadow': 'Elevación (la variante solid usa `--nt-shadow-control`).',
    '--nt-button-press-scale':
      'Escala mientras se pulsa: más leve a todo el ancho, 1 en un disparador que abre una capa.',
    '--nt-button-press-transform': 'Transformación aplicada mientras se pulsa (la escala de pulsación).',
    '--nt-button-icon-size': 'Tamaño de los iconos dentro del botón.',
    '--nt-button-bg': 'Fondo resuelto (definido por la variante y el tono).',
    '--nt-button-fg': 'Color del texto resuelto (definido por la variante y el tono).',
  },
};
