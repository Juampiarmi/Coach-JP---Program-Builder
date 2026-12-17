import { useState } from 'react'
import type { CanvasState } from '../../types'
import {
  MAX_STICKERS,
  normalizeSchematic,
  SCHEMATIC_GROUP_LABEL,
  SCHEMATIC_ICONS,
  SCHEMATIC_ITEMS,
  SCHEMATIC_KINDS,
  SCHEMATIC_VALUES,
  schematicDefaults,
  STICKER_CATALOG,
  STICKER_COLORS,
  STICKER_GROUP_LABEL,
  STICKER_POSITIONS,
  stickerHex,
  stickerLabel,
  type Schematic,
  type SchematicGroup,
  type SchematicIcon,
  type SchematicKind,
  type StickerColor,
  type StickerGroup,
  type StickerPos,
  type TacticalSticker,
  type TacticalStickerKind,
} from '../../lib/visuals'
import { rendersSchematic, rendersStickers } from '../../lib/retentionDoctor'

interface Props {
  state: CanvasState
  update: (patch: Partial<CanvasState>) => void
}

const chip = (on: boolean) =>
  `rounded-md border px-2 py-1.5 text-left font-mono text-[9px] font-semibold tracking-[0.06em] transition ${on ? 'border-cyan/70 bg-cyan/10 text-cyan' : 'border-line text-steel hover:border-cyan/40 hover:text-white'}`
const mini = 'rounded border border-line px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-steel transition hover:text-white disabled:opacity-30'

/**
 * [ 📐 ESQUEMA / GRÁFICO ]: elegir el tipo de esquema vectorial de la placa y editar sus rótulos y
 * valores (barras, curvas, pirámide, balanza, espectro RIR, palancas, flujo o íconos técnicos).
 */
export function SchematicEditor({ state, update }: Props) {
  const s = state.schematic ? normalizeSchematic(state.schematic) : null
  const set = (patch: Partial<Schematic>) => s && update({ schematic: { ...s, ...patch } })
  const setItem = (i: number, patch: Partial<Schematic['items'][number]>) => s && set({ items: s.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) })
  if (!rendersSchematic(state.template)) {
    return <p className="font-mono text-[10px] text-steel/70">Esta plantilla es de póster o cita: no lleva esquema. Probá Sentencia, Métrica, A/B, Gráfico, Diagrama o Pirámide.</p>
  }
  const groups = Object.keys(SCHEMATIC_GROUP_LABEL) as SchematicGroup[]
  return (
    <div className="space-y-2.5 outline-none" data-testid="schematic-editor" data-field="schematic" tabIndex={-1}>
      <div className="space-y-1.5">
        {groups.map((g) => (
          <div key={g}>
            <p className="mb-1 font-mono text-[9px] tracking-[0.14em] text-steel/70 uppercase">{SCHEMATIC_GROUP_LABEL[g]}</p>
            <div className="grid grid-cols-2 gap-1">
              {SCHEMATIC_KINDS.filter((k) => k.group === g).map((k) => (
                <button
                  key={k.id}
                  type="button"
                  title={k.hint}
                  data-schematic-kind={k.id}
                  aria-pressed={s?.kind === k.id}
                  onClick={() => update({ schematic: s?.kind === k.id ? s : schematicDefaults(k.id, s?.accent ?? 'orange') })}
                  className={chip(s?.kind === k.id)}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {s && (
        <div className="space-y-2 rounded-lg border border-line bg-surface-2/50 p-2.5">
          <div className="flex items-center gap-1.5">
            <span className="min-w-0 flex-1 truncate font-mono text-[10px] font-semibold tracking-[0.1em] text-cyan uppercase">{SCHEMATIC_KINDS.find((k) => k.id === s.kind)?.label}</span>
            {(['orange', 'cyan'] as const).map((a) => (
              <button key={a} type="button" aria-pressed={s.accent === a} onClick={() => set({ accent: a })} className={`${mini} ${s.accent === a ? 'border-white/60 text-white' : ''}`}>
                <span className="mr-1 inline-block size-2" style={{ background: a === 'orange' ? '#F97316' : '#38BDF8' }} />
                {a === 'orange' ? 'NARANJA' : 'CIAN'}
              </button>
            ))}
            <button type="button" onClick={() => update({ schematic: null })} className={`${mini} hover:border-fire/60 hover:text-fire`}>
              QUITAR
            </button>
          </div>
          <div className="grid grid-cols-[1fr_88px] gap-1.5">
            <input className="tc-input py-1 text-[12px] uppercase" aria-label="Rótulo del esquema" placeholder="Rótulo (opcional)" value={s.title} onChange={(e) => set({ title: e.target.value.toUpperCase() })} />
            <input className="tc-input py-1 text-[12px]" aria-label="Unidad" placeholder="Unidad" value={s.unit ?? ''} onChange={(e) => set({ unit: e.target.value })} disabled={!SCHEMATIC_VALUES.includes(s.kind)} />
          </div>
          <ul className="space-y-1">
            {s.items.map((it, i) => (
              <li key={i} className="flex items-center gap-1">
                <input className="tc-input min-w-0 flex-1 py-1 text-[12px] uppercase" aria-label={`Etiqueta ${i + 1}`} value={it.label} onChange={(e) => setItem(i, { label: e.target.value.toUpperCase() })} />
                {SCHEMATIC_VALUES.includes(s.kind) && (
                  <input
                    className="tc-input w-20 py-1 text-[12px] tabular-nums"
                    inputMode="decimal"
                    aria-label={`Valor ${i + 1}`}
                    value={it.value ?? ''}
                    onChange={(e) => {
                      const v = Number(e.target.value.replace(',', '.'))
                      setItem(i, { value: e.target.value.trim() && Number.isFinite(v) ? v : undefined })
                    }}
                  />
                )}
                {s.kind === 'icons' && (
                  <select className="tc-input w-28 py-1 text-[11px]" aria-label={`Ícono ${i + 1}`} value={it.icon ?? 'barbell'} onChange={(e) => setItem(i, { icon: e.target.value as SchematicIcon })}>
                    {SCHEMATIC_ICONS.map((ic) => (
                      <option key={ic.id} value={ic.id}>
                        {ic.label}
                      </option>
                    ))}
                  </select>
                )}
                <button type="button" title="Destacar en el color de acento" aria-label={`Destacar ${i + 1}`} aria-pressed={Boolean(it.highlight)} onClick={() => setItem(i, { highlight: !it.highlight })} className={`${mini} ${it.highlight ? 'border-fire/60 text-fire' : ''}`}>
                  ★
                </button>
                <button type="button" aria-label={`Quitar ${i + 1}`} disabled={s.items.length <= SCHEMATIC_ITEMS[s.kind][0]} onClick={() => set({ items: s.items.filter((_, j) => j !== i) })} className={mini}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
          {s.items.length < SCHEMATIC_ITEMS[s.kind][1] && (
            <button type="button" onClick={() => set({ items: [...s.items, { label: 'NUEVO', ...(SCHEMATIC_VALUES.includes(s.kind) ? { value: 0 } : {}), ...(s.kind === 'icons' ? { icon: 'bolt' as const } : {}) }] })} className={mini}>
              + ÍTEM
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** Agrega un sticker a la placa (respeta el tope: si está lleno, reemplaza el último). */
export function addSticker(list: TacticalSticker[] | undefined, sticker: TacticalSticker): TacticalSticker[] {
  const cur = list ?? []
  return cur.length >= MAX_STICKERS ? [...cur.slice(0, MAX_STICKERS - 1), sticker] : [...cur, sticker]
}

/**
 * [ 🏷 STICKERS TÁCTICOS ]: sellos de estado, badges técnicos y direccionales para estampar en la
 * placa activa, con posición rápida y color. El Doctor verifica que no pisen texto.
 */
export function StickerDrawer({ state, update }: Props) {
  const [pos, setPos] = useState<StickerPos>('top-right')
  const [color, setColor] = useState<StickerColor>('orange')
  const list = state.tacticalStickers ?? []
  const setList = (tacticalStickers: TacticalSticker[]) => update({ tacticalStickers })
  if (!rendersStickers(state.template)) return <p className="font-mono text-[10px] text-steel/70">Opus Athletic tiene su composición propia: no lleva stickers.</p>
  const groups = Object.keys(STICKER_GROUP_LABEL) as StickerGroup[]
  return (
    <div className="space-y-2.5 outline-none" data-testid="sticker-drawer" data-field="stickers" tabIndex={-1}>
      <div className="grid grid-cols-2 gap-1.5">
        <label className="block">
          <span className="mb-0.5 block font-mono text-[9px] tracking-[0.12em] text-steel uppercase">Posición</span>
          <select className="tc-input py-1 text-[11px]" aria-label="Posición del sticker" value={pos} onChange={(e) => setPos(e.target.value as StickerPos)}>
            {STICKER_POSITIONS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <div>
          <span className="mb-0.5 block font-mono text-[9px] tracking-[0.12em] text-steel uppercase">Color</span>
          <div className="flex gap-1">
            {STICKER_COLORS.map((c) => (
              <button key={c.id} type="button" title={c.label} aria-label={c.label} aria-pressed={color === c.id} onClick={() => setColor(c.id)} className={`flex-1 rounded border py-1.5 ${color === c.id ? 'border-white/70' : 'border-line'}`}>
                <span className="mx-auto block size-3 rounded-sm" style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </div>
      </div>
      {groups.map((g) => (
        <div key={g}>
          <p className="mb-1 font-mono text-[9px] tracking-[0.14em] text-steel/70 uppercase">{STICKER_GROUP_LABEL[g]}</p>
          <div className="flex flex-wrap gap-1">
            {STICKER_CATALOG.filter((x) => x.group === g).map((x) => (
              <button
                key={x.id}
                type="button"
                data-sticker-option={x.id}
                onClick={() => setList(addSticker(list, { kind: x.id, pos, color }))}
                className="rounded border px-1.5 py-1 font-mono text-[9px] font-semibold tracking-[0.08em] transition hover:bg-white/5"
                style={{ borderColor: `${stickerHex(color)}88`, color: stickerHex(color) }}
              >
                {x.label}
              </button>
            ))}
          </div>
        </div>
      ))}
      {list.length > 0 && (
        <ul className="space-y-1 rounded-lg border border-line bg-surface-2/50 p-2" aria-label="Stickers de esta placa">
          {list.map((x, i) => (
            <li key={i} className="flex items-center gap-1" data-placed-sticker={x.kind}>
              <span className="min-w-0 flex-1 truncate font-mono text-[10px] font-semibold" style={{ color: stickerHex(x.color) }}>
                {stickerLabel(x.kind)}
              </span>
              <select className="tc-input w-32 py-0.5 text-[10px]" aria-label={`Posición de ${stickerLabel(x.kind)}`} value={x.pos} onChange={(e) => setList(list.map((y, j) => (j === i ? { ...y, pos: e.target.value as StickerPos } : y)))}>
                {STICKER_POSITIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <select className="tc-input w-24 py-0.5 text-[10px]" aria-label={`Color de ${stickerLabel(x.kind)}`} value={x.color} onChange={(e) => setList(list.map((y, j) => (j === i ? { ...y, color: e.target.value as StickerColor } : y)))}>
                {STICKER_COLORS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <button type="button" aria-label={`Quitar ${stickerLabel(x.kind)}`} onClick={() => setList(list.filter((_, j) => j !== i))} className={mini}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="font-mono text-[9px] text-steel/60">Máx. {MAX_STICKERS} por placa · el Doctor avisa si alguno pisa texto o sale del margen seguro.</p>
    </div>
  )
}

export type { TacticalStickerKind, SchematicKind }
