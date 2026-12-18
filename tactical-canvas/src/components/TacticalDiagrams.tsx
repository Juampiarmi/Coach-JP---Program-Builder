import type { ReactNode } from 'react'
import { FONT_BRAND, FONT_MONO } from '../lib/brand'
import { normalizeSchematic, type Schematic, type SchematicIcon, type SchematicItem } from '../lib/visuals'

/**
 * TACTICAL DIAGRAMS: gráficos, esquemas e ilustraciones vectoriales minimalistas con la estética
 * Coach JP (trazo fino técnico, HUD / blueprint: blanco, gris pizarra y un solo acento). Todo es SVG
 * con viewBox de 1000 de ancho: escala perfecto en la vista previa y en el PNG 2K.
 */

export const DIAGRAM_ACCENT = { orange: '#F97316', cyan: '#38BDF8' } as const
const INK = '#F8FAFC'
const SLATE = '#94A3B8'
const LINE = '#334155'
const FILL = '#1E293B'
const VB_W = 1000
/** Rótulos legibles en el celular (una placa de 1080 se ve a ~390 pt de ancho) */
const TXT = 1.3
/** Trazo técnico (en unidades del viewBox: ~2,3 px en una placa de 1080) */
const STROKE = 2.5

/** Tipos que dibujan su rótulo dentro del esquema (zona útil, flecha de intensidad). */
const SELF_TITLED = ['stimulus-fatigue', 'intensity']

const fmt = (v: number | undefined) => (v === undefined ? '' : Number.isInteger(v) ? v.toLocaleString('es-AR') : v.toLocaleString('es-AR', { maximumFractionDigits: 1 }))

/** Alto del viewBox por tipo (el ancho es siempre 1000). */
export function diagramHeight(s: Schematic): number {
  const t = s.title && !SELF_TITLED.includes(s.kind) ? 56 : 0
  switch (s.kind) {
    case 'bars-h':
      return t + s.items.length * 76 + 8
    case 'bars-v':
      return t + 360
    case 'supercomp':
      return t + 330
    case 'stimulus-fatigue':
      return 330
    case 'pyramid':
      return t + s.items.length * 82 + 6
    case 'balance':
      return t + 300
    case 'intensity':
      return 200
    case 'levers':
      return t + 330
    case 'flow':
      return t + 230
    case 'icons':
      return t + 230
  }
}

function Label({ x, y, children, size = 26, fill = INK, anchor = 'start', weight = 600, mono = false }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; mono?: boolean }) {
  return (
    <text x={x} y={y} fill={fill} fontSize={size * TXT} fontWeight={weight} textAnchor={anchor} fontFamily={mono ? FONT_MONO : FONT_BRAND} letterSpacing={mono ? 1.5 : 1} dominantBaseline="middle">
      {children}
    </text>
  )
}

/** Ícono geométrico técnico centrado en (cx, cy), del tamaño `r` (radio aproximado). */
export function TechIcon({ icon, cx, cy, r, accent }: { icon: SchematicIcon; cx: number; cy: number; r: number; accent: string }) {
  const sw = STROKE * 1.2
  const common = { fill: 'none', stroke: INK, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (icon) {
    case 'barbell':
      return (
        <g {...common}>
          <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} />
          <rect x={cx - r * 0.78} y={cy - r * 0.55} width={r * 0.16} height={r * 1.1} rx={3} stroke={accent} />
          <rect x={cx - r * 0.58} y={cy - r * 0.4} width={r * 0.12} height={r * 0.8} rx={3} />
          <rect x={cx + r * 0.62} y={cy - r * 0.55} width={r * 0.16} height={r * 1.1} rx={3} stroke={accent} />
          <rect x={cx + r * 0.46} y={cy - r * 0.4} width={r * 0.12} height={r * 0.8} rx={3} />
        </g>
      )
    case 'timer':
      return (
        <g {...common}>
          <circle cx={cx} cy={cy + r * 0.1} r={r * 0.78} />
          <line x1={cx} y1={cy - r * 0.68} x2={cx} y2={cy - r * 0.92} />
          <line x1={cx - r * 0.2} y1={cy - r * 0.95} x2={cx + r * 0.2} y2={cy - r * 0.95} />
          <path d={`M ${cx} ${cy + r * 0.1} L ${cx} ${cy - r * 0.42} A ${r * 0.52} ${r * 0.52} 0 0 1 ${cx + r * 0.45} ${cy + r * 0.36} Z`} stroke={accent} fill={accent} fillOpacity={0.18} />
        </g>
      )
    case 'cell':
      return (
        <g {...common}>
          <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.58} />
          <path d={`M ${cx - r * 0.78} ${cy} C ${cx - r * 0.55} ${cy - r * 0.42}, ${cx - r * 0.35} ${cy + r * 0.42}, ${cx - r * 0.12} ${cy} S ${cx + r * 0.32} ${cy - r * 0.42}, ${cx + r * 0.52} ${cy} S ${cx + r * 0.72} ${cy + r * 0.3}, ${cx + r * 0.8} ${cy}`} stroke={accent} />
        </g>
      )
    case 'plate':
      return (
        <g {...common}>
          <circle cx={cx} cy={cy} r={r * 0.9} />
          <circle cx={cx} cy={cy} r={r * 0.62} stroke={SLATE} />
          <line x1={cx} y1={cy - r * 0.62} x2={cx} y2={cy} stroke={accent} />
          <line x1={cx} y1={cy} x2={cx + r * 0.54} y2={cy + r * 0.31} stroke={accent} />
          <line x1={cx} y1={cy} x2={cx - r * 0.54} y2={cy + r * 0.31} stroke={accent} />
        </g>
      )
    case 'heart':
      return (
        <g {...common}>
          <path d={`M ${cx} ${cy + r * 0.8} C ${cx - r * 1.3} ${cy - r * 0.1}, ${cx - r * 0.6} ${cy - r * 1.05}, ${cx} ${cy - r * 0.35} C ${cx + r * 0.6} ${cy - r * 1.05}, ${cx + r * 1.3} ${cy - r * 0.1}, ${cx} ${cy + r * 0.8} Z`} />
          <polyline points={`${cx - r * 0.95},${cy} ${cx - r * 0.35},${cy} ${cx - r * 0.15},${cy - r * 0.35} ${cx + r * 0.1},${cy + r * 0.3} ${cx + r * 0.3},${cy} ${cx + r * 0.95},${cy}`} stroke={accent} />
        </g>
      )
    case 'bolt':
      return (
        <g {...common}>
          <polygon points={`${cx + r * 0.2},${cy - r} ${cx - r * 0.55},${cy + r * 0.12} ${cx - r * 0.02},${cy + r * 0.12} ${cx - r * 0.2},${cy + r} ${cx + r * 0.55},${cy - r * 0.12} ${cx + r * 0.02},${cy - r * 0.12}`} stroke={accent} fill={accent} fillOpacity={0.15} />
        </g>
      )
  }
}

function Body({ s, top, accent }: { s: Schematic; top: number; accent: string }) {
  const items = s.items
  const unit = s.unit ? ` ${s.unit.toUpperCase()}` : ''
  const color = (i: SchematicItem) => (i.highlight ? accent : SLATE)
  switch (s.kind) {
    case 'bars-h': {
      const max = Math.max(1, ...items.map((i) => i.value ?? 0))
      return (
        <g>
          {items.map((it, i) => {
            const y = top + i * 76
            const w = Math.max(6, ((it.value ?? 0) / max) * 520)
            return (
              <g key={i} data-diagram-item>
                <Label x={0} y={y + 30} size={24} fill={it.highlight ? INK : SLATE}>
                  {it.label}
                </Label>
                <rect x={300} y={y + 12} width={520} height={36} fill="none" stroke={LINE} strokeWidth={STROKE} strokeDasharray="4 6" />
                <rect x={300} y={y + 12} width={w} height={36} fill={it.highlight ? accent : FILL} stroke={it.highlight ? accent : SLATE} strokeWidth={STROKE} />
                <Label x={300 + w + 16} y={y + 31} size={26} fill={it.highlight ? accent : INK} mono weight={700}>
                  {fmt(it.value)}
                  {unit}
                </Label>
              </g>
            )
          })}
        </g>
      )
    }
    case 'bars-v': {
      const max = Math.max(1, ...items.map((i) => i.value ?? 0))
      const slot = VB_W / items.length
      const base = top + 300
      return (
        <g>
          <line x1={0} y1={base} x2={VB_W} y2={base} stroke={LINE} strokeWidth={STROKE} />
          {items.map((it, i) => {
            const h = Math.max(6, ((it.value ?? 0) / max) * 230)
            const x = i * slot + slot * 0.22
            const w = slot * 0.56
            return (
              <g key={i} data-diagram-item>
                <rect x={x} y={base - h} width={w} height={h} fill={it.highlight ? accent : FILL} stroke={it.highlight ? accent : SLATE} strokeWidth={STROKE} />
                <Label x={x + w / 2} y={base - h - 22} size={24} anchor="middle" mono weight={700} fill={it.highlight ? accent : INK}>
                  {fmt(it.value)}
                  {unit}
                </Label>
                <Label x={x + w / 2} y={base + 32} size={22} anchor="middle" fill={SLATE}>
                  {it.label}
                </Label>
              </g>
            )
          })}
        </g>
      )
    }
    case 'supercomp': {
      const b = top + 190
      const d = `M 0 ${b} L 140 ${b} C 190 ${b}, 210 ${b + 95}, 300 ${b + 95} C 390 ${b + 95}, 430 ${b}, 500 ${b - 30} C 560 ${b - 70}, 600 ${b - 115}, 680 ${b - 115} C 780 ${b - 115}, 860 ${b - 70}, 1000 ${b - 50}`
      const pts = [140, 300, 500, 680]
      return (
        <g>
          <line x1={0} y1={b} x2={VB_W} y2={b} stroke={LINE} strokeWidth={STROKE} strokeDasharray="6 8" />
          <Label x={VB_W} y={b + 26} size={18} anchor="end" fill={SLATE} mono>
            NIVEL INICIAL
          </Label>
          <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 1.6} />
          <path d={`M 500 ${b - 30} C 560 ${b - 70}, 600 ${b - 115}, 680 ${b - 115} C 780 ${b - 115}, 860 ${b - 70}, 1000 ${b - 50}`} fill="none" stroke={accent} strokeWidth={STROKE * 2.2} />
          {items.slice(0, 4).map((it, i) => {
            const x = pts[i]
            const y = i === 1 ? b + 95 : i === 3 ? b - 115 : i === 2 ? b - 30 : b
            // Rótulos fuera del trazo: el valle abajo, la subida a la derecha y el resto arriba.
            const lx = i === 2 ? x + 26 : x
            const ly = i === 1 ? y + 42 : i === 2 ? y + 34 : y - 36
            return (
              <g key={i} data-diagram-item>
                <circle cx={x} cy={y} r={9} fill={it.highlight || i === 3 ? accent : INK} />
                <Label x={lx} y={ly} size={22} anchor={i === 2 ? 'start' : 'middle'} fill={it.highlight || i === 3 ? accent : SLATE}>
                  {it.label}
                </Label>
              </g>
            )
          })}
        </g>
      )
    }
    case 'stimulus-fatigue': {
      const x0 = 40
      const base = top + 270
      const W = VB_W - x0
      const stim = Array.from({ length: 41 }, (_, k) => {
        const t = k / 40
        return `${x0 + t * W},${base - 220 * (1 - Math.exp(-3.2 * t))}`
      }).join(' ')
      const fat = Array.from({ length: 41 }, (_, k) => {
        const t = k / 40
        return `${x0 + t * W},${base - 230 * Math.pow(t, 2.4)}`
      }).join(' ')
      return (
        <g>
          <rect x={x0 + W * 0.3} y={top} width={W * 0.32} height={base - top} fill={accent} fillOpacity={0.1} stroke={accent} strokeWidth={STROKE} strokeDasharray="5 7" />
          {s.title && (
            <Label x={x0 + W * 0.46} y={top + 26} size={20} anchor="middle" fill={accent} mono weight={700}>
              {s.title}
            </Label>
          )}
          <line x1={x0} y1={base} x2={VB_W} y2={base} stroke={LINE} strokeWidth={STROKE} />
          <line x1={x0} y1={top} x2={x0} y2={base} stroke={LINE} strokeWidth={STROKE} />
          <polyline points={stim} fill="none" stroke={INK} strokeWidth={STROKE * 1.6} />
          <polyline points={fat} fill="none" stroke={SLATE} strokeWidth={STROKE * 1.4} strokeDasharray="10 8" />
          <Label x={VB_W - 8} y={base - 236} size={20} anchor="end" fill={INK} mono>
            ESTÍMULO
          </Label>
          <Label x={VB_W - 8} y={base - 196} size={20} anchor="end" fill={SLATE} mono>
            FATIGA
          </Label>
          {items.map((it, i) => (
            <Label key={i} x={x0 + (W * (i + 0.5)) / items.length} y={base + 30} size={22} anchor="middle" fill={SLATE} mono>
              {it.label}
            </Label>
          ))}
        </g>
      )
    }
    case 'pyramid': {
      const n = items.length
      return (
        <g>
          {items.map((it, i) => {
            const y = top + i * 82
            const half0 = 90 + (i / n) * 380
            const half1 = 90 + ((i + 1) / n) * 380
            const hl = it.highlight || i === 0
            return (
              <g key={i} data-diagram-item>
                <polygon
                  points={`${500 - half0},${y + 4} ${500 + half0},${y + 4} ${500 + half1},${y + 76} ${500 - half1},${y + 76}`}
                  fill={hl ? accent : FILL}
                  fillOpacity={hl ? 0.22 : 1}
                  stroke={hl ? accent : SLATE}
                  strokeWidth={STROKE}
                />
                <Label x={500} y={y + 41} size={24} anchor="middle" fill={hl ? INK : INK}>
                  {it.label}
                </Label>
                <Label x={500 + half1 + 18} y={y + 41} size={18} fill={SLATE} mono>
                  {String(n - i).padStart(2, '0')}
                </Label>
              </g>
            )
          })}
        </g>
      )
    }
    case 'balance': {
      const [a, b] = items
      const diff = (b?.value ?? 0) - (a?.value ?? 0)
      const tilt = Math.max(-1, Math.min(1, diff / Math.max(1, Math.max(a?.value ?? 0, b?.value ?? 0) * 0.3)))
      const cy = top + 120
      const dy = tilt * 46
      return (
        <g>
          <polygon points={`500,${cy} 455,${top + 250} 545,${top + 250}`} fill="none" stroke={SLATE} strokeWidth={STROKE} />
          <line x1={360} y1={top + 250} x2={640} y2={top + 250} stroke={LINE} strokeWidth={STROKE} />
          <line x1={140} y1={cy - dy} x2={860} y2={cy + dy} stroke={INK} strokeWidth={STROKE * 1.6} />
          <circle cx={500} cy={cy} r={8} fill={accent} />
          {[a, b].map((it, i) => {
            if (!it) return null
            const x = i === 0 ? 140 : 860
            const y = i === 0 ? cy - dy : cy + dy
            return (
              <g key={i} data-diagram-item>
                <line x1={x} y1={y} x2={x} y2={y + 40} stroke={SLATE} strokeWidth={STROKE} />
                <rect x={x - 120} y={y + 40} width={240} height={64} fill={color(it) === accent ? accent : FILL} fillOpacity={it.highlight ? 0.2 : 1} stroke={color(it)} strokeWidth={STROKE} />
                <Label x={x} y={y + 72} size={26} anchor="middle" mono weight={700} fill={it.highlight ? accent : INK}>
                  {fmt(it.value)}
                  {unit}
                </Label>
                <Label x={x} y={y - 28} size={22} anchor="middle" fill={SLATE}>
                  {it.label}
                </Label>
              </g>
            )
          })}
        </g>
      )
    }
    case 'intensity': {
      const n = items.length
      const w = VB_W / n
      const y = top + 74
      return (
        <g>
          <Label x={0} y={top + 18} size={20} fill={SLATE} mono weight={700}>
            {s.title}
          </Label>
          <line x1={0} y1={top + 46} x2={VB_W - 24} y2={top + 46} stroke={SLATE} strokeWidth={STROKE} />
          <polyline points={`${VB_W - 40},${top + 34} ${VB_W - 16},${top + 46} ${VB_W - 40},${top + 58}`} fill="none" stroke={SLATE} strokeWidth={STROKE} />
          {items.map((it, i) => (
            <g key={i} data-diagram-item>
              <rect x={i * w + 4} y={y} width={w - 8} height={70} fill={it.highlight ? accent : FILL} fillOpacity={it.highlight ? 0.25 : 0.4 + (i / n) * 0.6} stroke={it.highlight ? accent : SLATE} strokeWidth={STROKE} />
              <Label x={i * w + w / 2} y={y + 36} size={24} anchor="middle" mono weight={700} fill={it.highlight ? INK : SLATE}>
                {it.label}
              </Label>
            </g>
          ))}
          {items.some((i) => i.highlight) && (
            <Label x={((items.findIndex((i) => i.highlight) + items.map((i) => Boolean(i.highlight)).lastIndexOf(true) + 1) / 2) * w} y={y + 104} size={20} anchor="middle" fill={accent} mono weight={700}>
              ▲ ZONA DE TRABAJO
            </Label>
          )}
        </g>
      )
    }
    case 'levers': {
      const jx = 250
      const jy = top + 220
      const ex = 800
      const ey = top + 150
      const [force, arm, load] = items
      return (
        <g>
          <line x1={jx} y1={jy} x2={ex} y2={ey} stroke={INK} strokeWidth={STROKE * 2.2} strokeLinecap="round" />
          <circle cx={jx} cy={jy} r={22} fill="none" stroke={INK} strokeWidth={STROKE} />
          <circle cx={jx} cy={jy} r={5} fill={INK} />
          <polygon points={`${jx},${jy + 22} ${jx - 34},${jy + 80} ${jx + 34},${jy + 80}`} fill="none" stroke={SLATE} strokeWidth={STROKE} />
          {/* Carga */}
          <line x1={ex} y1={ey} x2={ex} y2={ey + 120} stroke={SLATE} strokeWidth={STROKE} />
          <polyline points={`${ex - 14},${ey + 100} ${ex},${ey + 122} ${ex + 14},${ey + 100}`} fill="none" stroke={SLATE} strokeWidth={STROKE} />
          <Label x={ex} y={ey + 152} size={22} anchor="middle" fill={SLATE} mono>
            {load?.label}
          </Label>
          {/* Fuerza muscular (vector en acento) */}
          <line x1={jx + 150} y1={jy - 22} x2={jx + 150} y2={top + 28} stroke={accent} strokeWidth={STROKE * 2} />
          <polyline points={`${jx + 134},${top + 50} ${jx + 150},${top + 26} ${jx + 166},${top + 50}`} fill="none" stroke={accent} strokeWidth={STROKE * 2} />
          <Label x={jx + 172} y={top + 40} size={22} fill={accent} mono weight={700}>
            {force?.label}
          </Label>
          {/* Brazo de momento (cota) */}
          <line x1={jx} y1={jy + 104} x2={ex} y2={jy + 104} stroke={SLATE} strokeWidth={STROKE} strokeDasharray="6 7" />
          <line x1={jx} y1={jy + 92} x2={jx} y2={jy + 116} stroke={SLATE} strokeWidth={STROKE} />
          <line x1={ex} y1={jy + 92} x2={ex} y2={jy + 116} stroke={SLATE} strokeWidth={STROKE} />
          <Label x={(jx + ex) / 2} y={jy + 82} size={20} anchor="middle" fill={INK} mono>
            {arm?.label}
          </Label>
        </g>
      )
    }
    case 'flow': {
      const n = items.length
      const gap = 70
      const w = (VB_W - gap * (n - 1)) / n
      const y = top + 30
      return (
        <g>
          {items.map((it, i) => {
            const x = i * (w + gap)
            const hl = it.highlight || i === n - 1
            return (
              <g key={i} data-diagram-item>
                <rect x={x} y={y} width={w} height={96} fill={hl ? accent : FILL} fillOpacity={hl ? 0.18 : 1} stroke={hl ? accent : SLATE} strokeWidth={STROKE} />
                <Label x={x + 14} y={y + 20} size={16} fill={SLATE} mono>
                  {String(i + 1).padStart(2, '0')}
                </Label>
                <Label x={x + w / 2} y={y + 56} size={n > 3 ? 21 : 24} anchor="middle" fill={INK}>
                  {it.label}
                </Label>
                {i < n - 1 && (
                  <>
                    <line x1={x + w + 10} y1={y + 48} x2={x + w + gap - 12} y2={y + 48} stroke={INK} strokeWidth={STROKE} />
                    <polyline points={`${x + w + gap - 24},${y + 38} ${x + w + gap - 10},${y + 48} ${x + w + gap - 24},${y + 58}`} fill="none" stroke={INK} strokeWidth={STROKE} />
                  </>
                )}
              </g>
            )
          })}
          {n >= 3 && s.loopLabel !== '' && (
            <>
              <path d={`M ${VB_W - w / 2} ${y + 108} C ${VB_W - w / 2} ${y + 180}, ${w / 2} ${y + 180}, ${w / 2} ${y + 118}`} fill="none" stroke={SLATE} strokeWidth={STROKE} strokeDasharray="6 8" />
              <polyline points={`${w / 2 - 12},${y + 132} ${w / 2},${y + 112} ${w / 2 + 12},${y + 132}`} fill="none" stroke={SLATE} strokeWidth={STROKE} />
              <Label x={VB_W / 2} y={y + 182} size={18} anchor="middle" fill={SLATE} mono>
                {s.loopLabel ?? 'CICLO SIGUIENTE · MÁS CARGA'}
              </Label>
            </>
          )}
        </g>
      )
    }
    case 'icons': {
      const n = items.length
      const w = VB_W / n
      return (
        <g>
          {items.map((it, i) => (
            <g key={i} data-diagram-item>
              <rect x={i * w + 14} y={top + 4} width={w - 28} height={150} fill="none" stroke={LINE} strokeWidth={STROKE} />
              <TechIcon icon={it.icon ?? 'barbell'} cx={i * w + w / 2} cy={top + 79} r={52} accent={accent} />
              <Label x={i * w + w / 2} y={top + 196} size={24} anchor="middle" fill={it.highlight ? accent : INK}>
                {it.label}
              </Label>
            </g>
          ))}
        </g>
      )
    }
  }
}

interface Props {
  schematic: Schematic
  /** Ancho del bloque de contenido en px del lienzo */
  width: number
  /** Escala del contenido (auto-ajuste): el esquema se achica con el resto, nunca se agranda */
  scale?: number
  /** SWAP ACCENT: el naranja pasa a cian y viceversa */
  swap?: boolean
}

/** Esquema / gráfico vectorial de la placa (`data-part="schematic"`). */
export function TacticalDiagram({ schematic, width, scale = 1, swap = false }: Props) {
  const s = normalizeSchematic(schematic)
  const accentKey = swap ? (s.accent === 'orange' ? 'cyan' : 'orange') : s.accent
  const accent = DIAGRAM_ACCENT[accentKey]
  const H = diagramHeight(s)
  const w = Math.round(width * Math.min(1, scale))
  const h = Math.round((w * H) / VB_W)
  const ownTitle = SELF_TITLED.includes(s.kind)
  const top = s.title && !ownTitle ? 56 : 0
  return (
    <svg
      data-part="schematic"
      data-schematic={s.kind}
      width={w}
      height={h}
      viewBox={`0 0 ${VB_W} ${H}`}
      style={{ display: 'block', overflow: 'visible', textShadow: 'none' }}
      role="img"
      aria-label={[s.title, ...s.items.map((i) => i.label)].filter(Boolean).join(' · ')}
    >
      {s.title && !ownTitle && (
        <g>
          <rect x={0} y={8} width={10} height={30} fill={accent} />
          <Label x={24} y={24} size={24} fill={INK} mono weight={700}>
            {s.title}
          </Label>
        </g>
      )}
      <Body s={s} top={ownTitle ? 10 : top} accent={accent} />
    </svg>
  )
}
