import { useState } from 'react'
import { formatInstagramCaption } from '../lib/captionFormat'
import type { CanvasState } from '../types'
import { copyText } from '../lib/clipboard'

interface Props {
  caption: string
  onChange: (c: string) => void
  /** Placas del set: tema y disciplina para los hashtags */
  slides: CanvasState[]
  /** Caption armado con los textos de las placas cuando no hay uno de la IA */
  fallback: string
}

/**
 * Caption de Instagram: se edita en crudo y se copia FORMATEADO (gancho en mayúsculas, viñetas
 * «▸», CTA de cierre y 6-8 hashtags tácticos según el tema).
 */
export function CaptionBar({ caption, onChange, slides, fallback }: Props) {
  const [copied, setCopied] = useState(false)
  const [open, setOpen] = useState(false)
  const source = caption.trim() ? caption : fallback
  if (!source.trim()) return null
  const formatted = formatInstagramCaption(source, slides)

  return (
    <div className="w-full">
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          onClick={async () => {
            if (await copyText(formatted)) {
              setCopied(true)
              window.setTimeout(() => setCopied(false), 2000)
            }
          }}
          className={`flex w-full items-center justify-center gap-1.5 rounded-lg border px-2 py-2 font-mono text-[10px] font-semibold tracking-[0.06em] whitespace-nowrap transition ${
            copied ? 'border-cyan bg-cyan text-carbon' : 'border-cyan/50 bg-cyan/5 text-cyan hover:bg-cyan/10'
          }`}
        >
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            {copied ? <path d="m5 12 5 5L20 7" /> : <path d="M9 9h10v12H9zM5 15V3h10" />}
          </svg>
          <span className="whitespace-nowrap">{copied ? '¡COPIADO CON HASHTAGS!' : '[ 📋 COPIAR CAPTION + #HASHTAGS ]'}</span>
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="self-start rounded-md border border-line px-2.5 py-1 font-mono text-[10px] tracking-wide whitespace-nowrap text-steel transition hover:text-white"
        >
          {open ? 'Ocultar ▴' : `Ver / Editar (${formatted.length} car.)`}
        </button>
      </div>
      {open && (
        <div className="mt-2 grid gap-2">
          <label className="block">
            <span className="mb-1 block font-mono text-[9px] tracking-[0.14em] text-steel/70 uppercase">Texto (editable)</span>
            <textarea aria-label="Caption editable" className="tc-input tc-scroll max-h-72 resize-y text-[13px] leading-relaxed" rows={8} value={source} onChange={(e) => onChange(e.target.value)} />
          </label>
          <div>
            <span className="mb-1 block font-mono text-[9px] tracking-[0.14em] text-cyan/80 uppercase">Así se copia</span>
            <pre data-part="caption-preview" className="tc-scroll max-h-56 overflow-y-auto rounded-lg border border-line bg-surface-2/60 p-2.5 font-sans text-[12px] leading-relaxed whitespace-pre-wrap text-steel">{formatted}</pre>
          </div>
        </div>
      )}
    </div>
  )
}
