import type { CanvasState, TemplateId } from '../../types'
import type { Schematic } from '../visuals'
import { findVerified, normalizeCite, papersFor } from '../verifiedPapers'
import { citationKey, parseCitation } from '../paperVerify'

/**
 * Carrusel estructurado de 5 placas (Estudio IA): una secuencia de plantillas con función propia
 * (portada → contraste → visual → datos → cierre) en lugar de 5 placas iguales.
 */
export const STRUCTURED_SLOTS: TemplateId[][] = [
  ['statement', 'metric'],
  ['myth', 'compare'],
  ['diagram', 'chart'],
  ['checklist', 'metric'],
  ['bookmark', 'athletic'],
]

/** Slot de cada placa: la primera es portada, la última cierre y las del medio recorren 2-4. */
export function slotFor(i: number, n: number): TemplateId[] {
  if (i === 0) return STRUCTURED_SLOTS[0]
  if (i === n - 1) return STRUCTURED_SLOTS[4]
  return STRUCTURED_SLOTS[1 + ((i - 1) % 3)]
}

type Patch = Partial<CanvasState>

const NUM_RX = /[-+~]?\d+(?:[.,]\d+)?(?:\s?(?:%|x\b|kg\b|km\b|min\b|h\b|g\b|kcal\b|g\/kg\b))?/i
const sentences = (t: string) =>
  t
    .split(/(?<=[.!?;])\s+/)
    .map((x) => x.trim().replace(/[.;]+$/, ''))
    .filter((x) => x.split(/\s+/).length >= 3)

/** Filas clave → valor que la IA dejó en la placa (athletic), o las oraciones del párrafo. */
function rowsOf(p: Patch): { k: string; v: string }[] {
  const rows = (p.athleticRows ?? []).filter((r) => (r.k || r.v).trim())
  if (rows.length) return rows.map((r) => ({ k: r.k.replace(/:\s*$/, '').trim(), v: r.v.trim() }))
  return sentences(p.body ?? '').map((s) => ({ k: s, v: '' }))
}

const words = (t: string, n: number) => t.split(/\s+/).slice(0, n).join(' ')

function numberIn(p: Patch): { value: string; label: string } | null {
  if (p.metricValue && p.metricValue !== '—' && /\d/.test(p.metricValue)) return { value: p.metricValue, label: p.metricLabel ?? '' }
  for (const c of p.dataChips ?? []) {
    const m = c.match(NUM_RX)
    if (m) return { value: m[0].replace(/\s+/g, ''), label: c.replace(m[0], '').trim() }
  }
  for (const r of rowsOf(p)) {
    const m = `${r.v} ${r.k}`.match(NUM_RX)
    if (m) return { value: m[0].replace(/\s+/g, ''), label: r.k.toUpperCase() }
  }
  const m = `${p.headlineA ?? ''} ${p.headlineB ?? ''} ${p.body ?? ''}`.match(NUM_RX)
  return m ? { value: m[0].replace(/\s+/g, ''), label: '' } : null
}

/** Esquema vectorial armado con las filas de la placa (barras si hay números, flujo si no). */
function schematicFrom(p: Patch): Schematic | null {
  const rows = rowsOf(p).slice(0, 4)
  if (rows.length < 2) return null
  const values = rows.map((r) => Number((`${r.v} ${r.k}`.match(/\d+(?:[.,]\d+)?/) ?? [''])[0].replace(',', '.')))
  // Barras sólo con la misma unidad en todas las filas (300 kcal vs 1,6 g/kg no se comparan en un eje).
  const unit = (r: { k: string; v: string }) => (r.v || r.k).replace(/[^\p{L}/%]/gu, '').toLowerCase()
  const sameUnit = rows.every((r) => unit(r) === unit(rows[0]))
  if (sameUnit && values.every((v) => Number.isFinite(v) && v > 0)) {
    const max = Math.max(...values)
    return { kind: 'bars-h', title: '', items: rows.map((r, i) => ({ label: words(r.k, 4).toUpperCase(), value: values[i], highlight: values[i] === max })), accent: 'orange' }
  }
  return { kind: 'flow', title: '', items: rows.map((r, i) => ({ label: words(r.k, 3).toUpperCase(), highlight: i === rows.length - 1 })), accent: 'orange', loopLabel: '' }
}

const BOOKMARK_DEFAULT_CTA = 'GUARDALO Y COMPARTILO CON QUIEN ENTRENA CON VOS'

/** Convierte la placa a la plantilla pedida; null si no tiene con qué llenarla sin inventar. */
export function convertTo(p: Patch, t: TemplateId): Patch | null {
  if (p.template === t) return p
  switch (t) {
    case 'statement': {
      const body = (p.body ?? '').trim() || rowsOf(p).map((r) => (r.v ? `${r.k}: ${r.v}` : r.k)).join('. ')
      return { ...p, template: 'statement', body }
    }
    case 'metric': {
      const n = numberIn(p)
      if (!n || [...n.value].length > 6) return null
      return { ...p, template: 'metric', metricValue: n.value, metricLabel: (n.label || p.metricLabel || p.tag || '').toUpperCase(), metricAccent: p.metricAccent ?? 'orange' }
    }
    case 'myth':
      return p.mythText?.trim() && p.truthText?.trim() ? { ...p, template: 'myth' } : null
    case 'compare': {
      const real = (v?: string) => Boolean(v?.trim()) && v !== 'VALOR'
      return real(p.cardA?.value) && real(p.cardB?.value) ? { ...p, template: 'compare' } : null
    }
    case 'chart':
      return null // un gráfico sin datos de la IA sería inventado: sólo se respeta si la IA lo eligió
    case 'diagram': {
      const schematic = p.schematic ?? schematicFrom(p)
      return schematic ? { ...p, template: 'diagram', schematic } : null
    }
    case 'checklist': {
      const rows = rowsOf(p).slice(0, 4)
      if (rows.length < 2 || !p.structData) return null
      const items = rows.map((r) => ({ status: 'ok' as const, text: r.v ? r.k : words(r.k, 8), detail: r.v || '' }))
      return { ...p, template: 'checklist', structData: { ...p.structData, checklist: { items } } }
    }
    case 'bookmark': {
      const points = rowsOf(p)
        .map((r) => (r.v ? `${r.k}: ${r.v}` : r.k))
        .filter((x) => x.length <= 90)
        .slice(0, 4)
      const cta = (p.bookmarkData?.cta || p.athleticCta || BOOKMARK_DEFAULT_CTA).toUpperCase()
      // Con menos de 3 reglas propias, la app las extrae del resto del carrusel (bookmarkData null).
      return { ...p, template: 'bookmark', bookmarkData: points.length >= 3 ? { points, cta, accent: 'orange' } : p.bookmarkData?.points?.length ? { ...p.bookmarkData, cta } : null }
    }
    case 'athletic':
      return p.athleticRows?.length || p.athleticCta ? { ...p, template: 'athletic' } : null
    default:
      return null
  }
}

/**
 * Secuencia estructurada: cada placa queda en una plantilla de su slot y nunca se repite la de la
 * placa anterior. Si la IA eligió otra, se convierte a la primera del slot que tenga datos reales;
 * en último caso, Checklist o Sentencia (que siempre se pueden armar con el texto de la placa).
 */
export function enforceSequence(slides: Patch[]): Patch[] {
  const out: Patch[] = []
  slides.forEach((p, i) => {
    const slot = slotFor(i, slides.length)
    const prev = out[i - 1]?.template
    const ok = (t?: TemplateId) => Boolean(t) && t !== prev
    if (p.template && slot.includes(p.template) && ok(p.template)) return out.push(p)
    for (const t of [...slot, 'checklist', 'statement'] as TemplateId[]) {
      if (!ok(t)) continue
      const c = convertTo(p, t)
      if (c) return out.push(c)
    }
    out.push(p)
  })
  // Cierre: siempre con CTA (Guardado ya lo trae; Athletic con la suya).
  const last = out[out.length - 1]
  if (last?.template === 'athletic' && !last.athleticCta?.trim()) last.athleticCta = 'COMENTÁ «PLAN» Y TE PASO LA GUÍA'
  return out
}

/**
 * Citas académicas: sólo papers del registro verificado o de la Biblioteca del usuario, con el formato
 * exacto «APELLIDO Y COL., AÑO · REVISTA». Una cita que no está en ninguna de las dos se borra (nunca
 * queda una referencia sin verificar en la placa). Si ninguna placa quedó con cita, se suma el paper
 * más pertinente al tema en la placa del visual o de datos.
 */
export function enforceCitations(slides: Patch[], topic: string, library: { citeMain: string; finding: string }[] = []): Patch[] {
  const byKey = new Map(library.filter((l) => parseCitation(l.citeMain)).map((l) => [citationKey(l.citeMain), l]))
  const fixed = slides.map((p) => {
    const raw = (p.citeMain ?? '').trim()
    if (!raw) return p
    const own = byKey.get(citationKey(normalizeCite(raw)))
    if (own) return { ...p, citeMain: own.citeMain, citeSub: p.citeSub?.trim() || own.finding }
    const v = findVerified(raw)
    if (v) return { ...p, citeMain: v.cite, citeSub: p.citeSub?.trim() || v.finding }
    return { ...p, citeMain: '', citeSub: '' }
  })
  const renders = (p: Patch) => !['manifesto', 'repeat', 'quote', 'athletic'].includes(p.template ?? 'statement')
  if (fixed.some((p) => p.citeMain && renders(p))) return fixed
  const best = library[0] ? { cite: library[0].citeMain, finding: library[0].finding } : papersFor(topic, 1)[0]
  if (!best) return fixed
  // Una cita que quedó en una placa que no la muestra (Athletic) se mueve a una que sí.
  const moved = fixed.find((p) => p.citeMain && !renders(p))
  const target = [2, 3, 1, 0].find((i) => fixed[i] && renders(fixed[i]))
  if (target === undefined) return fixed
  const cite = moved ? { cite: moved.citeMain!, finding: moved.citeSub ?? '' } : best
  return fixed.map((p, i) => (i === target ? { ...p, citeMain: cite.cite, citeSub: p.citeSub?.trim() || cite.finding } : p))
}

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
const ARTICLES = ['DEL', 'LOS', 'LAS', 'UNA', 'UNOS', 'EL', 'LA', 'UN', 'AL', 'DE', 'EN', 'TU', 'SU', 'MI', 'NO', 'Y', 'A']

/**
 * Pase de espaciado: «ELAYUNO» → «EL AYUNO» (artículo pegado a una palabra del tema), «ayuno.Sin» →
 * «ayuno. Sin» y espacios dobles. Sólo separa cuando lo que queda después del artículo es una palabra
 * del tema (nunca parte palabras reales como «ELASTICO»).
 */
export function fixSpacing(text: string, topic = ''): string {
  if (!text) return text
  const topicWords = new Set(
    fold(topic)
      .split(/[^A-Z0-9]+/)
      .filter((w) => w.length >= 3),
  )
  let out = text.replace(/([a-záéíóúñ])([.,;:!?])([A-ZÁÉÍÓÚÑ¿¡])/g, '$1$2 $3').replace(/[ \t]{2,}/g, ' ')
  if (topicWords.size) {
    out = out.replace(/[\p{L}]+/gu, (w) => {
      const f = fold(w)
      if (topicWords.has(f)) return w
      for (const a of ARTICLES) {
        if (f.length > a.length + 2 && f.startsWith(a) && topicWords.has(f.slice(a.length))) return `${w.slice(0, a.length)} ${w.slice(a.length)}`
      }
      return w
    })
  }
  return out
}

/** Aplica el pase de espaciado a todos los textos visibles de la placa. */
export function fixSlideSpacing(p: Patch, topic = ''): Patch {
  const out: Patch = { ...p }
  for (const k of ['tag', 'headlineA', 'headlineB', 'body', 'kicker', 'metricLabel', 'verdict', 'mythText', 'truthText', 'citeSub'] as const) {
    const v = out[k]
    if (typeof v === 'string') (out as Record<string, unknown>)[k] = fixSpacing(v, topic)
  }
  if (out.athleticRows) out.athleticRows = out.athleticRows.map((r) => ({ k: fixSpacing(r.k, topic), v: fixSpacing(r.v, topic) }))
  return out
}

/** Regla del prompt: la secuencia de 5 slots y las citas permitidas (academic). */
export function sequenceRule(academic: boolean, topic: string, library: { citeMain: string; finding: string }[] = []) {
  const cites = [...library.slice(0, 3).map((l) => `${l.citeMain} — ${l.finding}`), ...papersFor(topic, 5).map((p) => `${p.cite} — ${p.finding}`)]
  return `SECUENCIA OBLIGATORIA DE 5 PLACAS (una plantilla distinta por placa, nunca la misma en dos placas seguidas, nunca 5 "athletic"):
1) PORTADA: "sentencia" (gancho + highlight) o "metrica" (el número que resume el tema).
2) CONTRASTE: "mito_fisiologia" (mito de gimnasio vs mecanismo) o "ab" (A vs B con veredicto).
3) VISUAL: "diagrama" o "grafico", con "esquema" vectorial (bars-h, flow, balance, supercomp…) y rótulos del tema.
4) DATOS: "checklist" (3-4 condiciones medibles) o "metrica", con "datos_clave" (2-4 cajas con número y unidad).
5) CIERRE: "guardado" con 3-4 reglas y "cta" con PALABRA CLAVE (o "athletic" con cta).
Prohibido pegar un artículo al sustantivo («ELAYUNO»): cada palabra separada por un espacio.${
    academic && cites.length
      ? `\nCITAS PERMITIDAS ("citation" con el formato EXACTO «APELLIDO Y COL., AÑO · REVISTA» y "description" = su hallazgo; al menos en las placas 2-4; ninguna otra referencia):\n${cites.map((c) => `- ${c}`).join('\n')}`
      : ''
  }`
}
