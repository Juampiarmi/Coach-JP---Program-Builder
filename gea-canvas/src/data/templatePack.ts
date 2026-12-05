/**
 * Banco de plantillas "Arrancar en 1 clic": composiciones listas para editar, en Story 9:16 y Feed 4:5.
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
  /** Ajustes extra de la capa (modo de fusión, animación, estirado, espejo). */
  place?: Partial<Layer>;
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
  /** Carrusel: páginas siguientes (se crean conectadas en "Páginas"). */
  extraPages?: { story: TItem[]; feed: TItem[]; bg?: TemplateDef['bg'] }[];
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
  {
    id: 'promo-flash',
    name: 'Promo Flash Nocturna',
    category: 'Ocasiones',
    desc: 'Halos de luz neón, sello giratorio 24 hs y placa de turnos con precio a completar.',
    accent: 'pink',
    bg: { solid: '#120A12', filter: 'magenta', intensity: 0.5 },
    photo: 'Foto oscura de la suite con luces bajas',
    story: [
      { kind: 'shape', props: { icon: 'orb', style: 'neon', text: '' }, fx: 0.18, fy: 0.12, scale: 1.1, place: { blend: 'screen' } },
      { kind: 'shape', props: { icon: 'orb', style: 'neon', text: '', accent: 'magenta' }, fx: 0.86, fy: 0.78, scale: 1, place: { blend: 'screen' } },
      { kind: 'text', props: { text: 'Promo flash', style: 'neon', font: 'display', boxW: 900 }, fx: 0.42, fy: 0.1, scale: 0.95 },
      { kind: 'badge', props: { icon: 'seal', text: 'ABIERTO 24 HS · DISCRECIÓN TOTAL', sub: '24', meta: 'HOTEL GEA', style: 'neon' }, fx: 0.82, fy: 0.26, scale: 0.5, place: { anim: 'spin' } },
      { kind: 'rates', props: { text: 'Solo esta noche', meta: 'PROMO FLASH · CUPOS LIMITADOS', sub: '', style: 'glass', items: [ { label: 'Turno 3 horas', detail: 'Suite clásica', price: '$ XX.XXX' }, { label: 'Turno 3 horas', detail: 'Suite jacuzzi', price: '$ XX.XXX' }, { label: 'Pernocte', detail: 'De 22 a 10 h', price: 'Consultar' } ] }, fx: 0.5, fy: 0.57, scale: 1.05 },
      { kind: 'pill', props: { text: 'Válido hoy hasta las 23:59', style: 'neon' }, fx: 0.5, fy: 0.93, scale: 0.9 },
    ],
    feed: [
      { kind: 'shape', props: { icon: 'orb', style: 'neon', text: '' }, fx: 0.15, fy: 0.12, scale: 0.9, place: { blend: 'screen' } },
      { kind: 'shape', props: { icon: 'orb', style: 'neon', text: '', accent: 'magenta' }, fx: 0.88, fy: 0.82, scale: 0.8, place: { blend: 'screen' } },
      { kind: 'text', props: { text: 'Promo flash', style: 'neon', font: 'display', boxW: 900 }, fx: 0.4, fy: 0.08, scale: 0.85 },
      { kind: 'badge', props: { icon: 'seal', text: 'ABIERTO 24 HS · DISCRECIÓN TOTAL', sub: '24', meta: 'HOTEL GEA', style: 'neon' }, fx: 0.86, fy: 0.12, scale: 0.4, place: { anim: 'spin' } },
      { kind: 'rates', props: { text: 'Solo esta noche', meta: 'PROMO FLASH · CUPOS LIMITADOS', sub: '', style: 'glass', items: [ { label: 'Turno 3 horas', detail: 'Suite clásica', price: '$ XX.XXX' }, { label: 'Turno 3 horas', detail: 'Suite jacuzzi', price: '$ XX.XXX' }, { label: 'Pernocte', detail: 'De 22 a 10 h', price: 'Consultar' } ] }, fx: 0.5, fy: 0.55, scale: 0.88 },
      { kind: 'pill', props: { text: 'Válido hoy hasta las 23:59', style: 'neon' }, fx: 0.5, fy: 0.94, scale: 0.8 },
    ],
  },
  {
    id: 'comparativa-suites',
    name: 'Comparativa de Suites / Tarifas',
    category: 'Estadía',
    desc: 'Dos columnas de vidrio lado a lado para comparar suites y precios.',
    accent: 'cyan',
    bg: { solid: '#0B1218', filter: 'cyan', intensity: 0.45 },
    photo: 'Foto amplia de una suite (queda detrás de las dos columnas)',
    story: [
      { kind: 'text', props: { text: 'Elegí tu suite', style: 'neon', font: 'display', boxW: 900 }, fx: 0.5, fy: 0.08, scale: 0.9 },
      { kind: 'shape', props: { icon: 'divider2', style: 'neon', text: '' }, fx: 0.5, fy: 0.17, scale: 0.8 },
      { kind: 'rates', props: { text: 'Suite clásica', meta: 'CONFORT · 24 HS', sub: '', style: 'glass', items: [ { label: 'Turno 2 h', price: '$ XX.XXX' }, { label: 'Turno 4 h', price: '$ XX.XXX' }, { label: 'Pernocte', price: '$ XX.XXX' } ] }, fx: 0.255, fy: 0.5, scale: 0.62 },
      { kind: 'rates', props: { text: 'Suite jacuzzi', meta: 'HIDROMASAJE · 24 HS', sub: '', style: 'glass', accent: 'pink', items: [ { label: 'Turno 2 h', price: '$ XX.XXX' }, { label: 'Turno 4 h', price: '$ XX.XXX' }, { label: 'Pernocte', price: '$ XX.XXX' } ] }, fx: 0.745, fy: 0.5, scale: 0.62 },
      { kind: 'pill', props: { text: 'Consultá disponibilidad por DM', style: 'glass' }, fx: 0.5, fy: 0.84, scale: 0.9 },
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.96, scale: 0.3 },
    ],
    feed: [
      { kind: 'text', props: { text: 'Elegí tu suite', style: 'neon', font: 'display', boxW: 900 }, fx: 0.5, fy: 0.07, scale: 0.85 },
      { kind: 'rates', props: { text: 'Suite clásica', meta: 'CONFORT · 24 HS', sub: '', style: 'glass', items: [ { label: 'Turno 2 h', price: '$ XX.XXX' }, { label: 'Turno 4 h', price: '$ XX.XXX' }, { label: 'Pernocte', price: '$ XX.XXX' } ] }, fx: 0.255, fy: 0.5, scale: 0.6 },
      { kind: 'rates', props: { text: 'Suite jacuzzi', meta: 'HIDROMASAJE · 24 HS', sub: '', style: 'glass', accent: 'pink', items: [ { label: 'Turno 2 h', price: '$ XX.XXX' }, { label: 'Turno 4 h', price: '$ XX.XXX' }, { label: 'Pernocte', price: '$ XX.XXX' } ] }, fx: 0.745, fy: 0.5, scale: 0.6 },
      { kind: 'pill', props: { text: 'Consultá disponibilidad por DM', style: 'glass' }, fx: 0.5, fy: 0.92, scale: 0.85 },
    ],
  },
  {
    id: 'nuevo-trago',
    name: 'Nuevo Trago / Carta VIP',
    category: 'Carta',
    desc: 'Marco vertical para la foto del trago, badge NUEVO y ficha de ingredientes con precio.',
    accent: 'amber',
    bg: { solid: '#160F08', filter: 'amber', intensity: 0.5 },
    photo: 'Foto vertical del trago (cargala en el marco)',
    story: [
      { kind: 'shape', props: { icon: 'orb', style: 'neon', text: '' }, fx: 0.5, fy: 0.34, scale: 1.3, place: { blend: 'screen' } },
      { kind: 'frame', props: { style: 'glass', boxW: 640, frameH: 820 }, fx: 0.5, fy: 0.35, scale: 1 },
      { kind: 'badge', props: { icon: 'rounded', text: 'NUEVO', style: 'solid' }, fx: 0.8, fy: 0.06, scale: 0.8, rotation: 8 },
      { kind: 'banner', props: { text: 'Gin neón', sub: 'Gin · tónica de pomelo · romero · pimienta rosa', style: 'glass', boxW: 900, look: { variant: 'gradient', bg: 'gradient', bgOpacity: 1, borderWidth: 1.5, borderColor: 'accent', glow: 0.45, radius: 24, logo: 'hidden', line: 'none', font: 'serif', align: 'center', upper: false, fontScale: 1.5 } }, fx: 0.5, fy: 0.78, scale: 1 },
      { kind: 'badge', props: { icon: 'tagPrice', text: '$ XX.XXX', sub: 'A LA SUITE', style: 'solid' }, fx: 0.85, fy: 0.62, scale: 0.6, rotation: 8 },
      { kind: 'pill', props: { text: 'Pedilo desde tu habitación · 24 hs', style: 'glass' }, fx: 0.5, fy: 0.95, scale: 0.85 },
    ],
    feed: [
      { kind: 'frame', props: { style: 'glass', boxW: 560, frameH: 720 }, fx: 0.3, fy: 0.5, scale: 1 },
      { kind: 'badge', props: { icon: 'rounded', text: 'NUEVO', style: 'solid' }, fx: 0.5, fy: 0.12, scale: 0.7, rotation: 8 },
      { kind: 'text', props: { text: 'Gin neón', style: 'glass', font: 'serif', boxW: 420, look: { font: 'serif', align: 'left', upper: false, fontScale: 1.1, bg: 'transparent', line: 'left', lineWidth: 5 } }, fx: 0.79, fy: 0.36, scale: 0.85 },
      { kind: 'text', props: { text: 'Gin · tónica de pomelo · romero · pimienta rosa', style: 'glass', boxW: 420, look: { font: 'body', align: 'left', fontScale: 0.42, bg: 'transparent' } }, fx: 0.79, fy: 0.54, scale: 0.85 },
      { kind: 'badge', props: { icon: 'tagPrice', text: '$ XX.XXX', sub: 'A LA SUITE', style: 'solid' }, fx: 0.79, fy: 0.76, scale: 0.55, rotation: 6 },
    ],
  },
  {
    id: 'aviso-desvio',
    name: 'Aviso Importante / Corte o Desvío',
    category: 'Info',
    desc: 'Banner de alerta, señalética de obra y flechas de desvío, con zócalo de estado abajo.',
    accent: 'amber',
    bg: { solid: '#0F0E0C', filter: 'none', intensity: 0 },
    photo: 'Foto de la calle o del ingreso (opcional)',
    story: [
      { kind: 'banner', props: { text: 'Atención: corte de calle', sub: 'Desvío por obras municipales', style: 'solid', boxW: 1020, look: { logo: 'left', line: 'top', upper: true, bg: 'carbon', bgOpacity: 0.95, radius: 12 } }, fx: 0.5, fy: 0.08, scale: 1 },
      { kind: 'icon', props: { icon: 'alert', style: 'solid' }, fx: 0.5, fy: 0.3, scale: 0.85 },
      { kind: 'icon', props: { icon: 'barrier', style: 'neon' }, fx: 0.2, fy: 0.3, scale: 0.55 },
      { kind: 'icon', props: { icon: 'curveRight', style: 'neon', accent: 'cyan' }, fx: 0.8, fy: 0.3, scale: 0.6 },
      { kind: 'text', props: { text: 'Ingresá por la calle lateral', style: 'glass', boxW: 900, look: { font: 'body', fontScale: 0.75, bg: 'glass', bgOpacity: 1, radius: 24, borderWidth: 1.5, borderColor: 'white' } }, fx: 0.5, fy: 0.53, scale: 1 },
      { kind: 'shape', props: { icon: 'lineArrow', style: 'neon', text: '', accent: 'cyan' }, fx: 0.5, fy: 0.67, scale: 0.9 },
      { kind: 'banner', props: { text: 'Seguimos atendiendo con normalidad.', sub: 'ABIERTO 24 HS.', style: 'solid', boxW: 940, accent: 'pink', look: { logo: 'hidden', line: 'none', radius: 999, bg: 'glass', bgOpacity: 1, dot: true, dotColor: 'green', align: 'center', borderWidth: 2, borderColor: 'accent', fontScale: 0.8 } }, fx: 0.5, fy: 0.9, scale: 1 },
    ],
    feed: [
      { kind: 'banner', props: { text: 'Atención: corte de calle', sub: 'Desvío por obras municipales', style: 'solid', boxW: 976, look: { logo: 'left', line: 'top', upper: true, bg: 'carbon', bgOpacity: 0.95, radius: 12, logoSize: 110 } }, fx: 0.5, fy: 0.09, scale: 1 },
      { kind: 'icon', props: { icon: 'alert', style: 'solid' }, fx: 0.5, fy: 0.33, scale: 0.75 },
      { kind: 'icon', props: { icon: 'barrier', style: 'neon' }, fx: 0.2, fy: 0.33, scale: 0.5 },
      { kind: 'icon', props: { icon: 'curveRight', style: 'neon', accent: 'cyan' }, fx: 0.8, fy: 0.33, scale: 0.55 },
      { kind: 'text', props: { text: 'Ingresá por la calle lateral', style: 'glass', boxW: 900, look: { font: 'body', fontScale: 0.7, bg: 'glass', bgOpacity: 1, radius: 24, borderWidth: 1.5, borderColor: 'white' } }, fx: 0.5, fy: 0.58, scale: 0.95 },
      { kind: 'banner', props: { text: 'Seguimos atendiendo con normalidad.', sub: 'ABIERTO 24 HS.', style: 'solid', boxW: 900, accent: 'pink', look: { logo: 'hidden', line: 'none', radius: 999, bg: 'glass', bgOpacity: 1, dot: true, dotColor: 'green', align: 'center', borderWidth: 2, borderColor: 'accent', fontScale: 0.8 } }, fx: 0.5, fy: 0.9, scale: 0.95 },
    ],
  },
  {
    id: 'story-interactiva',
    name: 'Story Interactiva (Encuesta / Preguntas)',
    category: 'Ocasiones',
    desc: 'Pregunta grande y un espacio punteado exacto para pegar encima el sticker nativo de Instagram.',
    accent: 'magenta',
    bg: { solid: '#140B16', filter: 'magenta', intensity: 0.4 },
    photo: 'Foto suave o desenfocada de la suite',
    story: [
      { kind: 'text', props: { text: '¿Qué plan preferís esta noche?', style: 'neon', font: 'body', boxW: 900 }, fx: 0.5, fy: 0.18, scale: 0.9 },
      { kind: 'shape', props: { icon: 'rect', style: 'glass', text: 'Pegá acá el sticker de encuesta o preguntas', boxW: 860, frameH: 420, look: { dashed: true, lineWidth: 4, radius: 48, bgOpacity: 0.55, fontScale: 0.5 } }, fx: 0.5, fy: 0.52, scale: 1 },
      { kind: 'shape', props: { icon: 'corners', style: 'neon', text: '', boxW: 940, frameH: 500 }, fx: 0.5, fy: 0.52, scale: 1 },
      { kind: 'text', props: { text: 'Respondé y te contamos una sorpresa', style: 'glass', boxW: 1200 }, fx: 0.5, fy: 0.8, scale: 0.45 },
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.95, scale: 0.32 },
    ],
    feed: [
      { kind: 'text', props: { text: '¿Qué plan preferís esta noche?', style: 'neon', font: 'body', boxW: 900 }, fx: 0.5, fy: 0.14, scale: 0.85 },
      { kind: 'shape', props: { icon: 'rect', style: 'glass', text: 'Respondé en los comentarios', boxW: 860, frameH: 420, look: { dashed: true, lineWidth: 4, radius: 48, bgOpacity: 0.55, fontScale: 0.55 } }, fx: 0.5, fy: 0.52, scale: 1 },
      { kind: 'shape', props: { icon: 'corners', style: 'neon', text: '', boxW: 940, frameH: 500 }, fx: 0.5, fy: 0.52, scale: 1 },
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.92, scale: 0.3 },
    ],
  },
  {
    id: 'finde-elegante',
    name: 'Placa Elegante de Fin de Semana',
    category: 'Atmósfera',
    desc: 'Serif editorial grande con divisorias finas: sobria, para el viernes a la tarde.',
    accent: 'white',
    bg: { solid: '#0D0D0E', filter: 'dark', intensity: 0.55 },
    photo: 'Detalle en penumbra: sábanas, copas o luz cálida',
    story: [
      { kind: 'text', props: { text: 'Hotel GEA', style: 'glass', boxW: 900, look: { font: 'mono', fontScale: 0.3, letterSpacing: 0.3, upper: true, bg: 'transparent' } }, fx: 0.5, fy: 0.24, scale: 1 },
      { kind: 'shape', props: { icon: 'line', style: 'glass', text: '', boxW: 620, look: { lineWidth: 2 } }, fx: 0.5, fy: 0.3, scale: 1 },
      { kind: 'text', props: { text: 'El fin de semana empieza acá', style: 'glass', boxW: 900, look: { font: 'serif', fontScale: 1.05, upper: false, lineHeight: 1.05, bg: 'transparent' } }, fx: 0.5, fy: 0.45, scale: 1 },
      { kind: 'shape', props: { icon: 'divider', style: 'glass', text: '', boxW: 620, look: { lineWidth: 2 } }, fx: 0.5, fy: 0.6, scale: 1 },
      { kind: 'text', props: { text: 'Viernes a domingo · Pernocte desde $ XX.XXX', style: 'glass', boxW: 900, look: { font: 'serif', fontScale: 0.4, upper: false, bg: 'transparent' } }, fx: 0.5, fy: 0.68, scale: 1 },
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.93, scale: 0.3 },
    ],
    feed: [
      { kind: 'text', props: { text: 'Hotel GEA', style: 'glass', boxW: 900, look: { font: 'mono', fontScale: 0.3, letterSpacing: 0.3, upper: true, bg: 'transparent' } }, fx: 0.5, fy: 0.2, scale: 1 },
      { kind: 'shape', props: { icon: 'line', style: 'glass', text: '', boxW: 620, look: { lineWidth: 2 } }, fx: 0.5, fy: 0.27, scale: 1 },
      { kind: 'text', props: { text: 'El fin de semana empieza acá', style: 'glass', boxW: 900, look: { font: 'serif', fontScale: 1, upper: false, lineHeight: 1.05, bg: 'transparent' } }, fx: 0.5, fy: 0.45, scale: 1 },
      { kind: 'shape', props: { icon: 'divider', style: 'glass', text: '', boxW: 620, look: { lineWidth: 2 } }, fx: 0.5, fy: 0.63, scale: 1 },
      { kind: 'text', props: { text: 'Viernes a domingo · Pernocte desde $ XX.XXX', style: 'glass', boxW: 900, look: { font: 'serif', fontScale: 0.4, upper: false, bg: 'transparent' } }, fx: 0.5, fy: 0.72, scale: 1 },
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.92, scale: 0.28 },
    ],
  },
  {
    id: 'disponible-ahora',
    name: 'Disponibilidad en Vivo',
    category: 'Estadía',
    desc: 'Badge verde “Disponible ahora” con brillo, marco central para la suite y CTA directo.',
    accent: 'pink',
    bg: { solid: '#0E0F12', filter: 'neon', intensity: 0.5 },
    photo: 'Suite VIP lista, luces encendidas',
    story: [
      { kind: 'banner', props: { text: 'Disponible ahora', sub: '', style: 'solid', boxW: 760, look: { logo: 'hidden', line: 'none', radius: 999, bg: 'carbon', bgOpacity: 0.9, dot: true, dotColor: 'green', borderColor: 'green', borderWidth: 3, glow: 0.7, align: 'center', upper: true, fontScale: 0.85 } }, fx: 0.5, fy: 0.05, scale: 1 },
      { kind: 'text', props: { text: 'Suite VIP libre', style: 'neon', font: 'body', boxW: 900 }, fx: 0.5, fy: 0.16, scale: 0.85 },
      { kind: 'frame', props: { style: 'glass', boxW: 860, frameH: 720 }, fx: 0.5, fy: 0.52, scale: 1 },
      { kind: 'shape', props: { icon: 'corners', style: 'neon', text: '', boxW: 920, frameH: 780 }, fx: 0.5, fy: 0.52, scale: 1 },
      { kind: 'pill', props: { text: 'Vení ahora · Ingreso directo', style: 'neon' }, fx: 0.5, fy: 0.9, scale: 0.95 },
    ],
    feed: [
      { kind: 'banner', props: { text: 'Disponible ahora', sub: '', style: 'solid', boxW: 700, look: { logo: 'hidden', line: 'none', radius: 999, bg: 'carbon', bgOpacity: 0.9, dot: true, dotColor: 'green', borderColor: 'green', borderWidth: 3, glow: 0.7, align: 'center', upper: true, fontScale: 0.85 } }, fx: 0.5, fy: 0.05, scale: 1 },
      { kind: 'frame', props: { style: 'glass', boxW: 860, frameH: 760 }, fx: 0.5, fy: 0.47, scale: 1 },
      { kind: 'text', props: { text: 'Suite VIP libre', style: 'neon', font: 'body', boxW: 900 }, fx: 0.5, fy: 0.82, scale: 0.7 },
      { kind: 'pill', props: { text: 'Vení ahora · Ingreso directo', style: 'neon' }, fx: 0.5, fy: 0.94, scale: 0.85 },
    ],
  },
  {
    id: 'resena-anonima',
    name: 'Reseña Anónima',
    category: 'Atmósfera',
    desc: 'Tarjeta de vidrio con 5 estrellas neón y una cita anónima de un huésped.',
    accent: 'pink',
    bg: { solid: '#120B12', filter: 'cine', intensity: 0.6 },
    photo: 'Detalle desenfocado de la suite',
    story: [
      { kind: 'shape', props: { icon: 'rect', style: 'glass', text: '', boxW: 960, frameH: 900, look: { radius: 48, bgOpacity: 0.8, lineWidth: 2 } }, fx: 0.5, fy: 0.48, scale: 1 },
      { kind: 'shape', props: { icon: 'stars5', style: 'neon', text: '', boxW: 620, frameH: 120 }, fx: 0.5, fy: 0.24, scale: 1 },
      { kind: 'text', props: { text: '“Volvimos por segunda vez y fue todavía mejor. Discreción total y la suite impecable.”', style: 'glass', boxW: 800, look: { font: 'serif', fontScale: 0.7, upper: false, lineHeight: 1.15, bg: 'transparent' } }, fx: 0.5, fy: 0.5, scale: 1 },
      { kind: 'text', props: { text: '— Huésped anónimo', style: 'glass', boxW: 800, look: { font: 'mono', fontScale: 0.3, letterSpacing: 0.2, upper: true, bg: 'transparent' } }, fx: 0.5, fy: 0.72, scale: 1 },
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.94, scale: 0.3 },
    ],
    feed: [
      { kind: 'shape', props: { icon: 'rect', style: 'glass', text: '', boxW: 940, frameH: 900, look: { radius: 48, bgOpacity: 0.8, lineWidth: 2 } }, fx: 0.5, fy: 0.46, scale: 1 },
      { kind: 'shape', props: { icon: 'stars5', style: 'neon', text: '', boxW: 600, frameH: 116 }, fx: 0.5, fy: 0.2, scale: 1 },
      { kind: 'text', props: { text: '“Volvimos por segunda vez y fue todavía mejor. Discreción total y la suite impecable.”', style: 'glass', boxW: 780, look: { font: 'serif', fontScale: 0.66, upper: false, lineHeight: 1.15, bg: 'transparent' } }, fx: 0.5, fy: 0.47, scale: 1 },
      { kind: 'text', props: { text: '— Huésped anónimo', style: 'glass', boxW: 800, look: { font: 'mono', fontScale: 0.3, letterSpacing: 0.2, upper: true, bg: 'transparent' } }, fx: 0.5, fy: 0.72, scale: 1 },
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.93, scale: 0.28 },
    ],
  },
  {
    id: 'gift-card',
    name: 'Gift Card / Voucher GEA',
    category: 'Ocasiones',
    desc: 'Tarjeta negra metalizada con acentos neón y campos editables “Válido por” y “De / Para”.',
    accent: 'pink',
    bg: { solid: '#0B0A0C', filter: 'dark', intensity: 0.5 },
    photo: 'Fondo oscuro o textura (opcional)',
    story: [
      { kind: 'text', props: { text: 'Regalá una noche', style: 'neon', font: 'body', boxW: 900 }, fx: 0.5, fy: 0.1, scale: 0.85 },
      { kind: 'shape', props: { icon: 'orb', style: 'neon', text: '' }, fx: 0.5, fy: 0.4, scale: 1.2, place: { blend: 'screen' } },
      { kind: 'vip', props: { text: 'Gift Card GEA', sub: 'VÁLIDO POR: 1 PERNOCTE', meta: 'VOUCHER', style: 'solid', look: { variant: 'gradient', bg: 'gradient', borderWidth: 2, borderColor: 'accent', glow: 0.6, bevel: true } }, fx: 0.5, fy: 0.4, scale: 1.35, rotation: -4 },
      { kind: 'banner', props: { text: 'De: ………  ·  Para: ………', sub: 'Vence: ../../....', style: 'glass', boxW: 900, look: { logo: 'hidden', line: 'none', bg: 'glass', bgOpacity: 1, radius: 24, align: 'center', upper: false, dashed: true, borderWidth: 2, borderColor: 'white' } }, fx: 0.5, fy: 0.72, scale: 1 },
      { kind: 'pill', props: { text: 'Pedila por DM · Lista en el día', style: 'neon' }, fx: 0.5, fy: 0.92, scale: 0.85 },
    ],
    feed: [
      { kind: 'text', props: { text: 'Regalá una noche', style: 'neon', font: 'body', boxW: 900 }, fx: 0.5, fy: 0.08, scale: 0.75 },
      { kind: 'vip', props: { text: 'Gift Card GEA', sub: 'VÁLIDO POR: 1 PERNOCTE', meta: 'VOUCHER', style: 'solid', look: { variant: 'gradient', bg: 'gradient', borderWidth: 2, borderColor: 'accent', glow: 0.6, bevel: true } }, fx: 0.5, fy: 0.4, scale: 1.3, rotation: -4 },
      { kind: 'banner', props: { text: 'De: ………  ·  Para: ………', sub: 'Vence: ../../....', style: 'glass', boxW: 880, look: { logo: 'hidden', line: 'none', bg: 'glass', bgOpacity: 1, radius: 24, align: 'center', upper: false, dashed: true, borderWidth: 2, borderColor: 'white' } }, fx: 0.5, fy: 0.75, scale: 1 },
      { kind: 'pill', props: { text: 'Pedila por DM', style: 'neon' }, fx: 0.5, fy: 0.93, scale: 0.8 },
    ],
  },
  {
    id: 'faq-rapido',
    name: 'FAQ Rápido',
    category: 'Info',
    desc: 'Tres preguntas frecuentes en tarjetas de vidrio: reservas, cochera y medios de pago.',
    accent: 'cyan',
    bg: { solid: '#0A1014', filter: 'cyan', intensity: 0.4 },
    photo: 'Pasillo o ingreso en penumbra',
    story: [
      { kind: 'text', props: { text: 'Preguntas frecuentes', style: 'neon', font: 'body', boxW: 900 }, fx: 0.5, fy: 0.08, scale: 0.85 },
      { kind: 'banner', props: { text: '¿Hay que reservar?', sub: 'No, ingreso directo las 24 hs.', style: 'glass', boxW: 1000, look: { logo: 'hidden', line: 'left', lineWidth: 6, bg: 'glass', bgOpacity: 1, radius: 28, align: 'left', upper: false, borderWidth: 1.5, borderColor: 'white' } }, fx: 0.5, fy: 0.3, scale: 1 },
      { kind: 'banner', props: { text: '¿Cochera privada?', sub: 'Sí, 100% discreta.', style: 'glass', boxW: 1000, look: { logo: 'hidden', line: 'left', lineWidth: 6, bg: 'glass', bgOpacity: 1, radius: 28, align: 'left', upper: false, borderWidth: 1.5, borderColor: 'white' } }, fx: 0.5, fy: 0.52, scale: 1 },
      { kind: 'banner', props: { text: '¿Medios de pago?', sub: 'Efectivo, tarjetas y QR.', style: 'glass', boxW: 1000, look: { logo: 'hidden', line: 'left', lineWidth: 6, bg: 'glass', bgOpacity: 1, radius: 28, align: 'left', upper: false, borderWidth: 1.5, borderColor: 'white' } }, fx: 0.5, fy: 0.74, scale: 1 },
      { kind: 'pill', props: { text: '¿Otra duda? Escribinos por DM', style: 'glass' }, fx: 0.5, fy: 0.93, scale: 0.85 },
    ],
    feed: [
      { kind: 'text', props: { text: 'Preguntas frecuentes', style: 'neon', font: 'body', boxW: 900 }, fx: 0.5, fy: 0.07, scale: 0.75 },
      { kind: 'banner', props: { text: '¿Hay que reservar?', sub: 'No, ingreso directo las 24 hs.', style: 'glass', boxW: 1000, look: { logo: 'hidden', line: 'left', lineWidth: 6, bg: 'glass', bgOpacity: 1, radius: 28, align: 'left', upper: false, borderWidth: 1.5, borderColor: 'white' } }, fx: 0.5, fy: 0.28, scale: 0.95 },
      { kind: 'banner', props: { text: '¿Cochera privada?', sub: 'Sí, 100% discreta.', style: 'glass', boxW: 1000, look: { logo: 'hidden', line: 'left', lineWidth: 6, bg: 'glass', bgOpacity: 1, radius: 28, align: 'left', upper: false, borderWidth: 1.5, borderColor: 'white' } }, fx: 0.5, fy: 0.52, scale: 0.95 },
      { kind: 'banner', props: { text: '¿Medios de pago?', sub: 'Efectivo, tarjetas y QR.', style: 'glass', boxW: 1000, look: { logo: 'hidden', line: 'left', lineWidth: 6, bg: 'glass', bgOpacity: 1, radius: 28, align: 'left', upper: false, borderWidth: 1.5, borderColor: 'white' } }, fx: 0.5, fy: 0.76, scale: 0.95 },
      { kind: 'pill', props: { text: '¿Otra duda? Escribinos por DM', style: 'glass' }, fx: 0.5, fy: 0.94, scale: 0.8 },
    ],
  },
  {
    id: 'doble-marco',
    name: 'Doble Marco: Mapa + Fachada',
    category: 'Info',
    desc: 'Marco arriba para el mapa y abajo para la fachada de noche, unidos por una flecha.',
    accent: 'cyan',
    bg: { solid: '#0D0F12', filter: 'none', intensity: 0 },
    photo: 'Captura del mapa + foto nocturna de la fachada',
    story: [
      { kind: 'text', props: { text: 'Cómo llegar', style: 'neon', font: 'body', boxW: 900 }, fx: 0.5, fy: 0.04, scale: 0.75 },
      { kind: 'frame', props: { style: 'glass', boxW: 900, frameH: 460 }, fx: 0.5, fy: 0.27, scale: 1 },
      { kind: 'icon', props: { icon: 'curveRight', style: 'neon' }, fx: 0.85, fy: 0.5, scale: 0.5, rotation: 90 },
      { kind: 'frame', props: { style: 'neon', boxW: 900, frameH: 460 }, fx: 0.5, fy: 0.73, scale: 1 },
      { kind: 'pill', props: { text: 'Ingreso discreto · Cochera privada', style: 'glass' }, fx: 0.5, fy: 0.96, scale: 0.8 },
    ],
    feed: [
      { kind: 'frame', props: { style: 'glass', boxW: 900, frameH: 480 }, fx: 0.5, fy: 0.21, scale: 1 },
      { kind: 'icon', props: { icon: 'curveRight', style: 'neon' }, fx: 0.86, fy: 0.5, scale: 0.45, rotation: 90 },
      { kind: 'frame', props: { style: 'neon', boxW: 900, frameH: 480 }, fx: 0.5, fy: 0.72, scale: 1 },
      { kind: 'pill', props: { text: 'Cómo llegar · Ingreso discreto', style: 'glass' }, fx: 0.5, fy: 0.96, scale: 0.75 },
    ],
  },
  {
    id: 'carrusel-tour',
    name: 'Carrusel Tour de Suite',
    category: 'Estadía',
    desc: 'Carrusel de 3 páginas conectadas: portada, jacuzzi y amenities, modalidades.',
    accent: 'pink',
    bg: { solid: '#140C14', filter: 'neon', intensity: 0.55 },
    photo: 'Tres fotos: suite general, jacuzzi y detalle',
    story: [
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.08, scale: 0.36 },
      { kind: 'text', props: { text: 'Conocé la Suite VIP', style: 'glass', boxW: 900, look: { font: 'serif', fontScale: 1, upper: false, bg: 'transparent' } }, fx: 0.5, fy: 0.45, scale: 1 },
      { kind: 'pill', props: { text: 'Deslizá para conocer la Suite  →', style: 'neon' }, fx: 0.5, fy: 0.88, scale: 0.9 },
    ],
    feed: [
      { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: 0.08, scale: 0.3 },
      { kind: 'text', props: { text: 'Conocé la Suite VIP', style: 'glass', boxW: 900, look: { font: 'serif', fontScale: 1, upper: false, bg: 'transparent' } }, fx: 0.5, fy: 0.46, scale: 1 },
      { kind: 'pill', props: { text: 'Deslizá para conocer la Suite  →', style: 'neon' }, fx: 0.5, fy: 0.9, scale: 0.85 },
    ],
    extraPages: [
      {
        story: [
          { kind: 'frame', props: { style: 'glass', boxW: 900, frameH: 700 }, fx: 0.5, fy: 0.32, scale: 1 },
          { kind: 'features', props: { text: 'Jacuzzi & amenities', meta: 'SUITE VIP', style: 'glass', variant: 'list', items: [ { label: 'Jacuzzi con hidromasaje', detail: 'Luz ambiente regulable', icon: 'jacuzzi' }, { label: 'Smart TV', detail: 'Streaming en la suite', icon: 'tv' }, { label: 'Climatización', detail: 'Frío o calor a tu gusto', icon: 'snow' } ] }, fx: 0.5, fy: 0.78, scale: 0.85 },
        ],
        feed: [
          { kind: 'frame', props: { style: 'glass', boxW: 560, frameH: 760 }, fx: 0.29, fy: 0.5, scale: 1 },
          { kind: 'features', props: { text: 'Jacuzzi & amenities', meta: 'SUITE VIP', style: 'glass', variant: 'list', items: [ { label: 'Jacuzzi', detail: 'Con hidromasaje', icon: 'jacuzzi' }, { label: 'Smart TV', detail: 'Streaming', icon: 'tv' }, { label: 'Climatización', detail: 'A tu gusto', icon: 'snow' } ] }, fx: 0.77, fy: 0.5, scale: 0.6 },
        ],
      },
      {
        story: [
          { kind: 'rates', props: { text: 'Modalidades Suite VIP', meta: 'TURNOS · 24 HS', style: 'glass', sub: PAY, items: [ { label: 'Turno estándar', detail: '2 horas', price: '$ XX.XXX' }, { label: 'Turno extendido', detail: '4 horas', price: '$ XX.XXX' }, { label: 'Pernocte', detail: 'De 22 a 10 h', price: '$ XX.XXX' } ] }, fx: 0.5, fy: 0.48, scale: 0.95 },
          { kind: 'pill', props: { text: 'Ingreso directo · Sin reserva', style: 'neon' }, fx: 0.5, fy: 0.9, scale: 0.9 },
        ],
        feed: [
          { kind: 'rates', props: { text: 'Modalidades Suite VIP', meta: 'TURNOS · 24 HS', style: 'glass', sub: PAY, items: [ { label: 'Turno estándar', detail: '2 horas', price: '$ XX.XXX' }, { label: 'Turno extendido', detail: '4 horas', price: '$ XX.XXX' }, { label: 'Pernocte', detail: 'De 22 a 10 h', price: '$ XX.XXX' } ] }, fx: 0.5, fy: 0.46, scale: 0.85 },
          { kind: 'pill', props: { text: 'Ingreso directo · Sin reserva', style: 'neon' }, fx: 0.5, fy: 0.92, scale: 0.85 },
        ],
      },
    ],
  },
];

/** Formato de plantilla para un formato de proyecto: Story/Reel usan la versión vertical; Feed, la 4:5. */
export const templateFormat = (f: FormatKey): 'story' | 'feed45' => (f === 'story' || f === 'reel' ? 'story' : 'feed45');

/** Capas de la plantilla ubicadas en la zona segura del formato. */
export function templateLayers(def: Pick<TemplateDef, 'story' | 'feed' | 'accent'>, format: FormatKey): Layer[] {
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
      ...it.place,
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

/** Todas las páginas de la plantilla (las de carrusel incluidas). */
export function templatePages(def: TemplateDef, format: FormatKey): Page[] {
  const out = [templatePage(def, format)];
  for (const ex of def.extraPages ?? []) {
    const pg = newPage(1);
    const b = ex.bg ?? def.bg;
    pg.background = { ...pg.background, solid: b.solid, filter: b.filter, intensity: b.intensity };
    pg.layers = templateLayers({ story: ex.story, feed: ex.feed, accent: def.accent }, format);
    out.push(pg);
  }
  return out;
}
