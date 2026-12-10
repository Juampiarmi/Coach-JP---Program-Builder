import { DEFAULT_STATE } from '../defaults'
import type { Discipline } from './ai'
import { ctaSlide, trimSlide, type DoctorFix } from './retentionDoctor'
import { cleanSlideLanguage } from './language'
import type { CanvasState } from '../types'
import { MAX_STICKERS } from './visuals'

/** Set activo de Tactical Canvas: tipo, claves que se propagan entre placas y operaciones puras. */

export const STORAGE_KEY = 'jp-tactical-canvas:v3'

/** Ajustes de estilo que comparten todos los slides de una secuencia. */
export const GLOBAL_KEYS = [
  'aspect',
  'headlineFont',
  'headlineScale',
  'floatingPlate',
  'contentAlign',
  'contentGap',
  'theme',
  'slideCounter',
  'seamlessThread',
  'panoramaImageId',
] as const

/** Fondo de cada placa: foto, capa, encuadre y tratamiento. Nunca se propaga a las demás al editar. */
export const BG_KEYS = ['bgImageId', 'bgStyle', 'bgOverlay', 'bgGradient', 'bgVignette', 'bgMono', 'bgZoom', 'bgX', 'bgY'] as const

/** Lo que replica [ 📋 COPIAR ESTILO ]: tipografía, viñeta / contraste de la foto y paleta de acentos. */
export const STYLE_KEYS = [
  'headlineFont',
  'headlineScale',
  'typePreset',
  'remateNewLine',
  'bgVignette',
  'bgOverlay',
  'bgGradient',
  'bgMono',
  'accentSwap',
  'metricAccent',
  'diagramAccent',
  'repeatAccent',
] as const

export interface Deck {
  slides: CanvasState[]
  active: number
  /** Copy de Instagram generado por la IA para toda la pieza */
  caption?: string
  /** Tema y enfoque de la última generación con IA (para re-generar una placa con coherencia) */
  topic?: string
  discipline?: Discipline
  /** Día del Plan Semanal al que pertenece este set (sus ediciones se guardan en ese día) */
  packDay?: string
  /** Proyecto de la biblioteca al que pertenece este set (sus ediciones se guardan en él) */
  projectId?: string
  /** Carrusel del Catálogo Coach JP abierto tal cual: con la primera edición pasa a «Mis proyectos» */
  catalogId?: string
  /** Huella del set al abrirlo desde el catálogo (si cambia, hubo edición) */
  catalogSig?: string
}

/** Huella corta de un contenido (djb2): detectar cambios sin guardar copias enteras. */
export function sig(value: unknown): string {
  const s = JSON.stringify(value) ?? ''
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0
  return `${(h >>> 0).toString(36)}-${s.length.toString(36)}`
}

/** Huella del contenido editable de un set (placas + caption; no la placa seleccionada). */
export const deckSig = (d: { slides: CanvasState[]; caption?: string }) => sig({ s: d.slides, c: d.caption ?? '' })

/** ¿El set es un carrusel del catálogo todavía sin editar? */
export const isUneditedCatalog = (d: Deck) => Boolean(d.catalogId && !d.projectId && d.catalogSig === deckSig(d))


/**
 * PLACA EN BLANCO: todos los textos vacíos (titular, bajada, cita, cajas, remate de barra y los textos
 * de cada plantilla). Es la base de «+ NUEVO EN BLANCO», de lo que genera la IA, del importador de
 * guiones y del Banco de Contenido: nunca se cuela texto de ejemplo ni de otro proyecto.
 */
export const BLANK_TEXT: Partial<CanvasState> = {
  schematic: null,
  tacticalStickers: [],
  tag: '',
  headlineA: '',
  headlineB: '',
  body: '',
  kicker: '',
  citeMain: '',
  citeSub: '',
  dataChips: [],
  metricValue: '',
  metricLabel: '',
  cardA: { label: '', value: '', caption: '', accent: 'gray' },
  cardB: { label: '', value: '', caption: '', accent: 'cyan' },
  verdict: '',
  diagramData: null,
  structData: null,
  bookmarkData: null,
  opusBlocks: [],
  athleticRows: [],
  athleticCta: '',
  essayParas: [],
  workoutRows: [],
  workoutNote: '',
  fixWrongText: '',
  fixRightText: '',
  quoteText: '',
  quoteAuthor: '',
  quoteRole: '',
  quoteSource: '',
  quoteEmphasis: '',
  quoteRule: '',
  repeatPhrase: '',
  mythText: '',
  truthText: '',
  caseAthlete: '',
  caseDiscipline: '',
  caseLimit: '',
  caseProtocol: '',
  caseResult: '',
  headlineAdjust: undefined,
  bodyScale: undefined,
  nudge: undefined,
}

/** Placa vacía con la plantilla pedida (por defecto Sentencia: una portada limpia). */
export function blankSlide(template: CanvasState['template'] = 'statement', from?: Partial<CanvasState>): CanvasState {
  return { ...DEFAULT_STATE, ...BLANK_TEXT, ...(from ?? {}), template } as CanvasState
}

/** Lo que una placa nueva hereda de la placa activa: formato, tipografía, tema y fondo (nunca textos). */
export function inheritedStyle(s: CanvasState): Partial<CanvasState> {
  const out: Partial<CanvasState> = {}
  for (const k of [...GLOBAL_KEYS, ...BG_KEYS, ...STYLE_KEYS]) Object.assign(out, { [k]: s[k] })
  return out
}

/** Set en blanco: una portada limpia, sin proyecto ni día del plan vinculados. */
export const BLANK_DECK: Deck = { slides: [blankSlide('statement')], active: 0, caption: '' }

export const DEFAULT_DECK: Deck = { slides: [DEFAULT_STATE], active: 0, caption: '' }

/** El set en pantalla no tiene nada propio (es el de ejemplo o uno en blanco): no hay borrador que guardar. */
/** ¿El set es la portada en blanco de «+ NUEVO» (sin nada escrito todavía)? */
export const isBlank = (slides: CanvasState[]) => JSON.stringify(slides) === JSON.stringify(BLANK_DECK.slides)

export function isPristine(slides: CanvasState[]): boolean {
  const json = JSON.stringify(slides)
  return json === JSON.stringify(DEFAULT_DECK.slides) || json === JSON.stringify(BLANK_DECK.slides)
}
/** Caption de respaldo para el ZIP cuando no hubo generación con IA: gancho, puntos y CTA. */
export function fallbackCaption(slides: CanvasState[]) {
  const clean = (t: string) => t.replace(/\*/g, '').replace(/\s+/g, ' ').trim()
  const title = (s: CanvasState) => clean(s.template === 'repeat' ? s.repeatPhrase : `${s.headlineA} ${s.headlineB}`)
  const [first, ...rest] = slides
  const lines = [title(first)]
  if (clean(first.body)) lines.push('', clean(first.body))
  const points = rest.map((s) => `▸ ${title(s)}`).filter((l) => l.length > 2)
  if (points.length) lines.push('', ...points)
  lines.push('', 'Guardá este post y compartilo con quien lo necesite.', '', '@coachjp.training')
  return lines.join('\n')
}

/** Aplica fixes del Doctor de retención sobre el deck (el CTA va último: agrega una placa al final). */
export function applyFixes(d: Deck, fixes: DoctorFix[]): Deck {
  let slides = d.slides.map((s) => ({ ...DEFAULT_STATE, ...s }) as CanvasState)
  const moved: string[] = []
  let active = d.active
  for (const f of [...fixes].sort((a, b) => Number(a.kind === 'cta') - Number(b.kind === 'cta'))) {
    if (f.kind === 'cta') {
      slides = [...slides, ctaSlide(slides[slides.length - 1])]
      active = slides.length - 1
      continue
    }
    if (f.kind === 'cite') {
      slides = slides.map((s) => (s.citeMain === f.from ? { ...s, citeMain: f.to } : s))
      continue
    }
    const i = f.slide
    if (!slides[i]) continue
    let patch: Partial<CanvasState> = {}
    if (f.kind === 'trim') {
      const t = trimSlide(slides[i], i === 0 && slides.length > 1)
      patch = t.patch
      if (t.removed.trim()) moved.push(t.removed.trim())
    } else if (f.kind === 'swap') patch = { template: f.to }
    else if (f.kind === 'contrast') patch = { bgOverlay: f.overlay, bgGradient: true }
    else if (f.kind === 'lang') patch = cleanSlideLanguage(slides[i])
    else if (f.kind === 'sticker') {
      // El sticker pasa al pie del bloque: va en el flujo del texto, nunca lo pisa ni sale del margen.
      const list = slides[i].tacticalStickers ?? []
      patch = { tacticalStickers: list.map((x, j) => (j === f.index ? { ...x, pos: 'block-foot' as const } : x)) }
    } else if (f.kind === 'stickers-max') patch = { tacticalStickers: (slides[i].tacticalStickers ?? []).slice(0, MAX_STICKERS) }
    slides = slides.map((s, j) => (j === i ? { ...s, ...patch } : s))
  }
  // Lo recortado no se pierde: pasa al caption, donde se lee con calma.
  const caption = moved.length ? [d.caption?.trim(), ...moved].filter(Boolean).join('\n\n') : d.caption
  return { ...d, slides, active, caption }
}
