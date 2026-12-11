import { useEffect, useRef, useState } from 'react'
import { loadAiSettings, RateLimitError, suggestQuotes, type Discipline, type FamousQuote } from '../../lib/ai'
import type { CanvasState } from '../../types'
import { cleanQuote } from '../canvas/templates/QuoteTemplate'
import { autoEmphasis, detectQuoteIntent } from '../../lib/quoteIntent'
import { quoteToStatement } from '../../lib/quoteFacts'
import { Field, TextArea, TextInput } from './primitives'

interface Props {
  state: CanvasState
  update: (patch: Partial<CanvasState>) => void
  discipline: Discipline
  /** Tema de la secuencia, para precargar la búsqueda */
  topic: string
}

/** Editor de la placa 14 · Cita célebre: frase, autor, rol y buscador de citas reales con fuente. */
export function QuoteEditor({ state, update, discipline, topic }: Props) {
  // Búsqueda precompletada con el autor de la placa (o el tema del set); se puede reescribir.
  const suggested = (state.quoteAuthor ?? '').trim() || topic.trim()
  const [query, setQuery] = useState(suggested)
  const [touched, setTouched] = useState(false)
  useEffect(() => {
    if (!touched) setQuery(suggested)
  }, [suggested, touched])
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [options, setOptions] = useState<FamousQuote[]>([])
  const abort = useRef<AbortController | null>(null)

  const search = async () => {
    if (busy) {
      abort.current?.abort()
      return
    }
    abort.current = new AbortController()
    setBusy(true)
    setNote('')
    try {
      // Si la búsqueda nombra a una figura conocida, las 3 citas son de esa persona.
      const q = query.trim() || topic
      const person = detectQuoteIntent(q)?.author || (q === (state.quoteAuthor ?? '').trim() ? q : '')
      setOptions(await suggestQuotes(loadAiSettings(), { theme: q, person, discipline }, abort.current.signal, (s) => setNote(s ?? '')))
      setNote('')
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setNote(err instanceof RateLimitError ? 'Cuota de la API alcanzada. Esperá un momento.' : err instanceof Error ? err.message : 'No se pudo buscar.')
      }
    } finally {
      setBusy(false)
    }
  }

  const chars = cleanQuote(state.quoteText ?? '').length
  return (
    <div className="space-y-2">
      <Field label="Cita" hint={`${chars} car. · sin comillas, la placa las pone`}>
        <TextArea value={state.quoteText ?? ''} onChange={(quoteText) => update({ quoteText })} rows={3} field="quoteText" />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Nombre">
          <TextInput value={state.quoteAuthor ?? ''} onChange={(quoteAuthor) => update({ quoteAuthor })} placeholder="Nombre real (obligatorio)" field="quoteAuthor" />
        </Field>
        <Field label="Rol / logro">
          <TextInput value={state.quoteRole ?? ''} onChange={(quoteRole) => update({ quoteRole })} placeholder="Logro real (ej: 5× campeón NBA)" />
        </Field>
      </div>
      {!(state.quoteAuthor ?? '').trim() && (
        <div className="flex items-center justify-between gap-2 rounded border border-gold/50 bg-gold/5 px-2 py-1.5 font-mono text-[9px] leading-relaxed text-gold" data-testid="quote-no-author">
          <span>⚠ Sin autor: la Cita célebre es sólo para frases reales de terceros. Si la frase es tuya, va como Sentencia.</span>
          <button type="button" onClick={() => update(quoteToStatement(state))} className="shrink-0 rounded border border-gold/60 px-1.5 py-0.5 font-semibold hover:bg-gold/15">
            PASAR A SENTENCIA
          </button>
        </div>
      )}
      <Field label="Remate en naranja" hint={state.quoteEmphasis ? undefined : `auto: «${autoEmphasis(cleanQuote(state.quoteText ?? ''))}»`}>
        <TextInput value={state.quoteEmphasis ?? ''} onChange={(quoteEmphasis) => update({ quoteEmphasis })} placeholder="palabras finales de la frase" />
      </Field>
      {state.quoteEmphasis && !cleanQuote(state.quoteText ?? '').toLowerCase().includes(state.quoteEmphasis.trim().toLowerCase()) && (
        <p className="font-mono text-[9px] text-gold/80">El remate tiene que ser texto literal de la cita para pintarse.</p>
      )}
      <Field label="Regla Coach JP (va en naranja)" hint="la mentalidad del autor como regla aplicable hoy">
        <TextInput value={state.quoteRule ?? ''} onChange={(quoteRule) => update({ quoteRule })} uppercase placeholder="ANOTÁ LA SERIE QUE FALLASTE: ES DATO" />
      </Field>
      <Field label="Contexto Coach JP (2 renglones)" hint={`${(state.body ?? '').trim().split(/\s+/).filter(Boolean).length} / 18 palabras`}>
        <TextArea value={state.body ?? ''} onChange={(body) => update({ body })} rows={2} />
      </Field>
      <Field label="Fuente (no se dibuja)" hint="para verificar antes de publicar">
        <TextInput value={state.quoteSource ?? ''} onChange={(quoteSource) => update({ quoteSource })} placeholder="Entrevista, libro, discurso · año" />
      </Field>
      {!(state.quoteSource ?? '').trim() && (
        <p className="font-mono text-[9px] leading-relaxed text-gold/80">⚠ Cita sin fuente: verificá que la frase sea real y del autor antes de publicar.</p>
      )}

      <div className="space-y-2 rounded-lg border border-line bg-surface-2/60 p-2.5">
        <p className="font-mono text-[10px] tracking-[0.12em] text-steel uppercase">+ Buscar cita real con IA</p>
        <form
          className="flex items-stretch gap-1.5"
          onSubmit={(e) => {
            e.preventDefault()
            void search()
          }}
        >
          <input
            className="tc-input min-w-0 flex-1 py-1.5 text-[12px]"
            aria-label="Tema o autor de la cita"
            value={query}
            onChange={(e) => {
              setTouched(true)
              setQuery(e.target.value)
            }}
            placeholder="Autor o tema: Messi, fracaso, disciplina…"
          />
          <button
            type="submit"
            aria-busy={busy}
            className={`shrink-0 rounded-lg px-3 font-mono text-[11px] font-bold tracking-[0.06em] whitespace-nowrap transition ${busy ? 'border border-gold/60 bg-gold/10 text-gold' : 'bg-gold text-carbon hover:brightness-110'}`}
          >
            {busy ? '✕ Cancelar' : '🔍 Buscar'}
          </button>
        </form>
        <p className="font-mono text-[9px] text-steel/70">3 citas textuales con fuente y año, y el logro real del autor.</p>
        {note && <p className={`font-mono text-[10px] leading-relaxed ${busy ? 'animate-pulse text-gold/90' : 'text-fire'}`}>{note}</p>}
        {options.map((q, i) => {
          const on = state.quoteText === q.quote && state.quoteAuthor === q.author
          return (
            <button
              key={i}
              type="button"
              onClick={() => update({ quoteText: q.quote, quoteEmphasis: '', quoteAuthor: q.author, quoteRole: q.role, quoteSource: q.original ? `${q.source} · Original: «${q.original}»` : q.source })}
              aria-pressed={on}
              className={`block w-full rounded-lg border px-3 py-2 text-left transition ${on ? 'border-fire/70 bg-fire/10' : 'border-line hover:border-cyan/50'}`}
            >
              <span className="block text-[12px] leading-snug text-white">“{q.quote}”</span>
              <span className="mt-1 block font-mono text-[9px] tracking-[0.12em] text-cyan uppercase">
                — {q.author}
                {q.role ? ` · ${q.role}` : ''}
              </span>
              <span className="mt-0.5 block font-mono text-[9px] leading-relaxed text-steel/70">Fuente: {q.source}</span>
            </button>
          )
        })}
        <p className="font-mono text-[9px] leading-relaxed text-steel/60">
          Muchas «frases famosas» circulan con el autor equivocado: verificá la fuente antes de publicar.
        </p>
      </div>
    </div>
  )
}
