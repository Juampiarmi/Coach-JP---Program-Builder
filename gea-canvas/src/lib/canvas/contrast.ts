/**
 * Auto-contraste: mide la luz del fondo detrás de cada sticker y le pone debajo una sombra de lectura
 * (elipse oscura de borde suave) con la intensidad justa para que el texto blanco o neón se lea.
 */
import { kindSpec } from '@/data/library';
import { uid } from '@/lib/id';
import type { FormatKey, Layer, Page, StickerProps } from '@/lib/types';
import { FORMATS } from '@/lib/types';
import { drawBackground, type MediaEl } from './render';
import { layerAABB } from './safe';

const SCALE = 0.125; // muestreo a 1/8 de resolución: rápido y suficiente para promediar luz

/** Luminancia media (0–1) del fondo, con el filtro aplicado, dentro de un rectángulo del documento. */
function sampler(page: Page, format: FormatKey, media: MediaEl | null | undefined) {
  const W = FORMATS[format].w * page.span;
  const H = FORMATS[format].h;
  const c = document.createElement('canvas');
  c.width = Math.ceil(W * SCALE);
  c.height = Math.ceil(H * SCALE);
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.scale(SCALE, SCALE);
  drawBackground(ctx, page.background, W, H, media);
  return (r: { x: number; y: number; w: number; h: number }) => {
    const x = Math.max(0, Math.floor(r.x * SCALE));
    const y = Math.max(0, Math.floor(r.y * SCALE));
    const w = Math.max(1, Math.min(c.width - x, Math.ceil(r.w * SCALE)));
    const h = Math.max(1, Math.min(c.height - y, Math.ceil(r.h * SCALE)));
    try {
      const d = ctx.getImageData(x, y, w, h).data;
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) sum += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      return sum / (d.length / 4);
    } catch {
      return 0.6; // canvas sin permiso de lectura: se asume un fondo medio-claro
    }
  };
}

/** Opacidad de la sombra según la luz medida: fondos claros piden más. */
export const alphaFor = (lum: number) => Math.min(0.72, Math.max(0.28, 0.15 + lum * 0.7));

/**
 * Devuelve las capas de la página con una sombra de lectura debajo de cada sticker indicado
 * (o de todos). Reemplaza las sombras previas de esos mismos stickers.
 */
export function withReadingShades(page: Page, format: FormatKey, media: MediaEl | null | undefined, onlyIds?: string[]) {
  const lum = sampler(page, format, media);
  const targets = page.layers.filter((l) => !l.hidden && l.props.kind !== 'shade' && (!onlyIds || onlyIds.includes(l.id)));
  const targetIds = new Set(targets.map((t) => t.id));
  // las sombras viejas de estos stickers se rehacen; el vínculo se guarda en props.meta
  const base = page.layers.filter((l) => !(l.props.kind === 'shade' && l.props.meta && targetIds.has(l.props.meta)));
  const out: Layer[] = [];
  const report: { id: string; lum: number; alpha: number }[] = [];
  for (const l of base) {
    if (targetIds.has(l.id)) {
      const b = layerAABB(l);
      const L = lum(b);
      const alpha = alphaFor(L);
      const props: StickerProps = {
        ...kindSpec('shade').defaults,
        kind: 'shade',
        meta: l.id,
        shade: { w: Math.round(b.w * 1.45 + 160), h: Math.round(b.h * 1.45 + 160), alpha: Math.round(alpha * 100) / 100 },
      } as StickerProps;
      out.push({ id: uid('ly_'), props, x: l.x, y: l.y, scale: 1, rotation: 0, opacity: 1 });
      report.push({ id: l.id, lum: L, alpha });
    }
    out.push(l);
  }
  return { layers: out, report };
}
