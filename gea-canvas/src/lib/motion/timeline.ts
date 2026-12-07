/**
 * Línea de tiempo del Reel: duración, mezcla de audio lista para reproducir, animaciones de entrada,
 * movimiento de cámara y subtítulos sincronizados. El mismo render se usa en la vista previa y al exportar.
 */
import { ACCENTS } from '@/brand/tokens';
import { loadMedia } from '@/lib/media';
import { drawBackground, drawLayer, type MediaEl } from '@/lib/canvas/render';
import { safeRect } from '@/lib/canvas/safe';
import { fit, drawBlock } from '@/lib/canvas/text';
import { rr } from '@/lib/canvas/paint';
import { defaultAudio, FORMATS, type FormatKey, type Layer, type Page, type Project, type ProjectAudio, type SubStyle } from '@/lib/types';
import { decodeBlob, synthMusic, videoAudioBuffer, voiceSegments, type MixPlan, type OrigTrack } from './audio';

export const ANIM_DUR = 0.8;
export const MAX_REEL = 90;
/** Cierre después de la última palabra de la voz (segundos). */
export const OUTRO = 1.5;

export const audioOf = (p: Project): ProjectAudio => ({ ...defaultAudio(), ...p.audio });

/** ¿La pieza tiene algo que se mueve o suena? (habilita "Exportar video"). */
export function hasMotion(p: Project, page: Page) {
  const a = audioOf(p);
  return (
    page.background.kind === 'video' ||
    !!a.voice ||
    a.music !== 'none' ||
    (page.background.camera ?? 'none') !== 'none' ||
    page.layers.some((l) => (l.anim ?? 'none') !== 'none' || (l.props.kind === 'frame' && l.props.mediaKind === 'video'))
  );
}

/** Duración del video de fondo ya recortado y a la velocidad elegida. */
export function videoSpan(page: Page, videoDuration?: number) {
  const bg = page.background;
  if (bg.kind !== 'video' || !videoDuration) return 0;
  const a = Math.max(0, bg.trimStart ?? 0);
  const b = Math.min(videoDuration, bg.trimEnd ?? videoDuration);
  return Math.max(0.5, (b - a) / (bg.speed ?? 1));
}

/** Duración total del Reel: manda la voz; si no hay voz, el video; si no, la duración elegida. */
export function reelDuration(p: Project, page: Page, videoDuration?: number) {
  const a = audioOf(p);
  const animEnd = Math.max(0, ...page.layers.filter((l) => (l.anim ?? 'none') !== 'none').map((l) => (l.animDelay ?? 0) + ANIM_DUR));
  let d = a.duration;
  // con video de fondo, el Reel dura lo que el clip (o el tramo recortado)…
  if (page.background.kind === 'video' && videoDuration) d = videoSpan(page, videoDuration);
  // …pero si hay locución manda la voz: termina 1,5 s después de la última palabra (el clip hace loop o se corta)
  if (a.voice) d = a.voiceOffset + a.voice.duration + OUTRO;
  return Math.min(MAX_REEL, Math.max(3, d, animEnd + 1.2));
}

/* ───────── audio listo para reproducir ───────── */

const planCache = new Map<string, Promise<MixPlan>>();

/** Decodifica la voz, genera o decodifica la música y calcula los tramos de voz para el ducking. */
export function prepareMix(p: Project, duration: number, page?: Page): Promise<MixPlan> {
  const a = audioOf(p);
  const bg = page?.background;
  const origP: Promise<OrigTrack | undefined> =
    bg && bg.kind === 'video' && bg.mediaId && !bg.videoMuted && (bg.videoVolume ?? 1) > 0
      ? videoAudioBuffer(bg.mediaId, loadMedia).then((buf) => {
          if (!buf) return undefined;
          let segs = origSegs.get(buf);
          if (!segs) origSegs.set(buf, (segs = voiceSegments(buf, 0.5)));
          return { buf, start: Math.max(0, bg.trimStart ?? 0), end: Math.min(buf.duration, bg.trimEnd ?? buf.duration), speed: bg.speed ?? 1, volume: bg.videoVolume ?? 1, segs };
        })
      : Promise.resolve(undefined);
  const key = JSON.stringify([a.voice?.mediaId, a.music, a.musicFile?.mediaId, Math.ceil(duration)]);
  let base = planCache.get(key);
  if (!base) {
    base = (async () => {
      let voice: AudioBuffer | undefined;
      if (a.voice) {
        const blob = await loadMedia(a.voice.mediaId);
        if (blob) voice = await decodeBlob(blob);
      }
      let music: AudioBuffer | undefined;
      let musicLoop = false;
      if (a.music === 'file' && a.musicFile) {
        const blob = await loadMedia(a.musicFile.mediaId);
        if (blob) {
          music = await decodeBlob(blob);
          musicLoop = true;
        }
      } else if (a.music !== 'none' && a.music !== 'file') music = await synthMusic(a.music, duration);
      return { voice, voiceSegs: voice ? voiceSegments(voice) : undefined, music, musicLoop, voiceVolume: 1, voiceOffset: 0, musicVolume: 1, ducking: true, duration };
    })();
    planCache.set(key, base);
    if (planCache.size > 12) planCache.delete(planCache.keys().next().value as string);
  }
  // volumen, demora y ducking cambian sin volver a decodificar
  return Promise.all([base, origP]).then(([b, orig]) => ({ ...b, orig, voiceVolume: a.voiceVolume, voiceOffset: a.voiceOffset, musicVolume: a.musicVolume, ducking: a.ducking, duration }));
}

const origSegs = new WeakMap<AudioBuffer, { start: number; end: number }[]>();

/** ¿El video de fondo aporta sonido a la mezcla? */
export const hasOrigAudio = (page: Page) => page.background.kind === 'video' && !page.background.videoMuted && (page.background.videoVolume ?? 1) > 0;

/* ───────── subtítulos ───────── */

export interface Cue {
  start: number;
  end: number;
  text: string;
}

/** Divide el guion en frases cortas (máx. ~6 palabras) y las reparte en la duración real de la voz. */
export function subtitleCues(script: string, voiceStart: number, voiceDuration: number): Cue[] {
  const parts = script
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?…])\s+|\.\.\.\s*|…\s*/)
    .map((s) => s.trim().replace(/^[.,;:\s]+|[,;:\s]+$/g, ''))
    .filter(Boolean)
    .flatMap((s) => {
      const w = s.split(' ');
      if (w.length <= 7) return [s];
      const n = Math.ceil(w.length / 6);
      const per = Math.ceil(w.length / n);
      return Array.from({ length: n }, (_, i) => w.slice(i * per, (i + 1) * per).join(' ')).filter(Boolean);
    });
  if (!parts.length) return [];
  // el tiempo de cada frase es proporcional a su largo, con una pausa breve entre frases
  const lead = 0.1;
  const span = Math.max(0.5, voiceDuration - lead);
  const weights = parts.map((s) => s.length + 8);
  const total = weights.reduce((a, b) => a + b, 0);
  let t = voiceStart + lead;
  return parts.map((text, i) => {
    const d = (weights[i] / total) * span;
    const cue = { start: t, end: t + d - 0.04, text };
    t += d;
    return cue;
  });
}

/**
 * Subtítulos del Reel en segundos de la línea de tiempo. Prioridad: los transcritos del video (se acomodan
 * solos al recorte y la velocidad, y se repiten si el clip hace loop); si no, el guion repartido en la voz.
 */
export function reelCues(p: Project, page: Page, duration: number): Cue[] {
  const a = audioOf(p);
  const bg = page.background;
  if (a.cues?.length && bg.kind === 'video') {
    const t0 = Math.max(0, bg.trimStart ?? 0);
    const t1 = bg.trimEnd ?? Math.max(...a.cues.map((c) => c.end));
    const sp = bg.speed ?? 1;
    const span = Math.max(0.1, (t1 - t0) / sp);
    const out: Cue[] = [];
    for (let base = 0; base < duration; base += span)
      for (const c of a.cues) {
        if (c.end <= t0 || c.start >= t1) continue;
        const start = base + (Math.max(c.start, t0) - t0) / sp;
        const end = base + (Math.min(c.end, t1) - t0) / sp;
        if (start < duration && c.text.trim()) out.push({ start, end: Math.min(end, duration), text: c.text.trim() });
      }
    return out;
  }
  if (a.script && a.voice) return subtitleCues(a.script, a.voiceOffset, a.voice.duration);
  return [];
}

/** ¿Hay subtítulos para mostrar? */
export const hasSubtitles = (p: Project, page: Page) => {
  const a = audioOf(p);
  return !!((a.cues?.length && page.background.kind === 'video') || (a.script && a.voice));
};

export function drawSubtitle(ctx: CanvasRenderingContext2D, format: FormatKey, slideX: number, cue: Cue, t: number, accentHex: string, style: SubStyle = 'glass', posY = 1) {
  const r = safeRect(format, 0);
  const alpha = Math.min(1, (t - cue.start) / 0.12, (cue.end - t) / 0.12);
  if (alpha <= 0) return;
  const neon = style === 'neon';
  const minimal = style === 'minimal';
  const f = fit(ctx, cue.text, { family: 'body', weight: 800, maxW: 820, maxH: 130, maxLines: 2, max: neon ? 56 : 50, min: 30, lineHeight: 1.14 });
  const h = f.lines.length * f.lineH + (minimal ? 24 : 44);
  ctx.font = `800 ${f.size}px Manrope, system-ui, sans-serif`;
  const w = Math.min(940, Math.max(...f.lines.map((l) => ctx.measureText(l).width)) + 72);
  const cx = slideX + r.x + r.w / 2;
  const y = r.y + 10 + (r.h - h - 20) * Math.min(1, Math.max(0, posY));
  ctx.save();
  ctx.globalAlpha = alpha;
  if (style === 'glass') {
    const box = rr(cx - w / 2, y, w, h, 26);
    ctx.fillStyle = 'rgba(10,10,12,0.66)';
    ctx.fill(box);
    ctx.shadowColor = accentHex;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2.5;
    ctx.stroke(box);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFFFFF';
    drawBlock(ctx, f, 'body', 800, cx, y + h / 2 + 1, 'center');
  } else if (minimal) {
    // texto blanco limpio con sombra suave, sin caja
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#FFFFFF';
    drawBlock(ctx, f, 'body', 800, cx, y + h / 2 + 1, 'center');
  } else {
    // neón palabra a palabra: la palabra que se está diciendo se enciende con el color de acento
    const words = f.lines.map((l) => l.split(' '));
    const all = words.flat();
    const weights = all.map((x) => x.length + 2);
    const tot = weights.reduce((a2, b2) => a2 + b2, 0);
    const k = Math.min(0.999, Math.max(0, (t - cue.start) / Math.max(0.1, cue.end - cue.start)));
    let acc2 = 0;
    let active = 0;
    for (let i = 0; i < all.length; i++) {
      acc2 += weights[i] / tot;
      if (k < acc2) {
        active = i;
        break;
      }
    }
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const space = ctx.measureText(' ').width;
    let n = 0;
    words.forEach((line, li) => {
      const lw = line.reduce((s2, wd) => s2 + ctx.measureText(wd).width, 0) + space * (line.length - 1);
      let x = cx - lw / 2;
      const ly = y + h / 2 + (li - (words.length - 1) / 2) * f.lineH;
      for (const wd of line) {
        const on = n === active;
        const past = n < active;
        ctx.shadowColor = on ? accentHex : 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = on ? 26 : 12;
        ctx.fillStyle = on ? accentHex : past ? '#FFFFFF' : 'rgba(255,255,255,0.82)';
        ctx.fillText(wd, x, ly);
        if (on) {
          ctx.shadowBlur = 8;
          ctx.fillStyle = '#FFE3F0';
          ctx.globalAlpha = alpha * 0.35;
          ctx.fillText(wd, x, ly);
          ctx.globalAlpha = alpha;
        }
        x += ctx.measureText(wd).width + space;
        n++;
      }
    });
  }
  ctx.restore();
}

/* ───────── animaciones ───────── */

const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** Estado de una capa en el segundo t (null = todavía no aparece). */
export function animatedLayer(l: Layer, t: number): Layer | null {
  const kind = l.anim ?? 'none';
  if (kind === 'none') return l;
  // sello giratorio: da vueltas lentas durante todo el Reel (una vuelta cada 12 s)
  if (kind === 'spin') return { ...l, rotation: l.rotation + Math.max(0, t - (l.animDelay ?? 0)) * 30 };
  const local = t - (l.animDelay ?? 0);
  if (local <= 0) return null;
  const p = local / ANIM_DUR;
  const e = easeOut(p);
  switch (kind) {
    case 'fade':
      return { ...l, opacity: l.opacity * e };
    case 'slideUp':
      return { ...l, opacity: l.opacity * e, y: l.y + (1 - e) * 140 };
    case 'zoom':
      return { ...l, opacity: l.opacity * e, scale: l.scale * (0.82 + 0.18 * e) };
    case 'neon': {
      // parpadeo de tubo que enciende y queda firme
      if (local > 0.75) return l;
      const steps = [0, 0.9, 0.15, 1, 0.35, 1, 0.7, 1];
      return { ...l, opacity: l.opacity * steps[Math.min(steps.length - 1, Math.floor((local / 0.75) * steps.length))] };
    }
  }
  return l;
}

/* ───────── fotograma ───────── */

export interface FrameOpts {
  format: FormatKey;
  media?: MediaEl | null;
  duration: number;
  /** Ancho de slide; el Reel usa el primer slide. */
  project: Project;
}

/** Dibuja el Reel en el segundo t: fondo con movimiento de cámara, stickers animados y subtítulos. Sin guías ni handles. */
export function renderReelFrame(ctx: CanvasRenderingContext2D, page: Page, t: number, o: FrameOpts) {
  const { w: W, h: H } = FORMATS[o.format];
  const bg = page.background;
  const cam = bg.camera ?? 'none';
  const k = Math.min(1, Math.max(0, t / o.duration));
  let frameBg = bg;
  if (cam === 'zoomIn') frameBg = { ...bg, zoom: bg.zoom * (1 + 0.16 * k) };
  else if (cam === 'pan') frameBg = { ...bg, zoom: Math.max(bg.zoom, 1.2), offsetX: -0.85 + 1.7 * k };
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  drawBackground(ctx, frameBg, W, H, o.media);
  if (cam === 'pulse') {
    // respiración de neón: halo rosa que late cada 2,4 s
    const a = 0.1 + 0.08 * Math.sin((t / 2.4) * Math.PI * 2);
    const g = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, H * 0.7);
    g.addColorStop(0, `rgba(255,46,136,${a})`);
    g.addColorStop(1, 'rgba(255,46,136,0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }
  for (const l of page.layers) {
    const al = animatedLayer(l, t);
    if (al && al.opacity > 0.001) drawLayer(ctx, al);
  }
  const a = audioOf(o.project);
  if (a.subtitles) {
    const cue = reelCues(o.project, page, o.duration).find((c) => t >= c.start && t <= c.end);
    const accent = page.layers.find((l) => l.props.kind !== 'shade')?.props.accent ?? 'pink';
    if (cue) drawSubtitle(ctx, o.format, 0, cue, t, ACCENTS[accent].hex, a.subStyle, a.subY ?? 1);
  }
  ctx.restore();
}

/** Posición del video de fondo para el segundo t del Reel (con recorte y velocidad, en loop si es más corto). */
export function videoTimeAt(page: Page, t: number, videoDuration: number) {
  const bg = page.background;
  const a = Math.max(0, bg.trimStart ?? 0);
  const b = Math.min(videoDuration, bg.trimEnd ?? videoDuration);
  const len = Math.max(0.1, b - a);
  return a + ((t * (bg.speed ?? 1)) % len);
}
