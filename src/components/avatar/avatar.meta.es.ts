import type { MetaTranslation } from '../../meta/types.ts';

export const translation: MetaTranslation = {
  description:
    'Foto de una persona o entidad con iniciales o icono de reserva, seis tamaños, dos formas y un punto de presencia. AvatarGroup superpone avatares y cuenta el resto.',
  whenToUse: [
    'Personas o entidades (equipos, empresas) en listas, comentarios, menús; AvatarGroup para mostrar quién participa en algo.',
  ],
  whenNotToUse: ['Una imagen de contenido o un logotipo: usa un `<img>`. Solo un estado: un Badge con un punto.'],
  parts: {
    Avatar: {
      description:
        'Acepta las props de `<span>` (salvo `children`). Muestra la imagen cuando ha cargado, y el contenido de reserva mientras tanto o si hay un error.',
      props: {
        src: 'URL de la foto. Sin ella, se muestra el contenido de reserva.',
        srcSet: 'Fuentes adaptables.',
        sizes: 'Tamaños para `srcSet`.',
        crossOrigin: 'Modo CORS.',
        referrerPolicy: 'Política de referente.',
        alt: 'Nombre de la imagen y del contenido de reserva, y origen de las iniciales. Vacío cuando el nombre ya está escrito al lado.',
        fallback: 'Por defecto, las iniciales de `alt` o un icono de persona.',
        delayMs: 'Retraso antes de mostrar el contenido de reserva, para que una imagen rápida no lo haga parpadear.',
        size: 'De 24 a 64 px. Por defecto, el tamaño del grupo.',
        shape: '`square` para equipos y empresas.',
        status: 'Punto de presencia: lleno, medio lleno, tachado o hueco.',
        statusLabel: 'Nombre del punto. Por defecto «Online», «Away»…',
        onLoadingStatusChange: '`loaded` o `error`, después de `loading` salvo si la imagen está en caché.',
      },
      dataAttributes: {
        'data-state': 'Estado de la imagen (`idle` en el servidor).',
        'data-size': 'Tamaño actual.',
        'data-shape': 'Forma actual.',
      },
    },
    AvatarGroup: {
      description: 'Avatares superpuestos y luego un contador «+N». Un `role="group"`: nómbralo con `aria-label`.',
      props: {
        max: 'Avatares que se muestran antes del contador «+N».',
        total: 'Recuento total, cuando solo se renderizan algunos.',
        size: 'Tamaño de los avatares, salvo que uno defina el suyo.',
        shape: 'Forma de los avatares, salvo que uno defina la suya.',
        countLabel: 'Nombre del contador (se muestra «99+» por encima de 99).',
      },
      dataAttributes: {
        'data-size': 'Tamaño del grupo.',
      },
    },
  },
  examples: [
    { title: 'Imagen con iniciales de reserva' },
    {
      title: 'Junto a un nombre escrito',
      description: 'El nombre ya está en pantalla: deja `alt` vacío para que no se lea dos veces.',
    },
    { title: 'Grupo con un contador «+N»' },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'No recibe el foco; dentro de un enlace o un botón, su nombre se suma al del control. Una imagen rota nunca se muestra.',
      'El contenido de reserva es un `role="img"` con el nombre de `alt`, así que las iniciales no se deletrean. `alt` vacío: decorativo, oculto.',
      'El punto de estado es un `role="img"` con el nombre «Online»…, y cada estado tiene su forma (también en colores forzados).',
      'El contador «+N» es un `role="img"` con el nombre «N more» (tradúcelo con `countLabel`).',
      'El renderizado en el servidor genera el contenido de reserva; el primer renderizado en el cliente coincide. Una imagen en caché ya se ve en el primer pintado.',
    ],
  },
  tokens: {
    '--nt-avatar-size': 'Ancho y alto (según el tamaño).',
    '--nt-avatar-font-size': 'Tamaño de las iniciales (según el tamaño).',
    '--nt-avatar-font-weight': 'Peso de las iniciales.',
    '--nt-avatar-radius': 'Radio de las esquinas (círculo completo, o la escala de radios en la forma cuadrada).',
    '--nt-avatar-bg': 'Fondo del contenido de reserva.',
    '--nt-avatar-fg': 'Color de las iniciales y del icono.',
    '--nt-avatar-border-color': 'Línea fina en el interior del borde.',
    '--nt-avatar-ring-color':
      'Anillo alrededor del punto de estado y de los avatares agrupados: el color de la página.',
    '--nt-avatar-ring-width': 'Grosor de ese anillo.',
    '--nt-avatar-status-size': 'Diámetro del punto de estado (según el tamaño).',
    '--nt-avatar-status-color': 'Color del punto de estado (según el estado).',
    '--nt-avatar-icon-size': 'Tamaño del icono de persona por defecto.',
    '--nt-avatar-group-overlap': 'Cuánto se superpone cada avatar agrupado al anterior.',
  },
};
