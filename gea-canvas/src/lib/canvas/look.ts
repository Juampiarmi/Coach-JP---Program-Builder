/**
 * Estilo Pro activo mientras se maqueta y pinta UN sticker (renderSticker es síncrono, así que basta con
 * un estado de módulo). Los helpers de texto y de neón lo consultan: así la tipografía, el interlineado,
 * el espaciado y el brillo editados en el Inspector valen para todos los formatos sin reescribir cada uno.
 */
import type { Look } from '@/lib/types';

let current: Look | null = null;

export const setActiveLook = (l: Look | null | undefined) => {
  current = l ?? null;
};
export const activeLook = () => current;

/** Multiplicador del brillo neón (0,5 en el Inspector = diseño original). */
export const glowFactor = () => (current?.glow === undefined ? 1 : Math.max(0, current.glow) * 2);
