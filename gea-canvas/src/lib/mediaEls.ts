'use client';
/**
 * Elementos <img>/<video> compartidos por id de media. Antes cada panel (pizarra, filtros, Reel) creaba su
 * propio <video>, y con un clip HD/4K eso eran 3 decodificadores a la vez: tirones en el celular.
 * Ahora hay uno solo por archivo, con contador de referencias.
 */
import { mediaUrl } from './media';

export type SharedMedia = HTMLImageElement | HTMLVideoElement;

interface Entry {
  p: Promise<SharedMedia | null>;
  el: SharedMedia | null;
  refs: number;
  timer?: ReturnType<typeof setTimeout>;
}

const pool = new Map<string, Entry>();
const keyOf = (id: string, kind: 'image' | 'video') => `${kind}:${id}`;

function load(id: string, kind: 'image' | 'video'): Promise<SharedMedia | null> {
  return mediaUrl(id).then(
    (url) =>
      new Promise<SharedMedia | null>((res) => {
        if (!url) return res(null);
        if (kind === 'video') {
          const v = document.createElement('video');
          v.muted = true;
          v.loop = true;
          v.playsInline = true;
          v.preload = 'auto';
          v.crossOrigin = 'anonymous';
          v.disablePictureInPicture = true;
          v.onloadeddata = () => {
            v.play().catch(() => undefined);
            res(v);
          };
          v.onerror = () => res(null);
          v.src = url;
        } else {
          const img = new Image();
          img.decoding = 'async';
          img.onload = () => res(img);
          img.onerror = () => res(null);
          img.src = url;
        }
      }),
  );
}

/** Pide el elemento (se crea una sola vez por archivo). */
export function acquireMedia(id: string, kind: 'image' | 'video'): Promise<SharedMedia | null> {
  const k = keyOf(id, kind);
  let e = pool.get(k);
  if (!e) {
    const entry: Entry = { p: load(id, kind), el: null, refs: 0 };
    entry.p.then((el) => (entry.el = el));
    pool.set(k, entry);
    e = entry;
  }
  if (e.timer) clearTimeout(e.timer);
  e.timer = undefined;
  e.refs++;
  return e.p;
}

/** Elemento ya cargado (o null mientras carga), sin sumar referencia. */
export function peekMedia(id: string, kind: 'image' | 'video'): SharedMedia | null {
  return pool.get(keyOf(id, kind))?.el ?? null;
}

/** Suelta la referencia; si nadie lo usa por unos segundos, libera el decodificador. */
export function releaseMedia(id: string, kind: 'image' | 'video') {
  const k = keyOf(id, kind);
  const e = pool.get(k);
  if (!e) return;
  e.refs = Math.max(0, e.refs - 1);
  if (e.refs > 0) return;
  e.timer = setTimeout(() => {
    if (e.refs > 0) return;
    pool.delete(k);
    if (e.el instanceof HTMLVideoElement) {
      e.el.pause();
      e.el.removeAttribute('src');
      e.el.load();
    }
  }, 4000);
}

/**
 * Redibuja cada vez que alguno de los videos presenta un cuadro nuevo (requestVideoFrameCallback),
 * agrupado en un solo dibujo por refresco de pantalla. Sin soporte, cae a requestAnimationFrame.
 */
export function onVideoFrames(videos: HTMLVideoElement[], draw: () => void): () => void {
  let alive = true;
  let raf = 0;
  const schedule = () => {
    if (raf || !alive) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (alive) draw();
    });
  };
  const hasRvfc = videos.length > 0 && videos.every((v) => 'requestVideoFrameCallback' in v);
  const handles: [HTMLVideoElement, number][] = [];
  if (hasRvfc) {
    for (const v of videos) {
      const on = () => {
        if (!alive) return;
        schedule();
        handles.push([v, v.requestVideoFrameCallback(on)]);
      };
      handles.push([v, v.requestVideoFrameCallback(on)]);
    }
    // con el video en pausa no hay cuadros nuevos: igual se redibuja cada tanto para los cambios de la UI
    const idle = setInterval(schedule, 250);
    return () => {
      alive = false;
      clearInterval(idle);
      cancelAnimationFrame(raf);
      for (const [v, h] of handles) v.cancelVideoFrameCallback?.(h);
    };
  }
  const loop = () => {
    if (!alive) return;
    draw();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    alive = false;
    cancelAnimationFrame(raf);
  };
}
