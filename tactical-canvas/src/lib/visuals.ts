/**
 * VISUALES TÁCTICOS: modelo puro de los esquemas / gráficos vectoriales (TacticalDiagrams) y de los
 * stickers tácticos que se estampan en una placa. Acá viven los tipos, los valores por defecto, la
 * lectura tolerante desde guiones / IA (alias en castellano) y la auditoría geométrica de stickers.
 */

// ---------------------------------------------------------------------------
// Esquemas y gráficos

export type SchematicKind = 'bars-h' | 'bars-v' | 'supercomp' | 'stimulus-fatigue' | 'pyramid' | 'balance' | 'intensity' | 'levers' | 'flow' | 'icons'
export type SchematicIcon = 'barbell' | 'timer' | 'cell' | 'plate' | 'heart' | 'bolt'
export type SchematicAccent = 'orange' | 'cyan'

export interface SchematicItem {
  label: string
  /** Valor numérico real (barras, balanza) */
  value?: number
  /** Destacado en el color de acento */
  highlight?: boolean
  /** Ícono (ilustraciones) */
  icon?: SchematicIcon
}

export interface Schematic {
  kind: SchematicKind
  /** Rótulo corto del esquema (zona útil, eje, leyenda); '' = sin rótulo */
  title: string
  /** Unidad de los valores («kg», «series», «kcal») */
  unit?: string
  items: SchematicItem[]
  accent: SchematicAccent
  /** Flujo: rótulo de la flecha de vuelta ('' = flujo lineal, sin ciclo) */
  loopLabel?: string
}

export type SchematicGroup = 'datos' | 'esquema' | 'ilustracion'

export const SCHEMATIC_KINDS: { id: SchematicKind; label: string; group: SchematicGroup; hint: string }[] = [
  { id: 'bars-h', label: 'Barras horizontales', group: 'datos', hint: 'Comparación con valores reales' },
  { id: 'bars-v', label: 'Barras verticales', group: 'datos', hint: 'Evolución o comparación por columnas' },
  { id: 'supercomp', label: 'Supercompensación', group: 'datos', hint: 'Estímulo → fatiga → recuperación → pico' },
  { id: 'stimulus-fatigue', label: 'Estímulo vs fatiga', group: 'datos', hint: 'Curva según el volumen semanal' },
  { id: 'pyramid', label: 'Pirámide', group: 'esquema', hint: 'Prioridades de la base al detalle' },
  { id: 'balance', label: 'Balanza energética', group: 'esquema', hint: 'Ingesta vs gasto / recomposición' },
  { id: 'intensity', label: 'Espectro RIR', group: 'esquema', hint: 'RIR 4 → fallo, con la zona marcada' },
  { id: 'levers', label: 'Palancas y vectores', group: 'esquema', hint: 'Fuerza, brazo de momento y carga' },
  { id: 'flow', label: 'Flujo', group: 'esquema', hint: 'Estímulo → Recuperación → Adaptación' },
  { id: 'icons', label: 'Íconos técnicos', group: 'ilustracion', hint: 'Barra, cronómetro, célula, plato, FC, potencia' },
]

export const SCHEMATIC_GROUP_LABEL: Record<SchematicGroup, string> = { datos: 'Gráficos de datos', esquema: 'Esquemas', ilustracion: 'Ilustraciones' }

export const SCHEMATIC_ICONS: { id: SchematicIcon; label: string }[] = [
  { id: 'barbell', label: 'Barra olímpica' },
  { id: 'timer', label: 'Cronómetro' },
  { id: 'cell', label: 'Mitocondria' },
  { id: 'plate', label: 'Plato / macros' },
  { id: 'heart', label: 'Corazón / FC' },
  { id: 'bolt', label: 'Potencia' },
]

/** Tipos que usan el valor numérico de cada ítem. */
export const SCHEMATIC_VALUES: SchematicKind[] = ['bars-h', 'bars-v', 'balance']

/** Rango de ítems admitido por tipo. */
export const SCHEMATIC_ITEMS: Record<SchematicKind, [number, number]> = {
  'bars-h': [2, 5],
  'bars-v': [2, 6],
  supercomp: [4, 4],
  'stimulus-fatigue': [3, 5],
  pyramid: [3, 5],
  balance: [2, 2],
  intensity: [3, 5],
  levers: [3, 3],
  flow: [2, 4],
  icons: [1, 4],
}

/** Esquema de ejemplo por tipo: rótulos reales de sala, listos para editar. */
export function schematicDefaults(kind: SchematicKind, accent: SchematicAccent = 'orange'): Schematic {
  const it = (label: string, value?: number, highlight?: boolean): SchematicItem => ({ label, ...(value !== undefined ? { value } : {}), ...(highlight ? { highlight } : {}) })
  switch (kind) {
    case 'bars-h':
      return { kind, accent, title: 'SERIES EFECTIVAS / SEMANA', unit: 'series', items: [it('PRINCIPIANTE', 8), it('INTERMEDIO', 14, true), it('AVANZADO', 20)] }
    case 'bars-v':
      return { kind, accent, title: 'CARGA EN SENTADILLA', unit: 'kg', items: [it('SEM 1', 100), it('SEM 2', 102.5), it('SEM 3', 105), it('SEM 4', 107.5, true)] }
    case 'supercomp':
      return { kind, accent, title: 'SUPERCOMPENSACIÓN', items: [it('ESTÍMULO'), it('FATIGA'), it('RECUPERACIÓN'), it('ADAPTACIÓN', undefined, true)] }
    case 'stimulus-fatigue':
      return { kind, accent, title: 'ZONA ÚTIL', unit: 'series/sem', items: [it('6'), it('12'), it('18'), it('24')] }
    case 'pyramid':
      return { kind, accent, title: '', items: [it('SUPLEMENTOS'), it('TIMING'), it('PROTEÍNA'), it('BALANCE ENERGÉTICO')] }
    case 'balance':
      return { kind, accent, title: 'BALANCE ENERGÉTICO', unit: 'kcal', items: [it('INGESTA', 2300), it('GASTO', 2700, true)] }
    case 'intensity':
      return { kind, accent, title: 'MÁS CERCA DEL FALLO', items: [it('RIR 4'), it('RIR 3'), it('RIR 2', undefined, true), it('RIR 1', undefined, true), it('FALLO')] }
    case 'levers':
      return { kind, accent, title: '', items: [it('FUERZA MUSCULAR'), it('BRAZO DE MOMENTO'), it('CARGA')] }
    case 'flow':
      return { kind, accent, title: '', items: [it('ESTÍMULO'), it('RECUPERACIÓN'), it('ADAPTACIÓN', undefined, true)] }
    case 'icons':
      return {
        kind,
        accent,
        title: '',
        items: [
          { label: 'CARGA', icon: 'barbell' },
          { label: 'PAUSA', icon: 'timer' },
          { label: 'ENERGÍA', icon: 'cell' },
        ],
      }
  }
}

/** Texto que se lee en el esquema (para el conteo del Doctor). */
export function schematicText(raw: Schematic | null | undefined): string[] {
  if (!raw) return []
  const s = normalizeSchematic(raw)
  return [s.title, ...s.items.map((i) => i.label)].filter((t) => t && t.trim())
}

const norm = (t: unknown) =>
  String(t ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const KIND_ALIAS: Record<string, SchematicKind> = {
  barras: 'bars-h',
  'barras-h': 'bars-h',
  'barras-horizontales': 'bars-h',
  'bars-h': 'bars-h',
  'barras-v': 'bars-v',
  'barras-verticales': 'bars-v',
  columnas: 'bars-v',
  'bars-v': 'bars-v',
  supercompensacion: 'supercomp',
  supercomp: 'supercomp',
  'fatiga-fitness': 'supercomp',
  'estimulo-fatiga': 'stimulus-fatigue',
  'curva-estimulo-fatiga': 'stimulus-fatigue',
  'stimulus-fatigue': 'stimulus-fatigue',
  piramide: 'pyramid',
  pyramid: 'pyramid',
  balanza: 'balance',
  'balanza-energetica': 'balance',
  balance: 'balance',
  intensidad: 'intensity',
  'espectro-rir': 'intensity',
  rir: 'intensity',
  intensity: 'intensity',
  palancas: 'levers',
  vectores: 'levers',
  levers: 'levers',
  flujo: 'flow',
  flow: 'flow',
  iconos: 'icons',
  icons: 'icons',
  ilustracion: 'icons',
}

const ICON_ALIAS: Record<string, SchematicIcon> = {
  barra: 'barbell',
  barbell: 'barbell',
  cronometro: 'timer',
  pausa: 'timer',
  timer: 'timer',
  celula: 'cell',
  mitocondria: 'cell',
  cell: 'cell',
  plato: 'plate',
  macros: 'plate',
  plate: 'plate',
  corazon: 'heart',
  fc: 'heart',
  heart: 'heart',
  rayo: 'bolt',
  potencia: 'bolt',
  bolt: 'bolt',
}

const rec = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})

/** Normaliza un esquema (ítems dentro del rango del tipo, números finitos, textos en mayúsculas). */
export function normalizeSchematic(raw: Schematic): Schematic {
  // Tolerante a datos parciales (guardados viejos, guiones): tipo desconocido → barras; sin ítems → los de ejemplo.
  const s: Schematic = SCHEMATIC_ITEMS[raw?.kind] ? raw : { ...schematicDefaults('bars-h'), ...raw, kind: 'bars-h' }
  const [min, max] = SCHEMATIC_ITEMS[s.kind]
  const fallback = schematicDefaults(s.kind, s.accent).items
  const src = Array.isArray(s.items) ? s.items : fallback
  const items = src.slice(0, max).map((i) => ({
    label: String(i.label ?? '').toUpperCase().slice(0, 40),
    ...(Number.isFinite(i.value) ? { value: i.value } : {}),
    ...(i.highlight ? { highlight: true } : {}),
    ...(i.icon ? { icon: i.icon } : {}),
  }))
  while (items.length < min) items.push(fallback[items.length] ?? { label: '' })
  const title = s.title === undefined && !Array.isArray(raw?.items) ? schematicDefaults(s.kind).title : s.title
  return { kind: s.kind, title: String(title ?? '').toUpperCase().slice(0, 48), ...(s.unit ? { unit: s.unit } : {}), items, accent: s.accent === 'cyan' ? 'cyan' : 'orange' }
}

/**
 * Esquema desde un guion pegado o la IA: acepta «tipo» / «kind» (con alias en castellano), «titulo»,
 * «unidad», «acento» e «items» como strings o { label | texto, valor | value, destacado, icono }.
 * Sólo el tipo (string) → esquema de ejemplo de ese tipo.
 */
export function schematicFromRaw(raw: unknown): Schematic | null {
  if (!raw) return null
  const r = typeof raw === 'string' ? { tipo: raw } : rec(raw)
  const kind = KIND_ALIAS[norm(r.tipo ?? r.kind ?? r.type)]
  if (!kind) return null
  const accent: SchematicAccent = /cian|cyan|azul/i.test(String(r.acento ?? r.accent ?? r.color ?? '')) ? 'cyan' : 'orange'
  const base = schematicDefaults(kind, accent)
  const rawItems = Array.isArray(r.items) ? r.items : Array.isArray(r.niveles) ? r.niveles : Array.isArray(r.pasos) ? r.pasos : null
  const items: SchematicItem[] = rawItems
    ? rawItems.map((x) => {
        if (typeof x === 'string' || typeof x === 'number') return { label: String(x) }
        const o = rec(x)
        const value = Number(String(o.valor ?? o.value ?? '').replace(',', '.'))
        const icon = ICON_ALIAS[norm(o.icono ?? o.icon)]
        return {
          label: String(o.label ?? o.texto ?? o.nombre ?? o.etiqueta ?? ''),
          ...(String(o.valor ?? o.value ?? '').trim() && Number.isFinite(value) ? { value } : {}),
          ...(o.destacado || o.highlight ? { highlight: true } : {}),
          ...(icon ? { icon } : {}),
        }
      })
    : base.items
  const title = r.titulo ?? r.title ?? r.rotulo
  return normalizeSchematic({ kind, accent, title: title === undefined ? base.title : String(title), unit: String(r.unidad ?? r.unit ?? base.unit ?? '') || undefined, items })
}

/** Forma compacta (guion / prompt) de un esquema: lo inverso de schematicFromRaw. */
export function schematicToCompact(s: Schematic): Record<string, unknown> {
  return {
    tipo: s.kind,
    ...(s.title ? { titulo: s.title } : {}),
    ...(s.unit ? { unidad: s.unit } : {}),
    items: s.items.map((i) => (i.value === undefined && !i.highlight && !i.icon ? i.label : { label: i.label, ...(i.value !== undefined ? { valor: i.value } : {}), ...(i.highlight ? { destacado: true } : {}), ...(i.icon ? { icono: i.icon } : {}) })),
    ...(s.accent === 'cyan' ? { acento: 'cian' } : {}),
  }
}

// ---------------------------------------------------------------------------
// Stickers tácticos

export type TacticalStickerKind =
  | 'mito-derrotado'
  | 'tier-a'
  | 'dato-clave'
  | 'sin-humo'
  | 'alerta-sala'
  | 'guardalo'
  | 'rir'
  | 'pausa'
  | '1rm'
  | 'volumen'
  | 'flecha'
  | 'corchetes'
  | 'mira'
  | 'escudo'
export type StickerPos = 'top-right' | 'over-title' | 'block-foot' | 'bottom-corner'
export type StickerColor = 'orange' | 'cyan' | 'white'

export interface TacticalSticker {
  kind: TacticalStickerKind
  pos: StickerPos
  color: StickerColor
}

export type StickerGroup = 'sello' | 'badge' | 'direccional'

export const STICKER_CATALOG: { id: TacticalStickerKind; label: string; group: StickerGroup }[] = [
  { id: 'mito-derrotado', label: 'MITO DERROTADO', group: 'sello' },
  { id: 'tier-a', label: 'EVIDENCIA TIER A', group: 'sello' },
  { id: 'dato-clave', label: 'DATO CLAVE', group: 'sello' },
  { id: 'sin-humo', label: 'SIN HUMO', group: 'sello' },
  { id: 'alerta-sala', label: 'ALERTA DE SALA', group: 'sello' },
  { id: 'guardalo', label: 'GUARDALO', group: 'sello' },
  { id: 'rir', label: 'RIR 1–2', group: 'badge' },
  { id: 'pausa', label: "PAUSA 2–3'", group: 'badge' },
  { id: '1rm', label: '80–90% 1RM', group: 'badge' },
  { id: 'volumen', label: 'VOLUMEN EFECTIVO', group: 'badge' },
  { id: 'flecha', label: 'FLECHA TÁCTICA', group: 'direccional' },
  { id: 'corchetes', label: 'LLAVE [ ]', group: 'direccional' },
  { id: 'mira', label: 'MIRA DE PRECISIÓN', group: 'direccional' },
  { id: 'escudo', label: 'SELLO COACH JP', group: 'direccional' },
]

export const STICKER_GROUP_LABEL: Record<StickerGroup, string> = { sello: 'Sellos de estado', badge: 'Badges técnicos', direccional: 'Direccionales' }

export const STICKER_POSITIONS: { id: StickerPos; label: string }[] = [
  { id: 'top-right', label: 'Arriba derecha' },
  { id: 'over-title', label: 'Sobre titular' },
  { id: 'block-foot', label: 'Pie de bloque' },
  { id: 'bottom-corner', label: 'Esquina inferior' },
]

export const STICKER_COLORS: { id: StickerColor; label: string; hex: string }[] = [
  { id: 'orange', label: 'Naranja Coach JP', hex: '#F97316' },
  { id: 'cyan', label: 'Cian Blueprint', hex: '#38BDF8' },
  { id: 'white', label: 'Blanco Táctico', hex: '#F8FAFC' },
]

export const stickerHex = (c: StickerColor) => STICKER_COLORS.find((x) => x.id === c)?.hex ?? '#F97316'
export const stickerLabel = (k: TacticalStickerKind) => STICKER_CATALOG.find((x) => x.id === k)?.label ?? k

/** Tope por placa: más de 2 sellos compiten con el titular. */
export const MAX_STICKERS = 2

const STICKER_ALIAS: Record<string, TacticalStickerKind> = Object.fromEntries([
  ...STICKER_CATALOG.flatMap((s) => [
    [norm(s.id), s.id],
    [norm(s.label), s.id],
  ]),
  ['mito', 'mito-derrotado'],
  ['tier-a', 'tier-a'],
  ['evidencia', 'tier-a'],
  ['dato', 'dato-clave'],
  ['alerta', 'alerta-sala'],
  ['guarda', 'guardalo'],
  ['guarda-lo', 'guardalo'],
  ['rir-1-2', 'rir'],
  ['pausa-2-3', 'pausa'],
  ['80-90-1rm', '1rm'],
  ['flecha-tactica', 'flecha'],
  ['llave', 'corchetes'],
  ['mira-de-precision', 'mira'],
  ['sello-coach-jp', 'escudo'],
  ['coach-jp', 'escudo'],
]) as Record<string, TacticalStickerKind>

const POS_ALIAS: Record<string, StickerPos> = {
  'top-right': 'top-right',
  'arriba-derecha': 'top-right',
  arriba: 'top-right',
  'over-title': 'over-title',
  'sobre-titular': 'over-title',
  titular: 'over-title',
  'block-foot': 'block-foot',
  'pie-de-bloque': 'block-foot',
  pie: 'block-foot',
  'bottom-corner': 'bottom-corner',
  'esquina-inferior': 'bottom-corner',
  esquina: 'bottom-corner',
}

/** Sticker desde un guion / IA: «MITO DERROTADO» o { tipo, pos | posicion, color }. */
export function stickerFromRaw(raw: unknown): TacticalSticker | null {
  if (!raw) return null
  const r = typeof raw === 'string' ? { tipo: raw } : rec(raw)
  const kind = STICKER_ALIAS[norm(r.tipo ?? r.kind ?? r.label ?? r.texto)]
  if (!kind) return null
  const pos = POS_ALIAS[norm(r.pos ?? r.posicion ?? r.position)] ?? 'top-right'
  const c = norm(r.color)
  const color: StickerColor = /cian|cyan|azul/.test(c) ? 'cyan' : /blanco|white/.test(c) ? 'white' : 'orange'
  return { kind, pos, color }
}

/** Lista de stickers desde un guion / IA (uno o varios), con el tope por placa. */
export function stickersFromRaw(raw: unknown): TacticalSticker[] {
  const list = Array.isArray(raw) ? raw : raw ? [raw] : []
  return list
    .map(stickerFromRaw)
    .filter((s): s is TacticalSticker => Boolean(s))
    .slice(0, MAX_STICKERS)
}

/** Forma compacta (guion / prompt) de un sticker. */
export const stickerToCompact = (s: TacticalSticker) => ({ tipo: stickerLabel(s.kind), pos: s.pos, ...(s.color !== 'orange' ? { color: s.color } : {}) })

// ---------------------------------------------------------------------------
// Auditoría geométrica (la usa el Doctor con las medidas reales del lienzo)

export interface Rect {
  left: number
  top: number
  right: number
  bottom: number
}

export interface StickerAudit {
  /** Índice del sticker en la placa */
  index: number
  /** Pisa una línea de texto legible */
  overlap: boolean
  /** Sale de la zona segura (márgenes del feed / UI de Instagram en historias) */
  outOfSafe: boolean
}

const intersects = (a: Rect, b: Rect, tol = 1) => a.left < b.right - tol && a.right > b.left + tol && a.top < b.bottom - tol && a.bottom > b.top + tol

/**
 * ¿Algún sticker pisa texto o sale del margen seguro? Recibe los rectángulos medidos en el lienzo
 * (mismas coordenadas): el de cada sticker, las líneas de texto legible y la zona segura.
 */
export function auditStickerRects(stickers: { index: number; rect: Rect }[], text: Rect[], safe: Rect): StickerAudit[] {
  return stickers.map(({ index, rect }) => ({
    index,
    overlap: text.some((t) => intersects(rect, t)),
    outOfSafe: rect.left < safe.left - 1 || rect.top < safe.top - 1 || rect.right > safe.right + 1 || rect.bottom > safe.bottom + 1,
  }))
}
