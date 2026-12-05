import { forwardRef } from 'react'
import { LIMITS, SCORE_COLOR, type DoctorFix, type DoctorReport } from '../lib/retentionDoctor'

interface Props {
  report: DoctorReport
  active: number
  open: boolean
  onToggle: () => void
  onSelect: (i: number) => void
  onFix: (fix: DoctorFix) => void
  onFixAll: () => void
}

/** 🩺 Doctor de retención: puntaje en vivo, lectura por placa y hallazgos con su fix de 1 clic. */
export const RetentionDoctor = forwardRef<HTMLDivElement, Props>(function RetentionDoctor({ report, active, open, onToggle, onSelect, onFix, onFixAll }, ref) {
  const { score, stats, findings, totalSeconds } = report
  const color = SCORE_COLOR(score)
  const fixable = findings.filter((f) => f.fix).length
    return (
    <div ref={ref} id="retention-doctor" className="border-b border-line px-4 py-2.5">
      {/* Tira compacta: cada placa con su tiempo de lectura (color = densidad) + puntaje global. */}
      <div className="flex items-center gap-1.5">
        <span className="shrink-0 text-[13px]" title="Doctor de retención" aria-hidden>
          🩺
        </span>
        <div className="flex min-w-0 flex-1 gap-1" role="list" aria-label="Palabras por placa">
          {stats.map((s, i) => {
            const limit = i === 0 && stats.length > 1 ? LIMITS.cover : LIMITS.warn
            const tone = s.words > (i === 0 && stats.length > 1 ? LIMITS.warn : LIMITS.critical) ? 'border-fire text-fire' : s.words > limit ? 'border-gold text-gold' : 'border-cyan/60 text-steel'
            return (
              <button
                key={i}
                type="button"
                role="listitem"
                onClick={() => onSelect(i)}
                title={`Placa ${i + 1}: ${s.words} palabras · ~${s.seconds} s${s.contrast ? ` · contraste ${s.contrast.toFixed(1)}:1` : ''}`}
                className={`flex min-w-0 flex-1 flex-col items-center rounded-sm border-b-2 px-0.5 py-0.5 font-mono leading-tight transition ${tone} ${i === active ? 'bg-white/10' : 'hover:bg-white/5'}`}
              >
                <span className="text-[8px] opacity-70">{String(i + 1).padStart(2, '0')}</span>
                <span className="truncate text-[9px] font-semibold">{s.seconds}s</span>
              </button>
            )
          })}
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          title={`Lectura del set: ${findings.length ? `${findings.length} hallazgo${findings.length > 1 ? 's' : ''}` : 'sin hallazgos'} · ~${totalSeconds} s de lectura`}
          className="flex shrink-0 items-center gap-1 font-mono text-[9px] text-steel"
        >
          <span className="rounded px-1.5 py-0.5 text-[11px] font-bold text-carbon" style={{ background: color }}>
            {score}
          </span>
          {findings.length > 0 && <span className="text-gold">{findings.length}⚠</span>}
          <span aria-hidden>{open ? '▴' : '▾'}</span>
        </button>
      </div>
      {open && (
        <div className="mt-2 space-y-2">
          {findings.length === 0 ? (
            <p className="font-mono text-[10px] text-cyan">✓ Listo para publicar: lectura ágil, cierre con CTA, formatos variados y titulares legibles.</p>
          ) : (
            <ul className="space-y-1.5">
              {findings.map((f) => (
                <li key={f.id} className={`rounded-md border-l-2 bg-surface-2/60 px-2.5 py-2 ${f.severity === 'critical' ? 'border-fire' : 'border-gold'}`}>
                  <button type="button" onClick={() => f.slide !== null && onSelect(f.slide)} className="block w-full text-left">
                    <span className={`block text-[12px] leading-snug font-semibold ${f.severity === 'critical' ? 'text-fire' : 'text-gold'}`}>{f.title}</span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-steel">{f.detail}</span>
                  </button>
                  {f.fix && (
                    <button
                      type="button"
                      onClick={() => onFix(f.fix!)}
                      className="mt-1.5 rounded border border-cyan/50 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-cyan transition hover:bg-cyan/10"
                    >
                      ⚡ FIX · {f.fixLabel}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {fixable > 1 && (
            <button type="button" onClick={onFixAll} className="w-full rounded-md border border-cyan/60 bg-cyan/5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-cyan transition hover:bg-cyan/10">
              [ ⚡ APLICAR LOS {fixable} FIXES ]
            </button>
          )}
        </div>
      )}
    </div>
  )
})
