import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Una barra de progreso lineal para una tarea en curso: determinada cuando se sabe cuánto se ha hecho, indeterminada cuando no. Tres tamaños, seis tonos.',
  whenToUse: [
    'Una subida de archivos, una importación, una instalación o una tarea de varios pasos en la que puedes saber cuánto se ha hecho.',
    'Trabajo de duración desconocida que ocupa toda una región o página: omite `value` para obtener la barra indeterminada.',
  ],
  whenNotToUse: [
    'Una espera corta dentro de un control o junto a un texto: usa un Spinner.',
    'Contenido que aún se está cargando y cuya forma conoces: usa un Skeleton.',
    'Una medida estática dentro de un rango conocido (uso de disco, una puntuación): eso es un medidor, no un progreso.',
  ],
  parts: {
    Progress: {
      description:
        'La pista, con `role="progressbar"` y los atributos de valor; renderiza su indicador. Acepta las props nativas de `<div>`. Apto para servidor: sin hooks, sin `"use client"`.',
      props: {
        value:
          'Trabajo hecho, de 0 a `max`, ajustado a ese rango. Omítela (o pasa `null`) para el estado indeterminado.',
        max: 'Valor de una tarea terminada. Debe ser mayor que 0.',
        getValueLabel:
          'Construye `aria-valuetext`, por ejemplo, «3 de 8 archivos». No se llama mientras la barra es indeterminada.',
        size: 'Grosor de la barra.',
        tone: 'Color del indicador.',
      },
      dataAttributes: {
        'data-state': '`complete` cuando `value` llega a `max`.',
        'data-value': 'El valor ajustado al rango; ausente mientras la barra es indeterminada.',
        'data-max': 'El máximo efectivo.',
        'data-size': 'Tamaño actual.',
        'data-tone': 'Tono actual.',
      },
    },
  },
  examples: [{ title: 'Determinada' }, { title: 'Con etiqueta y valor visibles' }, { title: 'Indeterminada' }],
  accessibility: {
    keyboard: [],
    notes: [
      '`role="progressbar"` con `aria-valuemin="0"`, `aria-valuemax` y `aria-valuenow`; `aria-valuenow` se omite mientras la barra es indeterminada, y así las tecnologías de asistencia saben que la cantidad es desconocida.',
      '`aria-valuetext` da el valor en palabras («42%» por defecto); pasa `getValueLabel` para unidades con más sentido («3 de 8 archivos»).',
      'Una barra de progreso necesita un nombre: `aria-label`, o `aria-labelledby` apuntando a la etiqueta visible.',
      'No recibe el foco y no es una región live: los lectores de pantalla la leen cuando llegan a ella. Anuncia el inicio y el final de la tarea (un mensaje de estado, un toast), no cada paso.',
      'Define `aria-busy="true"` en la región que se actualiza y, si es útil, apunta a la barra con `aria-describedby`.',
      'El indicador tiene un contraste de al menos 3:1 con la pista en cada tema y modo; el color nunca indica por sí solo un éxito o un fallo.',
      'Movimiento reducido: la barra indeterminada deja de deslizarse y se desvanece lentamente en su sitio; los cambios de la barra determinada saltan en lugar de animarse.',
      'Modo de colores forzados: la pista recibe un borde CanvasText y el indicador se dibuja en Highlight.',
      'De derecha a izquierda: la barra se llena desde el inicio de la línea (propiedades lógicas).',
    ],
  },
  tokens: {
    '--nt-progress-height': 'Grosor de la barra (definido por size).',
    '--nt-progress-radius': 'Radio de las esquinas de la pista y del indicador.',
    '--nt-progress-track': 'Color de la pista.',
    '--nt-progress-indicator': 'Color del indicador (definido por tone).',
    '--nt-progress-indeterminate-width': 'Ancho del segmento indeterminado que se desliza.',
    '--nt-progress-indeterminate-duration': 'Duración de un barrido indeterminado.',
  },
};
