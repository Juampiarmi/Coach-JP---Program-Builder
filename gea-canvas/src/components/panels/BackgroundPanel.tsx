'use client';
import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, Video } from 'lucide-react';
import { FILTERS, PHOTO_FILTERS, drawBackground, type MediaEl } from '@/lib/canvas/render';
import { useMedia } from '@/hooks/useMedia';
import { deleteMedia, isVideoFile, makeThumb, loadMedia, mediaInUse, normalizeImage, probeVideo, saveMedia, VIDEO_ACCEPT, VIDEO_UNSUPPORTED } from '@/lib/media';
import { refreshDuration } from '@/lib/motion/player';
import { VideoAudio, VideoTrim } from '../VideoEditor';
import { uid } from '@/lib/id';
import type { FilterKey } from '@/lib/types';
import { ASSET_CATEGORIES, usePage, useStudio, type AssetCategory } from '@/store/studio';
import { Btn, Section, Slider } from '../ui';
import { ContrastButton } from '../AiAssist';

const SOLIDS = ['#212121', '#121212', '#2B0A1C', '#06161C', '#2A1A08', '#FFFFFF'];

export function BackgroundPanel() {
  const page = usePage();
  const bg = page.background;
  const media = useMedia(bg);
  const setBackground = useStudio((s) => s.setBackground);
  const checkpoint = useStudio((s) => s.checkpoint);
  const assets = useStudio((s) => s.assets);
  const addAsset = useStudio((s) => s.addAsset);
  const setPanel = useStudio((s) => s.setPanel);
  const [cat, setCat] = useState<AssetCategory>('suite');
  const inGallery = !!bg.mediaId && assets.some((a) => a.mediaId === bg.mediaId);

  const saveToGallery = async () => {
    if (!bg.mediaId || bg.kind === 'none') return;
    const blob = await loadMedia(bg.mediaId);
    if (!blob) return;
    addAsset({ id: uid('as_'), mediaId: bg.mediaId, name: (bg.mediaName ?? 'Fondo').replace(/\.[^.]+$/, ''), kind: bg.kind, category: cat, thumb: await makeThumb(blob, bg.kind), createdAt: Date.now() });
  };
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  const load = async (file?: File | null) => {
    if (!file) return;
    const isVideo = isVideoFile(file);
    if (!isVideo && !file.type.startsWith('image/')) return;
    setBusy(true);
    try {
      // video HD/4K: se guarda el archivo original (sin recomprimir) y se escala limpio al lienzo al dibujar
      if (isVideo && !(await probeVideo(file))) return alert(VIDEO_UNSUPPORTED);
      const blob = isVideo ? file : await normalizeImage(file);
      const id = await saveMedia(blob);
      setBackground({ kind: isVideo ? 'video' : 'image', mediaId: id, mediaName: file.name, zoom: 1, offsetX: 0, offsetY: 0, ...(isVideo ? { trimStart: undefined, trimEnd: undefined, speed: 1 } : {}) });
      setTimeout(refreshDuration, 300);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    const id = bg.mediaId;
    setBackground({ kind: 'none', mediaId: undefined, mediaName: undefined });
    // borra el archivo solo si ninguna otra página ni la Galería lo usan
    const s = useStudio.getState();
    if (id && !mediaInUse(id, s.projects, s.assets, page.id)) await deleteMedia(id);
  };

  return (
    <div>
      <Section title="Foto o video de fondo">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            load(e.dataTransfer.files?.[0]);
          }}
          onClick={() => input.current?.click()}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition ${
            drag ? 'border-neon bg-neon/10' : 'border-white/15 hover:border-white/35'
          }`}
        >
          <div className="flex gap-2 text-white/60">
            <ImagePlus className="h-5 w-5" />
            <Video className="h-5 w-5" />
          </div>
          <div className="text-xs text-white/70">{busy ? 'Procesando…' : 'Tocá o arrastrá una foto / video de la suite'}</div>
          <div className="text-[10px] text-white/35">JPG · PNG · HEIC · MP4 · MOV · WEBM (HD y 4K) — se guarda solo en este dispositivo</div>
        </div>
        <input ref={input} type="file" accept={`image/*,video/*,${VIDEO_ACCEPT}`} hidden onChange={(e) => load(e.target.files?.[0])} />
        {bg.kind !== 'none' && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-3 py-2 text-xs">
            <span className="truncate text-white/70">
              {bg.kind === 'video' ? '🎞 ' : '🖼 '}
              {bg.mediaName ?? 'media'}
            </span>
            <Btn variant="danger" onClick={remove} className="!px-2 !py-1">
              <Trash2 className="h-3.5 w-3.5" />
            </Btn>
          </div>
        )}
        {bg.kind !== 'none' && !inGallery && (
          <div className="mt-2 flex gap-2">
            <select value={cat} onChange={(e) => setCat(e.target.value as AssetCategory)} className="rounded-lg bg-black/40 px-2 text-xs text-white ring-1 ring-white/10" aria-label="Categoría">
              {(Object.keys(ASSET_CATEGORIES) as AssetCategory[]).map((c) => (
                <option key={c} value={c}>
                  {ASSET_CATEGORIES[c]}
                </option>
              ))}
            </select>
            <Btn onClick={saveToGallery} className="flex-1">
              Guardar en Galería GEA
            </Btn>
          </div>
        )}
        <button onClick={() => setPanel('galeria')} className="mt-3 w-full text-center text-[11px] text-neon hover:underline">
          Elegir de la Galería GEA ({assets.length})
        </button>
      </Section>

      {bg.kind === 'video' && (
        <Section title="Edición de video">
          <VideoTrim />
          <div className="mt-4 border-t border-white/5 pt-3">
            <span className="mb-2 block text-[10.5px] font-semibold uppercase tracking-wider text-white/45">Audio original del video</span>
            <VideoAudio />
          </div>
        </Section>
      )}

      {bg.kind !== 'none' && (
        <Section title={bg.kind === 'video' ? 'Encuadre (reencuadrar a vertical)' : 'Encuadre'}>
          <div className="space-y-3">
            {bg.kind === 'video' && <p className="-mt-1 text-[10.5px] leading-snug text-white/40">¿Video horizontal? Subí el zoom y mové el encuadre para elegir qué parte queda en el 9:16.</p>}
            <Slider label="Zoom" value={bg.zoom} min={1} max={3} onStart={checkpoint} onChange={(zoom) => setBackground({ zoom }, { history: false })} format={(v) => `${v.toFixed(2)}×`} />
            <Slider label="Horizontal" value={bg.offsetX} min={-1} max={1} onStart={checkpoint} onChange={(offsetX) => setBackground({ offsetX }, { history: false })} />
            <Slider label="Vertical" value={bg.offsetY} min={-1} max={1} onStart={checkpoint} onChange={(offsetY) => setBackground({ offsetY }, { history: false })} />
          </div>
        </Section>
      )}

      <Section title="Legibilidad">
        <div className="mb-3 space-y-2">
          <Slider label="Sombra superior" value={bg.scrimTop ?? 0} min={0} max={1} onStart={checkpoint} onChange={(scrimTop) => setBackground({ scrimTop }, { history: false })} format={(v) => `${Math.round(v * 100)}%`} />
          <Slider label="Sombra inferior" value={bg.scrimBottom ?? 0} min={0} max={1} onStart={checkpoint} onChange={(scrimBottom) => setBackground({ scrimBottom }, { history: false })} format={(v) => `${Math.round(v * 100)}%`} />
          <p className="text-[10.5px] leading-snug text-white/40">Oscurecen suave los bordes claros de fotos de celular para que los textos blancos y neón se lean nítidos.</p>
        </div>
        <ContrastButton label="Ajustar contraste para lectura (todos)" />
        <p className="mt-1.5 text-[10.5px] leading-snug text-white/40">Ideal para fotos claras o muy iluminadas: pone una sombra suave detrás de cada sticker según la luz que tenga la foto en esa zona.</p>
        <button onClick={() => setPanel('ia')} className="mt-3 w-full text-center text-[11px] text-neon hover:underline">
          ✨ Generar un fondo nuevo con IA
        </button>
      </Section>

      <Section title="Filtro fotográfico">
        <div className="grid grid-cols-5 gap-1.5">
          {PHOTO_FILTERS.map((f) => (
            <FilterThumb key={f} f={f} on={bg.filter === f} media={media} onPick={() => setBackground({ filter: f, intensity: f === 'none' ? bg.intensity : bg.filter === 'none' || bg.intensity < 0.2 ? 0.8 : bg.intensity })} />
          ))}
        </div>
        <div className="mt-3 text-[10.5px] font-semibold uppercase tracking-wider text-white/40">Tonos neón</div>
        <div className="mt-1.5 grid grid-cols-5 gap-1.5">
          {(Object.keys(FILTERS) as FilterKey[])
            .filter((f) => !PHOTO_FILTERS.includes(f))
            .map((f) => (
              <FilterThumb key={f} f={f} on={bg.filter === f} media={media} onPick={() => setBackground({ filter: f, intensity: bg.filter === 'none' || bg.intensity < 0.2 ? 0.6 : bg.intensity })} />
            ))}
        </div>
        {bg.filter !== 'none' && (
          <div className="mt-3">
            <Slider label="Intensidad" value={bg.intensity} min={0} max={1} onStart={checkpoint} onChange={(intensity) => setBackground({ intensity }, { history: false })} format={(v) => `${Math.round(v * 100)}%`} />
          </div>
        )}
      </Section>

      <Section title="Color base (sin foto)">
        <div className="flex flex-wrap gap-2">
          {SOLIDS.map((c) => (
            <button
              key={c}
              onClick={() => setBackground({ solid: c })}
              className={`h-8 w-8 rounded-lg ring-2 ${bg.solid === c ? 'ring-neon' : 'ring-white/10'}`}
              style={{ background: c }}
              title={c}
            />
          ))}
          <input type="color" value={bg.solid} onChange={(e) => setBackground({ solid: e.target.value }, { history: false })} className="h-8 w-10 cursor-pointer rounded-lg bg-transparent" />
        </div>
      </Section>
    </div>
  );
}

/** Vista previa en vivo del filtro sobre la foto de fondo actual. */
function FilterThumb({ f, on, media, onPick }: { f: FilterKey; on: boolean; media: MediaEl | null; onPick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const page = usePage();
  const bg = page.background;
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = 96;
    c.height = 96;
    const ctx = c.getContext('2d')!;
    drawBackground(ctx, { ...bg, filter: f, intensity: f === 'none' ? 0 : Math.max(0.6, bg.filter === f ? bg.intensity : 0.8), scrimTop: 0, scrimBottom: 0 }, 96, 96, media);
  }, [f, media, bg]);
  return (
    <button onClick={onPick} className="flex flex-col items-center gap-1" title={FILTERS[f].name}>
      <canvas ref={ref} className={`h-12 w-12 rounded-xl ring-2 transition ${on ? 'ring-white' : 'ring-white/10 hover:ring-white/40'}`} style={{ background: FILTERS[f].swatch }} />
      <span className="text-center text-[9px] leading-tight text-white/60">{FILTERS[f].name}</span>
    </button>
  );
}
