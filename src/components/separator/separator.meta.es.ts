import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description: 'Una línea horizontal o vertical que separa contenido, con una etiqueta centrada opcional.',
  whenToUse: [
    'Separar grupos de contenido relacionado en un menú, una tarjeta, una barra de herramientas o un formulario («o» entre opciones de inicio de sesión).',
    'Usa `decorative={false}` cuando la línea marque un cambio temático real que deba exponerse a las tecnologías de asistencia.',
  ],
  whenNotToUse: [
    'Espaciado: usa márgenes o gaps. Una línea no es una herramienta de maquetación.',
    'Encabezados: un separador con etiqueta es un divisor visual, no un título de sección. Usa un encabezado para la estructura.',
  ],
  parts: {
    Separator: {
      description:
        'El separador, construido sobre la primitiva sin estilos (headless) `Separator`. Acepta las props nativas de `<div>`. Apto para servidor.',
      props: {
        orientation: 'Dirección de la línea. Un separador vertical se estira hasta la altura de su contenedor flex.',
        decorative:
          'Decorativo: `role="none"`. Con `false`: `role="separator"`, más `aria-orientation="vertical"` si es vertical.',
        label:
          'Texto visible centrado entre dos líneas. Se renderiza como texto plano; el separador es entonces siempre `role="none"`.',
        asChild: 'Renderiza el único hijo (por ejemplo, `<hr>`).',
      },
      dataAttributes: {
        'data-orientation': 'Orientación actual.',
        'data-labelled': { values: 'presente con una etiqueta', description: 'Se renderiza una etiqueta.' },
      },
    },
  },
  examples: [
    { title: 'Entre secciones' },
    { title: 'Con etiqueta' },
    { title: 'Vertical, en una barra de herramientas' },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Separador estático: no recibe el foco ni tiene interacción con el teclado.',
      'Decorativo por defecto (`role="none"`) para que los lectores de pantalla no anuncien un «separador» sin sentido.',
      'No decorativo: `role="separator"`; `aria-orientation="vertical"` solo se escribe en los verticales (horizontal es el valor implícito).',
      'Una etiqueta es texto visible, nunca un `aria-label`: los hijos de `role="separator"` son presentacionales, lo que ocultaría el texto a las tecnologías de asistencia. Las líneas son pseudoelementos CSS.',
      'El color de la línea es decorativo (`--nt-border`); el texto de la etiqueta usa `--nt-text-muted` (AA sobre la página).',
      'Modo de colores forzados: las líneas usan `CanvasText`.',
    ],
  },
  tokens: {
    '--nt-separator-color': 'Color de la línea.',
    '--nt-separator-thickness': 'Grosor de la línea.',
    '--nt-separator-gap': 'Espacio entre la etiqueta y las líneas.',
    '--nt-separator-margin': 'Margen exterior.',
    '--nt-separator-label-color': 'Color del texto de la etiqueta.',
    '--nt-separator-label-font-size': 'Tamaño del texto de la etiqueta.',
  },
};
