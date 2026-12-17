/**
 * Catálogo ampliado de recursos vectoriales: formas y líneas, sellos y badges comerciales,
 * señalética y elementos de luz. Todo se colorea con el acento, se voltea, se estira y admite brillo neón.
 */
import type { AccentKey } from '@/brand/tokens';
import { SHAPES, SIGNS } from '@/lib/canvas/stickers';
import type { Layer, StickerKind, StickerProps } from '@/lib/types';

export type CatalogCat = 'formas' | 'sellos' | 'senales' | 'luz';

export const CATALOG_CATS: Record<CatalogCat, string> = {
  formas: 'Formas',
  sellos: 'Sellos & badges',
  senales: 'Señalética',
  luz: 'Luz & deco',
};

export interface CatalogItem {
  id: string;
  cat: CatalogCat;
  name: string;
  kind: StickerKind;
  props: Partial<StickerProps>;
  /** Acento fijo (si no, usa el acento elegido en el panel). */
  accent?: AccentKey;
  /** Ajustes de la capa al insertarla (modo de fusión, animación, escala). */
  place?: Partial<Layer>;
}

const shapes: CatalogItem[] = Object.entries(SHAPES)
  .filter(([k]) => k !== 'orb' && k !== 'corners')
  .map(([k, s]) => ({ id: `shape-${k}`, cat: 'formas', name: s.name, kind: 'shape', props: { icon: k, style: 'neon', text: '' } }));

const seals: CatalogItem[] = [
  { id: 'seal-24', cat: 'sellos', name: 'Sello giratorio 24 hs', kind: 'badge', props: { icon: 'seal', text: 'ABIERTO 24 HS · DISCRECIÓN TOTAL', sub: '24', meta: 'HOTEL GEA', style: 'neon' }, place: { anim: 'spin', scale: 0.8, rotation: 0 } },
  { id: 'b-promo', cat: 'sellos', name: 'Promo noche', kind: 'badge', props: { icon: 'rounded', text: 'PROMO NOCHE', style: 'neon' } },
  { id: 'b-pernocte', cat: 'sellos', name: 'Pernocte', kind: 'badge', props: { icon: 'ribbon', text: 'PERNOCTE', style: 'solid' } },
  { id: 'b-suite', cat: 'sellos', name: 'Nueva suite', kind: 'badge', props: { icon: 'rounded', text: 'NUEVA SUITE', style: 'solid' } },
  { id: 'b-dos', cat: 'sellos', name: 'Solo para dos', kind: 'badge', props: { icon: 'bubble', text: 'SOLO PARA DOS', style: 'neon' } },
  { id: 'b-cochera', cat: 'sellos', name: 'Cochera privada', kind: 'badge', props: { icon: 'ribbon', text: 'COCHERA PRIVADA', style: 'glass' } },
  { id: 'b-room', cat: 'sellos', name: 'Room service 24H', kind: 'badge', props: { icon: 'rounded', text: 'ROOM SERVICE 24H', style: 'glass' } },
  { id: 'b-tag', cat: 'sellos', name: 'Etiqueta de precio', kind: 'badge', props: { icon: 'tagPrice', text: '$ XX.XXX', sub: 'PERNOCTE', style: 'solid' }, place: { rotation: 6 } },
  { id: 'b-off', cat: 'sellos', name: 'Burbuja descuento', kind: 'badge', props: { icon: 'bubble', text: '-20% OFF', sub: 'SOLO HOY', style: 'neon' }, accent: 'amber' },
];

const signs: CatalogItem[] = Object.entries(SIGNS).map(([k, name]) => ({
  id: `sign-${k}`,
  cat: 'senales',
  name,
  kind: 'icon',
  props: { icon: k, style: 'solid' },
  accent: k === 'alert' || k === 'barrier' ? 'amber' : undefined,
}));

const light: CatalogItem[] = [
  ...(['pink', 'magenta', 'amber', 'cyan'] as AccentKey[]).map((a) => ({
    id: `orb-${a}`,
    cat: 'luz' as const,
    name: `Halo ${a === 'pink' ? 'rosa' : a === 'magenta' ? 'violeta' : a === 'amber' ? 'ámbar' : 'cyan'}`,
    kind: 'shape' as const,
    props: { icon: 'orb', style: 'neon' as const, text: '' },
    accent: a,
    place: { blend: 'screen' as const },
  })),
  { id: 'corners-neon', cat: 'luz', name: 'Esquineros neón (visor)', kind: 'shape', props: { icon: 'corners', style: 'neon', text: '' } },
  { id: 'corners-glass', cat: 'luz', name: 'Esquineros blancos VIP', kind: 'shape', props: { icon: 'corners', style: 'glass', text: '', look: { lineWidth: 4 } } },
  { id: 'star-glow', cat: 'luz', name: 'Destello sólido', kind: 'shape', props: { icon: 'star4', style: 'solid', text: '' }, place: { scale: 0.4 } },
  { id: 'star5-neon', cat: 'luz', name: 'Estrella neón', kind: 'shape', props: { icon: 'star5', style: 'neon', text: '' }, place: { scale: 0.4 } },
  { id: 'stars5-review', cat: 'luz', name: '5 estrellas (reseña)', kind: 'shape', props: { icon: 'stars5', style: 'neon', text: '' }, place: { scale: 0.7 } },
];

export const CATALOG: CatalogItem[] = [...shapes, ...seals, ...signs, ...light];
