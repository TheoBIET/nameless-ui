import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un Button cuadrado para un solo icono. Las mismas variantes, tonos, tamaños y estado de carga que Button; el nombre accesible es obligatorio.',
  whenToUse: [
    'Acciones compactas cuyo icono todo el mundo entiende: cerrar, ajustes, más, favorito.',
    'Barras de herramientas y filas densas donde no cabe una etiqueta de texto. Acompáñalo de un tooltip para que se descubra.',
  ],
  whenNotToUse: [
    'Acciones principales o ambiguas: usa Button con una etiqueta visible (opcionalmente con `startIcon`).',
    'Navegación: renderiza un enlace con `asChild` y conserva la semántica de enlace.',
  ],
  parts: {
    IconButton: {
      description:
        'Un Button con `data-icon-only`. Acepta las props de Button salvo `startIcon`, `endIcon` y `fullWidth`; el icono se pasa como `children`.',
      props: {
        'aria-label': 'Nombre accesible. Los tipos lo exigen salvo que se indique `aria-labelledby`.',
        'aria-labelledby': 'Id del elemento que da nombre al botón. Alternativa a `aria-label`.',
        variant: 'Peso visual.',
        tone: 'Intención del color.',
        size: 'Ancho y alto del cuadrado.',
        loading:
          'Muestra un indicador de carga, conserva el tamaño, el foco y el nombre accesible, ignora los clics y define `aria-busy`.',
        focusableWhenDisabled: 'Deshabilita con `aria-disabled` para que el botón siga recibiendo el foco.',
        asChild: 'Renderiza el único hijo (por ejemplo, `<a>`).',
      },
      dataAttributes: {
        'data-icon-only': { values: 'siempre presente', description: 'Marca la geometría cuadrada, sin relleno.' },
        'data-variant': 'Variante actual.',
        'data-tone': 'Tono actual.',
        'data-size': 'Tamaño actual.',
        'data-loading': { values: 'presente durante la carga', description: 'Estado de carga.' },
        'data-disabled': { values: 'presente si está deshabilitado', description: 'Estado deshabilitado.' },
      },
    },
  },
  examples: [{ title: 'Uso básico' }, { title: 'Nombrado por otro elemento' }, { title: 'Cargando' }],
  accessibility: {
    keyboard: ['Activa el botón.', 'Activa el botón.'],
    notes: [
      'Los tipos exigen `aria-label` o `aria-labelledby`: un icono solo no da ningún nombre accesible.',
      'Describe la acción («Cerrar»), no la imagen («Cruz»).',
      'Los iconos de `@getnothing/icons` son decorativos por defecto y quedan ocultos a las tecnologías de asistencia.',
      'Hereda de Button: `<button>` nativo, `type="button"`, la carga conserva el foco y el nombre, contorno `:focus-visible`, compatible con colores forzados.',
      'El área de pulsación es todo el cuadrado (como mínimo la altura del control), lo que cumple las pautas de tamaño de objetivo.',
    ],
  },
  tokens: {
    '--nt-icon-button-size': 'Ancho y alto del cuadrado (definidos por tamaño).',
    '--nt-icon-button-icon-size': 'Tamaño del icono.',
  },
};
