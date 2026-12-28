import type { FondoMarcaSpec } from '../components/FondoMarca';
/**
 * MODO HOT (borradores) · fotos reales de las suites con grading nocturno pesado (`scripts/grading-hot.py` →
 * `public/fondos/hot-*.jpg`). Textos cortos, directos y con picardía; nada de metáforas ni frases de plantilla.
 * Datos reales solamente: turno de 2 h con horas extra de a una, abierto 24 h, cochera privada, room service.
 */
export type Foto = { src: string; position?: string; zoom?: number; origin?: string };

/** Reel (12 s, 80 BPM: compás = 90 frames). Cortes secos en los golpes 68 · 113 · 180 · 270. */
export const HOT_REEL = {
  duration: 360,
  tomas: [
    { foto: { src: 'hot-sillon-curva.jpg', origin: '45% 80%' }, from: 0, to: 68, z: [1.32, 1.42] },
    { foto: { src: 'hot-jacuzzi-luces.jpg', origin: '50% 22%' }, from: 68, to: 113, z: [1.18, 1.26] },
    { foto: { src: 'hot-copas-cama.jpg', origin: '14% 82%' }, from: 113, to: 180, z: [1.2, 1.3] },
    { foto: { src: 'hot-cama-azul.jpg', origin: '50% 60%' }, from: 180, to: 360, z: [1.04, 1.16] },
  ],
  frases: [
    { from: 4, to: 64, lines: [{ t: 'Para lo que no se habla', at: 4 }, { t: '**en el grupo.**', at: 16 }] },
    { from: 71, to: 176, lines: [{ t: 'Luces bajas.', at: 71 }, { t: '**Volumen alto.**', at: 116 }] },
    { from: 184, to: 262, lines: [{ t: 'Después del brindis,', at: 184 }, { t: '**nos vemos en la suite.**', at: 196 }] },
  ],
  cierre: 270,
} as const;

export type HotPlaca = {
  foto?: Foto;
  /** fondo de marca (mármol / borgoña con líneas de 2 px e isotipo en relieve) en lugar de la foto */
  marca?: FondoMarcaSpec;
  title: string;
  body?: string;
  /** isotipo chico arriba (`true`) o grande arriba al centro (`'hero'`) */
  logo?: boolean | 'hero';
  /** identificador "abierto" debajo del texto; `extra` suma una segunda fila (p. ej. "Sin reservas") */
  open?: boolean;
  extra?: string;
  /** segunda parte de la primera fila del identificador (por defecto "365 días") */
  dias?: string;
  size?: number;
  /** el texto va abajo (por defecto) o arriba, para dejar ver un detalle que está abajo en la foto */
  place?: 'arriba' | 'abajo';
};

/** Carrusel de feed (1080×1350, 4 placas, sin contador impreso): una foto distinta en cada una. */
export const HOT_CARRUSEL: Record<string, HotPlaca> = {
  'Carrusel-1': {
    foto: { src: 'hot-sillon-curva.jpg', position: '50% 70%', zoom: 1.0 },
    title: 'El sillón no es\n**para mirar la tele.**',
    body: 'Tiene esa forma por algo.',
    logo: true,
  },
  'Carrusel-2': {
    foto: { src: 'hot-jacuzzi-coronas.jpg', position: '30% 70%', zoom: 1.1, origin: '30% 70%' },
    title: 'Jacuzzi lleno.\n**Cerveza helada.**',
    body: 'Y la puerta, con llave.',
  },
  'Carrusel-3': {
    foto: { src: 'hot-copas-room.jpg', position: '45% 62%', zoom: 1.15, origin: '45% 62%' },
    title: 'Brindis\n**de a dos.**',
    body: 'Lo pedís a la suite y nadie tiene que salir.',
  },
  'Carrusel-4': {
    foto: { src: 'hot-cama-azul.jpg', position: '50% 80%', zoom: 1.12, origin: '40% 70%' },
    title: 'Dos horas.\n**O las que aguanten.**',
    body: 'Cochera privada y entrada discreta.',
    open: true,
  },
};
export const HOT_CARRUSEL_IDS = Object.keys(HOT_CARRUSEL);

export type HotHistoria = {
  foto: Foto;
  kicker: string;
  title: string;
  body?: string;
  /** dónde va el identificador "abierto": abajo (por defecto), arriba debajo del texto, o ninguno */
  open?: 'abajo' | 'arriba' | false;
  /** horarios en filas (valor con **rosa**), separadas por divisorias de 2 px */
  horarios?: { label: string; value: string }[];
  /** el bloque de texto va arriba (por defecto) o abajo, apoyado sobre el identificador (el logo queda arriba) */
  place?: 'arriba' | 'abajo';
  /** firma editorial abajo en lugar del identificador (guion rosa, sin cuadrado verde) */
  firma?: string;
};

/** Historias (1080×1920) para viernes o sábado después de las 22: el centro queda libre para el sticker. */
export const HOT_HISTORIAS: Record<string, HotHistoria> = {
  'Historia-1': {
    foto: { src: 'hot-frapera.jpg', position: '50% 60%', zoom: 1.08, origin: '50% 62%' },
    kicker: 'Viernes · después de las 22',
    title: 'Hoy no volvés\n**temprano.**',
    body: 'Abierto toda la noche. Cochera privada.',
  },
  'Historia-2': {
    foto: { src: 'hot-jacuzzi-luces.jpg', position: '60% 90%', zoom: 1.5, origin: '62% 92%' },
    kicker: 'Sábado · encuesta',
    title: '¿Jacuzzi antes\n**o después?**',
  },
};
export const HOT_HISTORIA_IDS = Object.keys(HOT_HISTORIAS);
