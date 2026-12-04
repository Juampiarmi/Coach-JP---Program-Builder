import type { AccentKey } from '@/brand/tokens';

export type FormatKey = 'story' | 'reel' | 'feed45' | 'feed11';

export interface FormatSpec {
  key: FormatKey;
  label: string;
  short: string;
  w: number;
  h: number;
  ratio: string;
}

export const FORMATS: Record<FormatKey, FormatSpec> = {
  story: { key: 'story', label: 'Story', short: 'Story', w: 1080, h: 1920, ratio: '9:16' },
  reel: { key: 'reel', label: 'Reel (portada)', short: 'Reel', w: 1080, h: 1920, ratio: '9:16' },
  feed45: { key: 'feed45', label: 'Feed vertical', short: 'Feed 4:5', w: 1080, h: 1350, ratio: '4:5' },
  feed11: { key: 'feed11', label: 'Feed cuadrado', short: 'Feed 1:1', w: 1080, h: 1080, ratio: '1:1' },
};

export type StickerKind = 'stamp' | 'ticket' | 'sash' | 'tag' | 'pill' | 'vip' | 'tab' | 'logo' | 'text' | 'rates' | 'menu' | 'shade' | 'features';

/** Fila de una placa informativa (modalidad de estadía o ítem de la carta). */
export interface InfoItem {
  label: string;
  detail?: string;
  price?: string;
  /** Ícono minimalista (placa de beneficios / "qué incluye"). */
  icon?: string;
}

/** Formatos cuyo ancho de caja se ajusta con los handles laterales (reflow del texto). */
export const REFLOW_KINDS: StickerKind[] = ['text', 'pill'];
export const BOXW_MIN = 180;
export const BOXW_MAX = 1800;
export type StickerStyle = 'neon' | 'glass' | 'paper' | 'solid';
export type TextFont = 'display' | 'body' | 'tech';

export interface StickerProps {
  kind: StickerKind;
  /** Frase principal. */
  text: string;
  /** Texto secundario (arco inferior del sello, fecha del ticket, línea de socio…). */
  sub?: string;
  /** Texto terciario (arco superior, encabezado). */
  meta?: string;
  accent: AccentKey;
  style: StickerStyle;
  /** Pestaña lateral: borde al que se pega. */
  side?: 'left' | 'right';
  /** Texto libre: familia tipográfica. */
  font?: TextFont;
  /** Placas informativas (turnos / carta): filas. */
  items?: InfoItem[];
  /** Placa de beneficios: lista con íconos o grilla de chips. */
  variant?: 'list' | 'grid';
  /** Ancho de caja fijo (px sin escalar) para titulares y píldoras: el texto hace salto de línea dentro. */
  boxW?: number;
  /** Sombra de lectura (auto-contraste): tamaño en px y opacidad del centro. */
  shade?: { w: number; h: number; alpha: number };
}

export interface Layer {
  id: string;
  props: StickerProps;
  /** Centro en coordenadas del documento (px a 1080 de ancho por slide). */
  x: number;
  y: number;
  scale: number;
  /** Grados. */
  rotation: number;
  opacity: number;
  hidden?: boolean;
  locked?: boolean;
  /** Animación de entrada en el Reel (vista previa con Play y exportación de video). */
  anim?: AnimKey;
  /** Segundos desde el inicio hasta que arranca la animación. */
  animDelay?: number;
}

export type AnimKey = 'none' | 'fade' | 'neon' | 'slideUp' | 'zoom';
export const ANIMS: Record<AnimKey, string> = {
  none: 'Ninguna',
  fade: 'Aparición suave',
  neon: 'Encendido neón',
  slideUp: 'Deslizar arriba',
  zoom: 'Zoom sutil',
};

export type CameraKey = 'none' | 'zoomIn' | 'pan' | 'pulse';
export const CAMERAS: Record<CameraKey, string> = {
  none: 'Fija',
  zoomIn: 'Zoom in lento',
  pan: 'Paneo suave',
  pulse: 'Pulso neón',
};

export type FilterKey = 'none' | 'magenta' | 'cyan' | 'amber' | 'dark';

export interface Background {
  kind: 'none' | 'image' | 'video';
  mediaId?: string;
  mediaName?: string;
  /** Zoom sobre el encuadre "cover". 1 = cover exacto. */
  zoom: number;
  /** Desplazamiento del encuadre, -1..1 sobre el excedente disponible. */
  offsetX: number;
  offsetY: number;
  filter: FilterKey;
  /** 0..1 */
  intensity: number;
  /** Color de fondo cuando no hay media. */
  solid: string;
  /** Video de fondo: recorte temporal (segundos del archivo) y velocidad. */
  trimStart?: number;
  trimEnd?: number;
  speed?: number;
  /** Movimiento de cámara automático sobre fotos (y videos) en el Reel. */
  camera?: CameraKey;
}

export type MusicKey = 'none' | 'night' | 'lounge' | 'beat' | 'file';
export const MUSIC: Record<MusicKey, string> = {
  none: 'Sin música',
  night: 'Ambiente nocturno',
  lounge: 'Chill lounge',
  beat: 'Beat sutil',
  file: 'Archivo propio',
};

/** Pistas de audio del Reel: voz en off + música, con auto-ducking. */
export interface ProjectAudio {
  voice?: { mediaId: string; name: string; duration: number };
  /** 0–1.5 */
  voiceVolume: number;
  /** Segundos de espera antes de que arranque la voz. */
  voiceOffset: number;
  music: MusicKey;
  musicFile?: { mediaId: string; name: string };
  /** 0–1 */
  musicVolume: number;
  ducking: boolean;
  /** Guion de la locución (para los subtítulos). */
  script?: string;
  subtitles: boolean;
  /** Duración del Reel cuando no la fija un video o la voz (segundos). */
  duration: number;
}

export const defaultAudio = (): ProjectAudio => ({
  voiceVolume: 1,
  voiceOffset: 0.4,
  music: 'none',
  musicVolume: 0.6,
  ducking: true,
  subtitles: true,
  duration: 10,
});

export interface Page {
  id: string;
  /** Cantidad de slides que ocupa (carrusel continuo = span > 1, se exporta en cortes de 1080). */
  span: number;
  background: Background;
  layers: Layer[];
}

export interface CopyPiece {
  objective: string;
  visual: string;
  hook: string;
  body: string;
  cta: string;
  hashtags: string[];
  pillar: PillarKey;
  tone: ToneKey;
  format: FormatKey | 'carousel';
}

export type PillarKey = 'experiencia' | 'complicidad' | 'calidad' | 'claridad';
export type ToneKey = 'sofisticado' | 'sugerente' | 'complice' | 'directo';

export interface Project {
  id: string;
  name: string;
  format: FormatKey;
  pages: Page[];
  createdAt: number;
  updatedAt: number;
  /** ISO local "YYYY-MM-DDTHH:mm" para el calendario de publicación. */
  scheduledAt?: string;
  status: 'borrador' | 'listo' | 'publicado';
  pillar?: PillarKey;
  copy?: CopyPiece;
  /** Miniatura JPEG chica (dataURL) para la biblioteca. */
  thumb?: string;
  /** Voz, música y subtítulos del Reel. */
  audio?: ProjectAudio;
}

export const docSize = (format: FormatKey, span = 1) => ({
  w: FORMATS[format].w * span,
  h: FORMATS[format].h,
});
