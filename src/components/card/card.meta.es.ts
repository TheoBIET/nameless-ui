import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Una superficie para el contenido y las acciones de un mismo tema. Partes aptas para servidor, cada una con `asChild`; tres variantes, tres tamaños. `CardLink` hace clicable toda la tarjeta sin anidar elementos interactivos.',
  whenToUse: [
    'Un elemento de una colección (un proyecto, un plan) con un resumen y sus acciones, o una sección de ajustes.',
    'Un resumen clicable que lleva a una página de detalle: un solo `CardLink` en el título.',
  ],
  whenNotToUse: [
    'La maquetación de la página: tarjetas dentro de tarjetas, o cada sección en una caja, aplanan la jerarquía. Usa el espaciado y los encabezados.',
    'Filas de datos comparables: usa una tabla o una lista.',
  ],
  parts: {
    Card: {
      description: 'La superficie. Lleva el anillo de foco de su `CardLink`.',
      props: {
        variant: 'Borde, borde y sombra, o fondo tintado.',
        size: 'Relleno, espaciado y tamaño del título.',
        asChild: 'Renderiza en su lugar el único hijo: `<article>`, `<section>`, `<li>`.',
      },
      dataAttributes: {
        'data-variant': 'Variante actual.',
        'data-size': 'Tamaño actual.',
      },
    },
    CardHeader: {
      description: 'Agrupa el título y la descripción.',
      props: { asChild: 'Renderiza en su lugar el único hijo.' },
    },
    CardTitle: {
      description: 'El encabezado.',
      props: { asChild: 'Renderiza en su lugar el único hijo: otro nivel de encabezado.' },
    },
    CardDescription: {
      description: 'Texto atenuado bajo el título.',
      props: { asChild: 'Renderiza en su lugar el único hijo.' },
    },
    CardContent: {
      description: 'El contenido principal.',
      props: { asChild: 'Renderiza en su lugar el único hijo.' },
    },
    CardFooter: {
      description: 'Las acciones, en una fila que pasa a varias líneas, empujadas al fondo de una tarjeta estirada.',
      props: { asChild: 'Renderiza en su lugar el único hijo.' },
    },
    CardLink: {
      description:
        'El único enlace de una tarjeta interactiva, dentro de `CardTitle`. Su área de clic se extiende sobre toda la tarjeta.',
      props: { asChild: 'Renderiza en su lugar el único hijo: el enlace de un router.' },
    },
  },
  examples: [
    { title: 'Tarjeta' },
    { title: 'Tarjeta interactiva' },
    { title: 'Nivel de encabezado y enlace del router' },
  ],
  accessibility: {
    keyboard: ['Pasa al `CardLink` (anillo alrededor de la tarjeta) y luego a las demás acciones.'],
    notes: [
      'Un `<div>` sin rol: usa `asChild` con `<article>`, `<section>` o `<li>` para un landmark o un elemento de lista.',
      '`CardTitle` es un `<h3>`; cambia el nivel con `asChild` para que encaje en el esquema del documento.',
      'Tarjeta interactiva: un enlace real en el título, estirado por un pseudoelemento. Su nombre sigue siendo el título y ningún elemento interactivo queda anidado en un enlace. Nunca envuelvas la tarjeta en un enlace.',
      'Las demás acciones se elevan por encima del área de clic y conservan su propio objetivo y su parada de tabulación.',
      'El área de clic cubre el texto, que no se puede seleccionar con el puntero.',
      'Colores forzados: borde `CanvasText`, enlace `LinkText`.',
    ],
  },
  tokens: {
    '--nt-card-bg': 'Fondo.',
    '--nt-card-fg': 'Color del texto.',
    '--nt-card-border-color': 'Color del borde.',
    '--nt-card-border-width': 'Grosor del borde.',
    '--nt-card-radius': 'Radio de las esquinas.',
    '--nt-card-shadow': 'Sombra en reposo.',
    '--nt-card-padding': 'Relleno interior.',
    '--nt-card-gap': 'Espacio entre las partes.',
    '--nt-card-header-gap': 'Espacio entre el título y la descripción.',
    '--nt-card-title-size': 'Tamaño del título.',
    '--nt-card-title-weight': 'Peso del título.',
    '--nt-card-description-color': 'Color de la descripción.',
    '--nt-card-description-size': 'Tamaño de la descripción.',
    '--nt-card-hover-border-color': 'Borde de una tarjeta interactiva al pasar el cursor.',
    '--nt-card-hover-shadow': 'Sombra de una tarjeta interactiva al pasar el cursor.',
  },
};
