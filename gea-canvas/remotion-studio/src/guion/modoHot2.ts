import type { HotHistoria, HotPlaca } from './modoHot';

/**
 * MODO HOT · paquete 2 (borradores). Material que no salió en el paquete 1: clips en movimiento tratados cuadro por
 * cuadro (`npm run grading:hot` → `public/media/hot-v-*.mp4`) y fotos nuevas (toalla bordada, mesa de luz con
 * Coronas, Smart TV con espumante, Jacuzzi con el sillón, rincón del Jacuzzi).
 */

/** Reel "Reglas de la suite" (14 s, 80 BPM). Cortes en los golpes 68 · 158 · 270 · 345. */
export const HOT2_REEL = {
  duration: 420,
  tomas: [
    { clip: 'hot-v-coronas.mp4', from: 0, to: 68, rate: 0.9, z: [1.28, 1.34], origin: '30% 100%' },
    { clip: 'hot-v-sillon.mp4', from: 68, to: 158, rate: 0.66, z: [1.28, 1.34], origin: '20% 100%' },
    { clip: 'hot-v-jacuzzi.mp4', from: 158, to: 270, rate: 1, z: [1.02, 1.1], origin: '55% 60%' },
    { clip: 'hot-v-cama.mp4', from: 270, to: 345, rate: 1, z: [1.3, 1.38], origin: '0% 75%' },
  ],
  frases: [
    { from: 5, to: 64, size: 96, lines: [{ t: 'Reglas de', at: 5 }, { t: '**la suite.**', at: 15 }] },
    { from: 72, to: 154, num: '01', lines: [{ t: 'Celulares,', at: 76 }, { t: '**boca abajo.**', at: 86 }] },
    { from: 162, to: 266, num: '02', lines: [{ t: 'Primero,', at: 166 }, { t: '**el Jacuzzi.**', at: 176 }] },
    { from: 274, to: 341, num: '03', lines: [{ t: 'Después,', at: 278 }, { t: '**lo que surja.**', at: 288 }] },
  ],
  cierre: 345,
} as const;

/** Carrusel "Qué traer a la suite" (1080×1350, 4 placas, sin contador): la lista es corta. */
export const HOT2_CARRUSEL: Record<string, HotPlaca> = {
  'Carrusel2-1': {
    foto: { src: 'hot-toalla-gea.jpg', position: '40% 60%', zoom: 1.15, origin: '38% 62%' },
    title: 'Qué traer\n**a la suite.**',
    body: 'Deslizá: la lista es corta.',
    logo: true,
  },
  'Carrusel2-2': {
    foto: { src: 'hot-mesa-coronas.jpg', position: '20% 52%', zoom: 1.55, origin: '18% 50%' },
    title: '**Ganas.**',
    body: 'Eso no lo ponemos nosotros.',
  },
  'Carrusel2-3': {
    foto: { src: 'hot-tv-espumante.jpg', position: '50% 55%', zoom: 1.7, origin: '47% 50%' },
    title: '**Nada más.**',
    body: 'Las toallas, la Smart TV y el room service ya están.',
  },
  'Carrusel2-4': {
    foto: { src: 'hot-jacuzzi-sillon.jpg', position: '60% 60%', zoom: 1.0 },
    title: 'Ah, y\n**a alguien.**',
    body: 'Solo no tiene gracia.',
    open: true,
  },
};
export const HOT2_CARRUSEL_IDS = Object.keys(HOT2_CARRUSEL);

/** Historias (1080×1920), viernes o sábado después de las 22: centro libre para el sticker. */
export const HOT2_HISTORIAS: Record<string, HotHistoria> = {
  'Historia2-1': {
    foto: { src: 'hot-sillon-espumante.jpg', position: '72% 70%', zoom: 1.15, origin: '75% 72%' },
    kicker: 'Viernes · 23 hs',
    title: 'Mandale esto.\n**No digas nada.**',
    body: 'Ya va a entender dónde encontrarte.',
  },
  'Historia2-2': {
    foto: { src: 'hot-jacuzzi-rincon.jpg', position: '72% 70%', zoom: 1.45, origin: '75% 74%' },
    kicker: 'Sábado · después de las 22',
    title: '¿Cómo viene\n**la noche?**',
  },
};
export const HOT2_HISTORIA_IDS = Object.keys(HOT2_HISTORIAS);
