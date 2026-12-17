import { useEffect, useRef, useState } from 'react'
import { generateHooks, localHooks, HOOK_ANGLE_LABEL, loadAiSettings, RateLimitError, scoreHook, suggestCitation, type Discipline, type HookScore, type HookVariant } from '../../lib/ai'
import type { CanvasState } from '../../types'
import { historyVerdict, hookHistoryContext, loadSummary, MIN_POSTS } from '../../lib/performance'

interface Ctx {
  state: CanvasState
  update: (patch: Partial<CanvasState>) => void
  /** Tema de la secuencia (o el titular si no hubo generación) */
  topic: string
  discipline: Discipline
}

const errorText = (err: unknown) =>
  err instanceof RateLimitError
    ? 'Cuota de la API alcanzada. Esperá un momento o cambiá de key en el Generador IA.'
    : err instanceof Error
      ? err.message
      : 'No se pudo completar el pedido.'

/** Pedido a la IA con cancelación y estado de carga. */
function useAiTask() {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const abort = useRef<AbortController | null>(null)
  const run = async <T,>(task: (signal: AbortSignal, onStatus: (s: string | null) => void) => Promise<T>, onDone: (r: T) => void) => {
    if (busy) {
      abort.current?.abort()
      return
    }
    abort.current = new AbortController()
    setBusy(true)
    setNote('')
    try {
      onDone(await task(abort.current.signal, (s) => setNote(s ?? '')))
      setNote('')
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) setNote(errorText(err))
    } finally {
      setBusy(false)
    }
  }
  const cancel = () => abort.current?.abort()
  return { busy, note, run, cancel }
}

interface Compact {
  /** Sin botón propio: lo dispara la fila compacta de HookTools */
  compact?: boolean
  /** Cada cambio (> 0) dispara el pedido */
  runSignal?: number
}

/** Dispara la tarea cada vez que cambia la señal (montaje incluido si ya es > 0). */
function useRunSignal(signal: number, task: () => unknown) {
  const ref = useRef(task)
  ref.current = task
  useEffect(() => {
    if (signal > 0) void ref.current()
  }, [signal])
}

function Busy({ label, onCancel }: { label: string; onCancel: () => void }) {
  return (
    <p className="flex items-center justify-between gap-2 font-mono text-[10px] text-gold/90">
      <span className="animate-pulse">{label}</span>
      <button type="button" onClick={onCancel} className="rounded border border-line px-1.5 py-px text-steel hover:text-white">
        CANCELAR
      </button>
    </p>
  )
}

/**
 * Herramientas del gancho en UNA fila: [ 🎯 Puntaje ] | [ ✨ 3 Ganchos ]. El resultado (y el aviso del
 * historial) se despliega sólo después del clic; ✕ lo pliega.
 */
export function HookTools(props: Ctx & { slideCount?: number }) {
  const [panel, setPanel] = useState<{ kind: 'score' | 'hooks'; n: number } | null>(null)
  const open = (kind: 'score' | 'hooks') => setPanel((p) => ({ kind, n: (p?.kind === kind ? p.n : 0) + 1 }))
  const btn = (on: boolean, tone: string) =>
    `flex-1 rounded-md border px-2 py-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap transition ${on ? `${tone} bg-white/5` : 'border-line text-steel hover:text-white'}`
  return (
    <div className="space-y-2" data-testid="hook-tools">
      <div className="flex gap-1.5">
        <button type="button" onClick={() => open('score')} aria-pressed={panel?.kind === 'score'} title="Evalúa el titular de la portada (1-10) y propone variantes" className={btn(panel?.kind === 'score', 'border-fire/60 text-fire')}>
          🎯 Puntaje
        </button>
        <button type="button" onClick={() => open('hooks')} aria-pressed={panel?.kind === 'hooks'} title="3 variantes de titular para la portada" className={btn(panel?.kind === 'hooks', 'border-cyan/60 text-cyan')}>
          ✨ 3 Ganchos
        </button>
        {panel && (
          <button type="button" onClick={() => setPanel(null)} aria-label="Cerrar resultado" className="rounded-md border border-line px-2 font-mono text-[10px] text-steel hover:text-white">
            ✕
          </button>
        )}
      </div>
      {panel?.kind === 'score' && <HookScorer {...props} compact runSignal={panel.n} />}
      {panel?.kind === 'hooks' && <HookGenerator {...props} compact runSignal={panel.n} />}
    </div>
  )
}

const pill =
  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] transition disabled:opacity-40'

/** [ ✨ GENERAR 3 GANCHOS ]: variantes de titular para la portada (Placa 1). */
export function HookGenerator({ state, update, topic, discipline, compact = false, runSignal = 0 }: Ctx & Compact) {
  const { busy, note, run, cancel } = useAiTask()
  const [hooks, setHooks] = useState<HookVariant[]>([])
  const [localN, setLocalN] = useState(0)
  const headline = `${state.headlineA} ${state.headlineB}`.replace(/\*/g, '').trim()
  // Sin API (sin key, caída o sin cuota): ganchos armados localmente con la voz de sala.
  const local = () => {
    setHooks(localHooks(topic || headline, localN))
    setLocalN((n) => n + 1)
  }
  const generate = () => run((signal, onStatus) => generateHooks(loadAiSettings(), { topic: topic || headline, discipline, headline }, signal, onStatus), setHooks)
  useRunSignal(runSignal, generate)
  return (
    <div className="space-y-2">
      {compact ? (
        busy && <Busy label="GENERANDO GANCHOS…" onCancel={cancel} />
      ) : (
        <button
          type="button"
          onClick={generate}
          className={`${pill} ${busy ? 'border-cyan/60 bg-cyan/10 text-cyan' : 'border-cyan/40 text-cyan hover:bg-cyan/10'}`}
          aria-busy={busy}
        >
          {busy ? '[ GENERANDO GANCHOS… · CANCELAR ]' : '[ ✨ GENERAR 3 GANCHOS ]'}
        </button>
      )}
      {note && <p className={`font-mono text-[10px] leading-relaxed ${busy ? 'animate-pulse text-gold/90' : 'text-fire'}`}>{note}</p>}
      {note && !busy && (
        <button type="button" onClick={local} className={`${pill} border-gold/50 text-gold hover:bg-gold/10`}>
          [ ⚡ 3 GANCHOS LOCALES · SIN API ]
        </button>
      )}
      {hooks.length > 0 && (
        <div className="space-y-1.5">
          {hooks.map((h) => {
            const on = state.headlineA === h.white && state.headlineB === h.accent
            return (
              <button
                key={h.angle}
                type="button"
                onClick={() => update({ headlineA: h.white, headlineB: h.accent })}
                aria-pressed={on}
                className={`block w-full rounded-lg border px-3 py-2 text-left transition ${on ? 'border-fire/70 bg-fire/10' : 'border-line hover:border-cyan/50'}`}
              >
                <span className="mb-0.5 block font-mono text-[9px] tracking-[0.16em] text-steel">[ {HOOK_ANGLE_LABEL[h.angle]} ]</span>
                <span className="text-[12px] leading-snug font-bold text-white">
                  {h.white.replace(/\*/g, '')} <span className="text-fire">{h.accent}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/** [ 🔬 SUGERIR PAPER INDEXADO ]: completa la fuente científica con un estudio real. */
export function CitationSuggester({ state, update, topic, discipline }: Ctx) {
  const { busy, note, run } = useAiTask()
  const slide = [state.tag, state.headlineA, state.headlineB, state.body].map((t) => t.replace(/\*/g, '').trim()).filter(Boolean).join(' · ')
  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={() => run((signal, onStatus) => suggestCitation(loadAiSettings(), { topic: topic || slide, discipline, slide }, signal, onStatus), update)}
        className={`${pill} ${busy ? 'border-gold/60 bg-gold/10 text-gold' : 'border-gold/40 text-gold hover:bg-gold/10'}`}
        aria-busy={busy}
      >
        {busy ? '[ BUSCANDO PAPER… · CANCELAR ]' : '[ 🔬 SUGERIR PAPER INDEXADO ]'}
      </button>
      {note ? (
        <p className={`font-mono text-[10px] leading-relaxed ${busy ? 'animate-pulse text-gold/90' : 'text-fire'}`}>{note}</p>
      ) : (
        <p className="font-mono text-[9px] leading-relaxed text-steel/60">La cita se verifica sola contra Crossref / PubMed.</p>
      )}
    </div>
  )
}

const tone = (n: number) => (n >= 8 ? 'text-emerald-400' : n >= 6 ? 'text-gold' : 'text-fire')

/** [ 🎯 PUNTAJE DEL GANCHO ]: evalúa el titular de la portada (1-10) y propone 3 variantes. */
export function HookScorer({ state, update, topic, discipline, slideCount = 1, compact = false, runSignal = 0 }: Ctx & Compact & { slideCount?: number }) {
  const { busy, note, run, cancel } = useAiTask()
  // Historial real (métricas cargadas en la Biblioteca de proyectos): contexto para la IA y lectura local.
  const summary = loadSummary()
  const history = historyVerdict(summary, { cover: state.template, format: slideCount > 1 ? 'carousel' : 'single', pillar: discipline })
  const [res, setRes] = useState<HookScore | null>(null)
  const [scored, setScored] = useState('')
  const headline = `${state.headlineA} ${state.headlineB}`.replace(/\*/g, '').replace(/\s+/g, ' ').trim()
  const stale = res && scored !== headline
  const evaluate = () =>
    headline &&
    run((signal, onStatus) => scoreHook(loadAiSettings(), { topic: topic || headline, discipline, headline, history: hookHistoryContext(summary) }, signal, onStatus), (r) => {
      setRes(r)
      setScored(headline)
    })
  useRunSignal(runSignal, evaluate)
  return (
    <div className="space-y-2 rounded-lg border border-line bg-surface-2/50 p-2.5">
      {compact ? (
        busy && <Busy label="EVALUANDO…" onCancel={cancel} />
      ) : (
        <button
          type="button"
          disabled={!headline}
          onClick={evaluate}
          className={`${pill} ${busy ? 'border-fire/60 bg-fire/10 text-fire' : 'border-fire/40 text-fire hover:bg-fire/10'}`}
          aria-busy={busy}
        >
          {busy ? '[ EVALUANDO… · CANCELAR ]' : res ? '[ 🎯 RE-EVALUAR GANCHO ]' : '[ 🎯 PUNTAJE DEL GANCHO ]'}
        </button>
      )}
      {compact && !headline && <p className="font-mono text-[10px] text-steel">Escribí el titular de la portada para evaluarlo.</p>}
      {note && <p className={`font-mono text-[10px] leading-relaxed ${busy ? 'animate-pulse text-gold/90' : 'text-fire'}`}>{note}</p>}
      {history ? (
        <div className="rounded border border-line px-2 py-1.5 font-mono text-[9px] leading-relaxed text-steel" data-testid="hook-history">
          <p className={`font-semibold tracking-wider ${history.delta >= 0 ? 'text-cyan' : 'text-fire'}`}>
            📊 TU HISTORIAL ({summary.posts} POSTS · PROMEDIO {summary.avgRate} %): {history.delta >= 0 ? '+' : ''}
            {history.delta} PTS
          </p>
          {history.lines.map((l) => (
            <p key={l}>▸ {l}</p>
          ))}
        </div>
      ) : (
        <p className="font-mono text-[9px] leading-relaxed text-steel/60">
          📊 Cargá Guardados, Compartidos y Alcance en {MIN_POSTS - summary.posts} {MIN_POSTS - summary.posts === 1 ? 'proyecto publicado más' : 'proyectos publicados más'} (Biblioteca de proyectos) y el puntaje usa tu historial real.
        </p>
      )}
      {res && (
        <div className={`space-y-2 ${stale ? 'opacity-50' : ''}`}>
          <div className="flex items-end gap-3">
            <p className={`font-display text-4xl leading-none font-bold ${tone(res.score)}`}>
              {res.score}
              <span className="text-base text-steel">/10</span>
            </p>
            <div className="grid flex-1 grid-cols-3 gap-1 font-mono text-[9px] tracking-wider text-steel uppercase">
              {(
                [
                  ['Claridad', res.clarity],
                  ['Impacto', res.impact],
                  ['Retención', res.retention],
                ] as const
              ).map(([k, v]) => (
                <span key={k} className="rounded border border-line px-1 py-0.5 text-center">
                  {k} <b className={tone(v)}>{v}</b>
                </span>
              ))}
            </div>
          </div>
          {res.verdict && <p className="text-[11px] leading-snug text-steel">{res.verdict}</p>}
          {stale && <p className="font-mono text-[9px] text-gold">El titular cambió: re-evaluá para un puntaje actualizado.</p>}
          {res.variants.map((v, i) => {
            const on = state.headlineA === v.white && state.headlineB === v.accent
            return (
              <button
                key={i}
                type="button"
                onClick={() => update({ headlineA: v.white, headlineB: v.accent })}
                aria-pressed={on}
                className={`block w-full rounded-lg border px-3 py-2 text-left transition ${on ? 'border-fire/70 bg-fire/10' : 'border-line hover:border-cyan/50'}`}
              >
                <span className="text-[12px] leading-snug font-bold text-white">
                  {v.white} <span className="text-fire">{v.accent}</span>
                </span>
                {v.why && <span className="mt-0.5 block font-mono text-[9px] leading-relaxed text-steel/80">{v.why}</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
