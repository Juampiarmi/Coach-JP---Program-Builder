import { useRef, useState } from 'react'
import { DEFAULT_AI_SETTINGS, enforceQuote, generateContent, generateOffline, RateLimitError, type AiSettings, type Discipline, type EditorialOptions, type GenerationResult, type GenMode } from '../lib/ai'
import { resolveSection } from '../lib/ai/models'
import { BUILT_IN_KITS, type BrandKit } from '../lib/brandKits'
import { EMPTY_PAPERS, loadPaperLibrary, PAPERS_KEY, type PaperLibrary } from '../lib/paperLibrary'
import { detectQuoteIntent, isOwnMaxim } from '../lib/quoteIntent'
import { sectionLabel, type SectionId } from '../lib/sections'
import { usePersistentState } from '../hooks/usePersistentState'
import { AiSettingsModal } from './AiSettingsModal'
import { ScriptImporter } from './ScriptImporter'
import { Toggle } from './controls/primitives'

/** Enfoque editorial del estudio (se traduce a tono / objetivo / cita del generador). */
export type StudioFocus = 'science' | 'viral' | 'quote'
export type StudioFormat = Extract<GenMode, 'single' | 'carousel' | 'stories'>
export type StudioDiscipline = 'fuerza' | 'recomp' | 'crossfit' | 'deportes'

export interface StudioPrefs {
  focus: StudioFocus
  kit: string
  format: StudioFormat
  discipline: StudioDiscipline
  usePhotos: boolean
}

export const DEFAULT_STUDIO: StudioPrefs = { focus: 'viral', kit: 'jp-dark', format: 'carousel', discipline: 'fuerza', usePhotos: true }

const FOCUS: { id: StudioFocus; label: string; hint: string }[] = [
  { id: 'science', label: '🔬 Científico / Paper', hint: 'Evidencia con la variable medible y su regla de sala' },
  { id: 'viral', label: '⚡ Viral / Contrarian', hint: 'Una afirmación que choca con el sentido común, justificada' },
  { id: 'quote', label: '💬 Cita de Atleta/Filósofo', hint: 'Frase real y documentada traducida a una regla de sala' },
]

const FORMATS: { id: StudioFormat; label: string; cta: string }[] = [
  { id: 'single', label: '1 Placa', cta: 'GENERAR PLACA' },
  { id: 'carousel', label: 'Carrusel 5 Placas', cta: 'GENERAR CARRUSEL' },
  { id: 'stories', label: 'Historias 9:16', cta: 'GENERAR HISTORIAS' },
]

/** Disciplina del estudio → pilar del generador + sección temática (modelos estructurales). */
const DISCIPLINES: { id: StudioDiscipline; label: string; discipline: Discipline; section: SectionId | 'auto' }[] = [
  { id: 'fuerza', label: 'Fuerza / Hipertrofia', discipline: 'sports', section: 'auto' },
  { id: 'recomp', label: 'Recomposición', discipline: 'general', section: 'nutricion' },
  { id: 'crossfit', label: 'CrossFit / Hyrox', discipline: 'crossfit', section: 'auto' },
  { id: 'deportes', label: 'Deportes', discipline: 'sports', section: 'deportes' },
]

/** Disparadores rápidos: completan la caja con un pedido real y el enfoque que le corresponde. */
const QUICK: { label: string; topic: string; focus: StudioFocus }[] = [
  { label: 'Mito de gimnasio', topic: 'Mito de gimnasio: sudar más quema más grasa', focus: 'viral' },
  { label: 'Paper de hipertrofia', topic: 'Paper de hipertrofia: proximidad al fallo y crecimiento muscular', focus: 'science' },
  { label: 'Consejo de rendimiento', topic: 'Consejo de rendimiento: cuánto pausar entre series pesadas', focus: 'viral' },
]

/** Opciones del generador que salen del estudio (puro: lo usan los tests). */
export function studioRequest(topic: string, p: StudioPrefs): { mode: StudioFormat; discipline: Discipline; section: SectionId; editorial: EditorialOptions } {
  const d = DISCIPLINES.find((x) => x.id === p.discipline) ?? DISCIPLINES[0]
  const section = resolveSection(topic, d.section)
  // Cita: con autor real nombrado → plantilla 14. Sin autor y con una frase propia del usuario →
  // Sentencia / Opus (nunca se le atribuye a un atleta). Sin autor y con un tema → la IA elige la figura.
  const intent = p.focus === 'quote' ? detectQuoteIntent(topic) : null
  const maxim = p.focus === 'quote' && !intent?.author && isOwnMaxim(topic)
  const quote = p.focus === 'quote' && !maxim ? (intent ?? { author: '', reason: 'explicit' as const }) : null
  return {
    mode: p.format,
    discipline: d.discipline,
    section,
    // Carrusel de 5 placas: secuencia de plantillas variada (portada, contraste, visual, datos, cierre).
    editorial: { inputMode: 'concept', goal: 'auto', tone: p.focus === 'science' ? 'academic' : 'viral', quote, maxim, section, structured: p.format === 'carousel' && !quote && !maxim },
  }
}

export interface StudioResultMeta {
  topic: string
  discipline: Discipline
  kit: BrandKit
  usePhotos: boolean
}

interface Props {
  /** Set generado: App lo aplica (estética elegida, fotos del banco) y pasa a ✏️ Editar lienzo */
  onResult: (r: GenerationResult, meta: StudioResultMeta) => void
  /** Cantidad de fotos del banco (para el switch) */
  photoCount: number
}

const step = 'font-mono text-[10px] font-semibold tracking-[0.16em] text-cyan uppercase'
const pick = (on: boolean) =>
  `rounded-lg border px-2 py-2 text-left font-mono text-[10px] font-semibold tracking-[0.04em] transition ${on ? 'border-fire/70 bg-fire/10 text-fire' : 'border-line text-steel hover:border-cyan/40 hover:text-white'}`

/**
 * [ ✨ GENERAR CON IA ]: configurador paso a paso (tema → enfoque y estética → formato y disciplina →
 * evidencia y fotos → generar). Al terminar, App cambia solo a ✏️ Editar lienzo con el set listo.
 */
export function AiStudio({ onResult, photoCount }: Props) {
  const [stored, setSettings] = usePersistentState<AiSettings>('jp-tactical-canvas:ai', DEFAULT_AI_SETTINGS)
  const settings: AiSettings = { ...stored, keys: { ...DEFAULT_AI_SETTINGS.keys, ...stored.keys }, models: { ...DEFAULT_AI_SETTINGS.models, ...stored.models } }
  const hasKey = Boolean(settings.keys[settings.provider])
  const [prefs, setPrefs] = usePersistentState<StudioPrefs>('jp-tactical-canvas:ai-studio', DEFAULT_STUDIO)
  const [lib, setLib] = usePersistentState<PaperLibrary>(PAPERS_KEY, EMPTY_PAPERS)
  const [topic, setTopic] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(false)
  // Sin API Key: el modal se abre con un aviso claro (nunca un error genérico).
  const [keyNotice, setKeyNotice] = useState('')
  const [importOpen, setImportOpen] = useState(false)
  const [offlineN, setOfflineN] = useState(0)
  const abort = useRef<AbortController | null>(null)
  const set = (patch: Partial<StudioPrefs>) => setPrefs((p) => ({ ...p, ...patch }))
  const kit = BUILT_IN_KITS.find((k) => k.id === prefs.kit) ?? BUILT_IN_KITS[0]
  const req = studioRequest(topic, prefs)
  const fmt = FORMATS.find((f) => f.id === prefs.format) ?? FORMATS[1]
  const meta = (): StudioResultMeta => ({ topic: topic.trim(), discipline: req.discipline, kit, usePhotos: prefs.usePhotos })
  const withQuote = (r: GenerationResult) => (req.editorial.quote ? { ...r, slides: enforceQuote(r.slides, req.editorial.quote) } : r)

  /** «Citar sólo de mi Biblioteca»: se escribe al instante (el generador lo lee al momento de pedir). */
  const setExclusive = (exclusive: boolean) => {
    const next = { ...loadPaperLibrary(), exclusive }
    setLib(next)
    try {
      localStorage.setItem(PAPERS_KEY, JSON.stringify(next))
    } catch {
      /* sin almacenamiento */
    }
  }

  const generate = async () => {
    if (busy) {
      abort.current?.abort()
      return
    }
    if (!topic.trim()) return setError('Escribí sobre qué querés crear.')
    if (!hasKey) {
      setError('Falta tu API Key: cargala (🔑) o probá «Generar sin API».')
      setKeyNotice('🔑 Para generar con IA necesitás tu API Key de OpenAI, Anthropic o Gemini. Pegala acá: se guarda sólo en este navegador. ¿Sin key? Cerrá y usá «⚡ Generar sin API».')
      setModal(true)
      return
    }
    setBusy(true)
    setError('')
    setStatus(`[ GENERANDO · ${fmt.label.toUpperCase()} · ${sectionLabel(req.section).toUpperCase()} ]`)
    abort.current = new AbortController()
    try {
      const result = await generateContent(
        settings,
        topic,
        req.mode,
        req.discipline,
        abort.current.signal,
        setStatus,
        (model, detected) => setSettings((s) => ({ ...s, models: { ...DEFAULT_AI_SETTINGS.models, ...s.models, gemini: model }, geminiModels: detected, geminiCheckedAt: Date.now() })),
        req.editorial,
      )
      setStatus(null)
      onResult(withQuote(result), meta())
    } catch (err) {
      setStatus(null)
      if (err instanceof DOMException && err.name === 'AbortError') return
      setError(err instanceof RateLimitError ? `Cuota de la API alcanzada (${err.message}). Esperá un momento, cambiá de key o usá «Generar sin API».` : err instanceof Error ? err.message : 'No se pudo generar.')
    } finally {
      setBusy(false)
    }
  }

  const offline = () => {
    if (!topic.trim()) return setError('Escribí sobre qué querés crear.')
    setError('')
    const r = generateOffline(topic, req.mode, req.discipline, req.editorial, loadPaperLibrary().papers, offlineN)
    setOfflineN((n) => n + 1)
    onResult(withQuote(r), meta())
  }

  return (
    <div className="space-y-4 px-4 py-4" data-testid="ai-studio">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-mono text-[12px] font-bold tracking-[0.18em] text-white">[ ✨ GENERAR CON IA ]</h2>
        <button
          type="button"
          onClick={() => (setKeyNotice(''), setModal(true))}
          className={`rounded-md border px-2 py-1 font-mono text-[9px] tracking-wider transition ${hasKey ? 'border-line text-steel hover:text-white' : 'border-gold/60 text-gold'}`}
          title="Proveedor y API Key"
        >
          🔑 {hasKey ? `${settings.provider.toUpperCase()} ✓` : 'CONFIGURAR API KEY'}
        </button>
      </div>

      {/* 1 · Tema */}
      <section className="space-y-2">
        <p className={step}>1 · ¿Sobre qué querés crear hoy?</p>
        <textarea
          aria-label="¿Sobre qué querés crear hoy?"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void generate()
          }}
          rows={4}
          placeholder="Ej: por qué el cardio en ayunas no quema más grasa"
          className="tc-input resize-y text-[15px] leading-relaxed"
        />
        <div className="flex flex-wrap gap-1.5">
          {QUICK.map((q) => (
            <button key={q.label} type="button" onClick={() => (setTopic(q.topic), set({ focus: q.focus }))} className="rounded-full border border-cyan/40 px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-cyan transition hover:bg-cyan/10">
              {q.label}
            </button>
          ))}
        </div>
      </section>

      {/* 2 · Enfoque y estética */}
      <section className="space-y-2">
        <p className={step}>2 · Enfoque y estilo</p>
        <div role="group" aria-label="Enfoque" className="grid grid-cols-3 gap-1.5">
          {FOCUS.map((f) => (
            <button key={f.id} type="button" title={f.hint} aria-pressed={prefs.focus === f.id} onClick={() => set({ focus: f.id })} className={pick(prefs.focus === f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Estética de marca" className="grid grid-cols-2 gap-1.5">
          {BUILT_IN_KITS.map((k) => {
            const on = k.id === kit.id
            return (
              <button key={k.id} type="button" data-kit={k.id} aria-pressed={on} onClick={() => set({ kit: k.id })} className={`overflow-hidden rounded-lg border text-left transition ${on ? 'border-fire ring-1 ring-fire/60' : 'border-line hover:border-cyan/40'}`}>
                <span className="relative block h-14 px-2.5 py-2" style={{ background: k.swatch.bg }}>
                  <span className="block font-display text-[11px] leading-none font-bold" style={{ color: k.swatch.fg }}>
                    TITULAR
                  </span>
                  <span className="block font-display text-[11px] leading-tight font-bold" style={{ color: k.swatch.accent }}>
                    REMATE.
                  </span>
                  <span className="absolute bottom-2 left-2.5 h-0.5 w-6" style={{ background: k.swatch.accent }} />
                </span>
                <span className={`block px-2 py-1 font-mono text-[9px] font-semibold tracking-[0.08em] ${on ? 'text-fire' : 'text-steel'}`}>{k.name.toUpperCase()}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 3 · Formato y disciplina */}
      <section className="space-y-2">
        <p className={step}>3 · Formato y disciplina</p>
        <div role="group" aria-label="Formato" className="grid grid-cols-3 gap-1.5">
          {FORMATS.map((f) => (
            <button key={f.id} type="button" aria-pressed={prefs.format === f.id} onClick={() => set({ format: f.id })} className={pick(prefs.format === f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Disciplina" className="grid grid-cols-2 gap-1.5">
          {DISCIPLINES.map((d) => (
            <button key={d.id} type="button" aria-pressed={prefs.discipline === d.id} onClick={() => set({ discipline: d.id })} className={pick(prefs.discipline === d.id)}>
              {d.label}
            </button>
          ))}
        </div>
        {prefs.focus === 'quote' && topic.trim() && (
          <p className="font-mono text-[9px] leading-relaxed text-gold" data-testid="quote-mode">
            {req.editorial.quote?.author
              ? `💬 Cita de ${req.editorial.quote.author}: textual, con fuente y logro real.`
              : req.editorial.maxim
                ? '✍️ Frase propia: va como Sentencia firmada por Coach JP (no se le atribuye a ningún atleta).'
                : '💬 La IA elige una cita real de una figura sobre ese tema (con autor y fuente).'}
          </p>
        )}
        <p className="font-mono text-[9px] text-steel/70">Modelos de la sección: {sectionLabel(req.section)} · la IA propone esquemas y stickers por placa.</p>
      </section>

      {/* 4 · Evidencia y fotos */}
      <section className="space-y-1">
        <p className={step}>4 · Evidencia y fotos</p>
        <Toggle label={`Usar fotos de mi Banco (${photoCount})`} checked={prefs.usePhotos} onChange={(usePhotos) => set({ usePhotos })} />
        <Toggle label={`Citar solo de mi Biblioteca de Papers (${lib.papers.length})`} checked={lib.exclusive} onChange={setExclusive} />
        {lib.exclusive && !lib.papers.length && <p className="font-mono text-[9px] text-gold">Tu biblioteca está vacía: sumá papers en Contenido › Fuente científica.</p>}
      </section>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => void generate()}
          aria-busy={busy}
          className={`w-full rounded-xl py-3.5 font-mono text-[13px] font-bold tracking-[0.14em] transition ${busy ? 'bg-fire/70 text-carbon' : 'bg-fire text-carbon hover:brightness-110'}`}
        >
          {busy ? '[ GENERANDO… · CANCELAR ]' : `[ ✨ ${fmt.cta} ]`}
        </button>
        {status && <p className="animate-pulse font-mono text-[10px] text-gold">{status}</p>}
        {error && <p className="font-mono text-[10px] leading-relaxed text-fire">{error}</p>}
        <div className="grid grid-cols-2 gap-1.5">
          <button type="button" onClick={offline} className="rounded-lg border border-line px-2 py-2 font-mono text-[10px] tracking-[0.06em] text-steel transition hover:border-cyan/40 hover:text-white">
            ⚡ Generar sin API (Offline)
          </button>
          <button type="button" aria-expanded={importOpen} onClick={() => setImportOpen((v) => !v)} className={`rounded-lg border px-2 py-2 font-mono text-[10px] tracking-[0.06em] transition ${importOpen ? 'border-gold/60 text-gold' : 'border-line text-steel hover:border-gold/40 hover:text-white'}`}>
            📋 Pegar Guión de Gemini
          </button>
        </div>
        {importOpen && <ScriptImporter onImport={(r, t) => onResult(r, { topic: t, discipline: req.discipline, kit, usePhotos: prefs.usePhotos })} />}
      </div>

      {modal && (
        <AiSettingsModal
          notice={keyNotice || undefined}
          settings={settings}
          onSave={(s) => {
            setSettings(s)
            setModal(false)
            setError('')
          }}
          onClose={() => setModal(false)}
        />
      )}
    </div>
  )
}
