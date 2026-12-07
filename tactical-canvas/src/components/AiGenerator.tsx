import { useEffect, useRef, useState } from 'react'
import {
  DEFAULT_AI_SETTINGS,
  detectGoal,
  enforceQuote,
  DISCIPLINE_LABEL,
  generateContent,
  GOAL_LABEL,
  MODE_LABEL,
  resolveFormat,
  formatForcedToCarousel,
  type AiSettings,
  type Discipline,
  type EditorialGoal,
  type EditorialTone,
  TONE_LABEL,
  type GenerationResult,
  type GenMode,
  type InputMode,
  RateLimitError,
  resetQuotaMemory,
  detectStructuredCopy,
  generateMindsetBursts,
  mapCopy,
  type MindsetBurst,
  generateOffline,
  clearAiCache,
} from '../lib/ai'
import { loadPaperLibrary } from '../lib/paperLibrary'
import { ContentCalendar } from './ContentCalendar'
import { WeeklyPlan } from './WeeklyPlan'
import { detectQuoteIntent } from '../lib/quoteIntent'
import { PILLARS, type PillarId } from '../lib/pillars'
import { usePersistentState } from '../hooks/usePersistentState'
import { SECTIONS, sectionLabel, type SectionId } from '../lib/sections'
import { resolveSection } from '../lib/ai/models'
import { AiSettingsModal } from './AiSettingsModal'

interface Props {
  onResult: (r: GenerationResult, meta: { topic: string; discipline: Discipline }) => void
  /** Ráfaga elegida: se inyecta en el titular y el remate de la placa activa */
  onBurst?: (b: MindsetBurst) => void
  /** Carga el set diseñado de un día del Plan Semanal (con su fondo y guardado como proyecto) */
  onLoadDay?: (dayId: string) => void
}

const BURST_COUNTS = [1, 3, 5, 7] as const

const MODES: GenMode[] = ['auto', 'single', 'stories', 'carousel']
const GOALS: EditorialGoal[] = ['auto', 'sales', 'science', 'mindset']
const FORMAT_LABEL: Record<GenMode, string> = { auto: 'LA IA DECIDE', single: '1 PLACA', stories: 'HISTORIAS (3)', carousel: 'CARRUSEL (4-5)' }
const PLACEHOLDER: Record<InputMode, string> = {
  concept: 'Concepto o keywords (ej: Sobrecarga progresiva)',
  brief:
    'Brief libre: objetivo, servicio, público e instrucciones.\nEj: Creá un carrusel publicitando las modalidades de mi servicio (online 1:1, presencial y programación para Hyrox) para captar alumnos.',
}

interface GenPrefs {
  mode: GenMode
  discipline: Discipline
  inputMode?: InputMode
  /** Ráfagas de mindset: cantidad de variantes (1, 3, 5 o 7) */
  bursts?: number
  goal?: EditorialGoal
  tone?: EditorialTone
  /** Pilar del calendario (LUN ciencia · MIÉ rutina · VIE mindset) */
  pillar?: PillarId
  /** [ ❝ CITA CÉLEBRE ]: fuerza la plantilla 14 · Cita táctica aunque el texto no nombre a nadie */
  quote?: boolean
  /** Sección temática (modelos estructurales del catálogo para la IA); auto = la que sugiere el tema */
  section?: SectionId | 'auto'
  /** Sector de la pestaña: plan semanal científico o generador libre con idea propia */
  sector?: Sector
}

type Sector = 'plan' | 'free'
const SECTORS: { id: Sector; label: string; title: string }[] = [
  { id: 'plan', label: '📅 PLAN SEMANAL CIENTÍFICO', title: 'Los 7 días con su paper: cargar el set listo o generar ese día con IA' },
  { id: 'free', label: '⚡ GENERADOR LIBRE', title: 'Tu propia idea o brief: tono, objetivo, formato y generar placas' },
]
/** Clave vieja: el enfriamiento ya no se persiste (recargar siempre deja el botón activo). */
const SEQ_LABEL: Record<string, string> = {
  metric: 'MÉTRICA',
  compare: 'A/B',
  chart: 'GRÁFICO',
  statement: 'SENTENCIA',
  manifesto: 'MANIFIESTO',
  diagram: 'DIAGRAMA',
  repeat: 'REPETICIÓN',
  matrix: 'MATRIZ 2X2',
  pipeline: 'PIPELINE',
  pyramid: 'PIRÁMIDE',
  checklist: 'CHECKLIST',
  bookmark: 'GUARDADO',
}
const LEGACY_COOLDOWN_KEY = 'jp-tactical-canvas:ai-cooldown'

/** Cuenta regresiva en memoria para el límite por minuto (nunca bloquea más allá de la sesión). */
function useCooldown() {
  const [until, setUntil] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_COOLDOWN_KEY)
    } catch {
      /* sin almacenamiento */
    }
  }, [])
  useEffect(() => {
    if (!until) return
    const id = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= until) setUntil(0)
    }, 250)
    return () => window.clearInterval(id)
  }, [until])
  const start = (seconds: number) => {
    setNow(Date.now())
    setUntil(Date.now() + seconds * 1000)
  }
  const clear = () => setUntil(0)
  const remaining = until ? Math.max(0, Math.ceil((until - now) / 1000)) : 0
  return { remaining, start, clear }
}

/** Texto claro según el tipo de límite que devolvió el proveedor. */
function quotaMessage(err: RateLimitError, provider: string) {
  const m = err.model ? ` de ${err.model}` : ''
  const others = provider === 'gemini' ? ' Ya se probaron los otros modelos habilitados de tu key.' : ''
  switch (err.kind) {
    case 'minute':
      return `Límite por minuto (RPM)${m} alcanzado.${others} Se libera solo al terminar la cuenta regresiva.`
    case 'daily':
      return `Cuota diaria (RPD)${m} consumida por completo.${others} Se renueva a medianoche (hora del Pacífico): cambiá de API Key o de proveedor para seguir hoy.`
    case 'zero':
      return `El modelo${m ? ` ${err.model}` : ''} no tiene cuota gratuita para esta key (límite 0).${others} Elegí otro modelo o usá una key con facturación.`
    default:
      return `El proveedor rechazó la petición por cuota (429).${others} Esperá unos segundos o cambiá de API Key.`
  }
}

/** Barra de generación táctica con IA (BYOK). */
export function AiGenerator({ onResult, onBurst, onLoadDay }: Props) {
  const [stored, setSettings] = usePersistentState<AiSettings>('jp-tactical-canvas:ai', DEFAULT_AI_SETTINGS)
  // Fusión profunda: settings guardados antes de sumar un proveedor no traen su key/modelo.
  const settings: AiSettings = {
    ...stored,
    keys: { ...DEFAULT_AI_SETTINGS.keys, ...stored.keys },
    models: { ...DEFAULT_AI_SETTINGS.models, ...stored.models },
  }
  const [topic, setTopic] = useState('')
  const [mode, setMode] = usePersistentState<GenPrefs>('jp-tactical-canvas:ai-mode', {
    mode: 'auto',
    discipline: 'general',
  })
  const sector: Sector = mode.sector ?? 'plan'
  const inputMode: InputMode = mode.inputMode ?? 'concept'
  const goal: EditorialGoal = mode.goal ?? 'auto'
  const tone: EditorialTone = mode.tone ?? 'viral'
  // Cita célebre: forzada con el chip o detectada (figura icónica / pedido explícito) → plantilla 14.
  const detectedQuote = topic.trim() ? detectQuoteIntent(topic) : null
  const quoteIntent = mode.quote ? (detectedQuote ?? { author: '', reason: 'explicit' as const }) : detectedQuote
  // Sección: sus carruseles modelo viajan como few-shot de layout (qué esquema y qué sticker por placa).
  const section = resolveSection(topic, mode.section)
  const editorial = { inputMode, goal, tone, pillar: mode.pillar, quote: quoteIntent, section }
  // Lo que va a hacer el planner con lo escrito: objetivo (detectado en AUTO) y formato efectivo.
  const detectedGoal = topic.trim() ? detectGoal(topic, goal) : null
  const effectiveMode = topic.trim() ? resolveFormat(topic, mode.mode, editorial) : mode.mode
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState<string | null>(null)
  const [modal, setModal] = useState(false)
  const abort = useRef<AbortController | null>(null)
  // Candado síncrono: bloquea el doble clic antes de que React re-renderice el botón.
  const inFlight = useRef(false)
  const cooldown = useCooldown()
  const locked = busy || cooldown.remaining > 0
  const [quotaError, setQuotaError] = useState<RateLimitError | null>(null)
  // Cambiar de proveedor, key o modelo libera el botón al instante (es otra cuota).
  const quotaScope = `${settings.provider}|${settings.keys[settings.provider] ?? ''}|${settings.models[settings.provider] ?? ''}`
  useEffect(() => {
    cooldown.clear()
    setQuotaError(null)
    setError('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quotaScope])
  // Al vencer el límite por minuto se limpia el aviso y el botón vuelve a quedar activo.
  useEffect(() => {
    if (cooldown.remaining === 0 && quotaError && (quotaError.kind === 'minute' || quotaError.kind === 'unknown')) {
      setQuotaError(null)
      setError('')
    }
  }, [cooldown.remaining, quotaError])
  const hasKey = Boolean(settings.keys[settings.provider])
  // MODO 1 · copy ya escrito (Placa 1… / lista / párrafos): se maqueta fiel, sin inventar nada.
  // [ 1 PLACA ] elegido a mano: el copy va entero a una sola placa (nunca se reparte).
  const blocks = topic.trim() ? detectStructuredCopy(topic, { single: mode.mode === 'single' }) : null

  // MODO 2 · ráfagas de mindset táctico
  const burstCount = mode.bursts ?? 3
  const setBurstCount = (bursts: number) => setMode({ ...mode, bursts })
  const [bursts, setBursts] = useState<MindsetBurst[]>([])
  const [burstBusy, setBurstBusy] = useState(false)
  const [burstError, setBurstError] = useState('')
  const [picked, setPicked] = useState<number | null>(null)
  const runBursts = async () => {
    if (burstBusy || inFlight.current) return
    if (!hasKey) {
      setModal(true)
      return
    }
    setBurstBusy(true)
    setBurstError('')
    setPicked(null)
    abort.current = new AbortController()
    try {
      setBursts(await generateMindsetBursts(settings, { topic: blocks ? '' : topic, count: burstCount, discipline: mode.discipline ?? 'general' }, abort.current.signal, setStatus))
    } catch (err) {
      if (err instanceof RateLimitError) {
        if (err.kind === 'minute' || err.kind === 'unknown') cooldown.start(err.retryAfterSec)
        setBurstError(quotaMessage(err, settings.provider))
      } else if (!(err instanceof DOMException && err.name === 'AbortError')) setBurstError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setBurstBusy(false)
    }
  }

  const run = async (force = false) => {
    if (inFlight.current || busy || (!force && cooldown.remaining > 0)) return
    if (force) {
      resetQuotaMemory()
      clearAiCache()
      cooldown.clear()
    }
    if (blocks) {
      // Mapeo fiel: misma cantidad de placas y mismo texto (sin API Key se maqueta localmente).
      inFlight.current = true
      setBusy(true)
      setError('')
      setStatus(`[ MAPEO FIEL · ${blocks.length} ${blocks.length === 1 ? 'PLACA' : 'PLACAS'} · CERO INVENCIONES ]`)
      abort.current = new AbortController()
      try {
        const mapped = await mapCopy(settings, topic, blocks, mode.discipline ?? 'general', abort.current.signal, setStatus)
        // Con el chip CITA CÉLEBRE activo, la placa protagonista va sí o sí a la plantilla 14.
        const result = mode.quote && quoteIntent ? { ...mapped, slides: enforceQuote(mapped.slides, quoteIntent) } : mapped
        onResult(result, { topic, discipline: mode.discipline ?? 'general' })
        setStatus(`[ ${result.slides.length} PLACAS MAPEADAS${result.local ? ' · LOCAL' : ''} · ${result.slides.map((sl) => SEQ_LABEL[sl.template ?? 'statement']).join(' → ')} ]`)
      } catch (err) {
        if (err instanceof RateLimitError) {
          if (err.kind === 'minute' || err.kind === 'unknown') cooldown.start(err.retryAfterSec)
          setQuotaError(err)
          setError(quotaMessage(err, settings.provider))
        } else if (!(err instanceof DOMException && err.name === 'AbortError')) setError(err instanceof Error ? err.message : 'Error desconocido')
        setStatus(null)
      } finally {
        inFlight.current = false
        setBusy(false)
      }
      return
    }
    if (!hasKey) {
      setModal(true)
      return
    }
    if (!topic.trim()) {
      setError('Escribí el tema o concepto a comunicar.')
      return
    }
    inFlight.current = true
    setBusy(true)
    setError('')
    setQuotaError(null)
    setStatus(null)
    abort.current = new AbortController()
    try {
      const goalNow = detectGoal(topic, goal)
      const format = resolveFormat(topic, mode.mode, editorial)
      setStatus(`[ PLANNER · ${tone === 'viral' ? 'VIRAL' : 'ACADÉMICO'} · ${GOAL_LABEL[goalNow].toUpperCase()} · ${FORMAT_LABEL[format]} ]`)
      const result = await generateContent(
        settings,
        topic,
        format,
        mode.discipline ?? 'general',
        abort.current.signal,
        setStatus,
        (model, detected) =>
          // El modelo guardado no existe para esta key: se persiste el detectado con ListModels.
          setSettings((s) => ({
            ...s,
            models: { ...DEFAULT_AI_SETTINGS.models, ...s.models, gemini: model },
            geminiModels: detected,
            geminiCheckedAt: Date.now(),
          })),
        editorial,
      )
      onResult(result, { topic, discipline: mode.discipline ?? 'general' })
      setStatus(`[ ${result.slides.length} ${result.slides.length === 1 ? 'PLACA' : 'PLACAS'} · ${result.slides.map((sl) => SEQ_LABEL[sl.template ?? 'statement']).join(' → ')} ]`)
    } catch (err) {
      if (err instanceof RateLimitError) {
        // Sólo el límite por minuto tiene sentido esperarlo; el diario / límite 0 no se
        // arregla con un contador: se informa y el botón queda libre para cambiar key o modelo.
        if (err.kind === 'minute' || err.kind === 'unknown') cooldown.start(err.retryAfterSec)
        setQuotaError(err)
        setError(quotaMessage(err, settings.provider))
      } else if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setError(err instanceof Error ? err.message : 'Error desconocido')
      }
      setStatus(null)
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  // MODO SIN API: variante estructural local (plantillas + Biblioteca de Papers), instantánea y sin
  // tokens. Cada clic rota portada, escenario y orden de las placas.
  const [offlineN, setOfflineN] = useState(0)
  const runOffline = () => {
    if (busy) return
    if (!topic.trim()) {
      setError('Escribí el tema o concepto a comunicar.')
      return
    }
    const format = resolveFormat(topic, mode.mode, editorial)
    const result = generateOffline(topic, format, mode.discipline ?? 'general', editorial, loadPaperLibrary().papers, offlineN)
    const final = mode.quote && quoteIntent ? { ...result, slides: enforceQuote(result.slides, quoteIntent) } : result
    onResult(final, { topic, discipline: mode.discipline ?? 'general' })
    setOfflineN((n) => n + 1)
    setError('')
    setQuotaError(null)
    setStatus(`[ VARIANTE LOCAL ${(offlineN % 3) + 1}/3 · SIN API · 0 TOKENS · ${final.slides.length} ${final.slides.length === 1 ? 'PLACA' : 'PLACAS'} ]`)
  }

  return (
    <div className="border-b border-line bg-gradient-to-b from-cyan/[.06] to-transparent px-4 py-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="shrink-0 font-mono text-[11px] font-semibold tracking-[0.18em] whitespace-nowrap text-cyan">[ 00 · GENERADOR IA ]</h2>
        <button
          type="button"
          onClick={() => setModal(true)}
          className={`flex max-w-[58%] min-w-0 items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[9px] tracking-wider transition ${
            hasKey ? 'border-line text-steel hover:text-white' : 'border-gold/50 text-gold'
          }`}
          title="Configurar API Key"
        >
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="8" cy="15" r="4" />
            <path d="m10.8 12.2 8.2-8.2M17 6l2 2M14 9l2 2" />
          </svg>
          <span className="truncate">{hasKey ? `${settings.provider.toUpperCase()} · ${settings.models[settings.provider]}` : 'CARGAR API KEY'}</span>
        </button>
      </div>
      {/* Dos sectores explícitos: el plan científico listo o el generador con idea propia. */}
      <div role="tablist" aria-label="Motor de generación" className="mb-3 grid grid-cols-2 gap-1 rounded-lg border border-line bg-surface-2 p-0.5">
        {SECTORS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            role="tab"
            aria-selected={sector === sc.id}
            onClick={() => setMode({ ...mode, sector: sc.id })}
            title={sc.title}
            className={`rounded-md px-1 py-2 font-mono text-[10px] font-semibold tracking-[0.1em] transition ${sector === sc.id ? 'bg-fire text-carbon' : 'text-steel hover:bg-white/5 hover:text-white'}`}
          >
            {sc.label}
          </button>
        ))}
      </div>
      {sector === 'plan' && (
        <>
          <WeeklyPlan
            settings={settings}
            hasKey={hasKey}
            discipline={mode.discipline ?? 'general'}
            onResult={onResult}
            onLoadDay={onLoadDay}
            onPrompt={(t) => {
              setTopic(t)
              setMode({ ...mode, inputMode: 'brief', pillar: undefined, sector: 'free' })
            }}
            onNeedKey={() => setModal(true)}
          />
        </>
      )}
      {sector === 'free' && (
        <>
          <div className="mb-2 grid grid-cols-2 gap-1 rounded-lg border border-line bg-surface-2 p-0.5">
            {(['concept', 'brief'] as InputMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode({ ...mode, inputMode: m })}
                aria-pressed={inputMode === m}
                className={`rounded-md px-1 py-1.5 font-mono text-[9px] font-semibold tracking-wider transition ${
                  inputMode === m ? 'bg-white/10 text-white' : 'text-steel hover:text-white'
                }`}
              >
                {m === 'concept' ? '[ CONCEPTO RÁPIDO ]' : '[ BRIEF LIBRE / ESTRATÉGICO ]'}
              </button>
            ))}
          </div>
          {inputMode === 'concept' ? (
            <input
              className="tc-input"
              value={topic}
              placeholder={PLACEHOLDER.concept}
              aria-label="Concepto"
              onChange={(e) => setTopic(e.target.value)}
              onPaste={(e) => {
                // Un guion de varias líneas o con «Placa N» no entra en un campo de una línea (perdería
                // los saltos): se pasa al modo BRIEF LIBRE con el texto exacto.
                const pasted = e.clipboardData.getData('text')
                if (/\n/.test(pasted.trim()) || detectStructuredCopy(pasted)) {
                  e.preventDefault()
                  setTopic(pasted.trim())
                  setMode({ ...mode, inputMode: 'brief' })
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') run()
              }}
            />
          ) : (
            <textarea
              className="tc-input resize-y"
              rows={5}
              value={topic}
              placeholder={PLACEHOLDER.brief}
              aria-label="Brief"
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run()
              }}
            />
          )}
          {blocks && (
            <p className="mt-1.5 rounded-md border border-gold/40 bg-gold/5 px-2 py-1.5 font-mono text-[9px] leading-relaxed tracking-[0.08em] text-gold" aria-live="polite">
              ▸ COPY ESTRUCTURADO DETECTADO · {blocks.length} {blocks.length === 1 ? 'PLACA' : 'PLACAS'} → MAPEO FIEL: se respeta tu texto y la cantidad exacta de placas, sin citas ni gráficos inventados.
            </p>
          )}
          <div className="mt-2">
            <p className="mb-1 font-mono text-[9px] tracking-[0.14em] text-steel/70 uppercase">Tono / enfoque estratégico</p>
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-surface-2 p-0.5">
              {(['viral', 'academic'] as EditorialTone[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMode({ ...mode, tone: t, pillar: undefined })}
                  aria-pressed={tone === t}
                  title={t === 'viral' ? 'Ganchos polarizantes, verdades incómodas y contraste alto para frenar el scroll' : 'Divulgación fisiológica formal con citas indexadas'}
                  className={`rounded-md px-1 py-1.5 font-mono text-[9px] font-semibold tracking-wider transition ${
                    tone === t ? (t === 'viral' ? 'bg-gold text-carbon' : 'bg-cyan text-carbon') : 'text-steel hover:bg-white/5 hover:text-white'
                  }`}
                >
                  [ {TONE_LABEL[t].toUpperCase()} ]
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2">
            <p className="mb-1 font-mono text-[9px] tracking-[0.14em] text-steel/70 uppercase">Objetivo editorial</p>
            <div className="grid grid-cols-4 gap-1 rounded-lg border border-line bg-surface-2 p-0.5">
              {GOALS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setMode({ ...mode, goal: g, pillar: undefined })}
                  aria-pressed={goal === g}
                  className={`rounded-md px-1 py-1.5 font-mono text-[9px] leading-tight tracking-wider transition ${
                    goal === g ? 'bg-fire text-carbon' : 'text-steel hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {GOAL_LABEL[g].toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2 flex gap-1.5">
            {(Object.keys(DISCIPLINE_LABEL) as Exclude<Discipline, 'general'>[]).map((d) => {
              const on = mode.discipline === d
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setMode({ ...mode, discipline: on ? 'general' : d })}
                  aria-pressed={on}
                  title={on ? 'Tocá de nuevo para volver a enfoque general' : undefined}
                  className={`flex-1 rounded-md border px-1.5 py-1.5 font-mono text-[9px] font-semibold tracking-wider transition ${
                    on
                      ? d === 'sports'
                        ? 'border-fire/70 bg-fire/15 text-fire'
                        : 'border-gold/70 bg-gold/10 text-gold'
                      : 'border-line text-steel hover:text-white'
                  }`}
                >
                  [ {DISCIPLINE_LABEL[d]} ]
                </button>
              )
            })}
          </div>
          <label className="mt-2 flex items-center gap-2">
            <span className="shrink-0 font-mono text-[9px] tracking-[0.14em] text-steel/70 uppercase">Sección · modelos</span>
            <select
              aria-label="Sección temática"
              value={mode.section ?? 'auto'}
              onChange={(e) => setMode({ ...mode, section: e.target.value as SectionId | 'auto' })}
              title="Los carruseles modelo de la sección guían a la IA: qué esquema, gráfico y sticker usar en cada placa"
              className="tc-input min-w-0 flex-1 py-1 text-[11px]"
            >
              <option value="auto">AUTO · {topic.trim() ? sectionLabel(section) : 'según el tema'}</option>
              {SECTIONS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.icon} {x.label}
                </option>
              ))}
            </select>
          </label>
          <div className="mt-2 grid grid-cols-4 gap-1 rounded-lg border border-line bg-surface-2 p-0.5">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode({ ...mode, mode: m, pillar: undefined })}
                aria-pressed={mode.mode === m}
                className={`rounded-md px-1 py-1.5 font-mono text-[9px] leading-tight tracking-wider transition ${
                  mode.mode === m ? 'bg-cyan text-carbon' : 'text-steel hover:bg-white/5 hover:text-white'
                }`}
              >
                {MODE_LABEL[m].toUpperCase()}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setMode({ ...mode, quote: !mode.quote })}
            aria-pressed={Boolean(mode.quote)}
            title="Fuerza la plantilla 14 · Cita táctica: frase real de una figura icónica + autor + contexto Coach JP"
            className={`mt-2 w-full rounded-lg border py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] transition ${
              mode.quote ? 'border-fire/70 bg-fire/15 text-fire' : quoteIntent ? 'border-fire/40 text-fire/90' : 'border-line text-steel hover:text-white'
            }`}
          >
            {mode.quote ? '[ ❝ CITA CÉLEBRE · FORZADA ]' : quoteIntent ? `[ ❝ CITA DETECTADA${quoteIntent.author ? ` · ${quoteIntent.author.toUpperCase()}` : ''} ]` : '[ ❝ CITA CÉLEBRE ]'}
          </button>
          {quoteIntent && (
            <p className="mt-1.5 font-mono text-[9px] tracking-[0.1em] text-fire/90 uppercase" aria-live="polite">
              ▸ Plantilla 14 · Cita táctica{quoteIntent.author ? ` · ${quoteIntent.author}` : ''} · nunca Manifiesto
            </p>
          )}
          {detectedGoal && (
            <p className="mt-1.5 font-mono text-[9px] tracking-[0.1em] text-steel/80 uppercase" aria-live="polite">
              ▸ {goal === 'auto' ? 'Detectado' : 'Objetivo'}: <span className="text-white">{GOAL_LABEL[detectedGoal]}</span> · Formato:{' '}
              <span className="text-cyan">
                {formatForcedToCarousel(mode.mode, editorial)
                  ? `${FORMAT_LABEL[effectiveMode]} (FORZADO: ${tone === 'academic' ? 'ACADÉMICO' : 'CIENCIA'})`
                  : mode.mode === 'auto' && effectiveMode !== 'auto'
                    ? `AUTO → ${FORMAT_LABEL[effectiveMode]}`
                    : FORMAT_LABEL[effectiveMode]}
              </span>
            </p>
          )}
          <button
            type="button"
            onClick={() => run()}
            disabled={locked}
            aria-busy={busy}
            className={`relative mt-2 w-full overflow-hidden rounded-lg border py-2.5 font-mono text-[11px] font-bold tracking-[0.14em] transition disabled:cursor-not-allowed ${
              busy
                ? 'border-cyan/60 bg-cyan/10 text-cyan'
                : cooldown.remaining > 0
                  ? 'border-gold/50 bg-gold/10 text-gold'
                  : 'border-cyan bg-cyan text-carbon hover:brightness-110'
            }`}
          >
            {busy && <span className="absolute inset-y-0 left-0 w-1/3 animate-[tcscan_1.2s_ease-in-out_infinite] bg-cyan/25" />}
            <span className="relative flex items-center justify-center gap-2">
              {busy && <span className="size-3 animate-spin rounded-full border-2 border-cyan/30 border-t-cyan" aria-hidden />}
              {busy
                ? '[ GENERANDO... ]'
                : cooldown.remaining > 0
                  ? `[ ESPERÁ ${cooldown.remaining}s · CUOTA RESETEANDO ]`
                  : blocks
                    ? `[ ⇢ MAPEAR ${blocks.length} ${blocks.length === 1 ? 'PLACA' : 'PLACAS'} ]`
                    : '[ ✨ GENERAR PLACAS ]'}
            </span>
          </button>
          {busy ? (
            <button
              type="button"
              onClick={() => abort.current?.abort()}
              className="mt-1 w-full font-mono text-[9px] tracking-[0.14em] text-steel/60 hover:text-fire"
            >
              CANCELAR
            </button>
          ) : (
            !blocks && (
              <button
                type="button"
                onClick={runOffline}
                title="Arma una variante con tus plantillas y tu Biblioteca de Papers, sin API y sin gastar tokens"
                className={`mt-1.5 w-full rounded-md border py-1.5 font-mono text-[9px] font-semibold tracking-[0.12em] transition ${
                  error || !hasKey ? 'border-gold/60 bg-gold/10 text-gold hover:bg-gold/20' : 'border-line text-steel hover:border-gold/50 hover:text-gold'
                }`}
              >
                [ ⚡ VARIANTE LOCAL · SIN API ]
              </button>
            )
          )}
          {status && (
            <p
              role="status"
              className={`mt-2 font-mono text-[10px] leading-relaxed tracking-wider ${busy ? 'animate-pulse text-gold/90' : 'text-steel/80'}`}
            >
              {status}
            </p>
          )}
          {error && (
            <div className="mt-2 space-y-2">
              <p className="font-mono text-[10px] leading-relaxed text-fire">{error}</p>
              {!busy && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => run(true)}
                    title="Ignora la cuenta regresiva y vuelve a probar todos los modelos"
                    className="flex-1 whitespace-nowrap rounded-md border border-fire/50 bg-fire/10 px-1.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.04em] text-fire transition hover:bg-fire/20"
                  >
                    [ 🔄 REINTENTAR FORZADO ]
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal(true)}
                    className="flex-1 whitespace-nowrap rounded-md border border-line px-1.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.04em] text-steel transition hover:border-cyan/50 hover:text-cyan"
                  >
                    [ 🔑 CAMBIAR KEY ]
                  </button>
                </div>
              )}
            </div>
          )}
          <details className="mt-3 rounded-lg border border-line bg-surface-2/40 px-2 py-1.5">
            <summary className="cursor-pointer font-mono text-[9px] font-semibold tracking-[0.16em] text-steel uppercase">💡 Ideas con evidencia por pilar</summary>
            <div className="mt-2">
              <ContentCalendar
                settings={settings}
                hasKey={hasKey}
                discipline={mode.discipline ?? 'general'}
                pillar={mode.pillar ?? null}
                onSelect={(id) => {
                  const p = PILLARS.find((x) => x.id === id)
                  // El pilar fija tono, objetivo y formato; «generador libre» sólo suelta el pilar.
                  setMode(p ? { ...mode, pillar: p.id, tone: p.tone, goal: p.goal, mode: p.mode } : { ...mode, pillar: undefined })
                }}
                onPick={(t) => {
                  setTopic(t)
                  setMode({ ...mode, inputMode: 'brief' })
                }}
                onNeedKey={() => setModal(true)}
              />
            </div>
          </details>
          <details className="mt-2 rounded-lg border border-line bg-surface-2/40 px-2 py-1.5">
            <summary className="cursor-pointer font-mono text-[9px] font-semibold tracking-[0.16em] text-steel uppercase">⚡ Ráfagas de mindset (sólo titulares)</summary>
              {/* MODO 2 · Ráfagas de Mindset Táctico */}
              <div className="mt-3 space-y-2 rounded-lg border border-fire/30 bg-fire/[.04] p-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[9px] font-semibold tracking-[0.14em] text-fire uppercase">⚡ Ráfagas de mindset táctico</p>
                  <div className="flex gap-1" role="group" aria-label="Cantidad de variantes">
                    {BURST_COUNTS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setBurstCount(n)}
                        aria-pressed={burstCount === n}
                        className={`size-6 rounded border font-mono text-[10px] font-bold transition ${burstCount === n ? 'border-fire bg-fire text-carbon' : 'border-line text-steel hover:text-white'}`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={runBursts}
                  disabled={burstBusy || busy || cooldown.remaining > 0}
                  className="w-full rounded-md border border-fire/60 py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-fire transition hover:bg-fire/10 disabled:opacity-50"
                >
                  {burstBusy ? '[ GENERANDO RÁFAGA... ]' : `[ ⚡ GENERAR ${burstCount} ${burstCount === 1 ? 'VARIANTE' : 'VARIANTES'} ]`}
                </button>
                <p className="font-mono text-[8px] leading-relaxed tracking-wider text-steel/60">
                  Brutalista y fisiológico: disciplina vs motivación, fatiga del SNC, estándares medidos. Cero clichés de autoayuda. Tocá una tarjeta para aplicarla a la placa activa.
                </p>
                {burstError && <p className="font-mono text-[10px] leading-relaxed text-fire">{burstError}</p>}
                {bursts.length > 0 && (
                  <div className="space-y-1.5">
                    {bursts.map((b, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          onBurst?.(b)
                          setPicked(i)
                        }}
                        className={`block w-full rounded-md border px-2 py-1.5 text-left font-display text-[12px] leading-tight font-bold tracking-[0.01em] uppercase transition ${
                          picked === i ? 'border-fire bg-fire/10' : 'border-line bg-surface-2 hover:border-fire/50'
                        }`}
                      >
                        <span className="text-white">{b.white}</span> <span className="text-fire">{b.accent}</span>
                        {picked === i && <span className="ml-1 font-mono text-[8px] tracking-wider text-fire/80">✓ APLICADA</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
          </details>
        </>
      )}
      {modal && <AiSettingsModal settings={settings} onSave={setSettings} onClose={() => setModal(false)} />}
    </div>
  )
}
