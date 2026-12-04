'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, Check, Download, Images, Loader2, Sparkles, X, Zap } from 'lucide-react';
import { ACCENTS, type AccentKey } from '@/brand/tokens';
import { kindSpec, PHRASES } from '@/data/library';
import { QUICK_PROMPTS } from '@/data/prompts';
import { useMedia } from '@/hooks/useMedia';
import { aiBackgroundOnCurrentPage } from '@/lib/ai/actions';
import { ensureKey } from '@/lib/ai/settings';
import { withReadingShades } from '@/lib/canvas/contrast';
import { exportPage, slug } from '@/lib/canvas/export';
import { renderScene } from '@/lib/canvas/render';
import { fitIntoSafe, safeRect } from '@/lib/canvas/safe';
import { renderSticker } from '@/lib/canvas/stickers';
import { uid } from '@/lib/id';
import { loadMediaElement, normalizeImage, saveMedia } from '@/lib/media';
import { deliver } from '@/lib/share';
import type { Layer, StickerKind, StickerProps } from '@/lib/types';
import { FORMATS } from '@/lib/types';
import { usePage, useStudio } from '@/store/studio';
import { ErrorNote } from './ErrorNote';

const STAMPS = PHRASES.filter((p) => p.kinds.includes('stamp')).slice(0, 8);
const STEP_NAMES = ['Foto o idea IA', 'Elegir sello', 'Descargar PNG'];

function layer(kind: StickerKind, props: Partial<StickerProps>, scale: number, rotation = 0): Layer {
  return { id: uid('ly_'), props: { ...kindSpec(kind).defaults, kind, ...props } as StickerProps, x: 0, y: 0, scale, rotation, opacity: 1 };
}

/** Arma la historia: isotipo arriba, sello en el centro de la zona segura y (opcional) píldora de CTA. */
function storyLayers(phrase: string, accent: AccentKey, withPill: boolean): Layer[] {
  const r = safeRect('story', 0);
  const cx = r.x + r.w / 2;
  const logo = layer('logo', { style: 'neon', sub: 'SUITES', accent }, 0.42);
  logo.x = cx;
  logo.y = r.y + (renderSticker(logo.props).h * logo.scale) / 2 + 10;
  const stamp = layer('stamp', { text: phrase, accent, style: 'neon' }, 1.3, -6);
  stamp.x = cx;
  stamp.y = r.y + r.h * 0.47;
  const out = [logo, stamp];
  if (withPill) {
    const pill = layer('pill', { text: 'Sin reservas. Llegás y listo', accent, style: 'glass' }, 0.95);
    pill.x = cx;
    pill.y = r.y + r.h - (renderSticker(pill.props).h * pill.scale) / 2 - 10;
    out.push(pill);
  }
  return out.map((l) => ({ ...l, ...fitIntoSafe(l, 'story', 1) }));
}

/** Historia Express: 1. Foto o idea IA → 2. Elegir sello → 3. Descargar PNG. */
export function ExpressFlow({ onClose }: { onClose: () => void }) {
  const page = usePage();
  const media = useMedia(page.background);
  const assets = useStudio((s) => s.assets);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<unknown>(null);
  const [idea, setIdea] = useState('');
  const [showGallery, setShowGallery] = useState(false);
  const [phrase, setPhrase] = useState(STAMPS[0]?.text ?? 'Nadie pregunta, todos imaginan');
  const [accent, setAccent] = useState<AccentKey>('pink');
  const [withPill, setWithPill] = useState(true);
  const [contrast, setContrast] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const started = useRef(false);

  // cada historia express es un proyecto nuevo (queda en la biblioteca y no pisa lo que estaba abierto)
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const st = useStudio.getState();
    st.createProject('story');
    const now = new Date();
    st.mutate((p) => (p.name = `Historia express ${now.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' })} ${now.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`), { history: false });
  }, []);

  // vista previa en vivo
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    let raf = 0;
    const draw = () => {
      renderScene(c.getContext('2d')!, page, { format: 'story', media });
      if (media instanceof HTMLVideoElement) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [page, media]);

  // paso 2: cada cambio de sello/acento rearma la historia (con sombra de lectura si hay foto)
  useEffect(() => {
    if (step < 1) return;
    let alive = true;
    (async () => {
      const st = useStudio.getState();
      const pg = st.page();
      let layers = storyLayers(phrase, accent, withPill);
      if (contrast && pg.background.kind !== 'none') {
        const m = await loadMediaElement(pg.background);
        const stampId = layers[1].id;
        layers = withReadingShades({ ...pg, layers }, 'story', m, [stampId]).layers;
      }
      if (alive) st.mutatePage((p) => (p.layers = layers), { history: false });
    })();
    return () => {
      alive = false;
    };
  }, [step, phrase, accent, withPill, contrast]);

  const pickFile = async (f?: File | null) => {
    if (!f) return;
    setBusy('foto');
    try {
      const id = await saveMedia(await normalizeImage(f));
      useStudio.getState().setBackground({ kind: 'image', mediaId: id, mediaName: f.name, zoom: 1, offsetX: 0, offsetY: 0, filter: 'magenta', intensity: 0.35 });
      setStep(1);
    } finally {
      setBusy(null);
    }
  };

  const generate = async () => {
    if (!idea.trim()) return setErr('Escribí la idea de la foto o tocá un chip.');
    if (!ensureKey('la foto con IA de la Historia Express')) return;
    setErr(null);
    setBusy('ia');
    try {
      await aiBackgroundOnCurrentPage(idea);
      setStep(1);
    } catch (e) {
      setErr(e);
    } finally {
      setBusy(null);
    }
  };

  const download = async () => {
    setBusy('png');
    try {
      const st = useStudio.getState();
      const pg = st.page();
      const m = await loadMediaElement(pg.background);
      await deliver(await exportPage(pg, 'story', m, `gea-historia-${slug(phrase)}`));
      st.mutate((p) => (p.status = 'listo'), { history: false });
    } finally {
      setBusy(null);
    }
  };

  const { w, h } = FORMATS.story;

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-night text-white">
      {/* encabezado + pasos */}
      <div className="flex items-center gap-3 border-b border-line px-4 py-3 pt-[max(12px,env(safe-area-inset-top))]">
        <Zap className="h-5 w-5 text-neon" />
        <div className="min-w-0 flex-1">
          <div className="font-display text-[10px] font-bold uppercase tracking-[0.22em]">Historia Express</div>
          <div className="text-[11px] text-white/50">
            Paso {step + 1} de 3 · {STEP_NAMES[step]}
          </div>
        </div>
        <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-white/5 text-white/70" aria-label="Cerrar">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex gap-1.5 px-4 pt-3">
        {STEP_NAMES.map((n, i) => (
          <div key={n} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-neon' : 'bg-white/10'}`} />
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:flex-row lg:items-start lg:justify-center">
        {/* vista previa */}
        <div className={`mx-auto shrink-0 ${step === 0 ? 'hidden lg:block' : ''}`}>
          <canvas ref={canvasRef} width={w} height={h} className="h-[46dvh] w-auto rounded-xl shadow-2xl ring-1 ring-white/10 lg:h-[72dvh]" style={{ aspectRatio: `${w}/${h}` }} />
        </div>

        <div className="mx-auto w-full max-w-md space-y-3">
          {step === 0 && (
            <>
              <button
                onClick={() => fileRef.current?.click()}
                disabled={!!busy}
                className="flex w-full items-center gap-4 rounded-2xl bg-white/[0.05] p-5 text-left ring-1 ring-white/10 active:scale-[0.99]"
              >
                {busy === 'foto' ? <Loader2 className="h-8 w-8 animate-spin text-neon" /> : <Camera className="h-8 w-8 text-neon" />}
                <div>
                  <div className="text-base font-bold">Subir foto</div>
                  <div className="text-[12px] text-white/50">Del carrete o sacala ahora con la cámara</div>
                </div>
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => pickFile(e.target.files?.[0])} />

              {assets.length > 0 && (
                <div className="rounded-2xl bg-white/[0.05] p-4 ring-1 ring-white/10">
                  <button onClick={() => setShowGallery(!showGallery)} className="flex w-full items-center gap-4 text-left">
                    <Images className="h-8 w-8 text-neon" />
                    <div>
                      <div className="text-base font-bold">Galería GEA</div>
                      <div className="text-[12px] text-white/50">{assets.length} fondo(s) guardados</div>
                    </div>
                  </button>
                  {showGallery && (
                    <div className="mt-3 grid grid-cols-4 gap-2">
                      {assets
                        .filter((a) => a.kind === 'image')
                        .slice(0, 16)
                        .map((a) => (
                          <button
                            key={a.id}
                            onClick={() => {
                              useStudio.getState().setBackground({ kind: 'image', mediaId: a.mediaId, mediaName: a.name, zoom: 1, offsetX: 0, offsetY: 0 });
                              setStep(1);
                            }}
                            className="aspect-[9/14] overflow-hidden rounded-lg ring-1 ring-white/10"
                          >
                            {a.thumb && <img src={a.thumb} alt={a.name} className="h-full w-full object-cover" />}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-2xl bg-gradient-to-br from-neon/15 to-transparent p-4 ring-1 ring-neon/40">
                <div className="mb-2 flex items-center gap-2 text-base font-bold">
                  <Sparkles className="h-5 w-5 text-neon" /> Crear la foto con IA
                </div>
                <div className="-mx-4 mb-2 flex gap-1.5 overflow-x-auto px-4 pb-1">
                  {QUICK_PROMPTS.map((q) => (
                    <button key={q.id} onClick={() => setIdea(q.scene)} className="shrink-0 rounded-full bg-black/30 px-3 py-1.5 text-[11px] font-semibold ring-1 ring-white/15">
                      {q.emoji} {q.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  placeholder="Ej.: suite con jacuzzi y luz neón rosa tenue"
                  className="w-full rounded-xl bg-black/50 px-3 py-2.5 text-[15px] text-white ring-1 ring-white/15 placeholder:text-white/30 focus:outline-none focus:ring-neon/70"
                />
                <button onClick={generate} disabled={!!busy} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-neon py-3.5 text-base font-bold shadow-neon disabled:opacity-60">
                  {busy === 'ia' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                  {busy === 'ia' ? 'Creando la foto…' : 'Generar foto'}
                </button>
                {!!err && (
                  <div className="mt-2">
                    <ErrorNote error={err} compact />
                  </div>
                )}
              </div>

              <button onClick={() => setStep(1)} className="w-full py-2 text-center text-[12px] text-white/45">
                Seguir sin foto (fondo carbón de la marca) →
              </button>
            </>
          )}

          {step === 1 && (
            <>
              <div className="grid grid-cols-1 gap-2">
                {STAMPS.map((s) => (
                  <button
                    key={s.text}
                    onClick={() => setPhrase(s.text)}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-[14px] font-semibold ring-1 transition ${
                      phrase === s.text ? 'bg-neon/15 ring-neon' : 'bg-white/[0.04] ring-white/10'
                    }`}
                  >
                    {phrase === s.text ? <Check className="h-4 w-4 shrink-0 text-neon" /> : <span className="h-4 w-4 shrink-0 rounded-full ring-1 ring-white/30" />}
                    {s.text}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/[0.04] px-4 py-3 ring-1 ring-white/10">
                <span className="text-[13px] text-white/70">Color</span>
                <div className="flex gap-2">
                  {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
                    <button key={k} onClick={() => setAccent(k)} aria-label={ACCENTS[k].name} className={`h-8 w-8 rounded-full ring-2 ${accent === k ? 'ring-white' : 'ring-transparent'}`} style={{ background: ACCENTS[k].hex }} />
                  ))}
                </div>
              </div>
              <label className="flex items-center justify-between rounded-xl bg-white/[0.04] px-4 py-3 text-[13px] ring-1 ring-white/10">
                “Sin reservas. Llegás y listo”
                <input type="checkbox" checked={withPill} onChange={(e) => setWithPill(e.target.checked)} className="h-5 w-5 accent-[#FF2E88]" />
              </label>
              {page.background.kind !== 'none' && (
                <label className="flex items-center justify-between rounded-xl bg-white/[0.04] px-4 py-3 text-[13px] ring-1 ring-white/10">
                  Contraste para lectura
                  <input type="checkbox" checked={contrast} onChange={(e) => setContrast(e.target.checked)} className="h-5 w-5 accent-[#FF2E88]" />
                </label>
              )}
              <div className="flex gap-2 pt-1">
                <button onClick={() => setStep(0)} className="flex items-center justify-center rounded-xl bg-white/[0.05] px-4 py-3.5 ring-1 ring-white/10" aria-label="Volver">
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <button onClick={() => setStep(2)} className="flex-1 rounded-xl bg-neon py-3.5 text-base font-bold shadow-neon">
                  Listo, ver la historia →
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <button onClick={download} disabled={!!busy} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-neon py-5 text-lg font-bold shadow-neon disabled:opacity-60">
                {busy === 'png' ? <Loader2 className="h-6 w-6 animate-spin" /> : <Download className="h-6 w-6" />}
                Descargar PNG
              </button>
              <p className="text-center text-[12px] text-white/45">1080 × 1920 · en el celular se abre “Compartir” para guardarla en Fotos o subirla directo.</p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button onClick={() => setStep(1)} className="rounded-xl bg-white/[0.05] py-3 text-[13px] font-semibold ring-1 ring-white/10">
                  Cambiar sello
                </button>
                <button onClick={onClose} className="rounded-xl bg-white/[0.05] py-3 text-[13px] font-semibold ring-1 ring-white/10">
                  Ajustar en el estudio
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
