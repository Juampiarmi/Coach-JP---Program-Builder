'use client';
/**
 * Reproductor del Reel para la vista previa. El reloj es el del AudioContext, así la imagen y el sonido
 * van sincronizados; el video de fondo se acomoda al recorte y la velocidad elegidos.
 */
import { create } from 'zustand';
import { useStudio } from '@/store/studio';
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
    plan = await prepareMix(project, duration);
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
    // el video de fondo se reacomoda si se pasa del recorte (loop)
    const { page } = current();
    if (video && page.background.kind === 'video' && video.duration) {
      const end = Math.min(video.duration, page.background.trimEnd ?? video.duration);
      if (video.currentTime >= end - 0.03) video.currentTime = page.background.trimStart ?? 0;
    }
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
  if (video) {
    video.playbackRate = 1;
    video.play().catch(() => undefined);
  }
}
