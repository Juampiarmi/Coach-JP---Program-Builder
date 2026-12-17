'use client';
import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useMedia } from '@/hooks/useMedia';
import { refreshDuration, scrubVideo } from '@/lib/motion/player';
import { usePage, useStudio } from '@/store/studio';
import { Segmented, Slider } from './ui';

const SPEEDS = ['0.5', '0.75', '1', '1.25', '1.5', '2'];
const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

/** Video de fondo cargado: el elemento y su duración (se actualiza cuando termina de leer los metadatos). */
function useBgVideo() {
  const page = usePage();
  const media = useMedia(page.background);
  const video = media instanceof HTMLVideoElement ? media : null;
  const [dur, setDur] = useState(video?.duration || 0);
  useEffect(() => {
    if (!video) return setDur(0);
    const on = () => setDur(video.duration || 0);
    on();
    video.addEventListener('loadedmetadata', on);
    video.addEventListener('durationchange', on);
    return () => {
      video.removeEventListener('loadedmetadata', on);
      video.removeEventListener('durationchange', on);
    };
  }, [video]);
  return { page, video, dur };
}

/** Recorte temporal (In / Out) con vista del cuadro en vivo y velocidad de reproducción. */
export function VideoTrim() {
  const { page, video, dur } = useBgVideo();
  const setBackground = useStudio((s) => s.setBackground);
  const checkpoint = useStudio((s) => s.checkpoint);
  if (page.background.kind !== 'video' || !video || !dur) return null;
  const bg = page.background;
  const a = Math.min(bg.trimStart ?? 0, dur - 0.5);
  const b = Math.min(bg.trimEnd ?? dur, dur);
  const sp = bg.speed ?? 1;
  const set = (patch: Parameters<typeof setBackground>[0], history = false) => {
    setBackground(patch, { history });
    setTimeout(refreshDuration, 0);
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-2 text-[11px] text-white/60 ring-1 ring-white/10">
        <span>
          🎞 {video.videoWidth}×{video.videoHeight}
          {video.videoHeight >= 2000 || video.videoWidth >= 2000 ? ' · 4K' : video.videoHeight >= 1000 || video.videoWidth >= 1000 ? ' · HD' : ''}
        </span>
        <span>
          Clip {fmt(dur)} → <b className="text-white">{fmt((b - a) / sp)}</b> en el Reel
        </span>
      </div>
      {/* barra visual del tramo elegido */}
      <div className="relative h-2.5 overflow-hidden rounded-full bg-white/10">
        <div className="absolute inset-y-0 rounded-full bg-neon/80 shadow-neon" style={{ left: `${(a / dur) * 100}%`, width: `${((b - a) / dur) * 100}%` }} />
      </div>
      <Slider
        label="Punto de inicio (In)"
        value={a}
        min={0}
        max={Math.max(0, b - 0.5)}
        step={0.1}
        onStart={checkpoint}
        onChange={(trimStart) => {
          set({ trimStart });
          scrubVideo(trimStart);
        }}
        format={(v) => `${v.toFixed(1)} s`}
      />
      <Slider
        label="Punto de fin (Out)"
        value={b}
        min={Math.min(dur, a + 0.5)}
        max={dur}
        step={0.1}
        onStart={checkpoint}
        onChange={(trimEnd) => {
          set({ trimEnd });
          scrubVideo(trimEnd);
        }}
        format={(v) => `${v.toFixed(1)} s`}
      />
      {(bg.trimStart || bg.trimEnd) && (
        <button onClick={() => set({ trimStart: undefined, trimEnd: undefined }, true)} className="text-[11px] text-neon hover:underline">
          Usar el clip completo
        </button>
      )}
      <div>
        <span className="mb-1 block text-[11px] text-white/60">Velocidad</span>
        <Segmented value={String(sp)} onChange={(v) => set({ speed: parseFloat(v) }, true)} options={SPEEDS.map((v) => ({ value: v, label: `${v}×` }))} />
        <p className="mt-1 text-[10.5px] text-white/40">{sp < 1 ? 'Cámara lenta: ideal para detalles de la suite.' : sp > 1 ? 'Acelerado: recorridos rápidos.' : 'Velocidad normal.'}</p>
      </div>
    </div>
  );
}

/** Pista 0 del mezclador: volumen del sonido original del video + silencio rápido. */
export function VideoAudio() {
  const { page, video } = useBgVideo();
  const setBackground = useStudio((s) => s.setBackground);
  const checkpoint = useStudio((s) => s.checkpoint);
  if (page.background.kind !== 'video' || !video) return null;
  const bg = page.background;
  const muted = !!bg.videoMuted;
  const vol = bg.videoVolume ?? 1;
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setBackground({ videoMuted: !muted })}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2.5 text-[12px] font-semibold ring-1 ${muted ? 'bg-red-500/15 text-red-100 ring-red-400/40' : 'bg-neon/15 text-white ring-neon'}`}
          aria-label={muted ? 'Activar audio original' : 'Silenciar audio original'}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          {muted ? 'Silenciado' : 'Activo'}
        </button>
        <div className={`flex-1 ${muted ? 'pointer-events-none opacity-40' : ''}`}>
          <Slider label="Volumen del video original" value={vol} min={0} max={1} onStart={checkpoint} onChange={(videoVolume) => setBackground({ videoVolume }, { history: false })} format={(v) => `${Math.round(v * 100)}%`} />
        </div>
      </div>
      <p className="text-[10.5px] leading-snug text-white/40">
        Conservá la voz o el ambiente grabado en la suite y mezclalo con música: con auto-ducking la música baja cuando suena el video y el video baja cuando habla Ceci.
        {(bg.speed ?? 1) !== 1 && !muted ? ' A velocidad distinta de 1× el sonido original cambia de tono: si molesta, silencialo.' : ''}
      </p>
    </div>
  );
}
