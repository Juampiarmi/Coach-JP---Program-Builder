import type { HotPlaca } from './modoHot';

/**
 * CARRUSEL "PARA MANDAR SIN DECIR MUCHO" (borrador) · 1080×1350, 4 placas, sin contador impreso, atemporal.
 * Pensado para guardar o reenviar por DM. Recortes cerrados del lote nuevo de fotos con el grading hot
 * (`hot-cama-pliegue`, `hot-bordado-gea`, `hot-jacuzzi-borde`) y cierre en mármol borgoña.
 */
export const PICARON: Record<string, HotPlaca> = {
  'Picaron-1': {
    foto: { src: 'hot-cama-pliegue.jpg', position: '30% 70%', zoom: 1.7, origin: '28% 74%' },
    title: 'Si te mandan este post,\n**ya sabés.**',
    body: 'No hace falta responder mucho.',
    logo: true,
    size: 76,
  },
  'Picaron-2': {
    foto: { src: 'hot-bordado-gea.jpg', position: '50% 100%', zoom: 1.5, origin: '50% 100%' },
    place: 'arriba',
    title: 'Sin cena. Sin previa.\n**Sin excusas.**',
    body: 'Directo a lo que importa.',
    size: 76,
  },
  'Picaron-3': {
    foto: { src: 'hot-jacuzzi-borde.jpg', position: '45% 65%', zoom: 1.6, origin: '42% 58%' },
    title: 'El sillón y el Jacuzzi\n**ya están listos.**',
    body: 'Lo único que falta es que lleguen.',
    size: 72,
  },
  'Picaron-4': {
    marca: { textura: 'borgona', lineas: 'marco', iso: false },
    logo: 'hero',
    title: 'Mandáselo a quien\n**ya pensaste en la placa 1.**',
    open: true,
    extra: 'Sin reservas',
    size: 72,
  },
};
export const PICARON_IDS = Object.keys(PICARON);
