/**
 * Exportación del Reel a video: canvas fuera de pantalla (nunca con guías ni handles) capturado a 30 fps
 * + la mezcla de audio (voz + música con auto-ducking) en un MediaStream, grabados con MediaRecorder.
 * Prioriza MP4 (H.264/AAC) y si el navegador no puede, WebM de alta tasa de bits.
 */
import { loadMediaElement } from '@/lib/media';
import { preloadStickerAssets } from '@/lib/canvas/stickers';
import { FORMATS, type Page, type Project } from '@/lib/types';
import { audioCtx, scheduleMix } from './audio';
import { prepareMix, reelDuration, renderReelFrame, videoTimeAt } from './timeline';

// MP4 solo con H.264/AAC explícito (lo que Instagram acepta siempre). Si no se puede, WebM de alta calidad;
// el "video/mp4" genérico queda último porque Chrome lo llena con VP9 (Safari, en cambio, usa H.264).
const MIMES = [
  'video/mp4;codecs="avc1.640028,mp4a.40.2"',
  'video/mp4;codecs="avc1.4d002a,mp4a.40.2"',
  'video/mp4;codecs=avc1,mp4a',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
  'video/mp4',
];

export function reelMime() {
  if (typeof MediaRecorder === 'undefined') return null;
  return MIMES.find((m) => MediaRecorder.isTypeSupported(m)) ?? null;
}

export interface ReelExport {
  blob: Blob;
  ext: 'mp4' | 'webm';
  duration: number;
}

/**
 * Graba el Reel en tiempo real (tarda lo que dura). onProgress recibe 0–1.
 * Hay que mantener la pestaña visible: los navegadores frenan el dibujo en segundo plano.
 */
export async function exportReel(project: Project, page: Page, onProgress?: (p: number) => void, signal?: { cancelled: boolean }): Promise<ReelExport> {
  const mime = reelMime();
  if (!mime) throw new Error('Este navegador no puede grabar video desde el canvas. Probá con Chrome, Edge o Safari actualizados.');
  const { w, h } = FORMATS[project.format];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d')!;

  // un <video> propio para la exportación (no interfiere con la vista previa)
  const media = await loadMediaElement(page.background);
  await preloadStickerAssets(page.layers);
  const video = media instanceof HTMLVideoElement ? media : null;
  if (video) {
    video.muted = true;
    video.loop = false;
    video.playbackRate = page.background.speed ?? 1;
  }
  const duration = reelDuration(project, page, video?.duration || undefined);
  const ctx = audioCtx();
  await ctx.resume().catch(() => undefined);
  const plan = await prepareMix(project, duration);
  const hasAudio = !!(plan.voice || plan.music);
  const dest = ctx.createMediaStreamDestination();

  const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...(hasAudio ? dest.stream.getAudioTracks() : [])]);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 14_000_000, audioBitsPerSecond: 192_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise<void>((res) => (rec.onstop = () => res()));

  // primer fotograma dibujado antes de arrancar a grabar
  if (video && video.duration) {
    video.currentTime = videoTimeAt(page, 0, video.duration);
    await new Promise((r) => (video.onseeked = () => r(null)));
  }
  renderReelFrame(g, page, 0, { format: project.format, media, duration, project });

  const start = ctx.currentTime + 0.15;
  const mix = hasAudio ? scheduleMix(ctx, plan, start, 0, dest) : null;
  rec.start(250);
  if (video) await video.play().catch(() => undefined);

  await new Promise<void>((resolve) => {
    const tick = () => {
      if (signal?.cancelled) return resolve();
      const t = Math.max(0, ctx.currentTime - start);
      if (video && video.duration) {
        const end = Math.min(video.duration, page.background.trimEnd ?? video.duration);
        if (video.currentTime >= end - 0.03) video.currentTime = page.background.trimStart ?? 0;
      }
      renderReelFrame(g, page, Math.min(t, duration), { format: project.format, media, duration, project });
      onProgress?.(Math.min(1, t / duration));
      if (t >= duration) return resolve();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  // medio segundo extra para que el codificador cierre el último cuadro y el fade de audio
  await new Promise((r) => setTimeout(r, 350));
  rec.stop();
  await stopped;
  mix?.stop();
  video?.pause();
  stream.getTracks().forEach((t) => t.stop());
  if (signal?.cancelled) throw new Error('Exportación cancelada.');
  return { blob: new Blob(chunks, { type: mime.split(';')[0] }), ext: mime.includes('mp4') ? 'mp4' : 'webm', duration };
}
