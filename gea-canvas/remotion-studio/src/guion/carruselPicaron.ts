import type { HotPlaca } from './modoHot';

/**
 * CARRUSEL PICARÓN v2 (versión cruda y física, hook de la espalda) (borrador) · 1080×1350, 4 placas, sin contador impreso, atemporal.
 * Pensado para guardar o reenviar por DM. Recortes cerrados del lote nuevo de fotos con el grading hot
 * (`hot-cama-pliegue`, `hot-bordado-gea`, `hot-jacuzzi-borde`) y cierre en mármol borgoña.
 */
export const PICARON: Record<string, HotPlaca> = {
  'Picaron-1': {
    foto: { src: 'hot-cama-pliegue.jpg', position: '30% 70%', zoom: 1.7, origin: '28% 74%' },
    title: 'Dejale las marcas\nen la espalda,\n**no en el visto.**',
    body: 'Room service las 24 hs.\nNo hace falta ni salir de la cama.',
    logo: true,
    size: 76,
  },
  'Picaron-2': {
    foto: { src: 'hot-bordado-gea.jpg', position: '50% 100%', zoom: 1.5, origin: '50% 100%' },
    place: 'arriba',
    title: 'Agarrá\n**la sábana fuerte.**',
    body: 'El resto de las reglas no existen acá.',
    size: 76,
  },
  'Picaron-3': {
    foto: { src: 'hot-jacuzzi-borde.jpg', position: '45% 65%', zoom: 1.6, origin: '42% 58%' },
    title: 'Empañar el vidrio\n**es parte del plan.**',
    body: 'Agua caliente, aire prendido y puerta con llave.',
    size: 72,
  },
  'Picaron-4': {
    marca: { textura: 'borgona', lineas: 'horizontales', iso: false },
    logo: 'hero',
    title: 'No le escribas nada.\n**Solo mandale esto.**',
    open: true,
    dias: 'Todos los días',
    extra: 'Sin reservas',
    size: 72,
  },
};
export const PICARON_IDS = Object.keys(PICARON);
