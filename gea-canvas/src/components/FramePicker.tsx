'use client';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { mediaFromFile, VIDEO_ACCEPT } from '@/lib/media';
import { useStudio } from '@/store/studio';

/** Selector rápido de imagen para un marco, abierto desde la pizarra (doble toque) o el menú rápido. */
export function FramePicker({ layerId, onClose }: { layerId: string; onClose: () => void }) {
  const assets = useStudio((s) => s.assets);
  const updateProps = useStudio((s) => s.updateProps);
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const pick = (mediaId: string, mediaKind: 'image' | 'video' = 'image') => {
    updateProps(layerId, { mediaId, mediaKind, imgZoom: 1, imgX: 0, imgY: 0 });
    onClose();
  };
  const upload = async (f?: File | null) => {
    if (!f) return;
    setBusy(true);
    try {
      const m = await mediaFromFile(f);
      pick(m.mediaId, m.mediaKind);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-end bg-black/60 backdrop-blur-sm sm:place-items-center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Elegir imagen para el marco">
      <div className="w-full max-w-md rounded-t-2xl bg-carbon p-4 shadow-2xl ring-1 ring-white/10 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.22em] text-white">Foto o mapa del marco</h3>
          <button onClick={onClose} aria-label="Cerrar" className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
        <button onClick={() => fileRef.current?.click()} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-neon py-3 text-sm font-bold text-white shadow-neon disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Subir foto, mapa o video
        </button>
        <input ref={fileRef} type="file" accept={`image/*,${VIDEO_ACCEPT}`} hidden onChange={(e) => upload(e.target.files?.[0])} />
        {assets.length > 0 ? (
          <>
            <div className="mb-1.5 mt-4 text-[11px] text-white/55">O elegí de la Galería GEA</div>
            <div className="grid max-h-[46vh] grid-cols-4 gap-1.5 overflow-y-auto">
              {assets.map((a) => (
                <button key={a.id} onClick={() => pick(a.mediaId, a.kind)} className="relative aspect-square overflow-hidden rounded-lg ring-1 ring-white/10 hover:ring-neon">
                  {a.thumb && <img src={a.thumb} alt={a.name} className="h-full w-full object-cover" />}
                  {a.kind === 'video' && <span className="pointer-events-none absolute bottom-0.5 right-1 text-[10px] text-white drop-shadow">▶</span>}
                </button>
              ))}
            </div>
          </>
        ) : (
          <p className="mt-3 text-[11px] text-white/45">Tu Galería GEA está vacía: las fotos que guardes ahí aparecen acá para usarlas en un toque.</p>
        )}
      </div>
    </div>,
    document.body,
  );
}
