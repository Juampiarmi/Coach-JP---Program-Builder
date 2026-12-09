/**
 * Hotel GEA · tokens audiovisuales (estética nocturna, boutique, discreta).
 * El isotipo sale del mismo trazado que usa gea-canvas (src/brand/logo.ts): una sola fuente de verdad.
 */
import '@fontsource/syncopate/400.css';
import '@fontsource/syncopate/700.css';
import '@fontsource/michroma/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';

export { LOGO_PATHS, LOGO_VIEWBOX } from '../../src/brand/logo';

export const GEA = {
  night: '#09090B',
  wine: '#140910',
  neon: '#FF2E93',
  neonGlow: 'rgba(255,46,147,0.75)',
  ok: '#10B981',
  okGlow: 'rgba(16,185,129,0.8)',
  white: '#FFFFFF',
  glass: 'rgba(20,9,16,0.52)',
  glassLine: 'rgba(255,255,255,0.14)',
} as const;

export const FONT = {
  display: "'Syncopate', sans-serif",
  tech: "'Michroma', sans-serif",
  body: "'Manrope', sans-serif",
} as const;

/**
 * Glow neón contenido (anti-banding): radios cortos y siempre sobre una superficie con textura.
 * Nada de halos grandes y difusos sueltos sobre negro: Instagram los recomprime en bloques.
 */
export const neonText = (c: string = GEA.neon, k = 1) => `0 0 ${2 * k}px #fff, 0 0 ${6 * k}px ${c}, 0 0 ${12 * k}px ${c}`;
export const neonBox = (c: string = GEA.neon, k = 1) => `0 0 ${4 * k}px ${c}, 0 0 ${10 * k}px ${c}, inset 0 0 ${6 * k}px ${c}`;

/** Movimiento: resortes amortiguados sin rebote, entradas escalonadas. */
export const SPRING = { damping: 26, stiffness: 120, mass: 1, overshootClamping: true } as const;
export const STAGGER = 3; // frames entre ícono y texto (100 ms a 30 fps)

/** Zonas seguras por formato (lo que tapa la UI de Instagram) y grilla de la pieza. */
export type Layout = {
  kind: 'reel' | 'feed';
  w: number;
  h: number;
  top: number; // primer y libre de UI: ahí va el isotipo fijo
  bottom: number; // margen inferior libre: ahí apoya la banda de subtítulos
  left: number;
  right: number;
  stickerTop: number; // primer y para íconos y píldora (debajo del isotipo)
  badgeTop: number; // badge de la escena 1 (más abajo para no pisar la señalética real de la cochera)
  gridTop: number; // íconos de confort: abajo, apoyados sobre la banda de subtítulos (no tapan TV ni aire)
  plateTop: number; // y de la placa de room service (arriba: deja ver el producto debajo)
  logoTop: number; // y del isotipo grande del cierre
  subSize: number;
  scale: number; // escala general de stickers
};

export const LAYOUTS: Record<'reel' | 'feed', Layout> = {
  reel: { kind: 'reel', w: 1080, h: 1920, top: 220, bottom: 320, left: 80, right: 120, stickerTop: 330, badgeTop: 560, gridTop: 980, plateTop: 330, logoTop: 720, subSize: 48, scale: 1 },
  feed: { kind: 'feed', w: 1080, h: 1350, top: 80, bottom: 80, left: 80, right: 80, stickerTop: 175, badgeTop: 280, gridTop: 720, plateTop: 175, logoTop: 450, subSize: 48, scale: 0.86 },
};

/**
 * Música de fondo estándar de GEA (desde GeaChatQaReel): R&B instrumental oscuro / lounge nocturno, 80 BPM,
 * original (scripts/musica-lounge.py, `npm run musica`). El archivo ya viene a -19 LUFS: usar volumen 1.0
 * (o menos, si hay voz encima). musica-chill.mp3 queda solo para las piezas ya entregadas.
 */
export const MUSICA = 'musica-lounge-rnb.mp3';
