'use client';
import { Loader2, Pause, Pencil, Play, RotateCcw } from 'lucide-react';
import { exitPreview, pause, play, seek, usePlayback } from '@/lib/motion/player';

const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

/** Barra de reproducción del Reel: play/pausa, tiempo y un scrubber grande para el dedo. */
export function TimelineBar() {
  const { playing, t, duration, preview, loading, error } = usePlayback();
  const ended = !playing && preview && t >= duration - 0.05;
  return (
    <div className="flex shrink-0 items-center gap-2.5 border-t border-line bg-night px-3 py-2">
      <button
        onClick={() => (playing ? pause() : play())}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-neon text-white shadow-neon transition active:scale-95"
        aria-label={playing ? 'Pausa' : 'Reproducir el Reel'}
        title={playing ? 'Pausa' : 'Reproducir el Reel (animaciones, voz y música)'}
      >
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : playing ? <Pause className="h-5 w-5" /> : ended ? <RotateCcw className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
      </button>
      <div className="min-w-0 flex-1">
        <input
          type="range"
          min={0}
          max={duration}
          step={0.05}
          value={Math.min(t, duration)}
          onChange={(e) => seek(parseFloat(e.target.value))}
          className="gea-range gea-range-lg w-full"
          aria-label="Posición del Reel"
        />
        <div className="mt-0.5 flex justify-between text-[10.5px] tabular-nums text-white/55">
          <span>{fmt(t)}</span>
          {error ? <span className="truncate px-2 text-red-300">{error}</span> : <span className="text-white/35">{preview ? 'Vista previa del Reel' : 'Tocá Play para ver el Reel'}</span>}
          <span>{fmt(duration)}</span>
        </div>
      </div>
      {preview && (
        <button onClick={exitPreview} className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-white/[0.07] px-3 text-[11px] font-semibold text-white ring-1 ring-white/10" title="Volver a editar">
          <Pencil className="h-4 w-4" /> <span className="hidden sm:inline">Editar</span>
        </button>
      )}
    </div>
  );
}
