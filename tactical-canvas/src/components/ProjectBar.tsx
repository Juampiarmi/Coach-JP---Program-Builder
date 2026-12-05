import { useState } from 'react'
import { SECTIONS, type SectionId } from '../lib/sections'

interface Props {
  /** Nombre del proyecto abierto (null = el set no está en la biblioteca) */
  projectName: string | null
  /** Día del Plan Semanal abierto (se guarda en el plan, no en la biblioteca) */
  packDayLabel: string | null
  count: number
  /** El set en pantalla es el de ejemplo, sin cambios: no hay nada pendiente de guardar */
  pristine?: boolean
  onOpenLibrary: () => void
  onSave: () => void
  /** Renombrar el proyecto abierto (título editable en la barra) */
  onRename?: (name: string) => void
  /** Carrusel del catálogo abierto sin editar (todavía no es un proyecto propio) */
  catalogName?: string | null
  onSaveCatalog?: () => void
  /** Sección temática del proyecto abierto */
  section?: SectionId | null
  onSection?: (s: SectionId | null) => void
  compact?: boolean
}

/** Estado del set en pantalla + acceso a la biblioteca: «📁 PROYECTOS · Rugby pretemporada ✓». */
export function ProjectBar({ projectName, packDayLabel, count, pristine = false, onOpenLibrary, onSave, onRename, catalogName = null, onSaveCatalog, section = null, onSection, compact = false }: Props) {
  const [editing, setEditing] = useState<string | null>(null)
  const commit = () => {
    if (editing !== null && editing.trim() && editing.trim() !== projectName) onRename?.(editing.trim())
    setEditing(null)
  }
  return (
    <div className="flex min-w-0 shrink items-center gap-1.5">
      <button
        type="button"
        onClick={onOpenLibrary}
        title="Biblioteca de proyectos guardados"
        className="flex shrink-0 items-center gap-1.5 rounded-md border border-line px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] text-steel transition hover:border-cyan/50 hover:text-cyan"
      >
        📁 {compact ? '' : <span className="hidden min-[1400px]:inline">PROYECTOS</span>}
        {count > 0 && <span className="rounded bg-surface-2 px-1 text-[9px] text-steel/80">{count}</span>}
      </button>
      {projectName && editing !== null ? (
        <input
          autoFocus
          aria-label="Título del proyecto"
          value={editing}
          onChange={(e) => setEditing(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit()
            if (e.key === 'Escape') setEditing(null)
          }}
          className="tc-input w-[200px] py-1 text-[12px]"
        />
      ) : projectName ? (
        <button
          type="button"
          onClick={() => onRename && setEditing(projectName)}
          className="flex min-w-0 shrink items-center gap-1 rounded px-1 font-mono text-[10px] tracking-wide text-steel hover:bg-white/5"
          title={`Proyecto «${projectName}»: cada cambio se guarda solo${onRename ? ' · clic para renombrar' : ''}`}
        >
          <span className="min-w-0 max-w-[220px] truncate text-white">{projectName}</span>
          <span className="shrink-0 text-cyan">✓</span>
          {onRename && <span className="shrink-0 text-steel/50">✎</span>}
        </button>
      ) : null}
      {projectName && editing === null && onSection && (
        <select
          aria-label="Sección del proyecto"
          title="Sección temática del proyecto"
          value={section ?? ''}
          onChange={(e) => onSection((e.target.value || null) as SectionId | null)}
          className="hidden max-w-[120px] shrink-0 rounded-md border border-line bg-surface-2 px-1 py-1 font-mono text-[9px] tracking-wider text-steel min-[1400px]:block"
        >
          <option value="">Sin sección</option>
          {SECTIONS.map((x) => (
            <option key={x.id} value={x.id}>
              {x.icon} {x.label}
            </option>
          ))}
        </select>
      )}
      {projectName ? null : catalogName ? (
        <span className="flex min-w-0 shrink items-center gap-1.5">
          <span className="hidden min-w-0 max-w-[180px] truncate font-mono text-[10px] tracking-wide text-gold 2xl:inline" title={`Catálogo Coach JP: «${catalogName}». Con tu primera edición se guarda en Mis proyectos (el original no cambia).`}>
            📚 {catalogName}
          </span>
          <button
            type="button"
            onClick={onSaveCatalog}
            aria-label="💾 GUARDAR EN MIS PROYECTOS"
            title={`Catálogo Coach JP: «${catalogName}». Guardalo como proyecto propio (con tu primera edición se guarda solo; el original no cambia).`}
            className="shrink-0 rounded-md border border-gold/50 px-2 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-gold transition hover:bg-gold/10"
          >
            💾 GUARDAR{!compact && <span className="hidden 2xl:inline"> EN MIS PROYECTOS</span>}
          </button>
        </span>
      ) : packDayLabel ? (
        <span className="hidden font-mono text-[10px] tracking-wide text-steel/80 sm:inline" title="Este set se guarda en el Plan Semanal">
          📅 {packDayLabel}
        </span>
      ) : pristine ? null : (
        <button
          type="button"
          onClick={onSave}
          title="El set actual no está en la biblioteca: guardalo con nombre"
          className="shrink-0 rounded-md border border-gold/50 px-2 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] text-gold transition hover:bg-gold/10"
        >
          ● SIN GUARDAR
        </button>
      )}
    </div>
  )
}
