'use client';
import { useState } from 'react';
import { Plus, Search, Sparkles } from 'lucide-react';
import { ACCENTS, type AccentKey } from '@/brand/tokens';
import { KINDS, PHRASES, PILLARS, kindSpec } from '@/data/library';
import { TEMPLATES } from '@/data/templates';
import type { PillarKey, StickerKind, StickerProps } from '@/lib/types';
import { FORMATS } from '@/lib/types';
import { useCurrent, usePage, useStudio } from '@/store/studio';
import { uid } from '@/lib/id';
import { StickerThumb } from '../StickerThumb';
import { CATALOG, CATALOG_CATS, type CatalogCat } from '@/data/catalog';
import { Section } from '../ui';

/** Formatos que no usan frases de la biblioteca. */
const NO_PHRASES: StickerKind[] = ['logo', 'rates', 'menu', 'shade', 'features', 'icon', 'frame', 'shape', 'badge'];

export function StickersPanel({ ready }: { ready: boolean }) {
  const addLayer = useStudio((s) => s.addLayer);
  const updateProps = useStudio((s) => s.updateProps);
  const mutatePage = useStudio((s) => s.mutatePage);
  const select = useStudio((s) => s.select);
  const selectedId = useStudio((s) => s.selectedId);
  const project = useCurrent();
  const page = usePage();
  const selected = page.layers.find((l) => l.id === selectedId);
  const [accent, setAccent] = useState<AccentKey>('pink');
  const [kindFilter, setKindFilter] = useState<StickerKind | 'all'>('all');
  const [pillar, setPillar] = useState<PillarKey | 'all'>('all');
  const [cat, setCat] = useState<CatalogCat>('formas');
  const [tab, setTab] = useState<'formatos' | 'recursos' | 'frases' | 'combos'>('formatos');
  const [query, setQuery] = useState('');

  const add = (kind: StickerKind, override?: Partial<StickerProps>) => {
    const spec = kindSpec(kind);
    addLayer({ kind, ...spec.defaults, accent, ...override } as StickerProps);
  };

  const phrases = PHRASES.filter(
    (p) => (kindFilter === 'all' || p.kinds.includes(kindFilter)) && (pillar === 'all' || p.pillar === pillar),
  );

  const applyPhrase = (p: (typeof PHRASES)[number]) => {
    // si hay un sticker seleccionado que admite la frase, la reemplaza; si no, crea uno nuevo
    if (selected && !NO_PHRASES.includes(selected.props.kind)) {
      updateProps(selected.id, { text: p.text, ...(p.sub ? { sub: p.sub } : {}), ...(p.meta ? { meta: p.meta } : {}) });
      return;
    }
    const kind = kindFilter !== 'all' ? kindFilter : p.kinds[0];
    add(kind, { text: p.text, ...(p.sub ? { sub: p.sub } : {}), ...(p.meta ? { meta: p.meta } : {}) });
  };

  const applyTemplate = (t: (typeof TEMPLATES)[number]) => {
    const fw = FORMATS[project.format].w;
    const H = FORMATS[project.format].h;
    const ids: string[] = [];
    mutatePage((pg) => {
      for (const it of t.items) {
        const spec = kindSpec(it.kind);
        const id = uid('ly_');
        ids.push(id);
        pg.layers.push({
          id,
          props: { kind: it.kind, ...spec.defaults, accent, ...it.props } as StickerProps,
          x: it.side === 'right' ? pg.span * fw - (it.inset ?? 0) : it.side === 'left' ? it.inset ?? 0 : it.fx * fw * pg.span,
          y: it.fy * H,
          scale: it.scale ?? spec.scale ?? 1,
          rotation: it.rotation ?? spec.rotation ?? 0,
          opacity: 1,
        });
      }
    });
    select(ids[ids.length - 1] ?? null);
  };

  const accentRow = (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
        <button
          key={k}
          title={ACCENTS[k].name}
          aria-label={`Acento ${ACCENTS[k].name}`}
          onClick={() => {
            setAccent(k);
            if (selected) updateProps(selected.id, { accent: k });
          }}
          className={`h-8 w-8 rounded-full ring-2 transition ${accent === k ? 'ring-white' : 'ring-white/10 hover:ring-white/40'}`}
          style={{ background: ACCENTS[k].hex, boxShadow: `0 0 14px ${ACCENTS[k].glow}` }}
        />
      ))}
    </div>
  );

  const q = query.trim().toLowerCase();
  const found = q ? phrases.filter((p) => `${p.text} ${p.sub ?? ''} ${p.meta ?? ''}`.toLowerCase().includes(q)) : phrases;

  return (
    <div>
      <div className="sticky top-0 z-10 border-b border-line bg-carbon/95 px-3 py-2.5 backdrop-blur">
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-black/40 p-1 ring-1 ring-white/10" role="tablist">
          {(
            [
              ['formatos', 'Formatos'],
              ['recursos', 'Íconos & Formas'],
              ['frases', 'Frases GEA'],
              ['combos', 'Combos'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`rounded-lg px-1 py-1.5 text-[10.5px] font-bold leading-tight transition ${tab === k ? 'bg-white text-ink' : 'text-white/60 hover:text-white'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'formatos' && (
        <>
          <Section title="Acento neón">{accentRow}</Section>
          <Section title="Formatos de overlay">
            <div className="grid grid-cols-3 gap-2">
              {KINDS.filter((k) => !k.hidden).map((k) => (
                <button
                  key={k.kind}
                  onClick={() => add(k.kind)}
                  title={k.hint}
                  className="group relative flex flex-col items-center rounded-xl bg-black/30 p-1.5 ring-1 ring-white/10 transition hover:bg-white/[0.06] hover:ring-neon/50"
                >
                  <StickerThumb props={{ kind: k.kind, ...k.defaults, accent } as StickerProps} size={84} ready={ready} />
                  <span className="mt-1 text-[10px] font-semibold leading-tight text-white/75">{k.name}</span>
                  <Plus className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-white/0 transition group-hover:text-neon" />
                </button>
              ))}
            </div>
          </Section>
        </>
      )}

      {tab === 'recursos' && (
        <Section title="Íconos & formas" right={<span className="text-[10px] text-white/40">{CATALOG.length + 1} vectoriales</span>}>
          <div className="mb-3">{accentRow}</div>
          <div className="mb-2 flex flex-wrap gap-1">
            {(Object.keys(CATALOG_CATS) as CatalogCat[]).map((c) => (
              <Chip key={c} on={cat === c} onClick={() => setCat(c)}>
                {CATALOG_CATS[c]}
              </Chip>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {CATALOG.filter((it) => it.cat === cat).map((it) => (
              <button
                key={it.id}
                onClick={() => addLayer({ kind: it.kind, ...kindSpec(it.kind).defaults, accent: it.accent ?? accent, ...it.props } as StickerProps, it.place)}
                title={it.name}
                className="flex flex-col items-center rounded-lg bg-black/30 p-1 ring-1 ring-white/10 transition hover:ring-neon/50"
              >
                <StickerThumb props={{ kind: it.kind, ...kindSpec(it.kind).defaults, accent: it.accent ?? accent, ...it.props } as StickerProps} size={52} ready={ready} />
                <span className="mt-0.5 text-center text-[8.5px] leading-tight text-white/60">{it.name}</span>
              </button>
            ))}
          </div>
          {cat === 'luz' && <p className="mt-2 text-[10.5px] leading-snug text-white/40">Los halos entran con fusión “Trama”: ponelos detrás de textos o fotos (Enviar al fondo) para crear atmósfera nocturna.</p>}
          {cat === 'formas' && (
            <button
              onClick={() => add('frame')}
              className="mt-2 flex w-full items-center gap-3 rounded-xl bg-black/30 p-2 text-left ring-1 ring-white/10 transition hover:ring-neon/50"
            >
              <StickerThumb props={{ ...kindSpec('frame').defaults, kind: 'frame', accent } as StickerProps} size={56} ready={ready} />
              <span>
                <span className="block text-[12px] font-semibold text-white">Marco para foto o mapa</span>
                <span className="block text-[10.5px] leading-snug text-white/45">Rectángulo, arco, círculo o polaroid. Tocalo dos veces para cargar la foto.</span>
              </span>
            </button>
          )}
        </Section>
      )}

      {tab === 'frases' && (
        <Section title="Frases GEA" right={<span className="text-[10px] text-white/40">{selected && !NO_PHRASES.includes(selected.props.kind) ? 'Reemplaza el texto' : 'Crea un sticker'}</span>}>
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar: jacuzzi, lluvia, pernocte…"
              className="w-full rounded-xl bg-black/40 py-2.5 pl-9 pr-3 text-[13px] text-white ring-1 ring-white/10 placeholder:text-white/30 focus:outline-none focus:ring-neon/60"
              aria-label="Buscar frases"
            />
          </div>
          <div className="mb-2 flex flex-wrap gap-1">
            <Chip on={pillar === 'all'} onClick={() => setPillar('all')}>
              Todos los pilares
            </Chip>
            {(Object.keys(PILLARS) as PillarKey[]).map((p) => (
              <Chip key={p} on={pillar === p} onClick={() => setPillar(p)}>
                {PILLARS[p].short}
              </Chip>
            ))}
          </div>
          <div className="mb-3 flex flex-wrap gap-1">
            <Chip on={kindFilter === 'all'} onClick={() => setKindFilter('all')}>
              Todos los formatos
            </Chip>
            {KINDS.filter((k) => !NO_PHRASES.includes(k.kind) && !k.hidden).map((k) => (
              <Chip key={k.kind} on={kindFilter === k.kind} onClick={() => setKindFilter(k.kind)}>
                {k.name}
              </Chip>
            ))}
          </div>
          {found.length === 0 && <p className="text-[11.5px] text-white/45">Ninguna frase coincide con “{query}”.</p>}
          <ul className="space-y-1">
            {found.map((p) => (
              <li key={p.text}>
                <button
                  onClick={() => applyPhrase(p)}
                  className="w-full rounded-lg bg-white/[0.03] px-3 py-1.5 text-left text-[12.5px] leading-snug text-white/85 ring-1 ring-white/5 transition hover:bg-neon/10 hover:ring-neon/40"
                >
                  “{p.text}”
                  <span className="block text-[9.5px] uppercase tracking-wider text-white/35">{PILLARS[p.pillar].short}</span>
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {tab === 'combos' && (
        <Section title="Combos rápidos">
          <button
            onClick={() => add('text', { text: 'Escribí tu frase', style: 'glass', look: { bg: 'glass', bgOpacity: 1, radius: 24, borderWidth: 1.5, borderColor: 'white', glow: 0.3, variant: 'glass' } })}
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-neon py-3 text-sm font-bold text-white shadow-neon"
          >
            <Plus className="h-4 w-4" /> Crear sticker libre
          </button>
          <div className="grid grid-cols-2 gap-2">
            {TEMPLATES.filter((t) => t.formats.includes(project.format)).map((t) => (
              <button key={t.id} onClick={() => applyTemplate(t)} className="rounded-xl bg-black/30 p-3 text-left ring-1 ring-white/10 transition hover:ring-neon/50">
                <Sparkles className="mb-1 h-3.5 w-3.5 text-neon" />
                <div className="text-xs font-semibold text-white">{t.name}</div>
                <div className="mt-0.5 text-[10px] leading-snug text-white/50">{t.desc}</div>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10.5px] text-white/40">El sticker libre es una caja de texto con estilo Pro: doble toque para escribir y cambiá la variante en el Inspector.</p>
        </Section>
      )}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
        on ? 'bg-white text-ink' : 'bg-white/[0.05] text-white/60 hover:bg-white/10'
      }`}
    >
      {children}
    </button>
  );
}
