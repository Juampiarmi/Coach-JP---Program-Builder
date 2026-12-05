'use client';
import { useEffect, useState } from 'react';
import { acquireMedia, releaseMedia } from '@/lib/mediaEls';
import type { Background } from '@/lib/types';
import type { MediaEl } from '@/lib/canvas/render';

/** Foto o video de fondo desde IndexedDB, compartido entre la pizarra y los paneles (un solo decodificador). */
export function useMedia(bg: Pick<Background, 'mediaId' | 'kind'>): MediaEl | null {
  const [el, setEl] = useState<MediaEl | null>(null);
  useEffect(() => {
    let alive = true;
    setEl(null);
    const id = bg.mediaId;
    if (!id || bg.kind === 'none') return;
    const kind = bg.kind;
    acquireMedia(id, kind).then((m) => alive && setEl(m));
    return () => {
      alive = false;
      releaseMedia(id, kind);
    };
  }, [bg.mediaId, bg.kind]);
  return el;
}
