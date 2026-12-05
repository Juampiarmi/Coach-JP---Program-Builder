/**
 * Variantes estructurales en 1 clic: cambian la estética completa de un sticker (contenedor, bordes,
 * brillo, tipografía de acento) y conservan el texto ya escrito y los ajustes de tipografía.
 */
import { kindSpec } from '@/data/library';
import { BOX_KINDS, type Look, type StickerKind, type StickerProps, type StickerStyle, type VariantKey } from '@/lib/types';

export const VARIANTS: Record<VariantKey, { name: string; desc: string }> = {
  glass: { name: 'Glass oscuro', desc: 'Vidrio ahumado translúcido con borde fino' },
  neon: { name: 'Neón puro', desc: 'Fondo ultra oscuro y trazo doble luminoso' },
  editorial: { name: 'Editorial minimal', desc: 'Sin caja, serif limpia y línea de acento' },
  solid: { name: 'Sólido contraste', desc: 'Bloque pleno carbón o borgoña, letra blanca' },
  badge: { name: 'Badge industrial', desc: 'Esquinas biseladas y borde punteado técnico' },
  gradient: { name: 'Degradado boutique', desc: 'Borgoña profundo a negro con brillo sutil' },
};

/** Formatos que muestran el selector de variantes. */
export const VARIANT_KINDS: StickerKind[] = ['text', 'pill', 'banner', 'vip', 'ticket', 'tag', 'sash', 'stamp', 'tab', 'rates', 'menu', 'features', 'badge'];

/** Lo que se conserva del estilo Pro al cambiar de variante (tipografía, isotipo, punto). */
const KEEP: (keyof Look)[] = ['font', 'align', 'upper', 'fontScale', 'lineHeight', 'letterSpacing', 'logo', 'logoSize', 'dot', 'dotColor'];

const CLEAR: Look = { bevel: false, dashed: false, double: false };

export function variantPatch(p: StickerProps, v: VariantKey): Partial<StickerProps> {
  const keep: Look = {};
  for (const k of KEEP) if (p.look?.[k] !== undefined) (keep as Record<string, unknown>)[k] = p.look[k];
  // lo que impuso la variante anterior (serif del editorial, mono del badge) no se arrastra a la siguiente
  const prev = p.look?.variant;
  if (prev === 'editorial' && keep.font === 'serif') delete keep.font;
  if (prev === 'badge') {
    if (keep.font === 'mono') delete keep.font;
    if (keep.upper === true) delete keep.upper;
    if (keep.letterSpacing === 0.1) delete keep.letterSpacing;
  }
  if (prev === 'editorial' && keep.align === 'left') delete keep.align;
  const styles = kindSpec(p.kind).styles;
  const pick = (...want: StickerStyle[]) => want.find((s) => styles.includes(s)) ?? styles[0];
  const warm = p.accent === 'pink' || p.accent === 'magenta';
  const banner = p.kind === 'banner';
  if (BOX_KINDS.includes(p.kind)) {
    const box: Record<VariantKey, { style: StickerStyle; look: Look }> = {
      glass: { style: 'glass', look: { bg: 'glass', bgOpacity: 1, borderWidth: 1.5, borderColor: 'white', glow: 0.2, radius: p.kind === 'pill' ? 999 : 24, padding: 'normal' } },
      neon: { style: 'neon', look: { bg: 'carbon', bgOpacity: 0.4, borderWidth: 4, borderColor: 'accent', glow: 1, double: true, radius: p.kind === 'pill' ? 999 : 26, padding: 'normal', ...(banner ? { line: 'none' } : {}) } },
      editorial: { style: 'glass', look: { bg: 'transparent', bgOpacity: 0, borderWidth: 0, glow: 0.3, line: 'left', lineWidth: 5, align: keep.align ?? 'left', font: keep.font ?? 'serif', padding: 'normal', radius: 0 } },
      solid: { style: 'solid', look: { bg: warm ? 'burgundy' : 'carbon', bgOpacity: 1, borderWidth: 0, glow: 0.2, radius: p.kind === 'pill' ? 999 : 12, padding: 'normal' } },
      badge: { style: 'solid', look: { bg: 'carbon', bgOpacity: 0.95, bevel: true, dashed: true, borderWidth: 2.5, borderColor: 'accent', glow: 0.35, font: keep.font ?? 'mono', upper: keep.upper ?? true, letterSpacing: keep.letterSpacing ?? 0.1, padding: 'normal', ...(banner ? {} : { line: 'none' }) } },
      gradient: { style: 'glass', look: { bg: 'gradient', bgOpacity: 1, borderWidth: 1.5, borderColor: 'accent', glow: 0.45, radius: p.kind === 'pill' ? 999 : 24, padding: 'normal' } },
    };
    const b = box[v];
    // la línea lateral del editorial pisa la del banner; en el resto el banner mantiene su línea superior
    const line: Look = p.kind !== 'banner' && v !== 'editorial' ? { line: 'none' } : {};
    return { style: b.style, look: { ...keep, ...line, ...CLEAR, ...b.look, variant: v } };
  }
  // tarjetas, sellos y placas: cambian de estilo y, si hace falta, suman una placa de fondo
  const rest: Record<VariantKey, { style: StickerStyle; look: Look }> = {
    glass: { style: pick('glass'), look: { glow: 0.3 } },
    neon: { style: pick('neon'), look: { glow: 1 } },
    editorial: { style: pick('paper', 'glass'), look: { glow: 0.2, font: keep.font ?? 'serif' } },
    solid: { style: pick('solid'), look: { glow: 0.3 } },
    badge: { style: pick('solid', 'neon'), look: { bg: 'carbon', bgOpacity: 0.95, bevel: true, dashed: true, borderWidth: 2.5, borderColor: 'accent', glow: 0.35, padding: 'compact' } },
    gradient: { style: pick('glass', 'neon'), look: { bg: 'gradient', bgOpacity: 1, borderWidth: 1.5, borderColor: 'accent', glow: 0.45, padding: 'compact', radius: 28 } },
  };
  const r = rest[v];
  return { style: r.style, look: { ...keep, ...CLEAR, ...r.look, variant: v } };
}
