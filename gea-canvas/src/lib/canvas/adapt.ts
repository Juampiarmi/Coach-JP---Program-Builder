/**
 * Adaptar formato (Story 9:16 ↔ Feed 4:5): cada capa conserva su lugar relativo dentro de la zona segura,
 * se escala lo justo para el nuevo aspecto y, si dos capas que no se tocaban quedan encimadas, se achican un poco.
 */
import { FORMATS, type FormatKey, type Layer, type Page } from '@/lib/types';
import { fitIntoSafe, layerAABB, safeRect } from './safe';

const overlap = (a: ReturnType<typeof layerAABB>, b: ReturnType<typeof layerAABB>) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

export function adaptPage(pg: Page, from: FormatKey, to: FormatKey) {
  if (from === to) return;
  const fw = FORMATS[from].w;
  const before = pg.layers.map(layerAABB);
  for (const l of pg.layers) {
    const s = Math.max(0, Math.min(pg.span - 1, Math.floor(l.x / fw)));
    const a = safeRect(from, s);
    const b = safeRect(to, s);
    const fx = (l.x - a.x) / a.w;
    const fy = (l.y - a.y) / a.h;
    const k = Math.min(b.w / a.w, b.h / a.h);
    l.x = b.x + fx * b.w;
    l.y = b.y + fy * b.h;
    l.scale = Math.max(0.1, l.scale * k);
  }
  for (const l of pg.layers) if (l.props.kind !== 'shade') Object.assign(l, fitIntoSafe(l, to, pg.span));
  // sin encimar: si un par de capas no se tocaba y ahora sí, se achican de a poco
  for (let it = 0; it < 6; it++) {
    const now = pg.layers.map(layerAABB);
    const grow = new Set<Layer>();
    for (let i = 0; i < pg.layers.length; i++)
      for (let j = i + 1; j < pg.layers.length; j++) {
        if (pg.layers[i].props.kind === 'shade' || pg.layers[j].props.kind === 'shade') continue;
        const o0 = overlap(before[i], before[j]);
        const o1 = overlap(now[i], now[j]);
        if (o1 > o0 * 1.05 + 400) {
          grow.add(pg.layers[i]);
          grow.add(pg.layers[j]);
        }
      }
    if (!grow.size) break;
    grow.forEach((l) => (l.scale *= 0.96));
  }
}
