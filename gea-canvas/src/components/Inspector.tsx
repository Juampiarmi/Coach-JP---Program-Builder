'use client';
import { ProInspector } from './ProInspector';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
  EyeOff,
  FlipHorizontal2,
  FlipVertical2,
  Lock,
  Trash2,
  Unlock,
} from 'lucide-react';
import { ACCENTS, type AccentKey } from '@/brand/tokens';
import { kindSpec } from '@/data/library';
import { download, exportSticker, slug } from '@/lib/canvas/export';
import { layerBox, safeZones } from '@/lib/canvas/render';
import { findConflicts, fitIntoSafe } from '@/lib/canvas/safe';
import { ANIMS, BLENDS, BOXW_MAX, BOXW_MIN, FORMATS, REFLOW_KINDS, type AnimKey, type BlendKey, type FormatKey, type Layer, type StickerStyle } from '@/lib/types';
import { BADGES, renderSticker, SHAPES, SIGNS } from '@/lib/canvas/stickers';
import { useCurrent, usePage, useStudio } from '@/store/studio';
import { Btn, Field, Section, Segmented, Slider, inputCls } from './ui';
import { ItemsEditor } from './ItemsEditor';
import { KitChips } from './HotelKit';
import { ContrastButton, VaryPhrase } from './AiAssist';

const STYLE_LABEL: Record<StickerStyle, string> = { neon: 'Neón', glass: 'Vidrio', paper: 'Papel', solid: 'Sólido' };

export function Inspector() {
  const project = useCurrent();
  const page = usePage();
  const selectedId = useStudio((s) => s.selectedId);
  const select = useStudio((s) => s.select);
  const updateLayer = useStudio((s) => s.updateLayer);
  const updateProps = useStudio((s) => s.updateProps);
  const removeLayer = useStudio((s) => s.removeLayer);
  const duplicateLayer = useStudio((s) => s.duplicateLayer);
  const moveLayer = useStudio((s) => s.moveLayer);
  const checkpoint = useStudio((s) => s.checkpoint);
  const l = page.layers.find((x) => x.id === selectedId);
  const conflict = l ? findConflicts(page, project.format).get(l.id) : undefined;

  const anchor = (ax: -1 | 0 | 1, ay: -1 | 0 | 1) => {
    if (!l) return;
    const fw = FORMATS[project.format].w;
    const H = FORMATS[project.format].h;
    const { w, h } = layerBox(l);
    const a = (l.rotation * Math.PI) / 180;
    const bw = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a));
    const bh = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a));
    const zones = safeZones(project.format);
    const top = Math.max(0, ...zones.filter((z) => z.y === 0 && z.w === fw).map((z) => z.h));
    const bottom = Math.max(0, ...zones.filter((z) => z.y + z.h === H && z.w === fw).map((z) => z.h));
    const m = 56;
    const slide = Math.max(0, Math.min(page.span - 1, Math.floor(l.x / fw)));
    const x0 = slide * fw;
    const x = ax === -1 ? x0 + m + bw / 2 : ax === 1 ? x0 + fw - m - bw / 2 : x0 + fw / 2;
    const y = ay === -1 ? top + m * 0.6 + bh / 2 : ay === 1 ? H - bottom - m * 0.6 - bh / 2 : H / 2;
    updateLayer(l.id, { x, y });
  };

  return (
    <div>
      {l && conflict && (
        <div className="m-4 mb-0 rounded-xl bg-red-500/10 p-3 text-[12px] leading-snug text-red-100 ring-1 ring-red-400/40">
          <b>Queda tapado por Instagram:</b> {conflict.join(', ')}.
          <button
            onClick={() => updateLayer(l.id, fitIntoSafe(l, project.format, page.span))}
            className="mt-2 block w-full rounded-lg bg-red-500/25 py-1.5 font-semibold text-white hover:bg-red-500/40"
          >
            Mover a la zona segura
          </button>
        </div>
      )}
      {l ? (
        <LayerEditor
          l={l}
          format={project.format}
          onAnchor={anchor}
          onProps={(p) => updateProps(l.id, p)}
          onLayer={(p, h) => updateLayer(l.id, p, { history: h })}
          checkpoint={checkpoint}
          actions={{
            dup: () => duplicateLayer(l.id),
            del: () => removeLayer(l.id),
            up: () => moveLayer(l.id, 1),
            down: () => moveLayer(l.id, -1),
            top: () => moveLayer(l.id, 'top'),
            bottom: () => moveLayer(l.id, 'bottom'),
          }}
        />
      ) : (
        <Section title="Inspector">
          <p className="text-[12px] leading-relaxed text-white/50">
            Tocá un sticker en la pizarra para editarlo. Arrastrá para mover, usá las esquinas para escalar, el punto rosa para rotar y las cápsulas cian de los costados para cambiar el ancho de titulares y píldoras. Doble clic (o doble toque) sobre un texto lo edita ahí mismo. En el celular, pellizcá con dos dedos para escalar y rotar.
          </p>
          <ul className="mt-3 space-y-1 text-[11px] text-white/40">
            <li>
              <kbd className="font-tech text-white/70">Supr</kbd> borrar · <kbd className="font-tech text-white/70">Ctrl D</kbd> duplicar
            </li>
            <li>
              <kbd className="font-tech text-white/70">Flechas</kbd> mover (Shift ×10) · <kbd className="font-tech text-white/70">Ctrl Z</kbd> deshacer
            </li>
          </ul>
        </Section>
      )}

      <Section title={`Capas (${page.layers.length})`}>
        {page.layers.length === 0 && <p className="text-[11px] text-white/40">Todavía no hay stickers en esta página.</p>}
        <ol className="space-y-1">
          {[...page.layers].reverse().map((x) => (
            <li key={x.id}>
              <div
                onClick={() => select(x.id)}
                className={`cursor-pointer rounded-lg px-2 py-1.5 text-[12px] ring-1 ${x.id === selectedId ? 'bg-neon/10 ring-neon/50' : 'ring-white/5 hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: ACCENTS[x.props.accent].hex }} />
                  <span className="w-20 shrink-0 truncate text-[10px] uppercase tracking-wider text-white/45">{kindSpec(x.props.kind).name}</span>
                  <span className={`truncate ${x.hidden ? 'text-white/30 line-through' : 'text-white/80'}`}>{layerLabel(x)}</span>
                  {x.locked && <Lock className="ml-auto h-3 w-3 shrink-0 text-amber-300" />}
                </div>
                <div className="mt-1 flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                  {(
                    [
                      ['Traer al frente', ArrowUpToLine, () => moveLayer(x.id, 'top')],
                      ['Subir un nivel', ChevronUp, () => moveLayer(x.id, 1)],
                      ['Bajar un nivel', ChevronDown, () => moveLayer(x.id, -1)],
                      ['Enviar al fondo', ArrowDownToLine, () => moveLayer(x.id, 'bottom')],
                      ['Duplicar capa', Copy, () => duplicateLayer(x.id)],
                    ] as const
                  ).map(([t, Ic, fn]) => (
                    <button key={t} title={t} aria-label={t} onClick={fn} className="grid h-7 w-7 place-items-center rounded-md text-white/45 hover:bg-white/10 hover:text-white">
                      <Ic className="h-3.5 w-3.5" />
                    </button>
                  ))}
                  <span className="ml-auto flex gap-0.5">
                    <button title={x.hidden ? 'Mostrar' : 'Ocultar'} aria-label={x.hidden ? 'Mostrar' : 'Ocultar'} onClick={() => updateLayer(x.id, { hidden: !x.hidden })} className={`grid h-7 w-7 place-items-center rounded-md hover:bg-white/10 ${x.hidden ? 'text-white/30' : 'text-white/60'}`}>
                      {x.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <button title={x.locked ? 'Desbloquear' : 'Bloquear (no se mueve desde la pizarra)'} aria-label={x.locked ? 'Desbloquear' : 'Bloquear'} onClick={() => updateLayer(x.id, { locked: !x.locked })} className={`grid h-7 w-7 place-items-center rounded-md hover:bg-white/10 ${x.locked ? 'text-amber-300' : 'text-white/60'}`}>
                      {x.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                    </button>
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}

function LayerEditor({
  l,
  format,
  onProps,
  onLayer,
  onAnchor,
  checkpoint,
  actions,
}: {
  l: Layer;
  format: FormatKey;
  onProps: (p: Partial<Layer['props']>) => void;
  onLayer: (p: Partial<Layer>, history?: boolean) => void;
  onAnchor: (ax: -1 | 0 | 1, ay: -1 | 0 | 1) => void;
  checkpoint: () => void;
  actions: Record<'dup' | 'del' | 'up' | 'down' | 'top' | 'bottom', () => void>;
}) {
  const spec = kindSpec(l.props.kind);
  const p = l.props;
  if (p.kind === 'shade') return <ShadeEditor l={l} onProps={onProps} checkpoint={checkpoint} del={actions.del} />;
  return (
    <>
      <Section
        title={spec.name}
        right={
          <div className="flex gap-1">
            <Btn className="!px-2 !py-1" title="Duplicar" onClick={actions.dup}>
              <Copy className="h-3.5 w-3.5" />
            </Btn>
            <Btn className="!px-2 !py-1" variant="danger" title="Eliminar" onClick={actions.del}>
              <Trash2 className="h-3.5 w-3.5" />
            </Btn>
          </div>
        }
      >
        <div className="space-y-3">
          {!['logo', 'icon', 'frame'].includes(p.kind) && (
            <Field label={p.kind === 'rates' || p.kind === 'menu' || p.kind === 'features' ? 'Título' : 'Frase'}>
              <textarea rows={3} className={`${inputCls} resize-y`} value={p.text} onChange={(e) => onProps({ text: e.target.value })} />
              <KitChips value={p.text ?? ''} onInsert={(text) => onProps({ text })} />
            </Field>
          )}
          {!['logo', 'icon', 'frame'].includes(p.kind) && <VaryPhrase key={l.id} l={l} onPick={(text) => onProps({ text })} />}
          {spec.fields.sub !== undefined && (
            <Field label={spec.fields.sub}>
              <input className={inputCls} value={p.sub ?? ''} onChange={(e) => onProps({ sub: e.target.value })} />
              <KitChips value="" onInsert={(sub) => onProps({ sub })} />
            </Field>
          )}
          {spec.fields.meta !== undefined && (
            <Field label={spec.fields.meta}>
              <input className={inputCls} value={p.meta ?? ''} onChange={(e) => onProps({ meta: e.target.value })} />
            </Field>
          )}
          {spec.fields.items && <ItemsEditor l={l} onProps={onProps} />}
          <Field label="Estilo">
            <Segmented value={p.style} onChange={(style) => onProps({ style })} options={spec.styles.map((s) => ({ value: s, label: STYLE_LABEL[s] }))} />
          </Field>
          {p.kind === 'features' && (
            <Field label="Diseño">
              <Segmented
                value={p.variant ?? 'list'}
                onChange={(variant) => onProps({ variant })}
                options={[
                  { value: 'list', label: 'Lista con íconos' },
                  { value: 'grid', label: 'Grilla de chips' },
                ]}
              />
            </Field>
          )}
          {p.kind === 'tab' && (
            <Field label="Borde">
              <Segmented
                value={p.side ?? 'right'}
                onChange={(side) => onProps({ side })}
                options={[
                  { value: 'left', label: 'Izquierdo' },
                  { value: 'right', label: 'Derecho' },
                ]}
              />
            </Field>
          )}
          <Field label="Acento">
            <div className="flex gap-2">
              {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
                <button
                  key={k}
                  title={ACCENTS[k].name}
                  onClick={() => onProps({ accent: k })}
                  className={`h-7 w-7 rounded-full ring-2 ${p.accent === k ? 'ring-white' : 'ring-white/10'}`}
                  style={{ background: ACCENTS[k].hex }}
                />
              ))}
            </div>
          </Field>
        </div>
      </Section>

      <ProInspector l={l} format={format} onProps={onProps} onLayer={onLayer} checkpoint={checkpoint} />

      <Section title="Transformación">
        <div className="space-y-3">
          <Slider label="Escala" value={l.scale} min={0.15} max={3} onStart={checkpoint} onChange={(scale) => onLayer({ scale }, false)} format={(v) => `${Math.round(v * 100)}%`} />
          {REFLOW_KINDS.includes(p.kind) && (
            <div>
              <Slider
                label="Ancho de caja (salto de línea)"
                value={p.boxW ?? renderSticker({ ...p, boxW: undefined }).w}
                min={BOXW_MIN}
                max={BOXW_MAX}
                step={10}
                onStart={checkpoint}
                onChange={(boxW) => onLayer({ props: { ...p, boxW: Math.round(boxW) } }, false)}
                format={(v) => (p.boxW ? `${Math.round(v)} px` : 'Automático')}
              />
              {p.boxW !== undefined && (
                <button onClick={() => onProps({ boxW: undefined })} className="mt-1 text-[10.5px] text-neon hover:underline">
                  Volver a ancho automático
                </button>
              )}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Btn onClick={() => onLayer({ flipX: !l.flipX })} className={l.flipX ? '!bg-neon/20 !ring-neon' : ''} title="Voltear horizontalmente">
              <FlipHorizontal2 className="h-4 w-4" /> Voltear H
            </Btn>
            <Btn onClick={() => onLayer({ flipY: !l.flipY })} className={l.flipY ? '!bg-neon/20 !ring-neon' : ''} title="Voltear verticalmente">
              <FlipVertical2 className="h-4 w-4" /> Voltear V
            </Btn>
          </div>
          {(
            <div>
              <Slider label="Estirar ancho" value={l.sx ?? 1} min={0.2} max={4} step={0.01} onStart={checkpoint} onChange={(sx) => onLayer({ sx }, false)} format={(v) => `${Math.round(v * 100)}%`} />
              <Slider label="Estirar alto" value={l.sy ?? 1} min={0.2} max={4} step={0.01} onStart={checkpoint} onChange={(sy) => onLayer({ sy }, false)} format={(v) => `${Math.round(v * 100)}%`} />
              {((l.sx ?? 1) !== 1 || (l.sy ?? 1) !== 1) && (
                <button onClick={() => onLayer({ sx: undefined, sy: undefined })} className="mt-1 text-[10.5px] text-neon hover:underline">
                  Quitar estirado (proporción original)
                </button>
              )}
            </div>
          )}
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px] text-white/60">
              <span>Ángulo exacto</span>
              <span className="flex items-center gap-1">
                <input
                  type="number"
                  step={0.5}
                  value={Math.round(l.rotation * 10) / 10}
                  onFocus={checkpoint}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) onLayer({ rotation: ((((v + 180) % 360) + 360) % 360) - 180 }, false);
                  }}
                  className="w-16 rounded-md bg-black/40 px-1.5 py-0.5 text-right text-[12px] tabular-nums text-white ring-1 ring-white/10"
                  aria-label="Ángulo en grados"
                />
                °
              </span>
            </div>
            <Slider label="" value={l.rotation} min={-180} max={180} step={0.5} onStart={checkpoint} onChange={(rotation) => onLayer({ rotation }, false)} format={(v) => `${v.toFixed(1)}°`} />
            <div className="mt-1 grid grid-cols-4 gap-1">
              {[
                ['−90°', -90],
                ['0°', 0],
                ['+90°', 90],
                ['+180°', 180],
              ].map(([lbl, v]) => (
                <button
                  key={lbl}
                  onClick={() => onLayer({ rotation: v === 0 ? 0 : ((((l.rotation + (v as number) + 180) % 360) + 360) % 360) - 180 })}
                  className="rounded-md bg-white/[0.05] py-1.5 text-[11px] font-semibold text-white/80 ring-1 ring-white/10 hover:bg-neon/15"
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
          <Slider label="Opacidad del elemento" value={l.opacity} min={0} max={1} onStart={checkpoint} onChange={(opacity) => onLayer({ opacity }, false)} format={(v) => `${Math.round(v * 100)}%`} />
          <Field label="Modo de fusión">
            <Segmented value={l.blend ?? 'normal'} onChange={(blend: BlendKey) => onLayer({ blend })} options={(Object.keys(BLENDS) as BlendKey[]).map((k) => ({ value: k, label: BLENDS[k].name.split(' ')[0] }))} />
          </Field>
          <Field label="Animación de entrada (Reel)">
            <select className={inputCls} value={l.anim ?? 'none'} onChange={(e) => onLayer({ anim: e.target.value as AnimKey })}>
              {(Object.keys(ANIMS) as AnimKey[]).map((k) => (
                <option key={k} value={k}>
                  {ANIMS[k]}
                </option>
              ))}
            </select>
          </Field>
          {(l.anim ?? 'none') !== 'none' && (
            <Slider label="Aparece en el segundo" value={l.animDelay ?? 0} min={0} max={15} step={0.1} onStart={checkpoint} onChange={(animDelay) => onLayer({ animDelay }, false)} format={(v) => `${v.toFixed(1)} s`} />
          )}
          <div className="flex items-start gap-3">
            <div>
              <div className="mb-1 text-[11px] text-white/60">Anclar (zona segura)</div>
              <div className="grid grid-cols-3 gap-1">
                {([-1, 0, 1] as const).flatMap((ay) =>
                  ([-1, 0, 1] as const).map((ax) => (
                    <button
                      key={`${ax}${ay}`}
                      onClick={() => onAnchor(ax, ay)}
                      className="grid h-7 w-7 place-items-center rounded-md bg-white/[0.05] ring-1 ring-white/10 hover:bg-neon/20 hover:ring-neon/50"
                      title="Anclar"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
                    </button>
                  )),
                )}
              </div>
            </div>
            <div className="flex-1">
              <div className="mb-1 text-[11px] text-white/60">Orden</div>
              <div className="grid grid-cols-2 gap-1">
                <Btn className="!px-2 !py-1.5" onClick={actions.top} title="Al frente">
                  <ArrowUpToLine className="h-3.5 w-3.5" />
                </Btn>
                <Btn className="!px-2 !py-1.5" onClick={actions.up} title="Subir">
                  <ChevronUp className="h-3.5 w-3.5" />
                </Btn>
                <Btn className="!px-2 !py-1.5" onClick={actions.bottom} title="Al fondo">
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                </Btn>
                <Btn className="!px-2 !py-1.5" onClick={actions.down} title="Bajar">
                  <ChevronDown className="h-3.5 w-3.5" />
                </Btn>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Btn onClick={() => onLayer({ rotation: 0 })}>Enderezar</Btn>
            <Btn onClick={() => onLayer({ scale: 1, sx: undefined, sy: undefined })}>Escala 100%</Btn>
          </div>
        </div>
      </Section>

      <Section title="Legibilidad">
        <ContrastButton ids={[l.id]} />
        <p className="mt-1.5 text-[10.5px] leading-snug text-white/40">Mide la luz de la foto detrás del sticker y le pone debajo una sombra suave con la intensidad justa.</p>
      </Section>

      <Section title="Sticker recortado">
        <Btn
          variant="outline"
          className="w-full"
          onClick={async () => download(await exportSticker(l), `gea-${l.props.kind}-${slug(l.props.text || l.props.sub || 'logo')}.png`)}
        >
          <Download className="h-4 w-4" /> Descargar PNG transparente
        </Btn>
        <p className="mt-2 text-[10px] leading-snug text-white/40">Alta resolución (3×) con canal alfa, listo para usar como sticker en Stories o en otra app.</p>
      </Section>
    </>
  );
}

/** Sombra de lectura: solo intensidad y tamaño (se crea con "Ajustar contraste para lectura"). */
function ShadeEditor({ l, onProps, checkpoint, del }: { l: Layer; onProps: (p: Partial<Layer['props']>) => void; checkpoint: () => void; del: () => void }) {
  const sh = l.props.shade ?? { w: 900, h: 600, alpha: 0.55 };
  return (
    <Section
      title="Sombra de lectura"
      right={
        <Btn className="!px-2 !py-1" variant="danger" title="Quitar" onClick={del}>
          <Trash2 className="h-3.5 w-3.5" />
        </Btn>
      }
    >
      <div className="space-y-3">
        <Slider label="Intensidad" value={sh.alpha} min={0.1} max={0.95} onStart={checkpoint} onChange={(alpha) => onProps({ shade: { ...sh, alpha } })} format={(v) => `${Math.round(v * 100)}%`} />
        <Slider label="Ancho" value={sh.w} min={200} max={2400} step={10} onStart={checkpoint} onChange={(w) => onProps({ shade: { ...sh, w } })} format={(v) => `${Math.round(v)} px`} />
        <Slider label="Alto" value={sh.h} min={150} max={2400} step={10} onStart={checkpoint} onChange={(h) => onProps({ shade: { ...sh, h } })} format={(v) => `${Math.round(v)} px`} />
        <p className="text-[10.5px] leading-snug text-white/40">Degradado oscuro de borde suave que va debajo del sticker. No se ve como recuadro en la pieza final.</p>
      </div>
    </Section>
  );
}

/** Nombre corto de la capa para la lista. */
function layerLabel(x: Layer) {
  const p = x.props;
  if (p.kind === 'shade') return `auto-contraste ${Math.round((p.shade?.alpha ?? 0) * 100)}%`;
  if (p.kind === 'icon') return SIGNS[p.icon ?? 'pin'] ?? 'Ícono';
  if (p.kind === 'frame') return p.mediaId ? 'con imagen' : 'vacío';
  if (p.kind === 'shape') return p.text?.trim() || SHAPES[p.icon ?? 'rect']?.name || 'Forma';
  if (p.kind === 'badge') return p.text || BADGES[p.icon ?? 'rounded'];
  return p.text || p.sub || 'GEA';
}
