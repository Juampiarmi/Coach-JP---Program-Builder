'use client';
import { useEffect, useRef, useState } from 'react';
import { BookmarkPlus, Check, GalleryVerticalEnd, ImagePlus, LayoutTemplate, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { TEMPLATE_PACK, templateFormat, templateLayers, templatePage, templatePages, type TemplateDef } from '@/data/templatePack';
import { thumbnail } from '@/lib/canvas/export';
import { loadMediaElement } from '@/lib/media';
import { renderScene } from '@/lib/canvas/render';
import { normalizeImage, saveMedia } from '@/lib/media';
import { FORMATS, type FormatKey } from '@/lib/types';
import { newProject, useCurrent, useStudio } from '@/store/studio';
import { Section, Segmented } from '../ui';

const thumbs = new Map<string, string>();

/** Miniatura en vivo de la plantilla (mismo motor que la exportación), cacheada como imagen. */
function TemplateThumb({ def, format, ready }: { def: TemplateDef; format: FormatKey; ready: boolean }) {
  const key = `${def.id}|${format}`;
  const [src, setSrc] = useState(() => thumbs.get(key) ?? '');
  useEffect(() => {
    if (!ready) return;
    const hit = thumbs.get(key);
    if (hit) return setSrc(hit);
    const { w, h } = FORMATS[format];
    const full = document.createElement('canvas');
    full.width = w;
    full.height = h;
    renderScene(full.getContext('2d')!, templatePage(def, format), { format });
    const t = document.createElement('canvas');
    t.width = 270;
    t.height = Math.round((h / w) * 270);
    t.getContext('2d')!.drawImage(full, 0, 0, t.width, t.height);
    const url = t.toDataURL('image/jpeg', 0.82);
    thumbs.set(key, url);
    setSrc(url);
  }, [key, ready, def, format]);
  return src ? (
    <img src={src} alt={def.name} className="h-full w-full object-cover" />
  ) : (
    <div className="grid h-full w-full place-items-center text-white/20">
      <Loader2 className="h-4 w-4 animate-spin" />
    </div>
  );
}

/** Banco de plantillas "Arrancar en 1 clic". */
export function TemplatesPanel({ ready }: { ready: boolean }) {
  const project = useCurrent();
  const setPanel = useStudio((s) => s.setPanel);
  const [fmt, setFmt] = useState<'story' | 'feed45'>(templateFormat(project.format));
  const [target, setTarget] = useState<'nuevo' | 'actual'>('nuevo');
  const [applied, setApplied] = useState<TemplateDef | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const apply = (def: TemplateDef) => {
    const st = useStudio.getState();
    if (target === 'nuevo') {
      const p = newProject(fmt, def.name);
      p.pages = templatePages(def, fmt);
      st.addProjects([p]);
      st.openProject(p.id);
    } else {
      // sobre la pieza actual: se conserva el fondo (foto) y se reemplazan los stickers
      const cur = st.current();
      if (cur.format !== fmt) st.setFormat(fmt);
      const pg = st.page();
      if (pg.layers.length && !confirm(`¿Reemplazar los ${pg.layers.length} sticker(s) de esta pieza por la plantilla “${def.name}”? El fondo se mantiene.`)) return;
      st.mutatePage((p) => (p.layers = templateLayers(def, fmt)));
      // carrusel: suma las páginas siguientes después de la actual
      const extra = templatePages(def, fmt).slice(1);
      if (extra.length) st.mutate((pr) => pr.pages.splice(st.pageIndex + 1, 0, ...extra));
    }
    st.select(null);
    setApplied(def);
  };

  const myTemplates = useStudio((s) => s.myTemplates);
  const [tab, setTab] = useState<'banco' | 'mias'>('banco');
  const [saved, setSaved] = useState(false);
  /** Guarda la pieza actual (todas sus páginas) como plantilla propia. */
  const saveCurrent = async () => {
    const st = useStudio.getState();
    const cur = st.current();
    const name = prompt('Nombre de la plantilla', cur.name);
    if (name === null) return;
    let thumb: string | undefined;
    try {
      thumb = thumbnail(cur.pages[0], cur.format, await loadMediaElement(cur.pages[0].background));
    } catch {
      thumb = undefined;
    }
    st.saveAsTemplate(name, thumb);
    setSaved(true);
    setTab('mias');
    setTimeout(() => setSaved(false), 2000);
  };

  /** Cambia solo el fondo: los textos y stickers quedan donde están. */
  const uploadPhoto = async (f?: File | null) => {
    if (!f) return;
    setBusy(true);
    try {
      const id = await saveMedia(await normalizeImage(f));
      useStudio.getState().setBackground({ kind: 'image', mediaId: id, mediaName: f.name, zoom: 1, offsetX: 0, offsetY: 0 });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <section className="border-b border-line px-4 pb-4 pt-5">
        <div className="mb-1 flex items-center gap-2">
          <LayoutTemplate className="h-4 w-4 text-neon" />
          <h2 className="font-display text-[11px] font-bold uppercase tracking-[0.25em] text-white">Arrancar en 1 clic</h2>
        </div>
        <p className="mb-3 text-[12px] leading-snug text-white/55">
          {TEMPLATE_PACK.length} plantillas de Hotel GEA listas para editar: todo en zona segura, con textos de ejemplo y precios a completar ($ XX.XXX / Consultar).
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Segmented
            value={fmt}
            onChange={setFmt}
            options={[
              { value: 'story', label: 'Story 9:16' },
              { value: 'feed45', label: 'Feed 4:5' },
            ]}
          />
          <Segmented
            value={target}
            onChange={setTarget}
            options={[
              { value: 'nuevo', label: 'Pieza nueva', title: 'Crea un proyecto nuevo con la plantilla' },
              { value: 'actual', label: 'En la actual', title: 'Conserva el fondo y reemplaza los stickers' },
            ]}
          />
        </div>
      </section>

      {applied && (
        <section className="border-b border-line bg-neon/[0.06] px-4 py-3">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-white">
            <Check className="h-4 w-4 text-neon" /> “{applied.name}” cargada
          </div>
          <p className="mt-0.5 text-[11px] text-white/55">
            Ideal con: {applied.photo}. Cambiá el fondo sin mover los textos (doble clic sobre un texto para editarlo):
          </p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            <button onClick={() => setPanel('galeria')} className="flex flex-col items-center gap-1 rounded-lg bg-white/[0.06] py-2 text-[10.5px] font-semibold text-white ring-1 ring-white/10 hover:bg-white/10">
              <GalleryVerticalEnd className="h-4 w-4" /> Galería GEA
            </button>
            <button onClick={() => fileRef.current?.click()} disabled={busy} className="flex flex-col items-center gap-1 rounded-lg bg-white/[0.06] py-2 text-[10.5px] font-semibold text-white ring-1 ring-white/10 hover:bg-white/10">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Subir foto
            </button>
            <button onClick={() => setPanel('ia')} className="flex flex-col items-center gap-1 rounded-lg bg-white/[0.06] py-2 text-[10.5px] font-semibold text-white ring-1 ring-white/10 hover:bg-white/10">
              <Sparkles className="h-4 w-4 text-neon" /> Foto con IA
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => uploadPhoto(e.target.files?.[0])} />
        </section>
      )}

      <div className="border-b border-line px-4 py-3">
        <button onClick={saveCurrent} className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/[0.06] py-2.5 text-[12px] font-semibold text-white ring-1 ring-white/10 hover:bg-white/10">
          {saved ? <Check className="h-4 w-4 text-neon" /> : <BookmarkPlus className="h-4 w-4" />} {saved ? 'Guardada en Mis plantillas' : 'Guardar pieza actual como plantilla'}
        </button>
        <div className="mt-3">
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: 'banco', label: `Banco GEA (${TEMPLATE_PACK.length})` },
              { value: 'mias', label: `Mis plantillas (${myTemplates.length})` },
            ]}
          />
        </div>
      </div>

      {tab === 'mias' && (
        <Section title="Mis plantillas">
          {myTemplates.length === 0 ? (
            <p className="text-[11.5px] leading-snug text-white/45">Todavía no guardaste ninguna. Armá una pieza que repitas seguido (la promo semanal, el aviso de horarios) y tocá “Guardar pieza actual como plantilla”. Quedan en este dispositivo y viajan en el respaldo JSON.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {myTemplates.map((t) => (
                <div key={t.id} className="group relative overflow-hidden rounded-xl bg-black/30 ring-1 ring-white/10 hover:ring-neon/60">
                  <button onClick={() => useStudio.getState().applyMyTemplate(t.id)} className="block w-full text-left">
                    <div className={`w-full overflow-hidden bg-ink ${t.format === 'feed45' ? 'aspect-[4/5]' : t.format === 'feed11' ? 'aspect-square' : 'aspect-[9/16]'}`}>
                      {t.thumb ? <img src={t.thumb} alt={t.name} className="h-full w-full object-cover" /> : null}
                    </div>
                    <div className="p-2">
                      <div className="text-[9px] font-bold uppercase tracking-wider text-neon/80">{FORMATS[t.format].short} · {t.pages.length} pág.</div>
                      <div className="truncate text-[11.5px] font-semibold text-white" title={t.name}>{t.name}</div>
                    </div>
                  </button>
                  <button
                    onClick={() => confirm(`¿Borrar la plantilla “${t.name}”?`) && useStudio.getState().removeMyTemplate(t.id)}
                    className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-black/70 text-white/70 hover:text-red-300"
                    aria-label={`Borrar plantilla ${t.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>
      )}

      {tab === 'banco' && (
      <Section title="Plantillas">
        <div className="grid grid-cols-2 gap-2.5">
          {TEMPLATE_PACK.map((def, i) => (
            <button
              key={def.id}
              onClick={() => apply(def)}
              className={`group overflow-hidden rounded-xl bg-black/30 text-left ring-1 transition hover:ring-neon/60 ${applied?.id === def.id ? 'ring-neon' : 'ring-white/10'}`}
            >
              <div className={`relative w-full overflow-hidden bg-ink ${fmt === 'story' ? 'aspect-[9/16]' : 'aspect-[4/5]'}`}>
                <TemplateThumb def={def} format={fmt} ready={ready} />
                <span className="absolute left-1.5 top-1.5 rounded-full bg-black/60 px-1.5 py-0.5 font-tech text-[9px] text-white/80">{String(i + 1).padStart(2, '0')}</span>
                {def.extraPages?.length ? <span className="absolute right-1.5 top-1.5 rounded-full bg-neon px-1.5 py-0.5 text-[9px] font-bold text-white">{def.extraPages.length + 1} pág.</span> : null}
              </div>
              <div className="p-2">
                <div className="text-[9px] font-bold uppercase tracking-wider text-neon/80">{def.category}</div>
                <div className="text-[11.5px] font-semibold leading-tight text-white">{def.name}</div>
                <div className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-white/45">{def.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </Section>
      )}
    </div>
  );
}
