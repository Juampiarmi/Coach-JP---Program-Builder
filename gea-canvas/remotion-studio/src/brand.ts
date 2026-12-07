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

/** Glow neón en capas (tubo blanco + halo rosa). */
export const neonText = (c: string = GEA.neon, k = 1) =>
  `0 0 ${4 * k}px #fff, 0 0 ${10 * k}px ${c}, 0 0 ${22 * k}px ${c}, 0 0 ${44 * k}px ${c}`;
export const neonBox = (c: string = GEA.neon, k = 1) =>
  `0 0 ${6 * k}px ${c}, 0 0 ${18 * k}px ${c}, inset 0 0 ${10 * k}px ${c}`;

/** Zonas seguras por formato (lo que tapa la UI de Instagram). */
export type Layout = {
  kind: 'reel' | 'feed';
  w: number;
  h: number;
  top: number; // primer y libre de UI
  bottom: number; // distancia libre desde abajo para subtítulos
  left: number;
  right: number;
  subSize: number;
  scale: number; // escala general de stickers
};

export const LAYOUTS: Record<'reel' | 'feed', Layout> = {
  reel: { kind: 'reel', w: 1080, h: 1920, top: 290, bottom: 430, left: 70, right: 150, subSize: 54, scale: 1 },
  feed: { kind: 'feed', w: 1080, h: 1350, top: 100, bottom: 110, left: 70, right: 70, subSize: 46, scale: 0.86 },
};
