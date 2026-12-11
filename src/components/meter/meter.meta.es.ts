import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Un valor en un rango conocido (almacenamiento, una cuota, una ventana de contexto), con los estados de `<meter>` y un desglose apilado opcional. Apto para servidor.',
  whenToUse: [
    'Una medida frente a un máximo conocido, donde «demasiado alto» o «demasiado bajo» importa: uso, cuotas, batería, robustez.',
  ],
  whenNotToUse: [
    'El progreso de una tarea hasta completarse: usa Progress.',
    'Un valor que fija el usuario: usa un Slider.',
  ],
  parts: {
    Meter: {
      description: '`role="meter"`: etiqueta, texto del valor y barra. Acepta las props nativas de `<div>`.',
      props: {
        value: 'Se ajusta al rango. Por defecto, la suma de `segments`.',
        min: 'Límite inferior.',
        max: 'Límite superior, mayor que `min`.',
        low: 'Tope de la zona baja, como en `<meter>`.',
        high: 'Inicio de la zona alta, como en `<meter>`.',
        optimum: 'El mejor valor: su zona es la óptima, y la más alejada, la crítica.',
        label: 'Nombre visible, que también es el nombre accesible. Tradúcelo.',
        getValueLabel:
          'Texto del valor que se muestra y `aria-valuetext`. `details` incluye min, max, el porcentaje y el estado.',
        showValue: 'Muestra el texto del valor. El icono de estado se muestra igualmente.',
        segments: '`{ value, label, color? }` apilados en orden. Descríbelos con `MeterLegend`.',
        size: 'Grosor de la barra.',
      },
      dataAttributes: {
        'data-state': 'Zona del valor.',
        'data-size': 'Tamaño actual.',
        'data-segmented': { values: 'presente', description: 'Se define cuando se pasa `segments`.' },
      },
    },
    MeterLegend: {
      description: 'Cada segmento en texto: muestra de color, etiqueta, valor. Después del medidor o en un Popover.',
      props: {
        segments: 'Los segmentos del medidor.',
        formatValue: 'Texto del valor, por ejemplo, «12k».',
      },
    },
  },
  examples: [{ title: 'Uso con umbrales' }, { title: 'Desglose' }],
  accessibility: {
    keyboard: [],
    notes: [
      'Un `div` con `role="meter"`, `aria-valuemin`, `-max`, `-now` y `-valuetext`; no recibe el foco. La etiqueta y el valor visibles se ocultan, porque el medidor ya los anuncia.',
      'Se nombra con `label`, `aria-label` o `aria-labelledby`; sin ninguno, avisa una vez en desarrollo.',
      'Los estados siguen a `<meter>`. Un valor subóptimo muestra un triángulo y uno crítico, un octógono: nunca solo el color. Indica el estado en `getValueLabel`.',
      'Los segmentos se describen con `MeterLegend`, una lista que se lee en el orden de la barra. Los valores usan cifras tabulares; la barra no se anima con movimiento reducido.',
      'Colores forzados: barra en `Highlight` con huecos entre segmentos y pista con contorno.',
    ],
  },
  tokens: {
    '--nt-meter-height': 'Grosor de la barra.',
    '--nt-meter-radius': 'Radio de las esquinas de la barra.',
    '--nt-meter-gap': 'Espacio entre la cabecera y la barra.',
    '--nt-meter-track': 'Color de la pista.',
    '--nt-meter-optimum': 'Color de relleno de un valor óptimo.',
    '--nt-meter-suboptimal': 'Color de relleno de un valor subóptimo.',
    '--nt-meter-critical': 'Color de relleno de un valor crítico.',
    '--nt-meter-font-size': 'Tamaño del texto de la cabecera.',
    '--nt-meter-label-color': 'Color de la etiqueta.',
    '--nt-meter-value-color': 'Color del valor cuando es óptimo.',
    '--nt-meter-segment-gap': 'Hueco entre segmentos, descontado de la longitud rellena.',
    '--nt-meter-segment-1': 'Paleta de segmentos, de 1 a 4, derivada del color de acento.',
    '--nt-meter-segment-2': 'Color del segundo segmento.',
    '--nt-meter-segment-3': 'Color del tercer segmento.',
    '--nt-meter-segment-4': 'Color del cuarto segmento.',
  },
};
