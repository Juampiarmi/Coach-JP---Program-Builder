/**
 * Banco de plantillas "Arrancar en 1 clic": 11 composiciones listas para editar, en Story 9:16 y Feed 4:5.
 * Las posiciones son relativas a la zona segura (0–1), así que nada queda debajo de la interfaz de Instagram.
 * Sin precios inventados: los valores son placeholders ("$ XX.XXX", "Consultar") para completar.
 */
import type { AccentKey } from '@/brand/tokens';
import { kindSpec } from '@/data/library';
import { uid } from '@/lib/id';
import { fitIntoSafe, safeRect } from '@/lib/canvas/safe';
import type { FilterKey, FormatKey, Layer, Page, StickerKind, StickerProps } from '@/lib/types';
import { newPage } from '@/store/studio';

export interface TItem {
  kind: StickerKind;
  props?: Partial<StickerProps>;
  /** Posición relativa dentro de la zona segura. */
  fx: number;
  fy: number;
  scale?: number;
  rotation?: number;
}

export interface TemplateDef {
  id: string;
  name: string;
  category: 'Estadía' | 'Atmósfera' | 'Carta' | 'Ocasiones' | 'Info';
  desc: string;
  accent: AccentKey;
  bg: { solid: string; filter: FilterKey; intensity: number };
  /** Qué foto le queda bien (se muestra al cargarla). */
  photo: string;
  story: TItem[];
  feed: TItem[];
}

const PAY = 'Efectivo · Débito · Crédito · Transferencia';

export const TEMPLATE_PACK: TemplateDef[] = [
  {
    id: 'pernocte-finde',
    name: 'Pernocte de finde',
    category: 'Estadía',
    desc: 'Placa de modalidades en vidrio + sello neón + isotipo.',
    accent: 'pink',
    bg: { solid: '#1A0F1A', filter: 'magenta', intensity: 0.55 },
    photo: 'Suite con luz neón, cama tendida',
    story: [
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.06, scale: 0.42 },
      {
        kind: 'rates',
        props: {
          text: 'Pernocte de finde',
          meta: 'VIERNES Y SÁBADOS · 24 HS',
          style: 'glass',
          sub: PAY,
          items: [
            { label: 'Pernocte', detail: 'De 22 a 10 h', price: '$ XX.XXX' },
            { label: 'Turno extendido', detail: '4 horas', price: '$ XX.XXX' },
            { label: 'Turno estándar', detail: '2 horas', price: 'Consultar' },
          ],
        },
        fx: 0.5,
        fy: 0.55,
        scale: 0.95,
      },
      { kind: 'stamp', props: { text: 'La noche entera es suya' }, fx: 0.84, fy: 0.22, scale: 0.4, rotation: -10 },
    ],
    feed: [
      { kind: 'logo', props: { style: 'neon', sub: '' }, fx: 0.15, fy: 0.05, scale: 0.28 },
      {
        kind: 'rates',
        props: {
          text: 'Pernocte de finde',
          meta: 'VIERNES Y SÁBADOS · 24 HS',
          style: 'glass',
          sub: PAY,
          items: [
            { label: 'Pernocte', detail: 'De 22 a 10 h', price: '$ XX.XXX' },
            { label: 'Turno extendido', detail: '4 horas', price: '$ XX.XXX' },
            { label: 'Turno estándar', detail: '2 horas', price: 'Consultar' },
          ],
        },
        fx: 0.42,
        fy: 0.58,
        scale: 0.8,
      },
      { kind: 'stamp', props: { text: 'La noche entera es suya' }, fx: 0.83, fy: 0.2, scale: 0.42, rotation: -10 },
    ],
  },
  {
    id: 'noche-lluvia',
    name: 'Noche de lluvia en Tucumán',
    category: 'Atmósfera',
    desc: 'Titular sugerente con glow cian y CTA discreto.',
    accent: 'cyan',
    bg: { solid: '#0B1620', filter: 'cyan', intensity: 0.6 },
    photo: 'Ventana con gotas de lluvia y luz cálida adentro',
    story: [
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.06, scale: 0.4 },
      { kind: 'text', props: { text: 'Afuera llueve. Adentro, otra cosa.', style: 'neon', font: 'body', sub: 'Tucumán · noches de lluvia', boxW: 860 }, fx: 0.5, fy: 0.45, scale: 1 },
      { kind: 'pill', props: { text: 'Escribinos por DM', style: 'glass' }, fx: 0.5, fy: 0.94, scale: 0.9 },
    ],
    feed: [
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.07, scale: 0.34 },
      { kind: 'text', props: { text: 'Afuera llueve. Adentro, otra cosa.', style: 'neon', font: 'body', sub: 'Tucumán · noches de lluvia', boxW: 860 }, fx: 0.5, fy: 0.46, scale: 0.95 },
      { kind: 'pill', props: { text: 'Escribinos por DM', style: 'glass' }, fx: 0.5, fy: 0.9, scale: 0.85 },
    ],
  },
  {
    id: 'cocteleria',
    name: 'Promo tragos & coctelería 24 hs',
    category: 'Carta',
    desc: 'Carta elegante con 3 tragos y promo destacada.',
    accent: 'amber',
    bg: { solid: '#1D1408', filter: 'amber', intensity: 0.55 },
    photo: 'Tragos sobre barra oscura, luz ámbar',
    story: [
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.05, scale: 0.38 },
      {
        kind: 'menu',
        props: {
          text: 'Coctelería 24 hs',
          meta: 'SERVICIO A LA HABITACIÓN',
          style: 'glass',
          sub: 'Promo de la noche: consultá por DM',
          items: [
            { label: 'Gin tonic de autor', detail: 'Pepino, pimienta rosa y tónica premium', price: '$ XX.XXX' },
            { label: 'Espumante para dos', detail: 'Bien frío, con dos copas', price: '$ XX.XXX' },
            { label: 'Trago de la casa', detail: 'Preguntá por el de esta semana', price: 'Consultar' },
          ],
        },
        fx: 0.5,
        fy: 0.55,
        scale: 0.9,
      },
    ],
    feed: [
      {
        kind: 'menu',
        props: {
          text: 'Coctelería 24 hs',
          meta: 'SERVICIO A LA HABITACIÓN',
          style: 'glass',
          sub: 'Promo de la noche: consultá por DM',
          items: [
            { label: 'Gin tonic de autor', detail: 'Pepino, pimienta rosa y tónica premium', price: '$ XX.XXX' },
            { label: 'Espumante para dos', detail: 'Bien frío, con dos copas', price: '$ XX.XXX' },
            { label: 'Trago de la casa', detail: 'Preguntá por el de esta semana', price: 'Consultar' },
          ],
        },
        fx: 0.5,
        fy: 0.5,
        scale: 0.74,
      },
    ],
  },
  {
    id: 'suite-jacuzzi',
    name: 'Suite jacuzzi / hidromasaje',
    category: 'Estadía',
    desc: 'Encuadre limpio: píldora arriba, frase corta abajo y el centro libre para la foto.',
    accent: 'magenta',
    bg: { solid: '#1A0C1E', filter: 'magenta', intensity: 0.45 },
    photo: 'Jacuzzi con burbujas y luz LED',
    story: [
      { kind: 'pill', props: { text: 'Suite con jacuzzi', style: 'glass' }, fx: 0.5, fy: 0.03, scale: 0.95 },
      { kind: 'text', props: { text: 'Burbujas, luz baja y nadie que pregunte.', style: 'neon', font: 'body', boxW: 820 }, fx: 0.5, fy: 0.88, scale: 0.82 },
      { kind: 'logo', props: { style: 'neon', sub: '' }, fx: 0.5, fy: 0.115, scale: 0.28 },
    ],
    feed: [
      { kind: 'pill', props: { text: 'Suite con jacuzzi', style: 'glass' }, fx: 0.5, fy: 0.05, scale: 0.9 },
      { kind: 'text', props: { text: 'Burbujas, luz baja y nadie que pregunte.', style: 'neon', font: 'body', boxW: 860 }, fx: 0.5, fy: 0.88, scale: 0.78 },
    ],
  },
  {
    id: 'after-office',
    name: 'Escapada after office',
    category: 'Ocasiones',
    desc: 'Cinta diagonal neón + tarjeta VIP de turno corto.',
    accent: 'pink',
    bg: { solid: '#170D14', filter: 'dark', intensity: 0.5 },
    photo: 'Pasillo con puerta entreabierta y luz neón',
    story: [
      { kind: 'sash', props: { text: 'Después del trabajo, esto', style: 'neon' }, fx: 0.5, fy: 0.12, scale: 0.95, rotation: -10 },
      { kind: 'vip', props: { text: 'Turno corto, cero explicaciones', meta: 'AFTER OFFICE', sub: 'TURNO CORTO · 2 HS', style: 'solid' }, fx: 0.5, fy: 0.5, scale: 1.1, rotation: -5 },
      { kind: 'pill', props: { text: 'Sin reservas. Llegás y listo', style: 'glass' }, fx: 0.5, fy: 0.92, scale: 0.9 },
    ],
    feed: [
      { kind: 'sash', props: { text: 'Después del trabajo, esto', style: 'neon' }, fx: 0.5, fy: 0.13, scale: 0.9, rotation: -8 },
      { kind: 'vip', props: { text: 'Turno corto, cero explicaciones', meta: 'AFTER OFFICE', sub: 'TURNO CORTO · 2 HS', style: 'solid' }, fx: 0.5, fy: 0.53, scale: 1.05, rotation: -5 },
      { kind: 'pill', props: { text: 'Sin reservas. Llegás y listo', style: 'glass' }, fx: 0.5, fy: 0.9, scale: 0.85 },
    ],
  },
  {
    id: 'consulta-dm',
    name: 'Consulta rápida por DM',
    category: 'Info',
    desc: 'Minimalista, pensada para que escriban por mensaje directo.',
    accent: 'pink',
    bg: { solid: '#121212', filter: 'none', intensity: 0 },
    photo: 'Cualquier foto oscura y simple',
    story: [
      { kind: 'text', props: { text: '¿Dudas? Escribinos.', style: 'solid', font: 'display', accent: 'white', boxW: 900 }, fx: 0.5, fy: 0.36, scale: 1 },
      { kind: 'text', props: { text: 'Respondemos rápido y con total discreción.', style: 'glass', font: 'body', boxW: 1300 }, fx: 0.5, fy: 0.5, scale: 0.5 },
      { kind: 'pill', props: { text: 'Mandanos un mensaje directo', style: 'neon' }, fx: 0.5, fy: 0.66, scale: 1 },
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.93, scale: 0.38 },
    ],
    feed: [
      { kind: 'text', props: { text: '¿Dudas? Escribinos.', style: 'solid', font: 'display', accent: 'white', boxW: 900 }, fx: 0.5, fy: 0.33, scale: 0.95 },
      { kind: 'text', props: { text: 'Respondemos rápido y con total discreción.', style: 'glass', font: 'body', boxW: 1300 }, fx: 0.5, fy: 0.49, scale: 0.48 },
      { kind: 'pill', props: { text: 'Mandanos un mensaje directo', style: 'neon' }, fx: 0.5, fy: 0.65, scale: 0.95 },
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.9, scale: 0.34 },
    ],
  },
  {
    id: 'fecha-especial',
    name: 'Fecha especial / aniversario',
    category: 'Ocasiones',
    desc: 'Ticket de fecha estilizado + tag de regalo (21 de septiembre, 14 de febrero…).',
    accent: 'pink',
    bg: { solid: '#1C0D16', filter: 'magenta', intensity: 0.5 },
    photo: 'Copas de espumante y luz cálida',
    story: [
      { kind: 'ticket', props: { text: 'El 21 ya se sabe cómo se festeja', sub: '21 SEP', meta: 'ADMIT TWO · PRIMAVERA', style: 'paper' }, fx: 0.5, fy: 0.3, scale: 1.12, rotation: -6 },
      { kind: 'tag', props: { text: 'Un regalo que no se envuelve', meta: 'PARA VOS', style: 'paper' }, fx: 0.67, fy: 0.72, scale: 0.78, rotation: 8 },
      { kind: 'logo', props: { style: 'neon', sub: '' }, fx: 0.24, fy: 0.9, scale: 0.32 },
    ],
    feed: [
      { kind: 'ticket', props: { text: 'El 21 ya se sabe cómo se festeja', sub: '21 SEP', meta: 'ADMIT TWO · PRIMAVERA', style: 'paper' }, fx: 0.45, fy: 0.3, scale: 1.05, rotation: -6 },
      { kind: 'tag', props: { text: 'Un regalo que no se envuelve', meta: 'PARA VOS', style: 'paper' }, fx: 0.72, fy: 0.74, scale: 0.62, rotation: 8 },
    ],
  },
  {
    id: 'frase-complice',
    name: 'Frase cómplice nocturna',
    category: 'Atmósfera',
    desc: 'Solo tipografía + neón, para subir rápido sobre cualquier foto oscura.',
    accent: 'pink',
    bg: { solid: '#0F0F10', filter: 'dark', intensity: 0.6 },
    photo: 'Cualquier foto oscura',
    story: [
      { kind: 'text', props: { text: 'Nadie pregunta. Todos imaginan.', style: 'neon', font: 'body', boxW: 880 }, fx: 0.5, fy: 0.46, scale: 1.05 },
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.93, scale: 0.34 },
    ],
    feed: [
      { kind: 'text', props: { text: 'Nadie pregunta. Todos imaginan.', style: 'neon', font: 'body', boxW: 880 }, fx: 0.5, fy: 0.46, scale: 1 },
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.9, scale: 0.3 },
    ],
  },
  {
    id: 'aviso-pagos',
    name: 'Aviso: medios de pago & discreción',
    category: 'Info',
    desc: 'Placa de lectura rápida con chips de beneficios.',
    accent: 'cyan',
    bg: { solid: '#101418', filter: 'cyan', intensity: 0.45 },
    photo: 'Recepción o cochera, sin personas',
    story: [
      { kind: 'pill', props: { text: 'Aviso importante', style: 'neon' }, fx: 0.5, fy: 0.03, scale: 0.9 },
      {
        kind: 'features',
        props: {
          text: 'Discreción y medios de pago',
          meta: 'INFO ÚTIL · 24 HS',
          variant: 'grid',
          style: 'glass',
          sub: PAY,
          items: [
            { label: 'Cochera privada', icon: 'car' },
            { label: 'Abierto 24 hs', icon: 'clock' },
            { label: 'Ingreso discreto', icon: 'lock' },
            { label: 'Efectivo y transferencia', icon: 'cash' },
          ],
        },
        fx: 0.5,
        fy: 0.55,
        scale: 0.95,
      },
    ],
    feed: [
      { kind: 'pill', props: { text: 'Aviso importante', style: 'neon' }, fx: 0.5, fy: 0.04, scale: 0.85 },
      {
        kind: 'features',
        props: {
          text: 'Discreción y medios de pago',
          meta: 'INFO ÚTIL · 24 HS',
          variant: 'grid',
          style: 'glass',
          sub: PAY,
          items: [
            { label: 'Cochera privada', icon: 'car' },
            { label: 'Abierto 24 hs', icon: 'clock' },
            { label: 'Ingreso discreto', icon: 'lock' },
            { label: 'Efectivo y transferencia', icon: 'cash' },
          ],
        },
        fx: 0.5,
        fy: 0.56,
        scale: 0.8,
      },
    ],
  },
  {
    id: 'que-incluye',
    name: 'Qué incluye tu estadía',
    category: 'Estadía',
    desc: 'Lista visual con íconos minimalistas, ideal para carrusel.',
    accent: 'pink',
    bg: { solid: '#161016', filter: 'magenta', intensity: 0.45 },
    photo: 'Detalle de la suite: bata, amenities, luz',
    story: [
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.05, scale: 0.38 },
      {
        kind: 'features',
        props: {
          text: 'Qué incluye tu estadía',
          variant: 'list',
          style: 'glass',
          items: [
            { label: 'Suite climatizada', detail: 'Frío o calor a tu gusto', icon: 'snow' },
            { label: 'Higiene impecable', detail: 'Sábanas y toallas recién lavadas', icon: 'sparkle' },
            { label: 'Smart TV y música', detail: 'Elegí el clima de la noche', icon: 'tv' },
            { label: 'Carta de tragos 24 hs', detail: 'A la habitación', icon: 'drink' },
            { label: 'Cochera privada', detail: 'Ingreso discreto', icon: 'car' },
          ],
        },
        fx: 0.5,
        fy: 0.56,
        scale: 0.95,
      },
    ],
    feed: [
      {
        kind: 'features',
        props: {
          text: 'Qué incluye tu estadía',
          variant: 'list',
          style: 'glass',
          items: [
            { label: 'Suite climatizada', detail: 'Frío o calor a tu gusto', icon: 'snow' },
            { label: 'Higiene impecable', detail: 'Sábanas y toallas recién lavadas', icon: 'sparkle' },
            { label: 'Smart TV y música', detail: 'Elegí el clima de la noche', icon: 'tv' },
            { label: 'Carta de tragos 24 hs', detail: 'A la habitación', icon: 'drink' },
            { label: 'Cochera privada', detail: 'Ingreso discreto', icon: 'car' },
          ],
        },
        fx: 0.5,
        fy: 0.5,
        scale: 0.82,
      },
    ],
  },
  {
    id: 'aviso-mapa',
    name: 'Comunicado / Aviso con Mapa',
    category: 'Info',
    desc: 'Aviso operativo: banner con isotipo, foto o mapa al centro y estado del hotel abajo.',
    accent: 'pink',
    bg: { solid: '#0E0E10', filter: 'none', intensity: 0 },
    photo: 'Captura del mapa o foto del ingreso (cargala en el marco central)',
    story: [
      { kind: 'banner', props: { text: 'Aviso: cambio de ingreso por obras', sub: 'Ingresá por la calle lateral', style: 'solid', boxW: 1020, look: { logo: 'left', line: 'top', upper: true, bg: 'carbon', bgOpacity: 0.94, radius: 12 } }, fx: 0.5, fy: 0.1, scale: 1 },
      { kind: 'frame', props: { style: 'neon', boxW: 920, frameH: 780 }, fx: 0.5, fy: 0.49, scale: 1 },
      { kind: 'icon', props: { icon: 'arrowCurve', style: 'neon' }, fx: 0.83, fy: 0.27, scale: 0.42, rotation: 0 },
      { kind: 'banner', props: { text: 'El hotel funciona con normalidad.', sub: 'ABIERTO 24 HS.', style: 'solid', boxW: 940, look: { logo: 'hidden', line: 'none', radius: 999, bg: 'glass', bgOpacity: 1, dot: true, dotColor: 'green', align: 'center', borderWidth: 2, borderColor: 'accent', padding: 'normal', fontScale: 0.8 } }, fx: 0.5, fy: 0.9, scale: 1 },
    ],
    feed: [
      { kind: 'banner', props: { text: 'Aviso: cambio de ingreso por obras', sub: 'Ingresá por la calle lateral', style: 'solid', boxW: 976, look: { logo: 'left', line: 'top', upper: true, bg: 'carbon', bgOpacity: 0.94, radius: 12, logoSize: 110 } }, fx: 0.5, fy: 0.1, scale: 1 },
      { kind: 'frame', props: { style: 'neon', boxW: 820, frameH: 640 }, fx: 0.5, fy: 0.5, scale: 1 },
      { kind: 'banner', props: { text: 'El hotel funciona con normalidad.', sub: 'ABIERTO 24 HS.', style: 'solid', boxW: 900, look: { logo: 'hidden', line: 'none', radius: 999, bg: 'glass', bgOpacity: 1, dot: true, dotColor: 'green', align: 'center', borderWidth: 2, borderColor: 'accent', padding: 'normal', fontScale: 0.8 } }, fx: 0.5, fy: 0.9, scale: 0.95 },
    ],
  },
];

/** Formato de plantilla para un formato de proyecto: Story/Reel usan la versión vertical; Feed, la 4:5. */
export const templateFormat = (f: FormatKey): 'story' | 'feed45' => (f === 'story' || f === 'reel' ? 'story' : 'feed45');

/** Capas de la plantilla ubicadas en la zona segura del formato. */
export function templateLayers(def: TemplateDef, format: FormatKey): Layer[] {
  const items = format === 'story' || format === 'reel' ? def.story : def.feed;
  const r = safeRect(format, 0);
  return items.map((it) => {
    const spec = kindSpec(it.kind);
    const l: Layer = {
      id: uid('ly_'),
      props: { ...spec.defaults, kind: it.kind, accent: def.accent, ...it.props } as StickerProps,
      x: r.x + it.fx * r.w,
      y: r.y + it.fy * r.h,
      scale: it.scale ?? spec.scale ?? 1,
      rotation: it.rotation ?? 0,
      opacity: 1,
    };
    return { ...l, ...fitIntoSafe(l, format, 1) };
  });
}

/** Página completa (fondo de marca + capas) lista para un proyecto nuevo. */
export function templatePage(def: TemplateDef, format: FormatKey): Page {
  const pg = newPage(1);
  pg.background = { ...pg.background, solid: def.bg.solid, filter: def.bg.filter, intensity: def.bg.intensity };
  pg.layers = templateLayers(def, format);
  return pg;
}
