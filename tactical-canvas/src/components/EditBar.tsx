import type { CanvasState } from '../types'

interface Props {
  state: CanvasState
  update: (patch: Partial<CanvasState>) => void
}

const STEP = 10
const MIN = 60
const MAX = 160
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v))

/** Plantillas con bajada propia (las demás no muestran el control de bajada). */
const HAS_BODY = ['statement', 'metric', 'chart', 'compare', 'diagram', 'matrix', 'pipeline', 'pyramid', 'checklist']

/** − / AUTO / + : 100 % = automático (el auto-ajuste por alto sigue cuidando que entre). */
function Stepper({ label, value, onChange }: { label: string; value: number | undefined; onChange: (v: number | undefined) => void }) {
  const v = value ?? 100
  const btn = 'size-7 rounded-md border border-line font-mono text-[13px] text-steel transition hover:border-cyan/50 hover:text-cyan disabled:opacity-30'
  return (
    <div className="flex shrink-0 items-center gap-1" role="group" aria-label={`Tamaño ${label.toLowerCase()}`}>
      <span className="font-mono text-[9px] tracking-[0.14em] text-steel/80 uppercase">{label}</span>
      <button type="button" aria-label={`Achicar ${label.toLowerCase()}`} disabled={v <= MIN} onClick={() => onChange(clamp(v - STEP))} className={btn}>
        −
      </button>
      <button
        type="button"
        aria-label={`${label}: automático`}
        aria-pressed={value === undefined}
        onClick={() => onChange(undefined)}
        className={`h-7 min-w-[52px] rounded-md border px-1.5 font-mono text-[9px] font-semibold tracking-wider transition ${value === undefined ? 'border-cyan/60 bg-cyan/10 text-cyan' : 'border-line text-white hover:text-cyan'}`}
        title="Volver al tamaño automático"
      >
        {value === undefined ? 'AUTO' : `${v}%`}
      </button>
      <button type="button" aria-label={`Agrandar ${label.toLowerCase()}`} disabled={v >= MAX} onClick={() => onChange(clamp(v + STEP))} className={btn}>
        +
      </button>
    </div>
  )
}

function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="flex shrink-0 items-center gap-1.5">
      <span className="font-mono text-[9px] tracking-[0.14em] text-steel/80 uppercase">{label}</span>
      <input type="range" min={min} max={max} value={value} aria-label={label} onChange={(e) => onChange(Number(e.target.value))} className="w-24 accent-cyan" />
      <span className="w-9 font-mono text-[10px] text-white tabular-nums">{value}%</span>
    </label>
  )
}

/**
 * EDICIÓN FINA de la placa activa, debajo del lienzo: tamaño del titular y de la bajada (− / AUTO / +)
 * y, si la placa tiene foto, velo (oscurecimiento) y zoom del encuadre para que el texto se lea sin
 * tapar al atleta.
 */
export function EditBar({ state, update }: Props) {
  const hasPhoto = Boolean(state.bgImageId) && (state.bgStyle ?? 'photo') === 'photo' && state.template !== 'athletic'
  const headline = !['repeat', 'quote'].includes(state.template)
  return (
    <div className="scrollbar-none flex min-w-0 items-center gap-4 overflow-x-auto" data-testid="edit-bar">
      {headline && <Stepper label="Titular" value={state.headlineAdjust} onChange={(headlineAdjust) => update({ headlineAdjust })} />}
      {HAS_BODY.includes(state.template) && <Stepper label="Bajada" value={state.bodyScale} onChange={(bodyScale) => update({ bodyScale })} />}
      {hasPhoto ? (
        <>
          <span className="h-5 w-px shrink-0 bg-line" />
          <Slider label="Velo" value={state.bgOverlay} min={0} max={90} onChange={(bgOverlay) => update({ bgOverlay })} />
          <Slider label="Zoom" value={state.bgZoom} min={100} max={160} onChange={(bgZoom) => update({ bgZoom })} />
          <Slider label="Encuadre" value={state.bgY} min={-50} max={50} onChange={(bgY) => update({ bgY })} />
        </>
      ) : (
        <span className="shrink-0 font-mono text-[9px] text-steel/50">Subí una foto (Diseño & Foto) para ajustar velo y encuadre acá.</span>
      )}
    </div>
  )
}
