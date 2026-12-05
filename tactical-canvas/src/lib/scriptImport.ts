import { splitSentence } from './copyMapping'
import { safeParseJson } from './safeJson'
import { parseGeneration, type GenerationResult } from './ai/parser'
import { fallbackCaption, blankSlide } from './deck'
import { structDefaults } from './structPillar'
import { inferPillar } from './diagramPillar'
import type { CanvasState, TemplateId } from '../types'
import { schematicFromRaw, stickersFromRaw, SCHEMATIC_KINDS, STICKER_CATALOG, STICKER_POSITIONS } from './visuals'

/**
 * IMPORTADOR DE GUIONES: texto pegado de Gemini / ChatGPT / un documento → carrusel completo en 0 ms,
 * sin API. Acepta dos formatos:
 *   1. Texto estructurado: placas separadas por «---» o «PLACA 1:», con claves TITULO / REMATE /
 *      BAJADA / CITA / DATOS / PLANTILLA (y MITO / VERDAD, VALOR / ETIQUETA, ITEM, PUNTO, CTA, FRASE /
 *      AUTOR / REGLA). Una línea «CAPTION:» o un bloque «CAPTION» arma el pie de foto.
 *   2. JSON compacto (el que pide GEMINI_PROMPT) o el JSON completo del Generador IA.
 */

/** Una placa en el formato compacto (claves en español, todas opcionales salvo el titular). */
export interface CompactSlide {
  plantilla?: string
  tag?: string
  titulo?: string
  remate?: string
  bajada?: string
  cita?: string
  /** Descripción del estudio (segunda línea de la fuente) */
  fuente?: string
  datos?: string[]
  /** Métrica: el número y qué mide */
  valor?: string
  etiqueta?: string
  /** Mito vs Fisiología */
  mito?: string
  verdad?: string
  /** Checklist: { ok, texto, detalle } */
  items?: { ok?: boolean; texto: string; detalle?: string }[]
  /** Guardado: viñetas + CTA */
  puntos?: string[]
  cta?: string
  /** Cita célebre */
  frase?: string
  autor?: string
  rol?: string
  regla?: string
  /** Esquema / gráfico vectorial: «tipo» o { tipo, titulo, unidad, items } (ver lib/visuals) */
  esquema?: unknown
  /** Sticker táctico: «MITO DERROTADO» o { tipo, pos, color }; uno o una lista */
  sticker?: unknown
  stickers?: unknown
}

export interface CompactScript {
  caption?: string
  slides: CompactSlide[]
}

export interface ImportResult {
  ok: true
  format: 'json' | 'texto'
  result: GenerationResult
}
export interface ImportError {
  ok: false
  error: string
}

/** Nombres de plantilla que acepta el guion → plantilla de la app. */
const TEMPLATE_ALIAS: Record<string, TemplateId> = {
  statement: 'statement',
  sentencia: 'statement',
  portada: 'statement',
  compare: 'myth',
  mito: 'myth',
  myth: 'myth',
  'mito vs fisiologia': 'myth',
  metric: 'metric',
  metrica: 'metric',
  dato: 'metric',
  checklist: 'checklist',
  lista: 'checklist',
  quote: 'quote',
  cita: 'quote',
  saved: 'bookmark',
  guardado: 'bookmark',
  bookmark: 'bookmark',
  cierre: 'bookmark',
  ab: 'compare',
  'a/b': 'compare',
}

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

/** Plantilla: la pedida o la que se deduce de los campos que trae la placa. */
export function inferTemplate(s: CompactSlide, isLast: boolean): TemplateId {
  const asked = s.plantilla ? TEMPLATE_ALIAS[fold(s.plantilla)] : undefined
  if (asked) return asked
  if (s.mito && s.verdad) return 'myth'
  if (s.frase && s.autor) return 'quote'
  if (s.items?.length) return 'checklist'
  if (s.puntos?.length || (isLast && s.cta)) return 'bookmark'
  if (s.valor) return 'metric'
  return 'statement'
}

/**
 * Regla del remate naranja: si el guion trae un solo titular, la última oración (o lo que sigue a los
 * dos puntos, o el último tramo) pasa al remate.
 */
export function splitHeadline(titulo: string, remate: string | undefined): [string, string] {
  const a = (titulo ?? '').trim()
  const b = (remate ?? '').trim()
  if (b || !a) return [a.toUpperCase(), b.toUpperCase()]
  if (a.split(/\s+/).length < 3) return [a.toUpperCase(), '']
  const [x, y] = splitSentence(a)
  return y ? [x.toUpperCase(), y.toUpperCase()] : [a.toUpperCase(), '']
}

/** Cita «Apellido y col., año · Revista | descripción» → citeMain + citeSub. */
function splitCite(cita?: string, fuente?: string): { citeMain: string; citeSub: string } {
  const [main, sub] = (cita ?? '').split(/\s*\|\s*/)
  return { citeMain: (main ?? '').trim().toUpperCase(), citeSub: (fuente ?? sub ?? '').trim() }
}

/** Placa compacta → parche del estado (sobre una placa en blanco: nada heredado). */
export function compactToPatch(s: CompactSlide, isLast: boolean): Partial<CanvasState> {
  const template = inferTemplate(s, isLast)
  const [headlineA, headlineB] = splitHeadline(s.titulo ?? (template === 'quote' ? '' : s.frase ?? ''), s.remate)
  const patch: Partial<CanvasState> = {
    template,
    tag: (s.tag ?? '').replace(/^\[\s*|\s*\]$/g, '').toUpperCase(),
    headlineA,
    headlineB,
    body: (s.bajada ?? '').trim(),
    ...splitCite(s.cita, s.fuente),
    dataChips: (s.datos ?? []).map((d) => d.trim().toUpperCase()).filter(Boolean).slice(0, 4),
  }
  if (template === 'metric') Object.assign(patch, { metricValue: (s.valor ?? '').trim(), metricLabel: (s.etiqueta ?? '').trim().toUpperCase() })
  if (template === 'myth') Object.assign(patch, { mythText: (s.mito ?? '').trim(), truthText: (s.verdad ?? '').trim(), body: '' })
  if (template === 'checklist') {
    const items = (s.items ?? []).filter((i) => i.texto?.trim()).slice(0, 4).map((i) => ({ status: i.ok === false ? ('err' as const) : ('ok' as const), text: i.texto.trim(), detail: (i.detalle ?? '').trim() }))
    // Las otras estructuras (matriz, pipeline, pirámide) quedan con los datos del pilar por si se cambia de plantilla.
    patch.structData = { ...structDefaults(inferPillar('general')), checklist: { items } }
  }
  if (template === 'bookmark') {
    patch.bookmarkData = { points: (s.puntos ?? []).map((p) => p.trim()).filter(Boolean).slice(0, 4), cta: (s.cta ?? 'GUARDÁ ESTA REFERENCIA PARA TU PRÓXIMO BLOQUE').trim().toUpperCase(), accent: 'orange' }
    patch.body = ''
  }
  if (template === 'quote') {
    Object.assign(patch, { quoteText: (s.frase ?? s.titulo ?? '').trim(), quoteAuthor: (s.autor ?? '').trim(), quoteRole: (s.rol ?? '').trim(), quoteRule: (s.regla ?? '').trim().toUpperCase(), quoteSource: '' })
  }
  // Visuales: esquema vectorial y stickers tácticos (los modelos del catálogo y la IA los traen).
  const schematic = schematicFromRaw(typeof s.esquema === 'string' ? esquemaFromText(s.esquema) : s.esquema)
  if (schematic) patch.schematic = schematic
  const stickers = stickersFromRaw(s.stickers ?? s.sticker)
  if (stickers.length) patch.tacticalStickers = stickers
  return patch
}

/**
 * Esquema escrito en una línea de guion: «piramide | BALANCE · PROTEÍNA · TIMING» o «barras |
 * PRINCIPIANTE 8 · INTERMEDIO 14* · AVANZADO 20» (número al final = valor; * = destacado).
 */
function esquemaFromText(line: string): unknown {
  const [tipo, rest] = line.split(/\s*\|\s*/)
  if (!rest) return tipo
  const items = rest.split(/\s*[·,;]\s*/).filter(Boolean).map((raw) => {
    const highlight = /\*\s*$/.test(raw)
    const t = raw.replace(/\*\s*$/, '').trim()
    const m = t.match(/^(.*?)\s+(-?\d+(?:[.,]\d+)?)$/)
    return m ? { label: m[1], valor: m[2], destacado: highlight } : { label: t, destacado: highlight }
  })
  return { tipo, items }
}

/** Script compacto → resultado listo para el lienzo (mismo camino que la IA, sin API). */
export function compactToResult(script: CompactScript): GenerationResult {
  const n = script.slides.length
  const slides = script.slides.map((s, i) => compactToPatch(s, i === n - 1))
  const caption = script.caption?.trim() || fallbackCaption(slides.map((p) => ({ ...blankSlide(p.template), ...p }) as CanvasState))
  return {
    format: n === 1 ? 'single' : 'carousel',
    slides,
    caption,
    plan: { goal: 'guion', intent: 'Importado de un guion externo', sequence: slides.map((p) => p.template ?? 'statement') },
  }
}

// ---------------------------------------------------------------------------
// Texto estructurado

/** Claves del guion (sin acentos, en minúscula) → campo compacto. */
const KEYS: Record<string, keyof CompactSlide> = {
  plantilla: 'plantilla',
  template: 'plantilla',
  tipo: 'plantilla',
  tag: 'tag',
  etiqueta_superior: 'tag',
  titulo: 'titulo',
  titular: 'titulo',
  title: 'titulo',
  remate: 'remate',
  bajada: 'bajada',
  texto: 'bajada',
  parrafo: 'bajada',
  cuerpo: 'bajada',
  cita: 'cita',
  paper: 'cita',
  fuente: 'fuente',
  estudio: 'fuente',
  datos: 'datos',
  cajas: 'datos',
  valor: 'valor',
  metrica: 'valor',
  numero: 'valor',
  etiqueta: 'etiqueta',
  mito: 'mito',
  verdad: 'verdad',
  realidad: 'verdad',
  fisiologia: 'verdad',
  cta: 'cta',
  frase: 'frase',
  autor: 'autor',
  rol: 'rol',
  regla: 'regla',
  esquema: 'esquema',
  grafico: 'esquema',
  sticker: 'sticker',
  sello: 'sticker',
}

const SLIDE_HEAD = /^\s*(?:\[?\s*(?:placa|slide|diapositiva)\s*\d+\s*\]?\s*[:.\-–—)]?)\s*(.*)$/i
const SEPARATOR = /^\s*(?:-{3,}|={3,}|_{3,})\s*$/

/** Separa el texto en bloques de placa y el caption. */
function splitBlocks(text: string): { blocks: string[][]; caption: string } {
  const blocks: string[][] = []
  const captionLines: string[] = []
  let current: string[] = []
  let inCaption = false
  const flush = () => {
    if (current.some((l) => l.trim())) blocks.push(current)
    current = []
  }
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.replace(/^\s*[*#>]+\s*/, '').replace(/\*\*/g, '')
    // «CAPTION» o «CAPTION:» sola en su línea: lo que sigue es el pie de foto.
    if (/^\s*caption\s*[:：]?\s*$/i.test(line)) {
      flush()
      inCaption = true
      continue
    }
    const cap = line.match(/^\s*caption\s*[:：]\s*(.+)$/i)
    if (cap) {
      flush()
      inCaption = true
      captionLines.push(cap[1])
      continue
    }
    if (inCaption) {
      captionLines.push(raw)
      continue
    }
    if (SEPARATOR.test(line)) {
      flush()
      continue
    }
    const head = line.match(SLIDE_HEAD)
    if (head && /^\s*\[?\s*(placa|slide|diapositiva)\s*\d+/i.test(line)) {
      flush()
      if (head[1].trim()) current.push(head[1])
      continue
    }
    current.push(line)
  }
  flush()
  return { blocks, caption: captionLines.join('\n').trim() }
}

/** Un bloque de texto → placa compacta (claves «CLAVE: valor»; las líneas sueltas continúan la última). */
function blockToSlide(lines: string[]): CompactSlide {
  const s: CompactSlide = {}
  let last: keyof CompactSlide | null = null
  const append = (k: keyof CompactSlide, v: string) => {
    if (k === 'sticker') {
      // Varios stickers en una línea: «MITO DERROTADO · RIR 1–2»
      const list = v.split(/\s*[·|]\s*/).filter(Boolean)
      s.sticker = [...((s.sticker as string[] | undefined) ?? []), ...list]
      return
    }
    if (k === 'datos') {
      s.datos = [...(s.datos ?? []), ...v.split(/\s*(?:,|·|\||;)\s*/).filter(Boolean)]
      return
    }
    const prev = (s[k] as string | undefined) ?? ''
    ;(s as Record<string, unknown>)[k] = prev ? `${prev} ${v}` : v
  }
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    // Ítems de checklist: «✓ texto — detalle», «✗ …», «[x] …», «ITEM: …»
    const item = line.match(/^(?:item\s*[:：]\s*)?(\[\s*[xX✓✔ ]?\s*\]|[✓✔✗✘×]|\(ok\)|\(no\))\s*(.+)$/u)
    if (item) {
      const bad = /[✗✘×]|\(no\)|\[\s*\]/u.test(item[1])
      const [texto, detalle] = item[2].split(/\s+[—–-]\s+/)
      s.items = [...(s.items ?? []), { ok: !bad, texto: texto.trim(), detalle: detalle?.trim() }]
      last = null
      continue
    }
    const kv = line.match(/^([\p{L} _/]{2,24})\s*[:：]\s*(.*)$/u)
    const key = kv ? KEYS[fold(kv[1]).replace(/\s+/g, '_')] ?? KEYS[fold(kv[1]).split(/\s+/)[0]] : undefined
    if (kv && key) {
      last = key
      if (kv[2].trim()) append(key, kv[2].trim())
      continue
    }
    const pointKv = line.match(/^(?:punto|vineta|viñeta)\s*\d*\s*[:：]\s*(.+)$/iu)
    if (pointKv) {
      s.puntos = [...(s.puntos ?? []), pointKv[1].trim()]
      last = null
      continue
    }
    // Viñetas sueltas «- …» / «▸ …» / «1. …»: puntos del cierre
    const bullet = line.match(/^(?:[-•▸>]|\d+[.)])\s+(.+)$/u)
    if (bullet && last !== 'bajada' && last !== 'verdad' && last !== 'mito') {
      s.puntos = [...(s.puntos ?? []), bullet[1].trim()]
      continue
    }
    if (last) append(last, line)
    else if (!s.titulo) s.titulo = line
    else append('bajada', line)
  }
  return s
}

/** ¿El texto trae al menos una placa con estructura reconocible? */
function parseText(text: string): CompactScript | null {
  const { blocks, caption } = splitBlocks(text)
  const slides = blocks.map(blockToSlide).filter((s) => s.titulo || s.frase || s.mito)
  return slides.length ? { slides, caption } : null
}

// ---------------------------------------------------------------------------
// JSON

const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '')
const arr = (v: unknown) => (Array.isArray(v) ? v : typeof v === 'string' && v.trim() ? v.split(/\s*(?:,|·|\|)\s*/) : [])

/** Normaliza un objeto JSON pegado (claves en español o inglés) a una placa compacta. */
function jsonToSlide(o: Record<string, unknown>): CompactSlide {
  const g = (...keys: string[]) => str(keys.map((k) => o[k]).find((v) => v !== undefined && v !== null))
  return {
    plantilla: g('plantilla', 'template', 'tipo'),
    tag: g('tag', 'tagSuperior'),
    titulo: g('titulo', 'titular', 'title', 'titleWhite'),
    remate: g('remate', 'titleAccent', 'accent'),
    bajada: g('bajada', 'texto', 'parrafo', 'body'),
    cita: g('cita', 'citation', 'paper'),
    fuente: g('fuente', 'description', 'estudio'),
    datos: arr(o.datos ?? o.datos_clave ?? o.chips).map(str).filter(Boolean),
    valor: g('valor', 'value', 'metrica'),
    etiqueta: g('etiqueta', 'label'),
    mito: g('mito', 'myth'),
    verdad: g('verdad', 'truth', 'realidad'),
    items: arr(o.items).map((x) => (typeof x === 'string' ? { texto: x } : { ok: (x as Record<string, unknown>).ok !== false && (x as Record<string, unknown>).status !== 'err', texto: str((x as Record<string, unknown>).texto ?? (x as Record<string, unknown>).text), detalle: str((x as Record<string, unknown>).detalle ?? (x as Record<string, unknown>).detail) })),
    puntos: arr(o.puntos ?? o.points).map(str).filter(Boolean),
    cta: g('cta'),
    frase: g('frase', 'quote'),
    autor: g('autor', 'author'),
    rol: g('rol', 'role'),
    regla: g('regla', 'rule'),
  }
}

function parseJson(text: string): GenerationResult | null {
  if (!/[{[]/.test(text)) return null
  let root: unknown
  try {
    root = safeParseJson(text)
  } catch {
    return null
  }
  const obj = (Array.isArray(root) ? { slides: root } : root) as Record<string, unknown>
  const slides = Array.isArray(obj?.slides ?? obj?.placas) ? ((obj.slides ?? obj.placas) as Record<string, unknown>[]) : null
  if (!slides?.length) return null
  // JSON completo del Generador IA (templateId + text): mismo parser que la IA.
  if (slides.some((s) => s && typeof s === 'object' && 'templateId' in s)) return parseGeneration(obj, 'auto', {})
  return compactToResult({ caption: str(obj.caption), slides: slides.map((s) => jsonToSlide(s ?? {})) })
}

/** Texto pegado → carrusel (o el motivo por el que no se pudo leer). */
export function importScript(text: string): ImportResult | ImportError {
  const t = text.trim()
  if (!t) return { ok: false, error: 'Pegá el guion o el JSON.' }
  const fromJson = parseJson(t)
  if (fromJson) return { ok: true, format: 'json', result: fromJson }
  const script = parseText(t)
  if (script) return { ok: true, format: 'texto', result: compactToResult(script) }
  return { ok: false, error: 'No encontré placas: separalas con «---» o «PLACA 1:» y usá claves como TITULO:, REMATE:, BAJADA:.' }
}

/** Instrucciones para pedirle a Gemini / ChatGPT un carrusel listo para pegar en el Canvas. */
export const GEMINI_PROMPT = `Sos el copywriter de COACH JP (@coachjp.training), entrenamiento de alto rendimiento. Escribí un carrusel de Instagram de 5 placas sobre el TEMA que te paso al final.

VOZ: español rioplatense con voseo (entrená, anotá, ajustá), frases cortas y directas de sala, contraste «No es X. Es Y.», cero autoayuda, cero emojis. Prohibido: «crucial», «fundamental», «en resumen», «desencadenar», «descubrí».
Ejemplo de voz: «Si hace 4 meses movés los mismos kilos para las mismas reps, no estás entrenando: estás haciendo actividad física.»
RIGOR: números reales y conservadores. Citá sólo papers reales con el formato «APELLIDO Y COL., AÑO · REVISTA»; si dudás, dejá "cita" vacía.

REGLAS DE LECTURA:
- Placa 1 (portada): titulo + remate + bajada que sumen como máximo 22 palabras.
- Ninguna placa supera las 50 palabras en total.
- Variá las plantillas (nunca dos iguales seguidas) y cerrá con "saved" con un CTA de guardar o compartir.

Respondé SOLO con este JSON, sin markdown:
{
  "caption": "gancho de 1-2 oraciones\\n\\n▸ punto 1\\n▸ punto 2\\n▸ punto 3\\n\\nComentá «PALABRA» y te mando la guía.\\n#hashtag1 #hashtag2 #hashtag3",
  "slides": [
    { "plantilla": "statement", "tag": "CATEGORÍA · TEMA", "titulo": "PREMISA EN MAYÚSCULAS", "remate": "REMATE NARANJA.", "bajada": "1-2 oraciones de sala.", "cita": "" },
    { "plantilla": "compare", "tag": "MITO VS FISIOLOGÍA", "titulo": "…", "remate": "…", "mito": "la creencia tal como la dice la gente (≤ 16 palabras)", "verdad": "el mecanismo real en lenguaje de sala (≤ 30 palabras)", "cita": "APELLIDO Y COL., AÑO · REVISTA" },
    { "plantilla": "metric", "tag": "…", "titulo": "…", "remate": "…", "valor": "3-5", "etiqueta": "QUÉ MIDE ESE NÚMERO", "bajada": "…", "datos": ["RIR 1-2", "PAUSA 2-3 MIN"] },
    { "plantilla": "checklist", "tag": "…", "titulo": "…", "remate": "…", "items": [ { "ok": true, "texto": "condición que pasa", "detalle": "por qué" }, { "ok": false, "texto": "error común", "detalle": "qué hacer" } ] },
    { "plantilla": "saved", "tag": "GUARDÁ ESTA REFERENCIA", "titulo": "…", "remate": "…", "puntos": ["regla 1", "regla 2", "regla 3", "regla 4"], "cta": "GUARDÁ ESTO Y COMPARTILO CON TU COMPAÑERO DE SALA" }
  ]
}
Plantillas posibles: statement, compare (mito vs fisiología), metric, checklist, quote (con "frase", "autor", "rol", "regla"), saved.

VISUALES (usalos: nada de placas planas de sólo texto):
- "esquema" (opcional, máx 1 por placa y en 2-3 placas del set): { "tipo", "titulo", "unidad", "items": [ "rótulo" | { "label", "valor", "destacado" } ] }. Tipos: ${SCHEMATIC_KINDS.map((k) => `${k.id} (${k.hint.toLowerCase()})`).join('; ')}. Rótulos de 1-3 palabras; valores numéricos reales.
- "sticker" (opcional, máx 1 por placa): { "tipo", "pos" }. Tipos: ${STICKER_CATALOG.map((x) => x.label).join(', ')}. Posiciones: ${STICKER_POSITIONS.map((p) => p.id).join(', ')}.
Ejemplo: { "plantilla": "metric", "titulo": "…", "remate": "…", "valor": "10-20", "etiqueta": "SERIES POR SEMANA", "esquema": { "tipo": "bars-h", "titulo": "SERIES / SEMANA", "unidad": "series", "items": [ { "label": "PRINCIPIANTE", "valor": 8 }, { "label": "INTERMEDIO", "valor": 14, "destacado": true } ] }, "sticker": { "tipo": "DATO CLAVE", "pos": "top-right" } }

TEMA: `
