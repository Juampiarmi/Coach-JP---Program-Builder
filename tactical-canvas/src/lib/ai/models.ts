/**
 * MODELOS ESTRUCTURALES POR SECCIÓN (few-shot de layout): los carruseles del Catálogo Coach JP de la
 * sección elegida se resumen como arquetipos visuales (plantilla + esquema + sticker por placa) y se
 * inyectan en el pedido a la IA y en el prompt para Gemini. Así la IA propone qué esquema o gráfico y
 * qué sticker usar en cada placa, en lugar de devolver placas planas de sólo texto.
 */
import { CONTENT_BANK, type BankCarousel } from '../../data/contentBank'
import { GEMINI_PROMPT, type CompactSlide } from '../scriptImport'
import { inferSection, sectionLabel, type SectionId } from '../sections'
import { schematicFromRaw, stickersFromRaw, stickerLabel } from '../visuals'

/** Arquetipo visual de una placa: lo que se copia es la forma, nunca el texto. */
export type VisualArchetype = 'grafico' | 'esquema' | 'piramide' | 'mito' | 'checklist' | 'metrica' | 'sticker' | 'cierre' | 'sentencia'

const TEMPLATE_ALIAS: Record<string, string> = { compare: 'mito', myth: 'mito', saved: 'cierre', bookmark: 'cierre', statement: 'sentencia', metric: 'metrica', checklist: 'checklist', quote: 'cita' }

/** Arquetipos de una placa del catálogo (puede tener varios: «metrica + grafico + sticker»). */
export function slideArchetypes(s: CompactSlide): VisualArchetype[] {
  const out: VisualArchetype[] = []
  const t = TEMPLATE_ALIAS[(s.plantilla ?? '').toLowerCase()] ?? 'sentencia'
  if (t === 'mito') out.push('mito')
  else if (t === 'cierre') out.push('cierre')
  else if (t === 'checklist') out.push('checklist')
  else if (t === 'metrica') out.push('metrica')
  else out.push('sentencia')
  const sch = schematicFromRaw(s.esquema)
  if (sch) out.push(sch.kind === 'pyramid' ? 'piramide' : ['bars-h', 'bars-v', 'supercomp', 'stimulus-fatigue'].includes(sch.kind) ? 'grafico' : 'esquema')
  if (stickersFromRaw(s.stickers ?? s.sticker).length) out.push('sticker')
  return out
}

/** Los carruseles modelo de una sección (los del catálogo, en orden). */
export const sectionModels = (section: SectionId): BankCarousel[] => CONTENT_BANK.filter((c) => c.section === section)

/** Una línea por placa: «2. mito · sticker MITO DERROTADO» / «3. metrica · esquema estimulo-fatiga (ZONA ÚTIL)». */
export function layoutLine(s: CompactSlide, i: number): string {
  const sch = schematicFromRaw(s.esquema)
  const st = stickersFromRaw(s.stickers ?? s.sticker)
  const t = TEMPLATE_ALIAS[(s.plantilla ?? '').toLowerCase()] ?? 'sentencia'
  return [`${i + 1}. ${t}`, sch ? `esquema ${sch.kind}${sch.items.length ? ` [${sch.items.map((x) => x.label).join(' / ')}]` : ''}` : '', st.length ? `sticker ${st.map((x) => `${stickerLabel(x.kind)} @${x.pos}`).join(', ')}` : ''].filter(Boolean).join(' · ')
}

/** Ejemplo compacto de una placa con esquema (el formato exacto que se pide). */
function exampleSlide(models: BankCarousel[]): CompactSlide | null {
  for (const m of models) {
    const s = m.script.slides.find((x) => x.esquema && (x.sticker || x.stickers)) ?? m.script.slides.find((x) => x.esquema)
    if (s) return { plantilla: s.plantilla, titulo: s.titulo, remate: s.remate, ...(s.valor ? { valor: s.valor, etiqueta: s.etiqueta } : {}), esquema: s.esquema, ...(s.sticker ? { sticker: s.sticker } : {}) }
  }
  return null
}

/**
 * Bloque de modelos estructurales para el pedido: la secuencia de layout de los carruseles de la
 * sección y un ejemplo del bloque «esquema» / «sticker». `format`: 'ai' (JSON del Generador) o
 * 'compact' (guion / Gemini).
 */
export function sectionLayoutRule(section: SectionId, format: 'ai' | 'compact' = 'ai'): string {
  const models = sectionModels(section)
  if (!models.length) return ''
  const seqs = models.slice(0, 2).map((m) => `«${m.title}»:\n${m.script.slides.map(layoutLine).join('\n')}`)
  const ex = exampleSlide(models)
  const fields =
    format === 'ai'
      ? 'En cada slide podés sumar "esquema": { "tipo", "titulo", "unidad", "items": [ "rótulo" | { "label", "valor", "destacado" } ] } y "sticker": { "tipo", "pos" }.'
      : 'Usá las claves "esquema" y "sticker" del formato compacto.'
  return `MODELOS ESTRUCTURALES · SECCIÓN ${sectionLabel(section).toUpperCase()} (copiá la FORMA, nunca el texto):
${seqs.join('\n\n')}
${fields} Tipos de esquema: bars-h, bars-v, supercomp, stimulus-fatigue, pyramid, balance, intensity, levers, flow, icons. Stickers: MITO DERROTADO, EVIDENCIA TIER A, DATO CLAVE, SIN HUMO, ALERTA DE SALA, GUARDALO, RIR 1–2, PAUSA 2–3', 80–90% 1RM, VOLUMEN EFECTIVO, FLECHA TÁCTICA, LLAVE [ ], MIRA DE PRECISIÓN, SELLO COACH JP; posiciones top-right, over-title, block-foot, bottom-corner.
Reglas: esquema en 2-3 placas del set (nunca en la portada), con rótulos de 1-3 palabras y valores reales; máx 1 sticker por placa y «MITO DERROTADO» sólo en la placa del mito.${ex ? `\nEjemplo: ${JSON.stringify(ex)}` : ''}`
}

/** Sección para un pedido: la elegida o la que se deduce del tema. */
export const resolveSection = (topic: string, section?: SectionId | 'auto' | null): SectionId => (section && section !== 'auto' ? section : inferSection(topic))

/** Prompt para Gemini / ChatGPT con los modelos estructurales de la sección. */
export function geminiPromptFor(section?: SectionId | null): string {
  if (!section) return GEMINI_PROMPT
  const rule = sectionLayoutRule(section, 'compact')
  return GEMINI_PROMPT.replace(/\nTEMA: $/, `\n${rule}\n\nTEMA: `)
}
