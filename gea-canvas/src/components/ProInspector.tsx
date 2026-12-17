'use client';
import { useRef } from 'react';
import { ImagePlus, Maximize2, RotateCcw, Trash2 } from 'lucide-react';
import { ACCENTS } from '@/brand/tokens';
import { BADGES, FRAME_SHAPES, SHAPES, SIGNS } from '@/lib/canvas/stickers';
import { VARIANT_KINDS, VARIANTS, variantPatch } from '@/lib/canvas/variants';
import { StickerThumb } from './StickerThumb';
import { mediaFromFile, VIDEO_ACCEPT } from '@/lib/media';
import {
  BG_COLORS,
  BOX_KINDS,
  DOT_COLORS,
  FORMATS,
  type BgKey,
  type DotColor,
  type FormatKey,
  type Layer,
  type LineColor,
  type Look,
  type TextFont,
  type VariantKey,
} from '@/lib/types';
import { useStudio } from '@/store/studio';
import { Field, Section, Segmented, Slider } from './ui';

const FONTS_PRO: { value: TextFont; label: string }[] = [
  { value: 'body', label: 'Sans geométrica bold' },
  { value: 'serif', label: 'Editorial serif' },
  { value: 'mono', label: 'Monospace técnica' },
  { value: 'display', label: 'Display ancha (Syncopate)' },
  { value: 'tech', label: 'Técnica (Michroma)' },
];

const LINE_COLORS: Record<LineColor, string> = { accent: 'Acento', white: 'Blanco', carbon: 'Carbón', burgundy: 'Borgoña', green: 'Verde vivo' };

/** Inspector Pro: tipografía, contenedor, bordes, brillo, punto, banner, íconos y marco. */
export function ProInspector({
  l,
  format,
  onProps,
  onLayer,
  checkpoint,
}: {
  l: Layer;
  format: FormatKey;
  onProps: (p: Partial<Layer['props']>) => void;
  onLayer: (p: Partial<Layer>, history?: boolean) => void;
  checkpoint: () => void;
}) {
  const p = l.props;
  const L: Look = p.look ?? {};
  const box = BOX_KINDS.includes(p.kind);
  const hasText = !['icon', 'frame', 'shade', 'logo'].includes(p.kind);
  const assets = useStudio((s) => s.assets);
  const fileRef = useRef<HTMLInputElement>(null);

  /** Cambio con historial (botones). */
  const set = (patch: Partial<Look>) => onProps({ look: { ...L, ...patch } });
  /** Cambio continuo sin historial (sliders; el checkpoint se toma al empezar a arrastrar). */
  const live = (patch: Partial<Look>) => onLayer({ props: { ...p, look: { ...L, ...patch } } }, false);

  /** Banner borde a borde o con margen estándar, centrado en el slide donde está. */
  const fullWidth = (margin: number) => {
    const fw = FORMATS[format].w;
    const slide = Math.max(0, Math.floor(l.x / fw));
    onLayer({ props: { ...p, boxW: fw - margin * 2 }, scale: 1, sx: undefined, sy: undefined, rotation: 0, x: slide * fw + fw / 2 });
  };

  const setFrameImage = async (f?: File | null) => {
    if (!f) return;
    try {
      const m = await mediaFromFile(f);
      onProps({ ...m, imgZoom: 1, imgX: 0, imgY: 0 });
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const toggle = (label: string, key: 'bevel' | 'dashed' | 'double') => (
    <button
      onClick={() => set({ [key]: !L[key], ...(key !== 'bevel' && !L[key] && !(L.borderWidth ?? 0) && p.kind !== 'shape' ? { borderWidth: 2.5 } : {}) })}
      className={`rounded-lg px-2 py-2 text-[11px] font-semibold ring-1 ${L[key] ? 'bg-neon/15 text-white ring-neon' : 'bg-white/[0.04] text-white/65 ring-white/10'}`}
    >
      {label}
    </button>
  );

  return (
    <>
      {VARIANT_KINDS.includes(p.kind) && (
        <Section title="Variante de diseño">
          <div className="grid grid-cols-3 gap-1.5">
            {(Object.keys(VARIANTS) as VariantKey[]).map((v) => {
              const patch = variantPatch(p, v);
              return (
                <button
                  key={v}
                  onClick={() => onProps(patch)}
                  title={VARIANTS[v].desc}
                  className={`flex flex-col items-center rounded-lg bg-black/30 p-1 ring-1 transition ${L.variant === v ? 'ring-2 ring-neon' : 'ring-white/10 hover:ring-white/30'}`}
                >
                  <StickerThumb props={{ ...p, ...patch }} size={64} ready />
                  <span className="mt-0.5 text-center text-[9.5px] font-semibold leading-tight text-white/75">{VARIANTS[v].name}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[10.5px] text-white/40">Cambia la estructura al instante y conserva el texto. Después ajustá cada detalle abajo.</p>
        </Section>
      )}

      {p.kind === 'shape' && (
        <Section title="Forma">
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-1.5">
              {Object.entries(SHAPES).map(([k, sh]) => (
                <button
                  key={k}
                  onClick={() => onProps({ icon: k, boxW: undefined, frameH: undefined })}
                  className={`rounded-lg px-1.5 py-2 text-[10px] font-semibold leading-tight ring-1 ${p.icon === k ? 'bg-neon/15 text-white ring-neon' : 'bg-white/[0.04] text-white/70 ring-white/10'}`}
                >
                  {sh.name}
                </button>
              ))}
            </div>
            {p.icon !== 'orb' && (
              <Slider label="Grosor del trazo" value={L.lineWidth ?? 6} min={1} max={30} step={0.5} onStart={checkpoint} onChange={(lineWidth) => live({ lineWidth })} format={(v) => `${v} px`} />
            )}
            <Slider label={p.icon === 'orb' ? 'Intensidad de la luz' : 'Opacidad del relleno'} value={L.bgOpacity ?? (p.icon === 'orb' ? 0.85 : p.style === 'neon' ? 0.1 : 1)} min={0} max={1} onStart={checkpoint} onChange={(bgOpacity) => live({ bgOpacity })} format={(v) => `${Math.round(v * 100)}%`} />
            <Slider label="Brillo neón (glow)" value={L.glow ?? 0.5} min={0} max={1} onStart={checkpoint} onChange={(glow) => live({ glow })} format={(v) => `${Math.round(v * 100)}%`} />
            {p.icon !== 'orb' && (
              <div className="grid grid-cols-3 gap-1.5">
                {toggle('Punteado', 'dashed')}
                {toggle('Doble neón', 'double')}
                {p.icon === 'rect' && toggle('Biselado', 'bevel')}
              </div>
            )}
            {p.icon === 'rect' && !L.bevel && (
              <Field label="Radio de esquinas">
                <Segmented value={String(L.radius ?? 18)} onChange={(v) => set({ radius: Number(v) })} options={[{ value: '0', label: 'Recto' }, { value: '18', label: 'Suave' }, { value: '48', label: 'Redondeado' }, { value: '999', label: 'Píldora' }]} />
              </Field>
            )}
            <p className="text-[10.5px] text-white/40">Las cápsulas cian ensanchan y alargan la forma sin deformar el trazo. Si escribís una frase, aparece centrada adentro.</p>
          </div>
        </Section>
      )}

      {p.kind === 'badge' && (
        <Section title="Tipo de sello">
          <div className="grid grid-cols-2 gap-1.5">
            {Object.entries(BADGES).map(([k, name]) => (
              <button
                key={k}
                onClick={() => onProps({ icon: k })}
                className={`rounded-lg px-2 py-2 text-[10.5px] font-semibold ring-1 ${p.icon === k ? 'bg-neon/15 text-white ring-neon' : 'bg-white/[0.04] text-white/70 ring-white/10'}`}
              >
                {name}
              </button>
            ))}
          </div>
          {p.icon === 'seal' && <p className="mt-1.5 text-[10.5px] text-white/40">Para que gire en el Reel elegí la animación “Giro continuo” en Transformación.</p>}
        </Section>
      )}

      {hasText && (
        <Section title="Tipografía">
          <div className="space-y-3">
            <Field label="Fuente">
              <select className="w-full rounded-lg bg-black/40 px-3 py-2 text-sm text-white ring-1 ring-white/10" value={L.font ?? p.font ?? 'body'} onChange={(e) => set({ font: e.target.value as TextFont })}>
                {FONTS_PRO.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </Field>
            {box && (
              <Field label="Alineación">
                <Segmented
                  value={L.align ?? (p.kind === 'text' ? 'center' : 'left')}
                  onChange={(align) => set({ align })}
                  options={[
                    { value: 'left', label: 'Izquierda' },
                    { value: 'center', label: 'Centro' },
                    { value: 'right', label: 'Derecha' },
                  ]}
                />
              </Field>
            )}
            <Field label="Mayúsculas">
              <Segmented
                value={L.upper === undefined ? 'auto' : L.upper ? 'si' : 'no'}
                onChange={(v) => set({ upper: v === 'auto' ? undefined : v === 'si' })}
                options={[
                  { value: 'auto', label: 'Como el formato' },
                  { value: 'si', label: 'MAYÚSCULAS' },
                  { value: 'no', label: 'Normal' },
                ]}
              />
            </Field>
            <Slider label="Tamaño de fuente" value={L.fontScale ?? 1} min={0.5} max={1.8} onStart={checkpoint} onChange={(fontScale) => live({ fontScale })} format={(v) => `${Math.round(v * 100)}%`} />
            <Slider label="Interlineado" value={L.lineHeight ?? 1} min={0.8} max={1.6} onStart={checkpoint} onChange={(lineHeight) => live({ lineHeight })} format={(v) => `${v.toFixed(2)}×`} />
            <Slider label="Espaciado entre letras" value={L.letterSpacing ?? 0} min={-0.05} max={0.3} step={0.005} onStart={checkpoint} onChange={(letterSpacing) => live({ letterSpacing })} format={(v) => `${(v * 100).toFixed(1)}%`} />
          </div>
        </Section>
      )}

      {p.kind !== 'shade' && p.kind !== 'shape' && (
        <Section title={box ? 'Contenedor' : 'Placa de fondo y brillo'}>
          <div className="space-y-3">
            {!box && <p className="text-[10.5px] leading-snug text-white/40">Una placa opcional detrás del sticker (transparente = sin placa).</p>}
            <div>
              <span className="mb-1 block text-[11px] text-white/60">Fondo</span>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(BG_COLORS) as BgKey[]).map((k) => {
                  const cur = L.bg ?? (box ? (p.kind === 'banner' ? 'carbon' : p.kind === 'pill' ? 'glass' : 'transparent') : 'transparent');
                  return (
                    <button
                      key={k}
                      title={BG_COLORS[k].name}
                      onClick={() => set({ bg: k, bgOpacity: k === 'transparent' ? 0 : (L.bgOpacity ?? (k === 'glass' ? 1 : 0.92)) || 0.92 })}
                      className={`h-9 w-9 rounded-lg ring-2 ${cur === k ? 'ring-neon' : 'ring-white/10'}`}
                      style={{
                        background:
                          k === 'transparent'
                            ? 'repeating-conic-gradient(#444 0% 25%, #222 0% 50%) 0 0 / 10px 10px'
                            : k === 'gradient'
                            ? 'linear-gradient(160deg, #5A1430, #2A0A17 55%, #0B0B0D)'
                            : k === 'glass'
                              ? 'linear-gradient(135deg, rgba(255,255,255,0.35), rgba(255,255,255,0.05))'
                              : BG_COLORS[k].hex,
                      }}
                    />
                  );
                })}
              </div>
            </div>
            <Slider label="Opacidad del fondo" value={L.bgOpacity ?? (box && p.kind !== 'text' ? (p.kind === 'pill' ? 1 : 0.92) : 0)} min={0} max={1} onStart={checkpoint} onChange={(bgOpacity) => live({ bgOpacity })} format={(v) => `${Math.round(v * 100)}%`} />
            <Field label="Padding interno">
              <Segmented
                value={L.padding ?? 'normal'}
                onChange={(padding) => set({ padding })}
                options={[
                  { value: 'compact', label: 'Compacto' },
                  { value: 'normal', label: 'Normal' },
                  { value: 'wide', label: 'Amplio' },
                ]}
              />
            </Field>
            <Field label="Radio de bordes">
              <Segmented
                value={String(L.radius ?? (p.kind === 'pill' ? 999 : p.kind === 'frame' ? 32 : p.kind === 'banner' ? 0 : 24))}
                onChange={(v) => set({ radius: Number(v) })}
                options={[
                  { value: '0', label: 'Recto' },
                  { value: '12', label: 'Suave' },
                  { value: '24', label: 'Redondeado' },
                  { value: '999', label: 'Píldora' },
                ]}
              />
            </Field>
            <div>
              <span className="mb-1 block text-[11px] text-white/60">Color del borde</span>
              <Segmented
                value={L.borderColor ?? 'accent'}
                onChange={(borderColor: LineColor) => set({ borderColor, borderWidth: L.borderWidth || 2 })}
                options={(Object.keys(LINE_COLORS) as LineColor[]).map((k) => ({ value: k, label: LINE_COLORS[k] }))}
              />
            </div>
            <Slider label="Grosor del borde" value={L.borderWidth ?? 0} min={0} max={6} step={0.5} onStart={checkpoint} onChange={(borderWidth) => live({ borderWidth })} format={(v) => `${v} px`} />
            <Slider label="Brillo neón (glow)" value={L.glow ?? 0.5} min={0} max={1} onStart={checkpoint} onChange={(glow) => live({ glow })} format={(v) => `${Math.round(v * 100)}%`} />
            {p.kind !== 'frame' && (
              <div className="grid grid-cols-3 gap-1.5">
                {toggle('Biselado', 'bevel')}
                {toggle('Punteado', 'dashed')}
                {toggle('Doble neón', 'double')}
              </div>
            )}
            {box && (
              <div className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/10">
                <label className="flex items-center justify-between text-[12px] text-white/80">
                  Punto indicador (status)
                  <input
                    type="checkbox"
                    checked={L.dot ?? p.kind === 'pill'}
                    onChange={(e) => set({ dot: e.target.checked })}
                    className="h-5 w-5 accent-[#FF2E88]"
                  />
                </label>
                {(L.dot ?? p.kind === 'pill') && (
                  <div className="mt-2 flex gap-2">
                    {(Object.keys(DOT_COLORS) as DotColor[]).map((k) => (
                      <button
                        key={k}
                        title={DOT_COLORS[k].name}
                        onClick={() => set({ dotColor: k, dot: true })}
                        className={`h-7 w-7 rounded-full ring-2 ${(L.dotColor ?? 'pink') === k ? 'ring-white' : 'ring-white/10'}`}
                        style={{ background: DOT_COLORS[k].hex, boxShadow: `0 0 10px ${DOT_COLORS[k].hex}` }}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </Section>
      )}

      {p.kind === 'banner' && (
        <Section title="Diseño del banner">
          <div className="space-y-3">
            <Field label="Isotipo GEA">
              <Segmented
                value={L.logo ?? 'left'}
                onChange={(logo) => set({ logo })}
                options={[
                  { value: 'left', label: 'Izquierda' },
                  { value: 'right', label: 'Derecha' },
                  { value: 'top', label: 'Arriba' },
                  { value: 'hidden', label: 'Oculto' },
                ]}
              />
            </Field>
            {(L.logo ?? 'left') !== 'hidden' && (
              <Slider label="Tamaño del isotipo" value={L.logoSize ?? 130} min={60} max={280} step={2} onStart={checkpoint} onChange={(logoSize) => live({ logoSize })} format={(v) => `${Math.round(v)} px`} />
            )}
            <Field label="Línea de acento neón">
              <Segmented
                value={L.line ?? 'top'}
                onChange={(line) => set({ line })}
                options={[
                  { value: 'top', label: 'Arriba' },
                  { value: 'bottom', label: 'Abajo' },
                  { value: 'left', label: 'Izq.' },
                  { value: 'outline', label: 'Contorno' },
                  { value: 'none', label: 'No' },
                ]}
              />
            </Field>
            {(L.line ?? 'top') !== 'none' && (
              <Slider label="Grosor de la línea" value={L.lineWidth ?? 6} min={1} max={14} step={0.5} onStart={checkpoint} onChange={(lineWidth) => live({ lineWidth })} format={(v) => `${v} px`} />
            )}
          </div>
        </Section>
      )}

      {box && (
        <Section title="Ancho">
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => fullWidth(0)} className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] py-2.5 text-[12px] font-semibold text-white ring-1 ring-white/10">
              <Maximize2 className="h-4 w-4" /> Borde a borde
            </button>
            <button onClick={() => fullWidth(48)} className="rounded-xl bg-white/[0.06] py-2.5 text-[12px] font-semibold text-white ring-1 ring-white/10">
              Con margen
            </button>
          </div>
          <p className="mt-1.5 text-[10.5px] text-white/40">Ocupa el 100 % del lienzo (o con 48 px de margen). Ubicalo arriba o abajo con el anclaje.</p>
        </Section>
      )}

      {p.kind === 'icon' && (
        <Section title="Ícono">
          <div className="grid grid-cols-3 gap-1.5">
            {Object.entries(SIGNS).map(([k, name]) => (
              <button
                key={k}
                onClick={() => onProps({ icon: k })}
                className={`rounded-lg px-2 py-2 text-[10.5px] font-semibold ring-1 ${p.icon === k ? 'bg-neon/15 text-white ring-neon' : 'bg-white/[0.04] text-white/70 ring-white/10'}`}
              >
                {name}
              </button>
            ))}
          </div>
        </Section>
      )}

      {p.kind === 'frame' && (
        <Section title="Silueta del marco">
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(FRAME_SHAPES) as NonNullable<typeof p.frameShape>[]).map((k) => (
              <button
                key={k}
                onClick={() => onProps({ frameShape: k, ...(k === 'circle' ? (() => { const d = Math.min(p.boxW ?? 860, p.frameH ?? 860); return { boxW: d, frameH: d }; })() : {}) })}
                className={`rounded-lg px-2 py-2 text-[11px] font-semibold ring-1 ${(p.frameShape ?? 'rounded') === k ? 'bg-neon/15 text-white ring-neon' : 'bg-white/[0.04] text-white/70 ring-white/10'}`}
              >
                {FRAME_SHAPES[k]}
              </button>
            ))}
          </div>
          {p.frameShape === 'polaroid' && (
            <label className="mt-3 block">
              <span className="mb-1 block text-[11px] text-white/60">Epígrafe</span>
              <input value={p.text ?? ''} onChange={(e) => onProps({ text: e.target.value })} placeholder="Ej.: Suite jacuzzi · luz baja" className="w-full rounded-lg bg-black/40 px-3 py-2 text-sm text-white ring-1 ring-white/10" />
            </label>
          )}
        </Section>
      )}

      {p.kind === 'frame' && (
        <Section title="Imagen del marco">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => fileRef.current?.click()} className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] py-2.5 text-[12px] font-semibold text-white ring-1 ring-white/10">
                <ImagePlus className="h-4 w-4" /> Foto, mapa o video
              </button>
              {p.mediaId ? (
                <button onClick={() => onProps({ mediaId: undefined, mediaKind: undefined })} className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] py-2.5 text-[12px] text-red-200 ring-1 ring-red-400/30">
                  <Trash2 className="h-4 w-4" /> Quitar
                </button>
              ) : (
                <span />
              )}
            </div>
            <input ref={fileRef} type="file" accept={`image/*,${VIDEO_ACCEPT}`} hidden onChange={(e) => setFrameImage(e.target.files?.[0])} />
            {p.mediaKind === 'video' && p.mediaId && <p className="text-[10.5px] leading-snug text-white/45">🎞 Video en loop sin sonido, sincronizado con el Reel. Se reproduce en la pizarra, en ▶ y en “Exportar video”.</p>}
            {assets.length > 0 && (
              <div>
                <span className="mb-1 block text-[11px] text-white/60">De la Galería GEA</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {assets
                    .slice(0, 12)
                    .map((a) => (
                      <button key={a.id} onClick={() => onProps({ mediaId: a.mediaId, mediaKind: a.kind, imgZoom: 1, imgX: 0, imgY: 0 })} className={`aspect-square overflow-hidden rounded-md ring-2 ${p.mediaId === a.mediaId ? 'ring-neon' : 'ring-white/10'}`}>
                        {a.thumb && <img src={a.thumb} alt={a.name} className="h-full w-full object-cover" />}
                      </button>
                    ))}
                </div>
              </div>
            )}
            <Field label="Proporción del marco">
              <Segmented
                value=""
                onChange={(r) => onProps({ frameH: Math.round((p.boxW ?? 860) * Number(r)) })}
                options={[
                  { value: '1', label: '1:1' },
                  { value: '1.25', label: '4:5' },
                  { value: '1.3333', label: '3:4' },
                  { value: '0.5625', label: '16:9' },
                  { value: '1.7778', label: '9:16' },
                ]}
              />
            </Field>
            {p.mediaId && (
              <>
                <Slider label="Zoom de la imagen" value={p.imgZoom ?? 1} min={1} max={3} onStart={checkpoint} onChange={(imgZoom) => onLayer({ props: { ...p, imgZoom } }, false)} format={(v) => `${v.toFixed(2)}×`} />
                <Slider label="Encuadre horizontal" value={p.imgX ?? 0} min={-1} max={1} onStart={checkpoint} onChange={(imgX) => onLayer({ props: { ...p, imgX } }, false)} />
                <Slider label="Encuadre vertical" value={p.imgY ?? 0} min={-1} max={1} onStart={checkpoint} onChange={(imgY) => onLayer({ props: { ...p, imgY } }, false)} />
              </>
            )}
            <p className="text-[10.5px] text-white/40">El ancho se ajusta con las cápsulas cian de los costados; el borde, con el estilo y el acento ({ACCENTS[p.accent].name.toLowerCase()}).</p>
          </div>
        </Section>
      )}

      {p.look && (
        <div className="px-4 pb-4">
          <button onClick={() => onProps({ look: undefined })} className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] py-2.5 text-[12px] text-white/70 ring-1 ring-white/10 hover:text-white">
            <RotateCcw className="h-4 w-4" /> Restablecer estilo Pro
          </button>
        </div>
      )}
    </>
  );
}
