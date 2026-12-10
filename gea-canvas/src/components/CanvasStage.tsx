'use client';
import { ArrowDownToLine, ArrowUpToLine, Copy, FlipHorizontal2, FlipVertical2, ImagePlus, Lock, Trash2 } from 'lucide-react';
import { FramePicker } from './FramePicker';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { HANDLE, handlePoints, hitLayer, renderScene, type MediaEl } from '@/lib/canvas/render';
import { findConflicts, layerAABB } from '@/lib/canvas/safe';
import { BOXW_MAX, BOXW_MIN, FORMATS, HEIGHT_KINDS, REFLOW_KINDS, type Layer } from '@/lib/types';
import { frameVideo, renderSticker } from '@/lib/canvas/stickers';
import { layerBox } from '@/lib/canvas/render';
import { useCurrent, usePage, useStudio } from '@/store/studio';
import { editLoop, exitPreview, refreshDuration, registerVideo, usePlayback } from '@/lib/motion/player';
import { onVideoFrames } from '@/lib/mediaEls';
import { renderReelFrame } from '@/lib/motion/timeline';

type Pt = { x: number; y: number };
type Drag =
  | { mode: 'move'; id: string; dx: number; dy: number }
  | { mode: 'scale'; id: string; startDist: number; startScale: number }
  | { mode: 'width'; id: string; side: -1 | 1; anchor: Pt; axis: Pt }
  | { mode: 'stretch'; id: string; dir: 'x' | 'y'; side: -1 | 1; anchor: Pt; axis: Pt }
  | { mode: 'rotate'; id: string; startAngle: number; startRot: number }
  | { mode: 'pinch'; id: string; startDist: number; startAngle: number; startScale: number; startRot: number; startMid: Pt; startPos: Pt };

/** Imán suave de rotación: 0°, ±90°, ±180°. */
const snapRot = (r: number) => {
  let rot = ((((r + 180) % 360) + 360) % 360) - 180;
  for (const t of [-180, -90, 0, 90, 180]) if (Math.abs(rot - t) < 3) rot = t;
  return Math.round(rot * 10) / 10;
};

/** Campo de texto que se edita en el lugar según el tipo de sticker. */
const editField = (l: Layer): 'text' | 'sub' | null =>
  ['shade', 'icon', 'frame'].includes(l.props.kind) ? null : l.props.kind === 'logo' ? 'sub' : 'text';

const SNAP = 14; // px de pantalla

/** Pizarra interactiva: dibuja la escena a resolución nativa y la escala con CSS. */
export function CanvasStage({ media, fontsReady }: { media: MediaEl | null; fontsReady: boolean }) {
  const project = useCurrent();
  const page = usePage();
  const selectedId = useStudio((s) => s.selectedId);
  const guides = useStudio((s) => s.guides);
  const igUi = useStudio((s) => s.igUi);
  const select = useStudio((s) => s.select);
  const updateLayer = useStudio((s) => s.updateLayer);
  const checkpoint = useStudio((s) => s.checkpoint);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<Drag | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const [box, setBox] = useState({ w: 300, h: 500 });
  const [snap, setSnap] = useState<{ x?: boolean; y?: boolean } | null>(null);
  /** Indicador de grados mientras se rota. */
  const [hud, setHud] = useState<string | null>(null);
  /** Edición en el lugar (doble clic / doble toque). */
  const [editing, setEditing] = useState<{ id: string; field: 'text' | 'sub'; value: string } | null>(null);
  const lastTap = useRef<{ id: string; t: number; x: number; y: number } | null>(null);
  const [framePick, setFramePick] = useState<string | null>(null);
  const updateProps = useStudio((s) => s.updateProps);
  const duplicateLayer = useStudio((s) => s.duplicateLayer);
  const moveLayer = useStudio((s) => s.moveLayer);
  const removeLayer = useStudio((s) => s.removeLayer);

  const fw = FORMATS[project.format].w;
  const W = fw * page.span;
  const H = FORMATS[project.format].h;

  // ajuste del canvas al contenedor
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fitBox = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      const s = Math.min(cw / W, ch / H);
      setBox({ w: Math.floor(W * s), h: Math.floor(H * s) });
    };
    fitBox();
    const ro = new ResizeObserver(fitBox);
    ro.observe(el);
    return () => ro.disconnect();
  }, [W, H]);

  const ui = W / Math.max(1, box.w);

  // stickers que pisan la UI de Instagram: se marcan en rojo mientras haya guías o simulador
  const conflicts = useMemo(() => {
    if (!fontsReady || (!guides && !igUi)) return [];
    const ids = findConflicts(page, project.format);
    return page.layers.filter((l) => ids.has(l.id)).map(layerAABB);
  }, [page, project.format, guides, igUi, fontsReady]);

  // vista previa del Reel: animaciones, cámara y subtítulos en el segundo t (sin guías ni handles)
  const preview = usePlayback((s) => s.preview);
  const pt = usePlayback((s) => s.t);
  const pdur = usePlayback((s) => s.duration);

  useEffect(() => {
    registerVideo(media instanceof HTMLVideoElement ? media : null);
  }, [media]);
  // cuando termina de cargar la imagen de un marco, se vuelve a dibujar
  const [assetTick, setAssetTick] = useState(0);
  useEffect(() => {
    const on = () => setAssetTick((n) => n + 1);
    window.addEventListener('gea:sticker-asset', on);
    return () => window.removeEventListener('gea:sticker-asset', on);
  }, []);
  useEffect(() => {
    refreshDuration();
  }, [project.audio, page]);

  const draw = useCallback(() => {
    const c = canvasRef.current;
    if (!c || !fontsReady) return;
    const ctx = c.getContext('2d')!;
    if (preview) renderReelFrame(ctx, page, pt, { format: project.format, media, duration: pdur, project });
    else renderScene(ctx, page, { format: project.format, media, guides, selectedId, ui, snap, igUi, conflicts });
  }, [page, project, media, guides, selectedId, ui, snap, fontsReady, igUi, conflicts, preview, pt, pdur, assetTick]);

  // videos de la escena: el de fondo y los que están dentro de marcos
  const frameVidKey = page.layers.filter((l) => l.props.kind === 'frame' && l.props.mediaKind === 'video').map((l) => l.props.mediaId).join('|');
  useEffect(() => {
    draw();
    const vids = [media instanceof HTMLVideoElement ? media : null, ...page.layers.map((l) => frameVideo(l.props))].filter((v): v is HTMLVideoElement => !!v);
    if (!vids.length) return;
    // se redibuja solo cuando hay un cuadro de video nuevo (fluido en HD, sin quemar batería)
    return onVideoFrames(vids, () => {
      editLoop();
      draw();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draw, media, frameVidKey, assetTick]);

  const toDoc = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
  };

  const selected = page.layers.find((l) => l.id === selectedId) ?? null;
  // las capas bloqueadas no se agarran desde la pizarra (se eligen en la lista de capas): así no se mueven por accidente
  const hitAt = (p: Pt) => [...page.layers].reverse().find((l: Layer) => !l.hidden && !l.locked && hitLayer(l, p.x, p.y));

  const openEditor = (l: Layer) => {
    // marco: doble toque abre directo el selector de foto o mapa
    if (l.props.kind === 'frame') {
      drag.current = null;
      select(l.id);
      setFramePick(l.id);
      return;
    }
    const field = editField(l);
    if (!field) return;
    drag.current = null;
    select(l.id);
    setEditing({ id: l.id, field, value: (field === 'sub' ? l.props.sub : l.props.text) ?? '' });
  };

  const commitEdit = () => {
    if (!editing) return;
    const l = page.layers.find((x) => x.id === editing.id);
    const current = l ? ((editing.field === 'sub' ? l.props.sub : l.props.text) ?? '') : '';
    if (l && editing.value !== current) updateProps(l.id, { [editing.field]: editing.value });
    setEditing(null);
  };

  const onDown = (e: React.PointerEvent) => {
    // tocar la pizarra durante la vista previa vuelve a modo edición
    if (usePlayback.getState().preview) exitPreview();
    if (editing) commitEdit();
    const p = toDoc(e);
    pointers.current.set(e.pointerId, p);
    (e.target as Element).setPointerCapture(e.pointerId);
    const touch = e.pointerType === 'touch';

    // dos dedos → pellizco: escala, rotación y desplazamiento a la vez (sobre la capa seleccionada o la que se está moviendo)
    if (pointers.current.size === 2) {
      const target = page.layers.find((l) => l.id === (drag.current?.id ?? selectedId));
      if (target && !target.locked) {
        const [a, b] = [...pointers.current.values()];
        if (!drag.current) checkpoint();
        drag.current = {
          mode: 'pinch',
          id: target.id,
          startDist: Math.hypot(b.x - a.x, b.y - a.y),
          startAngle: Math.atan2(b.y - a.y, b.x - a.x),
          startScale: target.scale,
          startRot: target.rotation,
          startMid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
          startPos: { x: target.x, y: target.y },
        };
      }
      return;
    }

    // handles más grandes con el dedo
    const tol = HANDLE * ui * (touch ? 2.4 : 1.4);
    if (selected && !selected.locked) {
      const hp = handlePoints(selected, ui);
      if (Math.hypot(p.x - hp.rotate.x, p.y - hp.rotate.y) < tol) {
        checkpoint();
        drag.current = { mode: 'rotate', id: selected.id, startAngle: Math.atan2(p.y - selected.y, p.x - selected.x), startRot: selected.rotation };
        setHud(`${selected.rotation.toFixed(1)}°`);
        return;
      }
      if (hp.corners.some((c) => Math.hypot(p.x - c.x, p.y - c.y) < tol)) {
        checkpoint();
        drag.current = { mode: 'scale', id: selected.id, startDist: Math.hypot(p.x - selected.x, p.y - selected.y), startScale: selected.scale };
        return;
      }
      if (selected.props.kind !== 'shade') {
        const i = hp.sides.findIndex((sd) => Math.hypot(p.x - sd.x, p.y - sd.y) < tol * 1.2);
        if (i >= 0) {
          checkpoint();
          const side = i === 0 ? -1 : 1;
          const anchor = hp.sides[i === 0 ? 1 : 0];
          // el lado opuesto queda fijo: en titulares el texto se reacomoda; en el resto se estira
          drag.current = REFLOW_KINDS.includes(selected.props.kind)
            ? { mode: 'width', id: selected.id, side, anchor, axis: hp.axis }
            : { mode: 'stretch', id: selected.id, dir: 'x', side, anchor, axis: hp.axis };
          return;
        }
        const j = [hp.endTop, hp.ends[1]].findIndex((e) => Math.hypot(p.x - e.x, p.y - e.y) < tol * 1.2);
        if (j >= 0) {
          checkpoint();
          drag.current = { mode: 'stretch', id: selected.id, dir: 'y', side: j === 0 ? -1 : 1, anchor: hp.ends[j === 0 ? 1 : 0], axis: hp.axisY };
          return;
        }
      }
    }
    const hit = hitAt(p);
    if (!hit) {
      select(null);
      drag.current = null;
      lastTap.current = null;
      return;
    }
    // doble toque en el celular → editar el texto en el lugar
    if (touch) {
      const lt = lastTap.current;
      const now = performance.now();
      if (lt && lt.id === hit.id && now - lt.t < 320 && Math.hypot(p.x - lt.x, p.y - lt.y) < 40 * ui) {
        lastTap.current = null;
        openEditor(hit);
        return;
      }
      lastTap.current = { id: hit.id, t: now, x: p.x, y: p.y };
    }
    select(hit.id);
    if (hit.locked) return;
    checkpoint();
    drag.current = { mode: 'move', id: hit.id, dx: p.x - hit.x, dy: p.y - hit.y };
  };

  const onMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    const p = toDoc(e);
    pointers.current.set(e.pointerId, p);
    const d = drag.current;
    if (!d) return;
    const l = page.layers.find((x) => x.id === d.id);
    if (!l) return;
    if (d.mode === 'move') {
      let x = p.x - d.dx;
      let y = p.y - d.dy;
      const s: { x?: boolean; y?: boolean } = {};
      const slideCx = Math.floor(x / fw) * fw + fw / 2;
      if (Math.abs(x - slideCx) < SNAP * ui) {
        x = slideCx;
        s.x = true;
      }
      if (Math.abs(y - H / 2) < SNAP * ui) {
        y = H / 2;
        s.y = true;
      }
      setSnap(s.x || s.y ? s : null);
      updateLayer(d.id, { x, y }, { history: false });
    } else if (d.mode === 'scale') {
      const dist = Math.hypot(p.x - l.x, p.y - l.y);
      const scale = Math.max(0.15, Math.min(4, (d.startScale * dist) / Math.max(1, d.startDist)));
      updateLayer(d.id, { scale }, { history: false });
    } else if (d.mode === 'width') {
      // ancho sobre el eje local de la capa, medido desde el lado fijo
      const proj = ((p.x - d.anchor.x) * d.axis.x + (p.y - d.anchor.y) * d.axis.y) * d.side;
      const sx = l.sx ?? 1;
      const boxW = Math.round(Math.max(BOXW_MIN, Math.min(BOXW_MAX, proj / (l.scale * sx))));
      const wDoc = boxW * l.scale * sx;
      updateLayer(
        d.id,
        { props: { ...l.props, boxW }, x: d.anchor.x + d.axis.x * d.side * (wDoc / 2), y: d.anchor.y + d.axis.y * d.side * (wDoc / 2) },
        { history: false },
      );
    } else if (d.mode === 'stretch') {
      const proj = Math.max(20, ((p.x - d.anchor.x) * d.axis.x + (p.y - d.anchor.y) * d.axis.y) * d.side);
      const r = renderSticker(l.props);
      const pos = (len: number) => ({ x: d.anchor.x + d.axis.x * d.side * (len / 2), y: d.anchor.y + d.axis.y * d.side * (len / 2) });
      if (d.dir === 'y' && HEIGHT_KINDS.includes(l.props.kind)) {
        // marcos y formas: cambia el alto real (la foto se reencuadra, el borde no se deforma)
        const frameH = Math.round(Math.max(40, Math.min(2400, proj / (l.scale * (l.sy ?? 1)))));
        updateLayer(d.id, { props: { ...l.props, frameH }, ...pos(frameH * l.scale * (l.sy ?? 1)) }, { history: false });
      } else if (d.dir === 'x') {
        const sx = Math.max(0.2, Math.min(5, proj / (r.w * l.scale)));
        updateLayer(d.id, { sx: Math.round(sx * 1000) / 1000, ...pos(r.w * l.scale * sx) }, { history: false });
      } else {
        const sy = Math.max(0.2, Math.min(5, proj / (r.h * l.scale)));
        updateLayer(d.id, { sy: Math.round(sy * 1000) / 1000, ...pos(r.h * l.scale * sy) }, { history: false });
      }
      setHud(d.dir === 'x' ? 'Ancho' : 'Alto');
    } else if (d.mode === 'rotate') {
      const ang = Math.atan2(p.y - l.y, p.x - l.x);
      const rotation = snapRot(d.startRot + ((ang - d.startAngle) * 180) / Math.PI);
      setHud(`${rotation.toFixed(1)}°`);
      updateLayer(d.id, { rotation }, { history: false });
    } else if (d.mode === 'pinch' && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const rotation = snapRot(d.startRot + ((ang - d.startAngle) * 180) / Math.PI);
      setHud(`${rotation.toFixed(1)}° · ${Math.round(((d.startScale * dist) / Math.max(1, d.startDist)) * 100)}%`);
      updateLayer(
        d.id,
        {
          scale: Math.max(0.15, Math.min(4, (d.startScale * dist) / Math.max(1, d.startDist))),
          rotation,
          x: d.startPos.x + ((a.x + b.x) / 2 - d.startMid.x),
          y: d.startPos.y + ((a.y + b.y) / 2 - d.startMid.y),
        },
        { history: false },
      );
    }
  };

  const onUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      drag.current = null;
      setSnap(null);
      setHud(null);
    } else if (drag.current?.mode === 'pinch') {
      // queda un dedo: sigue moviendo desde donde está
      const [rest] = [...pointers.current.values()];
      const l = page.layers.find((x) => x.id === drag.current!.id);
      drag.current = l ? { mode: 'move', id: l.id, dx: rest.x - l.x, dy: rest.y - l.y } : null;
      setHud(null);
    }
  };

  const onDouble = (e: React.MouseEvent) => {
    const hit = hitAt(toDoc(e));
    if (hit) openEditor(hit);
  };

  // posición del editor en pantalla: sobre la caja del sticker, sin rotar
  const editLayer = editing ? page.layers.find((l) => l.id === editing.id) : null;
  let editStyle: React.CSSProperties | undefined;
  if (editLayer && canvasRef.current) {
    const c = canvasRef.current;
    const k = box.w / W;
    const { w, h } = layerBox(editLayer);
    const ew = Math.max(220, Math.min(box.w - 8, w * k));
    const eh = Math.max(64, Math.min(260, h * k));
    editStyle = {
      left: Math.max(4, Math.min(c.offsetLeft + editLayer.x * k - ew / 2, c.offsetLeft + box.w - ew - 4)),
      top: Math.max(4, c.offsetTop + editLayer.y * k - eh / 2),
      width: ew,
      height: eh,
    };
  }

  return (
    <div ref={wrapRef} className="relative flex h-full w-full items-center justify-center">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        style={{ width: box.w, height: box.h }}
        className="touch-none rounded-md shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onDoubleClick={onDouble}
        aria-label="Pizarra de edición"
      />
      {hud && (
        <div className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-black/75 px-3 py-1 text-[12px] font-bold tabular-nums text-neon-cyan ring-1 ring-neon-cyan/40">
          {hud}
        </div>
      )}
      {editing && editStyle && (
        <textarea
          autoFocus
          value={editing.value}
          onChange={(e) => setEditing({ ...editing, value: e.target.value })}
          onBlur={commitEdit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setEditing(null);
            else if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              commitEdit();
            }
          }}
          onFocus={(e) => e.currentTarget.select()}
          style={editStyle}
          aria-label="Editar texto del sticker"
          className="absolute z-10 resize-none rounded-lg bg-black/85 p-2.5 text-center text-[16px] font-semibold leading-snug text-white shadow-2xl ring-2 ring-neon focus:outline-none"
        />
      )}
      {editing && <div className="pointer-events-none absolute left-1/2 top-2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/75 px-3 py-1 text-[10.5px] text-white/75">Enter guarda · Shift+Enter nueva línea · Esc cancela</div>}
      {selected && !preview && !editing && !drag.current && (
        <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-black/80 p-1 shadow-2xl ring-1 ring-white/15 backdrop-blur" role="toolbar" aria-label="Menú rápido del sticker">
          {(
            [
              ...(selected.props.kind === 'frame' ? ([['Elegir foto o mapa', ImagePlus, () => setFramePick(selected.id), !selected.props.mediaId]] as const) : []),
              ['Voltear horizontal', FlipHorizontal2, () => updateLayer(selected.id, { flipX: !selected.flipX }), selected.flipX],
              ['Voltear vertical', FlipVertical2, () => updateLayer(selected.id, { flipY: !selected.flipY }), selected.flipY],
              ['Traer al frente', ArrowUpToLine, () => moveLayer(selected.id, 'top'), false],
              ['Enviar al fondo', ArrowDownToLine, () => moveLayer(selected.id, 'bottom'), false],
              ['Duplicar', Copy, () => duplicateLayer(selected.id), false],
              ['Bloquear', Lock, () => updateLayer(selected.id, { locked: !selected.locked }), selected.locked],
              ['Borrar', Trash2, () => removeLayer(selected.id), false],
            ] as const
          ).map(([t, Ic, fn, on]) => (
            <button
              key={t}
              title={t}
              aria-label={t}
              onClick={fn}
              className={`grid h-9 w-9 place-items-center rounded-full transition ${on ? 'bg-neon/25 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'} ${t === 'Borrar' ? 'hover:!text-red-300' : ''}`}
            >
              <Ic className="h-4 w-4" />
            </button>
          ))}
        </div>
      )}
      {framePick && <FramePicker layerId={framePick} onClose={() => setFramePick(null)} />}
      {!fontsReady && <div className="absolute inset-0 grid place-items-center text-xs text-white/50">Cargando tipografías…</div>}
    </div>
  );
}
