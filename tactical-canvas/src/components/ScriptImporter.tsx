import { useState } from 'react'
import { importScript } from '../lib/scriptImport'
import { geminiPromptFor } from '../lib/ai/models'
import { SECTIONS, sectionLabel, type SectionId } from '../lib/sections'
import type { GenerationResult } from '../lib/ai/parser'
import { copyText } from '../lib/clipboard'

const TEMPLATE_NAME: Record<string, string> = { statement: 'Sentencia', myth: 'Mito', metric: 'Métrica', checklist: 'Checklist', quote: 'Cita', bookmark: 'Guardado', compare: 'A/B' }

const EXAMPLE = `PLACA 1
TAG: HIPERTROFIA · ESFUERZO
TITULO: Más fallo no es más músculo.
BAJADA: Cortá la serie a 1-2 reps del fallo.
---
PLANTILLA: mito
TITULO: EL ARDOR NO
REMATE: MIDE EL ESTÍMULO.
MITO: Si no terminás al fallo, no creciste.
VERDAD: Cortar a 1-2 reps del fallo da un estímulo parecido con menos fatiga.
---
TITULO: GUARDÁ ESTO
- RIR 1-2 en cada serie efectiva.
- Pausa 2-3 min en los básicos.
CTA: Guardalo y compartilo`

/**
 * [ 📋 PEGAR GUIÓN / JSON DE GEMINI ]: texto externo → carrusel en 0 ms, sin API. Muestra en vivo qué
 * va a armar (placas y plantillas) y copia el prompt exacto para pedírselo a Gemini o ChatGPT.
 */
export function ScriptImporter({ onImport }: { onImport: (r: GenerationResult, topic: string) => void }) {
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  // Sección del prompt: sus carruseles modelo le muestran a Gemini qué esquema y sticker usar por placa.
  const [section, setSection] = useState<SectionId>('fitness')
  const parsed = text.trim() ? importScript(text) : null
  const topic = parsed?.ok ? `${parsed.result.slides[0]?.headlineA ?? ''} ${parsed.result.slides[0]?.headlineB ?? ''}`.trim() : ''

  return (
    <div className="space-y-2" data-testid="script-importer">
      <p className="font-mono text-[9px] leading-relaxed text-steel/80">
        Pegá el guion separado por «---» o «PLACA 1:» (claves TITULO, REMATE, BAJADA, CITA, DATOS, PLANTILLA…) o el JSON que te devuelve Gemini / ChatGPT. Se arma al instante, sin gastar API.
      </p>
      <div className="flex gap-1.5">
        <select aria-label="Sección del prompt" value={section} onChange={(e) => setSection(e.target.value as SectionId)} title="Los carruseles modelo de esta sección viajan en el prompt (esquemas, gráficos y stickers por placa)" className="tc-input w-36 shrink-0 py-1 text-[11px]">
          {SECTIONS.map((x) => (
            <option key={x.id} value={x.id}>
              {x.icon} {x.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={async () => setNote((await copyText(geminiPromptFor(section))) ? `✓ Prompt copiado con los modelos de ${sectionLabel(section)}: pegalo en Gemini / ChatGPT, agregá el tema al final y pegá acá la respuesta.` : 'No se pudo copiar: seleccioná el prompt a mano.')}
          className="min-w-0 flex-1 rounded-md border border-gold/50 bg-gold/5 px-2 py-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-gold transition hover:bg-gold/15"
        >
          [ 📄 COPIAR PROMPT PARA GEMINI ]
        </button>
      </div>
      <textarea
        aria-label="Guion o JSON"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        placeholder={EXAMPLE}
        className="tc-input tc-scroll resize-y font-mono text-[11px] leading-relaxed"
      />
      {parsed && !parsed.ok && <p className="font-mono text-[10px] leading-relaxed text-fire">{parsed.error}</p>}
      {parsed?.ok && (
        <p className="font-mono text-[10px] leading-relaxed text-cyan" data-testid="script-preview">
          ▸ {parsed.format === 'json' ? 'JSON' : 'GUION'} · {parsed.result.slides.length} {parsed.result.slides.length === 1 ? 'PLACA' : 'PLACAS'} · {parsed.result.slides.map((s) => TEMPLATE_NAME[s.template ?? 'statement'] ?? s.template).join(' → ')}{(() => {
            const sch = parsed.result.slides.filter((s) => s.schematic).length
            const st = parsed.result.slides.filter((s) => (s.tacticalStickers ?? []).length).length
            return sch || st ? ` · ${sch} ESQUEMA${sch === 1 ? '' : 'S'} · ${st} STICKER${st === 1 ? '' : 'S'}` : ''
          })()}
          {parsed.result.caption ? ' · CON CAPTION' : ''}
        </p>
      )}
      <button
        type="button"
        disabled={!parsed?.ok}
        onClick={() => {
          if (!parsed?.ok) return
          onImport(parsed.result, topic)
          setText('')
          setNote('')
        }}
        className="w-full rounded-lg bg-cyan py-2 font-mono text-[11px] font-bold tracking-[0.12em] text-carbon transition hover:brightness-110 disabled:opacity-40"
      >
        [ ⚡ CREAR CARRUSEL ]
      </button>
      {note && <p className="font-mono text-[9px] leading-relaxed text-steel">{note}</p>}
    </div>
  )
}
