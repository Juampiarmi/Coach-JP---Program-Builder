'use client';
/**
 * Reproductor del Reel para la vista previa. El reloj es el del AudioContext, así la imagen y el sonido
 * van sincronizados; el video de fondo se acomoda al recorte y la velocidad elegidos.
 */
import { create } from 'zustand';
import { useStudio } from '@/store/studio';
import type { Page } from '@/lib/types';
import { audioCtx, scheduleMix } from './audio';
import { prepareMix, reelDuration, videoTimeAt } from './timeline';

interface PlaybackState {
  /** Mostrando el Reel animado (en vez de la pizarra de edición). */
  preview: boolean;
  playing: boolean;
  /** Segundo actual. */
  t: number;
  duration: number;
  /** Preparando audio (decodificar voz / sintetizar música). */
  loading: boolean;
  error: string | null;
}

export const usePlayback = create<PlaybackState>()(() => ({ preview: false, playing: false, t: 0, duration: 10, loading: false, error: null }));

let video: HTMLVideoElement | null = null;
let mix: { stop(): void } | null = null;
let raf = 0;
let ctxStart = 0;
let fromT = 0;
let session = 0;

/** La pizarra registra el <video> del fondo para poder sincronizarlo. */
export function registerVideo(el: HTMLVideoElement | null) {
  video = el;
  refreshDuration();
}

const current = () => {
  const st = useStudio.getState();
  return { project: st.current(), page: st.page() };
};

/** Recalcula la duración (al cambiar audio, video o animaciones). */
export function refreshDuration() {
  const { project, page } = current();
  const d = reelDuration(project, page, video?.duration || undefined);
  const s = usePlayback.getState();
  usePlayback.setState({ duration: d, t: Math.min(s.t, d) });
  return d;
}

function syncVideo(t: number, playing: boolean) {
  const { page } = current();
  if (!video || page.background.kind !== 'video' || !video.duration) return;
  video.playbackRate = page.background.speed ?? 1;
  const target = videoTimeAt(page, t, video.duration);
  if (Math.abs(video.currentTime - target) > 0.25) video.currentTime = target;
  if (playing) video.play().catch(() => undefined);
  else video.pause();
}

/**
 * Mantiene el video pegado al reloj de audio sin saltos: si se adelanta o atrasa un poco, corrige con la
 * velocidad (imperceptible); solo si se va lejos (o pega la vuelta del recorte) hace un seek.
 */
export function followClock(v: HTMLVideoElement, page: Page, t: number) {
  if (!v.duration) return;
  const sp = page.background.speed ?? 1;
  const target = videoTimeAt(page, t, v.duration);
  const diff = v.currentTime - target;
  if (Math.abs(diff) > 0.45) {
    v.currentTime = target;
    v.playbackRate = sp;
  } else if (Math.abs(diff) > 0.04) v.playbackRate = sp * (1 - Math.max(-0.12, Math.min(0.12, diff * 0.6)));
  else if (v.playbackRate !== sp) v.playbackRate = sp;
}

/** En edición, el video de fondo corre en loop dentro del recorte y a la velocidad elegida. */
export function editLoop() {
  const { page } = current();
  if (!video || exportLock || usePlayback.getState().preview || scrubbing || page.background.kind !== 'video' || !video.duration) return;
  const bg = page.background;
  const a = Math.max(0, bg.trimStart ?? 0);
  const b = Math.min(video.duration, bg.trimEnd ?? video.duration);
  if (video.playbackRate !== (bg.speed ?? 1)) video.playbackRate = bg.speed ?? 1;
  if (video.currentTime < a - 0.05 || video.currentTime >= b - 0.03) video.currentTime = a;
  if (video.paused) video.play().catch(() => undefined);
}

let scrubbing = false;
let exportLock = false;
/** Durante la exportación el video queda en manos del grabador (la pizarra no lo toca). */
export function setExportLock(on: boolean) {
  exportLock = on;
  if (!on) editLoop();
}
let scrubTimer: ReturnType<typeof setTimeout> | undefined;
/** Mientras se arrastra un punto de recorte: congela el video en ese cuadro; al soltar, vuelve a reproducir. */
export function scrubVideo(sec: number) {
  if (!video) return;
  scrubbing = true;
  video.pause();
  video.currentTime = Math.max(0, Math.min(video.duration || sec, sec));
  clearTimeout(scrubTimer);
  scrubTimer = setTimeout(() => {
    scrubbing = false;
    const { page } = current();
    if (video) video.currentTime = Math.max(0, page.background.trimStart ?? 0);
    editLoop();
  }, 700);
}

function stopAudio() {
  mix?.stop();
  mix = null;
  cancelAnimationFrame(raf);
}

export async function play() {
  const id = ++session;
  const ctx = audioCtx();
  await ctx.resume().catch(() => undefined);
  const duration = refreshDuration();
  let from = usePlayback.getState().t;
  if (from >= duration - 0.05) from = 0;
  usePlayback.setState({ preview: true, loading: true, error: null, t: from });
  const { project } = current();
  let plan;
  try {
    plan = await prepareMix(project, duration, current().page);
  } catch (e) {
    usePlayback.setState({ error: `No se pudo preparar el audio: ${(e as Error).message}` });
  }
  if (id !== session) return;
  stopAudio();
  fromT = from;
  ctxStart = ctx.currentTime + 0.08;
  if (plan) mix = scheduleMix(ctx, plan, ctxStart, from, ctx.destination);
  syncVideo(from, true);
  usePlayback.setState({ playing: true, loading: false });
  const tick = () => {
    if (id !== session) return;
    const t = Math.max(fromT, fromT + (ctx.currentTime - ctxStart));
    if (t >= duration) {
      stopAudio();
      syncVideo(duration, false);
      usePlayback.setState({ playing: false, t: duration });
      return;
    }
    // el video de fondo sigue al reloj de audio (recorte, velocidad y loop) sin tirones
    const { page } = current();
    if (video && page.background.kind === 'video') followClock(video, page, t);
    usePlayback.setState({ t });
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

export function pause() {
  session++;
  stopAudio();
  const t = usePlayback.getState().t;
  syncVideo(t, false);
  usePlayback.setState({ playing: false, loading: false });
}

export function seek(t: number) {
  const { playing, duration } = usePlayback.getState();
  const nt = Math.max(0, Math.min(duration, t));
  if (playing) {
    pause();
    usePlayback.setState({ t: nt, preview: true });
    play();
  } else {
    usePlayback.setState({ t: nt, preview: true });
    syncVideo(nt, false);
  }
}

/** Vuelve a la pizarra de edición (detiene la reproducción). */
export function exitPreview() {
  if (!usePlayback.getState().preview) return;
  pause();
  usePlayback.setState({ preview: false, t: 0 });
  // en edición el video de fondo vuelve a correr en loop, como antes
  editLoop();
}
