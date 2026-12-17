'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Clapperboard, Loader2, X } from 'lucide-react';
import { slug } from '@/lib/canvas/export';
import { exportReel } from '@/lib/motion/exportReel';
import { pause } from '@/lib/motion/player';
import { deliver } from '@/lib/share';
import { FORMATS } from '@/lib/types';
import { useCurrent, usePage } from '@/store/studio';

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Ventana de exportación del Reel con barra de progreso (la grabación tarda lo que dura el video). */
export function ReelExportDialog({ onClose }: { onClose: () => void }) {
  const project = useCurrent();
  const page = usePage();
  const [p, setP] = useState(0);
  const [state, setState] = useState<'running' | 'done' | 'error'>('running');
  const [msg, setMsg] = useState('');
  const [info, setInfo] = useState<{ ext: string; duration: number; size: number } | null>(null);
  const signal = useRef({ cancelled: false });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    pause();
    (async () => {
      try {
        const r = await exportReel(project, page, setP, signal.current);
        setInfo({ ext: r.ext, duration: r.duration, size: r.blob.size });
        setState('done');
        const { w, h } = FORMATS[project.format];
        await deliver([{ blob: r.blob, name: `gea-${slug(project.name)}-${w}x${h}.${r.ext}` }]);
      } catch (e) {
        setState('error');
        setMsg((e as Error).message);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cancel = () => {
    signal.current.cancelled = true;
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-carbon p-5 ring-1 ring-white/10">
        <div className="mb-3 flex items-center gap-2">
          <Clapperboard className="h-5 w-5 text-neon" />
          <h2 className="flex-1 font-display text-[11px] font-bold uppercase tracking-[0.22em] text-white">Exportar video</h2>
          {state !== 'running' && (
            <button onClick={onClose} className="text-white/50 hover:text-white" aria-label="Cerrar">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        {state === 'running' && (
          <>
            <div className="mb-2 flex items-center gap-2 text-[13px] text-white">
              <Loader2 className="h-4 w-4 animate-spin text-neon" /> Grabando el Reel… {Math.round(p * 100)}%
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-neon shadow-neon transition-[width] duration-200" style={{ width: `${Math.round(p * 100)}%` }} />
            </div>
            <p className="mt-3 text-[11.5px] leading-snug text-white/55">
              La grabación se hace en tiempo real con la voz y la música mezcladas. Mantené esta pestaña abierta y visible hasta que termine.
            </p>
            <button onClick={cancel} className="mt-4 w-full rounded-xl bg-white/[0.06] py-3 text-[13px] font-semibold text-white ring-1 ring-white/10">
              Cancelar
            </button>
          </>
        )}
        {state === 'done' && info && (
          <>
            <div className="flex items-center gap-2 text-[14px] font-semibold text-emerald-200">
              <Check className="h-5 w-5" /> Video listo
            </div>
            <p className="mt-1 text-[12px] text-white/60">
              {FORMATS[project.format].w}×{FORMATS[project.format].h} · {fmtTime(info.duration)} · {info.ext.toUpperCase()} · {(info.size / 1e6).toFixed(1)} MB
            </p>
            {info.ext === 'webm' && (
              <p className="mt-2 text-[11px] leading-snug text-white/45">Este navegador graba en WebM. Instagram lo acepta desde la computadora; si el celular no lo sube, exportalo desde Chrome o Safari actualizados para obtener MP4.</p>
            )}
            <button onClick={onClose} className="mt-4 w-full rounded-xl bg-neon py-3 text-[13px] font-bold text-white shadow-neon">
              Listo
            </button>
          </>
        )}
        {state === 'error' && (
          <>
            <p className="rounded-lg bg-red-500/10 p-3 text-[12px] leading-snug text-red-100 ring-1 ring-red-400/30">{msg}</p>
            <button onClick={onClose} className="mt-4 w-full rounded-xl bg-white/[0.06] py-3 text-[13px] font-semibold text-white ring-1 ring-white/10">
              Cerrar
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
