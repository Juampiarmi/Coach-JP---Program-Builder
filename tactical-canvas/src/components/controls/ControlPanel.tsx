import { useRef, useState, type ReactNode } from 'react'
import { CHART_PRESETS, DEFAULT_STATE } from '../../defaults'
import { detectQuoteIntent } from '../../lib/quoteIntent'
import { DEFAULT_AUTHOR, HEADLINE_FONTS, MANIFESTO_TAGS, TAG_PRESETS } from '../../lib/brand'
import { loadBackground } from '../../lib/image'
import type { Accent, BgStyle, RepeatDirection, TypePreset, CanvasState, ContentAlign, DiagramData, DiagramAccent, DiagramKind, RepeatAccent, RepeatMode, ThemeId, ChartConfig, ChartMode, CompareCard, CurveShape, HeadlineFont, ManifestoStyle, StickerKind, TemplateId } from '../../types'
import { DIAGRAM_ACCENT_HEX, DIAGRAM_ACCENT_LABEL, PAPER_TEMPLATES, REPEAT_ACCENT_LABEL, THEME_LABEL } from '../../lib/theme'
import { RadarEditor } from './RadarEditor'
import { CHART_BY_DISCIPLINE, isCadenceSample } from '../../lib/chartPillar'
import type { Discipline } from '../../lib/ai'
import { diagramDefaults, inferPillar, resolveDiagramData, slideText } from '../../lib/diagramPillar'
import { STRUCT_TEMPLATES, structDefaults } from '../../lib/structPillar'
import { StructEditor } from './StructEditor'
import { BookmarkEditor } from './BookmarkEditor'
import { OpusEditor } from './OpusEditor'
import { AthleticEditor } from './AthleticEditor'
import { WorkoutEditor } from './WorkoutEditor'
import { FixEditor } from './FixEditor'
import { SeamlessControls } from './SeamlessControls'
import { ServicesPanel } from './ServicesPanel'
import { CaseEditor, MythEditor } from './CaseMythEditors'
import { SERVICE_BY_ID } from '../../lib/services'
import { STICKER_OPTIONS, STICKER_SPEC } from '../../lib/remix'
import { QuoteEditor } from './QuoteEditor'
import { CitationSuggester, HookTools } from './AiAssist'
import { PaperBadge } from './PaperBadge'
import { contentFields, countWords } from '../../lib/templateFields'
import { PaperPicker } from './PaperLibraryPanel'
import { SchematicEditor, StickerDrawer } from './VisualControls'
import { SCHEMATIC_KINDS, stickerLabel } from '../../lib/visuals'
import { PhotoBankPanel, type PhotoBankApi } from './PhotoBankPanel'
import { photoBackground } from '../../lib/photoBank'
import type { CitationStatus } from '../../lib/paperVerify'
import { TYPE_PRESETS } from '../../lib/typography'
import { AccentPicker, Field, NumberInput, Range, Section, Segmented, TextArea, TextInput, Toggle } from './primitives'

const isStruct = (t: TemplateId) => (STRUCT_TEMPLATES as readonly string[]).includes(t)

const BG_STYLE_LABEL: Record<BgStyle, string> = {
  photo: 'B/N ATLETA',
  concrete: 'CEMENTO',
  blueprint: 'GRILLA',
  radial: 'LUZ RADIAL',
}

export const TEMPLATES: { id: TemplateId; n: string; label: string }[] = [
  { id: 'metric', n: '01', label: 'Métrica' },
  { id: 'compare', n: '02', label: 'A/B' },
  { id: 'chart', n: '03', label: 'Gráfico' },
  { id: 'statement', n: '04', label: 'Sentencia' },
  { id: 'manifesto', n: '05', label: 'Manifiesto' },
  { id: 'diagram', n: '06', label: 'Diagrama' },
  { id: 'repeat', n: '07', label: 'Repetición' },
  { id: 'matrix', n: '08', label: 'Matriz 2x2' },
  { id: 'pipeline', n: '09', label: 'Pipeline' },
  { id: 'pyramid', n: '10', label: 'Pirámide' },
  { id: 'checklist', n: '11', label: 'Checklist' },
  { id: 'bookmark', n: '12', label: 'Guardado' },
  { id: 'opus', n: '13', label: 'Mindset / Opus' },
  { id: 'quote', n: '14', label: 'Cita célebre' },
  { id: 'athletic', n: '15', label: 'Opus Athletic' },
  { id: 'essay', n: '16', label: 'Manifiesto texto' },
  { id: 'workout', n: '17', label: 'Sesión / Rutina' },
  { id: 'fix', n: '18', label: 'Error vs Corrección' },
  { id: 'service', n: '19', label: 'Servicios' },
  { id: 'case', n: '20', label: 'Caso de atleta' },
  { id: 'myth', n: '21', label: 'Mito vs Fisiología' },
]

/** Pestañas del panel lateral (ver App): cada sección del ControlPanel vive en una. */
export type PanelTab = 'text' | 'style' | 'export'

/** Grilla de plantillas agrupada por tipo de pieza. */
const TEMPLATE_GROUPS: { label: string; ids: TemplateId[] }[] = [
  { label: 'Manifiesto & mindset', ids: ['statement', 'manifesto', 'repeat', 'opus', 'essay', 'quote'] },
  { label: 'Técnica, mitos & rutina', ids: ['fix', 'myth', 'workout'] },
  { label: 'Ciencia & datos', ids: ['metric', 'compare', 'chart', 'diagram', 'athletic', 'matrix', 'pipeline', 'pyramid', 'checklist', 'bookmark'] },
  { label: 'Servicios & casos', ids: ['service', 'case'] },
]

/** Plantillas con el atajo «📐 Esquema / Gráfico» dentro de su formulario de contenido. */
const SCHEMATIC_TEMPLATES: TemplateId[] = ['chart', 'diagram', 'pyramid', 'metric', 'compare']

/** Las 6 plantillas más usadas: grilla rápida 2×3 (el resto, en «Ver las N plantillas»). */
const QUICK_TEMPLATES: TemplateId[] = ['statement', 'metric', 'myth', 'checklist', 'quote', 'bookmark']

const DIAGRAM_KINDS: { value: DiagramKind; label: string }[] = [
  { value: 'radar', label: 'RADAR' },
  { value: 'circles', label: 'CÍRCULOS' },
  { value: 'domino', label: 'DOMINÓ' },
  { value: 'curve', label: 'TRAYECTORIA' },
  { value: 'funnel', label: 'EMBUDO' },
  { value: 'versus', label: 'VS BINARIO' },
]

const REPEAT_MODE_HINT: Record<RepeatMode, string> = {
  diagonal: 'Diagonal escalonada · una palabra encendida por renglón',
  echo: 'Eco con jerarquía · central grande en acento',
  kinetic: 'Kinetic brutalist · 1-2 palabras + contornos finos',
  justified: 'Bloque justificado · póster tipográfico',
}

const ALIGN_LABEL: Record<ContentAlign, string> = { auto: 'AUTO', top: 'ARRIBA', center: 'CENTRO', bottom: 'ABAJO' }

/** Presets de métricas reales de fuerza para el gráfico (sólo completan el rango y la zona). */
const TRAINING_PRESETS: { label: string; chart: Partial<ChartConfig> }[] = [
  { label: 'SERIES / SEMANA', chart: { min: 0, max: 30, unit: 'series', zone: '10-18', zoneLabel: 'VENTANA HIPERTROFIA' } },
  { label: 'RIR / INTENSIDAD', chart: { min: 0, max: 5, unit: 'RIR', zone: '1-2', zoneLabel: 'ESTÍMULO EFECTIVO' } },
  { label: 'RPE ESFUERZO', chart: { min: 5, max: 10, unit: 'RPE', zone: '7-9', zoneLabel: 'ZONA DE ADAPTACIÓN' } },
]

/** Citas frecuentes de fisiología y fuerza: un toque completa autor/año y descripción. */
const CITATION_LIBRARY = [
  { label: 'SCHOENFELD', main: 'SCHOENFELD Y COL., 2019 · MED SCI SPORTS EXERC', sub: 'Más volumen semanal, más hipertrofia en entrenados (la fuerza no siguió la misma curva)' },
  { label: 'MEEUSEN', main: 'MEEUSEN Y COL., 2013 · MED SCI SPORTS EXERC', sub: 'Consenso sobre diagnóstico y prevención del sobreentrenamiento' },
  { label: 'MORTON', main: 'MORTON Y COL., 2018 · BR J SPORTS MED', sub: 'Ingesta proteica y respuesta anabólica en entrenamiento de fuerza' },
  { label: 'HELMS', main: 'HELMS Y COL., 2014 · J INT SOC SPORTS NUTR', sub: 'Recomendaciones basadas en evidencia para atletas de fuerza' },
]

/** Marca del verificador en el resumen de la sección (se ve con la sección cerrada) */
const CITE_MARK: Record<CitationStatus['state'] | 'none', string> = { none: '', pending: '◌ ', verified: '✓ ', mismatch: '⚠ ', notfound: '⚠ ', error: '' }

const CARD_ACCENTS: Accent[] = ['cyan', 'orange', 'gold', 'gray', 'white']

interface Props {
  state: CanvasState
  update: (patch: Partial<CanvasState>) => void
  /** Kit de marca (arriba de la sección «Marca y plantilla») */
  brandKit?: ReactNode
  bgImage: string | null
  setBgImage: (img: string | null) => void
  bgPersisted: boolean
  /** Pilar activo al momento del clic (chip del generador IA o el de la última generación) */
  getDiscipline: () => Discipline
  /** Posición de la placa activa en la secuencia (0 = portada) */
  slideIndex: number
  /** Tema de la secuencia para las herramientas de IA */
  topic: string
  /** Viñetas extraídas automáticamente del carrusel para la placa de guardado */
  bookmarkAuto: string[]
  /** Copia tipografía, viñeta y acentos de esta placa a todas las del set */
  onCopyStyle?: () => void
  /** Guarda una imagen extra (Error vs Corrección) y devuelve su id */
  addImage?: (dataUrl: string) => string
  resolveImage?: (id: string | null | undefined) => string | null
  slideCount?: number
  /** Reemplaza el caption de Instagram (copy de venta de Servicios & Programas) */
  onCaption?: (caption: string) => void
  /** Pestaña activa del panel: el ControlPanel muestra sólo sus secciones */
  tab?: PanelTab
  /** Verificador de papers: estado de la cita de la placa activa (null = no es una cita científica) */
  citation?: CitationStatus | null
  onRecheckCitation?: () => void
  /** Banco de fotos reales etiquetadas */
  photoBank?: PhotoBankApi
}

/**
 * Pasar a mano a 14 · Cita táctica: si la placa todavía tiene la cita de ejemplo, su propio titular
 * pasa a ser la frase (remate = el naranja del titular) y el autor se toma del texto si nombra a una
 * figura icónica. Una cita ya cargada se respeta tal cual.
 */
function seedQuote(state: CanvasState): Partial<CanvasState> {
  const own = `${state.headlineA} ${state.headlineB}`.replace(/\*/g, '').replace(/\s+/g, ' ').trim()
  const isSample = state.quoteText === DEFAULT_STATE.quoteText || !(state.quoteText ?? '').trim()
  if (!isSample || !own || own === `${DEFAULT_STATE.headlineA} ${DEFAULT_STATE.headlineB}`) return {}
  const author = detectQuoteIntent(`${own} ${state.body} ${state.tag}`)?.author ?? ''
  return { quoteText: own, quoteEmphasis: state.headlineB.replace(/\*/g, '').trim(), quoteAuthor: author, quoteRole: '', quoteSource: '' }
}

export function ControlPanel({ state, update, brandKit, bgImage, setBgImage, bgPersisted, getDiscipline, slideIndex, topic, bookmarkAuto, onCopyStyle, slideCount = 1, addImage, resolveImage, onCaption, tab = 'text', citation = null, onRecheckCitation, photoBank }: Props) {
  const ai = { state, update, topic, discipline: getDiscipline() }
  // Formulario contextual: sólo los campos que dibuja la plantilla activa (y el texto heredado que se ve).
  const fields = contentFields(state)
  const setChart = (patch: Partial<ChartConfig>) => update({ chart: { ...state.chart, ...patch } })
  const setCard = (key: 'cardA' | 'cardB', patch: Partial<CompareCard>) => update({ [key]: { ...state[key], ...patch } })
  // Diagrama: lo que se ve es lo que se edita (datos de la placa o, si no hay, los del pilar del tema).
  const diagram = resolveDiagramData(state)
  const setDiagram = <K extends keyof DiagramData>(kind: K, patch: Partial<DiagramData[K]>) =>
    update({ diagramData: { ...diagram, [kind]: { ...diagram[kind], ...patch } } })
  const fileRef = useRef<HTMLInputElement>(null)
  const [loadingImg, setLoadingImg] = useState(false)

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setLoadingImg(true)
    try {
      setBgImage(await loadBackground(file))
    } catch (err) {
      console.error(err)
      alert('No se pudo leer la imagen.')
    } finally {
      setLoadingImg(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const chart = state.chart
  const templateLabel = TEMPLATES.find((t) => t.id === state.template)!.label
  // Barra de cierre naranja (Sentencia): plegada salvo que ya tenga texto.
  const [kickerOpen, setKickerOpen] = useState(false)
  const showKicker = kickerOpen || Boolean(state.kicker.trim())
  const [allTemplates, setAllTemplates] = useState(false)
  const [bankOpen, setBankOpen] = useState(false)
  const [photoMore, setPhotoMore] = useState(false)
  const [schematicOpen, setSchematicOpen] = useState(false)

  const pickTemplate = (id: TemplateId) => {
    const discipline = getDiscipline()
    // Al pasar a Gráfico, si todavía tiene la cadencia de ejemplo, se adapta al pilar activo.
    update(
      id === 'chart' && isCadenceSample(state.chart)
        ? { template: id, chart: { ...state.chart, ...CHART_BY_DISCIPLINE[discipline] } }
        : id === 'diagram' && !state.diagramData
          ? // Al pasar a Diagrama sin datos propios, se cargan los del pilar activo y el tema de la placa.
            { template: id, diagramData: diagramDefaults(inferPillar(discipline, ...slideText(state))) }
          : isStruct(id) && !state.structData
            ? { template: id, structData: structDefaults(inferPillar(discipline, ...slideText(state))) }
            : id === 'quote'
              ? { template: id, ...seedQuote(state) }
              : { template: id },
    )
  }
  const templateButton = (id: TemplateId) => {
    const t = TEMPLATES.find((x) => x.id === id)!
    const on = state.template === id
    return (
      <button
        key={id}
        type="button"
        onClick={() => pickTemplate(id)}
        aria-pressed={on}
        className={`rounded-md px-1 py-1.5 text-center transition ${on ? 'bg-cyan text-carbon' : 'text-steel hover:bg-white/5 hover:text-white'}`}
      >
        <span className="block font-mono text-[9px] tracking-[0.18em] opacity-70">{t.n}</span>
        <span className="block truncate text-[11px] leading-tight font-semibold">{t.label}</span>
      </button>
    )
  }

  return (
    <div>
      {tab === 'text' && (
        <Section
          index="01"
          title={state.template === 'statement' ? 'Texto' : `Texto · ${templateLabel}`}
          summary={`${state.headlineA} ${state.headlineB}`}
          focusKeys={['tag', 'headlineA', 'headlineB', 'body', 'chips', 'quoteText', 'kicker', 'metric', 'mythText', 'truthText', 'bookmark', 'checklist']}
        >
          <Field label="Tag superior">
            <TextInput value={state.tag} onChange={(tag) => update({ tag })} uppercase placeholder="DISCIPLINA · CATEGORÍA" field="tag" />
          </Field>
          <div className="-mt-1 flex gap-1.5 overflow-x-auto pb-1 tc-scroll">
            {(state.template === 'manifesto' ? MANIFESTO_TAGS : TAG_PRESETS).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => update({ tag: p })}
                className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] tracking-wider whitespace-nowrap transition ${
                  state.tag === p ? 'border-cyan/60 bg-cyan/10 text-cyan' : 'border-line text-steel hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          {state.template === 'repeat' ? (
            <p className="font-mono text-[10px] leading-relaxed text-steel/70">
              En Repetición la frase de la matriz reemplaza al titular y al párrafo: se edita más abajo.
            </p>
          ) : state.template === 'quote' ? (
            <QuoteEditor state={state} update={update} discipline={getDiscipline()} topic={topic ?? ''} />
          ) : (
          <>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Titular · blanco">
              <TextArea value={state.headlineA} onChange={(headlineA) => update({ headlineA })} rows={2} field="headlineA" />
            </Field>
            <div>
              <div className="mb-1 flex items-baseline justify-between gap-1">
                <span className="truncate font-mono text-[10px] tracking-[0.12em] whitespace-nowrap text-steel uppercase">Remate · naranja</span>
                <button
                  type="button"
                  onClick={() => update({ headlineA: state.headlineB, headlineB: state.headlineA })}
                  title="Intercambia el texto del titular (blanco) y del remate (naranja)"
                  className="shrink-0 rounded border border-line bg-surface px-1 py-px font-mono text-[9px] tracking-wider whitespace-nowrap text-steel transition hover:border-cyan/50 hover:text-cyan"
                >
                  ⇄ INVERTIR
                </button>
              </div>
              <TextArea value={state.headlineB} onChange={(headlineB) => update({ headlineB })} rows={2} ariaLabel="Remate · naranja" field="headlineB" />
            </div>
          </div>
          <p className="-mt-1 font-mono text-[9px] tracking-wider text-steel/60">↵ Enter = salto de línea forzado · *palabra* invierte color</p>
          {state.template === 'statement' &&
            (showKicker ? (
              <>
                <Field
                  label="Barra de cierre naranja"
                  hint={
                    !state.kicker.trim() ? (
                      <button type="button" onClick={() => setKickerOpen(false)} className="font-mono text-[9px] text-steel hover:text-white">
                        ✕ ocultar
                      </button>
                    ) : undefined
                  }
                >
                  <TextArea value={state.kicker} onChange={(kicker) => update({ kicker })} rows={2} field="kicker" placeholder="Remate corto bajo la barra naranja (opcional)" />
                </Field>
                {fields.kickerActive && (
                  <div className="-mt-1 flex items-center justify-between gap-2 rounded border border-fire/50 bg-fire/10 px-2 py-1 font-mono text-[9px] leading-relaxed text-fire" data-testid="kicker-active">
                    <span>⚠ ACTIVO: se ve en la placa y suma {countWords(state.kicker)} palabras al Doctor.</span>
                    <button
                      type="button"
                      onClick={() => {
                        update({ kicker: '' })
                        setKickerOpen(false)
                      }}
                      className="shrink-0 rounded border border-fire/60 px-1.5 py-px font-semibold hover:bg-fire/20"
                    >
                      QUITAR
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => setKickerOpen(true)}
                className="-mt-1 rounded-md border border-dashed border-line px-2 py-1 font-mono text-[10px] tracking-[0.08em] text-steel transition hover:border-fire/50 hover:text-fire"
              >
                + Barra de cierre naranja
              </button>
            ))}
          {slideIndex === 0 && <HookTools {...ai} slideCount={slideCount} />}
          </>
          )}
          {state.template === 'manifesto' && <p className="font-mono text-[10px] text-steel/70">*palabra* invierte el color dentro de la frase.</p>}
          {fields.body && (
            <Field
              label={fields.bodyInherited ? 'Bajada · heredada' : state.template === 'diagram' ? 'Bajada (opcional)' : 'Bajada'}
              hint={<span>*palabra* invierte color · {state.body.length} car.</span>}
            >
              <TextArea value={state.body} onChange={(body) => update({ body })} rows={3} field="body" />
            </Field>
          )}
          {fields.bodyInherited && <Inherited what="Esta bajada viene de otra plantilla y se ve en la placa." onClear={() => update({ body: '' })} />}
          {fields.chips && (
            <Field label={fields.chipsInherited ? 'Datos clave · heredados' : 'Datos clave · cajas tácticas'} hint="uno por línea, con número (máx 4)">
              <TextArea
                value={(state.dataChips ?? []).join('\n')}
                // Campo vacío = sin cajas (antes quedaba [''] guardado como una caja vacía).
                onChange={(v) => update({ dataChips: v.trim() ? v.split('\n').map((c) => c.toUpperCase()).slice(0, 4) : [] })}
                rows={2}
                placeholder={'RIR 1-2\nPAUSA 2-3 MIN\n10-20 SERIES/SEM'}
                field="chips"
              />
            </Field>
          )}
          {fields.chipsInherited && <Inherited what="Estas cajas vienen de otra plantilla y se ven en la placa." onClear={() => update({ dataChips: [] })} />}
          {SCHEMATIC_TEMPLATES.includes(state.template) && (
            <div className="rounded-lg border border-dashed border-line p-2">
              <button type="button" onClick={() => setSchematicOpen((v) => !v)} aria-expanded={schematicOpen} className="flex w-full items-center justify-between font-mono text-[10px] font-semibold tracking-[0.12em] text-cyan uppercase">
                <span>[ 📐 Esquema / Gráfico ]</span>
                <span className="text-steel normal-case">{state.schematic ? SCHEMATIC_KINDS.find((k) => k.id === state.schematic?.kind)?.label : 'sin esquema'} {schematicOpen ? '▴' : '▾'}</span>
              </button>
              {schematicOpen && (
                <div className="mt-2">
                  <SchematicEditor state={state} update={update} />
                </div>
              )}
            </div>
          )}
          {state.template === 'metric' && (
            <>
              <div className="grid grid-cols-[1fr_2fr] gap-2">
                <Field label="Métrica">
                  <TextInput value={state.metricValue} onChange={(metricValue) => update({ metricValue })} placeholder="+14%" field="metric" />
                </Field>
                <Field label="Subtítulo">
                  <TextInput value={state.metricLabel} onChange={(metricLabel) => update({ metricLabel })} uppercase />
                </Field>
              </div>
              <AccentPicker value={state.metricAccent} onChange={(metricAccent) => update({ metricAccent })} options={['orange', 'cyan', 'gold']} />
            </>
          )}

          {state.template === 'compare' && (
            <>
              {(['cardA', 'cardB'] as const).map((key, i) => (
                <div key={key} className="space-y-2 rounded-lg border border-line bg-surface-2/60 p-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <Field label={`Tarjeta ${i === 0 ? 'A' : 'B'} · etiqueta`}>
                      <TextInput value={state[key].label} onChange={(label) => setCard(key, { label })} uppercase />
                    </Field>
                    <Field label="Valor">
                      <TextInput value={state[key].value} onChange={(value) => setCard(key, { value })} />
                    </Field>
                  </div>
                  <TextInput value={state[key].caption} onChange={(caption) => setCard(key, { caption })} placeholder="Descripción" />
                  <AccentPicker value={state[key].accent} onChange={(accent) => setCard(key, { accent })} options={CARD_ACCENTS} />
                </div>
              ))}
              <Field label="Veredicto · oro">
                <TextInput value={state.verdict} onChange={(verdict) => update({ verdict })} uppercase />
              </Field>
            </>
          )}

          {state.template === 'chart' && (
            <>
              <div className="flex gap-1.5 overflow-x-auto pb-1 tc-scroll">
                {CHART_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setChart(p.chart)}
                    className="shrink-0 rounded border border-line px-1.5 py-0.5 font-mono text-[9px] tracking-wider whitespace-nowrap text-steel transition hover:border-cyan/50 hover:text-cyan"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <Segmented<ChartMode>
                value={chart.mode}
                onChange={(mode) => setChart({ mode })}
                options={[
                  { value: 'curve', label: 'CURVA' },
                  { value: 'bars', label: 'BARRAS' },
                  { value: 'gauge', label: 'MEDIDOR' },
                ]}
                size="sm"
              />
              <Field label="Etiqueta de la curva">
                <TextInput value={chart.title} onChange={(title) => setChart({ title })} uppercase placeholder="CADENCIA VS. FUERZA" />
              </Field>
              <div className="flex gap-1.5">
                {TRAINING_PRESETS.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setChart(t.chart)}
                    className="flex-1 rounded-md border border-fire/40 bg-fire/5 px-1.5 py-1 font-mono text-[9px] font-semibold tracking-wider whitespace-nowrap text-fire transition hover:bg-fire/15"
                  >
                    [ {t.label} ]
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Field label="Mínimo">
                  <NumberInput value={chart.min} onChange={(min) => setChart({ min })} />
                </Field>
                <Field label="Máximo">
                  <NumberInput value={chart.max} onChange={(max) => setChart({ max })} />
                </Field>
                <Field label="Unidad">
                  <TextInput value={chart.unit} onChange={(unit) => setChart({ unit })} placeholder="rpm" />
                </Field>
              </div>
              <div className="grid grid-cols-[1fr_2fr] gap-2">
                <Field label="Zona óptima">
                  <TextInput value={chart.zone} onChange={(zone) => setChart({ zone })} placeholder="70-90" />
                </Field>
                <Field label="Leyenda de zona">
                  <TextInput value={chart.zoneLabel} onChange={(zoneLabel) => setChart({ zoneLabel })} />
                </Field>
              </div>

              {chart.mode === 'curve' && (
                <Field label="Forma" plain>
                  <Segmented<CurveShape>
                    value={chart.shape}
                    onChange={(shape) => setChart({ shape })}
                    options={[
                      { value: 'bell', label: '∩ PICO EN ZONA' },
                      { value: 'rise', label: '↗ SUBE' },
                      { value: 'fall', label: '↘ CAE' },
                      { value: 'plateau', label: '▔ MESETA' },
                      { value: 'returns', label: '⌒ RETORNO' },
                    ]}
                    size="sm"
                  />
                </Field>
              )}
              {chart.mode === 'curve' && (
                <>
                  <Toggle
                    label="Curva comparativa (doble trazo)"
                    checked={Boolean(chart.compare)}
                    onChange={(compare) =>
                      setChart(
                        compare && !chart.mainLabel
                          ? { compare, shape: 'plateau', compareShape: 'fall', mainLabel: 'Atleta de fuerza · estímulo continuo', compareLabel: 'Población sedentaria · sin estímulo' }
                          : { compare },
                      )
                    }
                  />
                  {chart.compare && (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <Field label="Trazo principal · cian">
                          <TextInput value={chart.mainLabel ?? ''} onChange={(mainLabel) => setChart({ mainLabel })} />
                        </Field>
                        <Field label="Trazo contraste · rojo">
                          <TextInput value={chart.compareLabel ?? ''} onChange={(compareLabel) => setChart({ compareLabel })} />
                        </Field>
                      </div>
                      <Field label="Forma del contraste" plain>
                        <Segmented<CurveShape>
                          value={chart.compareShape ?? 'fall'}
                          onChange={(compareShape) => setChart({ compareShape })}
                          options={[
                            { value: 'fall', label: '↘ CAE' },
                            { value: 'bell', label: '∩ PICO' },
                            { value: 'rise', label: '↗ SUBE' },
                            { value: 'plateau', label: '▔ MESETA' },
                          ]}
                          size="sm"
                        />
                      </Field>
                    </>
                  )}
                </>
              )}
              {chart.mode === 'bars' && (
                <>
                  <Field label="Etiquetas" hint="separadas por coma">
                    <TextInput value={chart.barLabels} onChange={(barLabels) => setChart({ barLabels })} placeholder="60, 70, 80, 90" />
                  </Field>
                  <Field label="Valores" hint="en cian las que caen en la zona">
                    <TextInput value={chart.barValues} onChange={(barValues) => setChart({ barValues })} placeholder="62, 80, 88, 71" />
                  </Field>
                </>
              )}
              {chart.mode === 'gauge' && (
                <div className="grid grid-cols-3 gap-2">
                  <Field label="Valor actual">
                    <NumberInput value={chart.gaugeValue} onChange={(gaugeValue) => setChart({ gaugeValue })} />
                  </Field>
                  <Field label="Umbral">
                    <NumberInput value={chart.gaugeThreshold} onChange={(gaugeThreshold) => setChart({ gaugeThreshold })} />
                  </Field>
                  <Field label="Rótulo">
                    <TextInput value={chart.gaugeLabel} onChange={(gaugeLabel) => setChart({ gaugeLabel })} />
                  </Field>
                </div>
              )}
            </>
          )}

          {state.template === 'diagram' && (
            <>
              <Segmented<DiagramKind> value={state.diagramKind} onChange={(diagramKind) => update({ diagramKind })} options={DIAGRAM_KINDS} size="sm" />
              <Field label="Color de acento" plain>
                <div className="flex gap-1.5">
                  {(Object.keys(DIAGRAM_ACCENT_HEX) as DiagramAccent[]).map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => update({ diagramAccent: a })}
                      aria-pressed={state.diagramAccent === a}
                      className={`flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[10px] tracking-wider uppercase transition ${
                        state.diagramAccent === a ? 'border-white/60 bg-white/10 text-white' : 'border-line text-steel hover:text-white'
                      }`}
                    >
                      <span className="size-3 rounded-sm" style={{ background: DIAGRAM_ACCENT_HEX[a] }} />
                      {DIAGRAM_ACCENT_LABEL[a]}
                    </button>
                  ))}
                </div>
              </Field>
              {state.diagramKind === 'radar' && (
                <>
                  <RadarEditor radar={diagram.radar} onChange={(p) => setDiagram('radar', p)} />
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Leyenda">
                      <TextInput value={diagram.radar.labelA} onChange={(labelA) => setDiagram('radar', { labelA })} />
                    </Field>
                    {diagram.radar.compare.trim() && (
                      <Field label="Leyenda comparación">
                        <TextInput value={diagram.radar.labelB} onChange={(labelB) => setDiagram('radar', { labelB })} />
                      </Field>
                    )}
                  </div>
                </>
              )}
              {state.diagramKind === 'circles' && (
                <>
                  <Field label="Divisiones por círculo" hint="el último se repite con 1 parte destacada">
                    <TextInput value={diagram.circles.divisions} onChange={(divisions) => setDiagram('circles', { divisions })} placeholder="1, 3, 12" />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    {[0, 1, 2, 3].map((i) => {
                      const caps = diagram.circles.captions.split('\n')
                      return (
                        <Field key={i} label={`Círculo ${i + 1}${i === 3 ? ' · destacado' : ''}`}>
                          <TextInput
                            value={caps[i] ?? ''}
                            onChange={(v) => {
                              const next = [0, 1, 2, 3].map((j) => (j === i ? v : (caps[j] ?? '')))
                              setDiagram('circles', { captions: next.join('\n') })
                            }}
                          />
                        </Field>
                      )
                    })}
                  </div>
                </>
              )}
              {state.diagramKind === 'domino' && (
                <>
                  <Field label="Cantidad de fichas">
                    <Range value={diagram.domino.count} onChange={(count) => setDiagram('domino', { count })} min={4} max={9} />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Inicio">
                      <TextInput value={diagram.domino.start} onChange={(start) => setDiagram('domino', { start })} />
                    </Field>
                    <Field label="Final">
                      <TextInput value={diagram.domino.end} onChange={(end) => setDiagram('domino', { end })} />
                    </Field>
                  </div>
                  <Field label="Rótulo por ficha" hint="uno por línea · opcional">
                    <TextArea value={diagram.domino.labels ?? ''} onChange={(labels) => setDiagram('domino', { labels })} rows={3} />
                  </Field>
                </>
              )}
              {state.diagramKind === 'funnel' && diagram.funnel && (
                <Field label="Niveles del embudo" hint="3 o 4 · uno por línea, de lo general a lo seleccionado">
                  <TextArea value={diagram.funnel.levels} onChange={(levels) => setDiagram('funnel', { levels })} rows={4} />
                </Field>
              )}
              {state.diagramKind === 'versus' && diagram.versus && (
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Columna izquierda · ✗">
                    <TextInput value={diagram.versus.leftTitle} onChange={(leftTitle) => setDiagram('versus', { leftTitle })} uppercase placeholder="MITO" />
                  </Field>
                  <Field label="Columna derecha · ✓">
                    <TextInput value={diagram.versus.rightTitle} onChange={(rightTitle) => setDiagram('versus', { rightTitle })} uppercase placeholder="REALIDAD" />
                  </Field>
                  <Field label="Ítems ✗" hint="uno por línea">
                    <TextArea value={diagram.versus.left} onChange={(left) => setDiagram('versus', { left })} rows={4} />
                  </Field>
                  <Field label="Ítems ✓" hint="uno por línea">
                    <TextArea value={diagram.versus.right} onChange={(right) => setDiagram('versus', { right })} rows={4} />
                  </Field>
                </div>
              )}
              {state.diagramKind === 'curve' && (
                <div className="grid grid-cols-3 gap-2">
                  <Field label="Tramo caótico · ruido">
                    <TextInput value={diagram.trajectory.noise} onChange={(noise) => setDiagram('trajectory', { noise })} />
                  </Field>
                  <Field label="Tramo limpio · claridad">
                    <TextInput value={diagram.trajectory.clarity} onChange={(clarity) => setDiagram('trajectory', { clarity })} />
                  </Field>
                  <Field label="Meta (bandera)">
                    <TextInput value={diagram.trajectory.goal} onChange={(goal) => setDiagram('trajectory', { goal })} />
                  </Field>
                </div>
              )}
            </>
          )}

          {isStruct(state.template) && <StructEditor state={state} update={update} />}

          {state.template === 'opus' && <OpusEditor state={state} update={update} />}
          {state.template === 'athletic' && <AthleticEditor state={state} update={update} />}
          {state.template === 'workout' && <WorkoutEditor state={state} update={update} />}
          {state.template === 'fix' && <FixEditor state={state} update={update} addImage={addImage} resolveImage={resolveImage} />}
          {state.template === 'case' && <CaseEditor state={state} update={update} />}
          {state.template === 'myth' && <MythEditor state={state} update={update} />}
          {state.template === 'service' && (
            <p className="font-mono text-[10px] leading-relaxed text-steel/80">▸ Programa, pilares, cupos y CTA se editan en «03 · CTA / Servicios Coach JP».</p>
          )}
          {state.template === 'essay' && (
            <Field label="Párrafos" hint="línea en blanco = párrafo nuevo · MAYÚSCULAS = remate en Chakra">
              <TextArea value={(state.essayParas ?? []).join('\n\n')} onChange={(v) => update({ essayParas: v.split(/\n[ \t]*\n/) })} rows={9} />
            </Field>
          )}
          {state.template === 'bookmark' && <BookmarkEditor state={state} update={update} auto={bookmarkAuto} />}

          {state.template === 'repeat' && (
            <>
              <Segmented<RepeatMode>
                value={state.repeatMode}
                onChange={(repeatMode) => update({ repeatMode })}
                options={[
                  { value: 'diagonal', label: 'DIAGONAL' },
                  { value: 'echo', label: 'ECO' },
                  { value: 'kinetic', label: 'KINETIC' },
                  { value: 'justified', label: 'BLOQUE' },
                ]}
                size="sm"
              />
              <p className="-mt-1 font-mono text-[10px] tracking-[0.12em] text-steel/70 uppercase">{REPEAT_MODE_HINT[state.repeatMode]}</p>
              <Field
                label={
                  state.repeatMode === 'diagonal' || state.repeatMode === 'justified'
                    ? 'Frase'
                    : state.repeatMode === 'kinetic'
                      ? 'Palabra o frase corta (1-2 palabras)'
                      : 'Frase (ideal 1-2 palabras clave)'
                }
                hint={state.repeatMode !== 'diagonal' ? undefined : `${state.repeatPhrase.trim().split(/\s+/).filter(Boolean).length} palabras = renglones`}
              >
                <TextArea value={state.repeatPhrase} onChange={(repeatPhrase) => update({ repeatPhrase })} rows={3} />
              </Field>
              {state.repeatMode === 'diagonal' && (
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Orientación" plain>
                    <Segmented<RepeatDirection>
                      value={state.repeatDirection ?? 'down'}
                      onChange={(repeatDirection) => update({ repeatDirection })}
                      options={[
                        { value: 'up', label: '↗ ASCENDENTE' },
                        { value: 'down', label: '↘ DESCENDENTE' },
                      ]}
                      size="sm"
                    />
                  </Field>
                  <Field label="Giro del bloque">
                    <Range value={state.repeatTilt ?? 0} onChange={(repeatTilt) => update({ repeatTilt })} min={-30} max={30} step={1} suffix="°" />
                  </Field>
                </div>
              )}
              {state.repeatMode === 'kinetic' && (
                <Toggle label="Desplazamiento escalonado (−10 % / 0 / +10 %)" checked={state.repeatStagger !== false} onChange={(repeatStagger) => update({ repeatStagger })} />
              )}
              {state.repeatMode === 'echo' && (
                <>
                  <Field label="Palabra clave en acento" hint="de la frase central · opcional">
                    <TextInput value={state.repeatKeyword ?? ''} onChange={(repeatKeyword) => update({ repeatKeyword })} uppercase placeholder="EJ: CONTRA" />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Repeticiones">
                      <Range value={state.repeatCount} onChange={(repeatCount) => update({ repeatCount })} min={3} max={9} step={2} />
                    </Field>
                    <Field label="Frase central">
                      <Range value={state.repeatCenterScale} onChange={(repeatCenterScale) => update({ repeatCenterScale })} min={100} max={180} step={5} suffix="%" />
                    </Field>
                  </div>
                  <Toggle label="Banda oscura detrás de la central" checked={state.repeatBand} onChange={(repeatBand) => update({ repeatBand })} />
                </>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Field label="Escala del texto">
                  <Range value={state.repeatScale} onChange={(repeatScale) => update({ repeatScale })} min={40} max={100} step={5} suffix="%" />
                </Field>
                <Field label="Interlineado" hint={state.repeatLeading === 100 ? 'auto' : undefined}>
                  <Range value={state.repeatLeading} onChange={(repeatLeading) => update({ repeatLeading })} min={60} max={140} step={5} suffix="%" />
                </Field>
              </div>
              <Field label={state.repeatMode === 'diagonal' ? 'Color de la diagonal' : 'Color de la frase encendida'} plain>
                <Segmented<RepeatAccent>
                  value={state.repeatAccent}
                  onChange={(repeatAccent) => update({ repeatAccent })}
                  options={(Object.keys(REPEAT_ACCENT_LABEL) as RepeatAccent[]).map((a) => ({ value: a, label: REPEAT_ACCENT_LABEL[a].toUpperCase() }))}
                  size="sm"
                />
              </Field>
            </>
          )}

          {state.template === 'manifesto' && (
            <>
              <Field label="Subtítulo / autor" hint="opcional">
                <div className="flex gap-2">
                  <TextInput value={state.manifestoAuthor} onChange={(manifestoAuthor) => update({ manifestoAuthor })} uppercase placeholder="Vacío = sin firma" />
                  {state.manifestoAuthor !== DEFAULT_AUTHOR && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        update({ manifestoAuthor: DEFAULT_AUTHOR })
                      }}
                      className="shrink-0 rounded-md border border-line px-2 font-mono text-[9px] text-steel hover:text-cyan"
                    >
                      DEFAULT
                    </button>
                  )}
                </div>
              </Field>
              <Field label="Estilo" plain>
                <Segmented<ManifestoStyle>
                  value={state.manifestoStyle}
                  onChange={(manifestoStyle) => update({ manifestoStyle })}
                  options={[
                    { value: 'bar', label: '▌ BARRA NARANJA' },
                    { value: 'quotes', label: '« COMILLAS »' },
                  ]}
                  size="sm"
                />
              </Field>
            </>
          )}

        </Section>
      )}

      {tab === 'style' && (
        <Section index="01" title="Marca y plantilla" summary={`${templateLabel}`} focusKeys={['template']}>
          {brandKit}
          <div>
            <p className="mb-1 font-mono text-[9px] tracking-[0.14em] text-steel/70 uppercase">Plantilla de esta placa</p>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-surface-2 p-0.5 outline-none" data-testid="quick-templates" data-field="template" tabIndex={-1}>
              {QUICK_TEMPLATES.map((id) => templateButton(id))}
            </div>
            {!QUICK_TEMPLATES.includes(state.template) && !allTemplates && (
              <p className="mt-1 font-mono text-[9px] text-cyan">Actual: {TEMPLATES.find((t) => t.id === state.template)?.n} · {templateLabel}</p>
            )}
            <button
              type="button"
              onClick={() => setAllTemplates((v) => !v)}
              aria-expanded={allTemplates}
              className="mt-1.5 w-full rounded-md border border-dashed border-line py-1.5 font-mono text-[10px] tracking-[0.1em] text-steel transition hover:border-cyan/50 hover:text-cyan"
            >
              {allTemplates ? '[ Ocultar catálogo ▴ ]' : `[ Ver las ${TEMPLATES.length} plantillas ▾ ]`}
            </button>
            {allTemplates &&
              TEMPLATE_GROUPS.map((g) => (
                <div key={g.label} className="mt-2">
                  <p className="mb-1 font-mono text-[9px] tracking-[0.14em] text-steel/70 uppercase">{g.label}</p>
                  <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-surface-2 p-0.5">{TEMPLATES.filter((t) => g.ids.includes(t.id)).map((t) => templateButton(t.id))}</div>
                </div>
              ))}
          </div>
        </Section>
      )}

      {tab === 'style' && (
        <Section index="02" title="📐 Esquema / Gráfico" summary={state.schematic ? SCHEMATIC_KINDS.find((k) => k.id === state.schematic?.kind)?.label : 'Sin esquema'} defaultOpen={Boolean(state.schematic)} focusKeys={['schematic']}>
          <SchematicEditor state={state} update={update} />
        </Section>
      )}

      {tab === 'style' && (
        <Section
          index="03"
          title="🏷 Stickers tácticos"
          summary={(state.tacticalStickers ?? []).length ? (state.tacticalStickers ?? []).map((x) => stickerLabel(x.kind)).join(' · ') : 'Sin stickers'}
          defaultOpen={false}
          focusKeys={['stickers']}
        >
          <StickerDrawer state={state} update={update} />
        </Section>
      )}

      {tab === 'style' && (
        <Section
          index="04"
          title="Foto de fondo"
          help="Cada placa tiene su propia foto. Subí una sólo para esta placa o elegila del banco de fotos reales (atletas, sala, técnica, etiquetadas por disciplina): el generador y el Plan Semanal usan una acorde al tema. Viven en este navegador y viajan en el respaldo .json de la Biblioteca de proyectos."
          focusKeys={['bg']}
          summary={(state.bgStyle ?? 'photo') !== 'photo' ? `Sin foto · ${BG_STYLE_LABEL[state.bgStyle]}` : bgImage ? 'Foto activa' : 'Sin foto'}
          defaultOpen={Boolean(bgImage)}
        >
          {state.template !== 'athletic' && (
            <Field label="Tipo de fondo" plain>
              <Segmented<BgStyle>
                value={state.bgStyle ?? 'photo'}
                // B/N Atleta: la foto pasa a blanco y negro de alto contraste con velo oscuro.
                onChange={(bgStyle) => update(bgStyle === 'photo' ? { bgStyle, bgMono: true } : { bgStyle })}
                options={(Object.keys(BG_STYLE_LABEL) as BgStyle[]).map((value) => ({ value, label: BG_STYLE_LABEL[value] }))}
                size="sm"
              />
            </Field>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={loadingImg}
              data-field="bg"
              title="Subir una foto sólo para esta placa"
              className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-dashed border-cyan/40 bg-cyan/5 px-2.5 py-2 text-left font-mono text-[10px] tracking-[0.08em] text-cyan transition hover:bg-cyan/10 disabled:opacity-60"
            >
              {bgImage && <img src={bgImage} alt="" className="size-6 shrink-0 rounded object-cover ring-1 ring-line" />}
              <span className="truncate">{loadingImg ? 'PROCESANDO…' : bgImage ? '+ CAMBIAR FOTO' : '+ SUBIR FOTO'}</span>
            </button>
            {photoBank && state.template !== 'athletic' && (
              <button
                type="button"
                onClick={() => setBankOpen((v) => !v)}
                aria-expanded={bankOpen}
                className={`shrink-0 rounded-md border px-2.5 py-2 font-mono text-[10px] tracking-[0.06em] whitespace-nowrap transition ${bankOpen ? 'border-cyan/60 bg-cyan/10 text-cyan' : 'border-line text-steel hover:text-white'}`}
              >
                🖼 Banco de fotos reales ({photoBank.bank.photos.length}) {bankOpen ? '▴' : '▾'}
              </button>
            )}
            {bgImage && (
              <button
                type="button"
                onClick={() => setBgImage(null)}
                aria-label="Quitar foto"
                className="shrink-0 rounded-md border border-line px-2 font-mono text-[10px] text-steel transition hover:border-fire/60 hover:text-fire"
              >
                ✕
              </button>
            )}
          </div>
          {bankOpen && photoBank && state.template !== 'athletic' && <PhotoBankPanel api={photoBank} currentId={state.bgImageId} onUse={(id) => update(photoBackground(id))} />}
          {bgImage && (state.bgStyle ?? 'photo') === 'photo' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Velo">
                  <Range value={state.bgOverlay} onChange={(bgOverlay) => update({ bgOverlay })} min={0} max={90} suffix="%" />
                </Field>
                <Field label="Zoom">
                  <Range value={state.bgZoom} onChange={(bgZoom) => update({ bgZoom })} min={100} max={160} suffix="%" />
                </Field>
              </div>
              <button
                type="button"
                onClick={() => setPhotoMore((v) => !v)}
                aria-expanded={photoMore}
                className="w-full rounded-md border border-dashed border-line py-1 font-mono text-[9px] tracking-[0.1em] text-steel transition hover:text-white"
              >
                {photoMore ? 'MENOS AJUSTES DE FOTO ▴' : 'MÁS AJUSTES DE FOTO (B/N, VIÑETA, ENCUADRE) ▾'}
              </button>
              {photoMore && (
                <>
                  <Toggle label="[ Tratamiento táctico B/N ]" checked={state.bgMono} onChange={(bgMono) => update({ bgMono })} />
                  <Toggle label="Gradiente de contraste" checked={state.bgGradient} onChange={(bgGradient) => update({ bgGradient })} />
                  <Field label="🌑 Gradiente inferior / viñeta">
                    <Range value={state.bgVignette ?? 0} onChange={(bgVignette) => update({ bgVignette })} min={0} max={100} step={5} suffix="%" />
                  </Field>
                  <Toggle label="Placa sólida flotante" checked={state.floatingPlate} onChange={(floatingPlate) => update({ floatingPlate })} />
                  <div className="space-y-2 rounded-lg border border-line bg-surface-2/60 p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] tracking-[0.12em] text-steel uppercase">Encuadre de la foto</span>
                      <button
                        type="button"
                        onClick={() => update({ bgZoom: 100, bgX: 0, bgY: 0 })}
                        disabled={state.bgZoom === 100 && state.bgX === 0 && state.bgY === 0}
                        className="rounded border border-line px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-steel transition hover:border-cyan/50 hover:text-cyan disabled:opacity-40"
                      >
                        ⌖ CENTRAR / RESET FONDO
                      </button>
                    </div>
                    <Field label="Posición vertical (Y)" hint="+ baja la foto">
                      <Range value={state.bgY} onChange={(bgY) => update({ bgY })} min={-50} max={50} suffix="%" />
                    </Field>
                    <Field label="Posición horizontal (X)" hint="+ la corre a la derecha">
                      <Range value={state.bgX} onChange={(bgX) => update({ bgX })} min={-50} max={50} suffix="%" />
                    </Field>
                    {state.bgZoom === 100 && (
                      <p className="font-mono text-[9px] leading-relaxed text-steel/60">
                        Con zoom 100 % sólo se desplaza sobre el lado que sobra: subí el zoom para ganar recorrido.
                      </p>
                    )}
                  </div>
                </>
              )}
              {!bgPersisted && <p className="font-mono text-[10px] text-gold/80">La foto es muy pesada para guardarse: se usa en esta sesión.</p>}
            </>
          )}
        </Section>
      )}

      {tab === 'style' && (
        <div className="space-y-2 border-b border-line px-4 py-3" data-testid="style-quick">
          <Field label="Tema" plain>
            <Segmented<ThemeId>
              value={state.theme}
              onChange={(theme) => update({ theme })}
              options={(Object.keys(THEME_LABEL) as ThemeId[]).map((t) => ({ value: t, label: `[ ${THEME_LABEL[t]} ]` }))}
              size="sm"
            />
          </Field>
          {state.theme === 'paper' && !PAPER_TEMPLATES.includes(state.template) && (
            <p className="font-mono text-[9px] leading-relaxed text-gold/80">Minimal Paper aplica a Sentencia, Métrica, A/B, Gráfico, Mito, Diagrama, Repetición y estructuras; esta plantilla queda en Táctico Dark.</p>
          )}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => update({ accentSwap: !state.accentSwap })}
              aria-pressed={Boolean(state.accentSwap)}
              title="Alterna naranja ⇄ cian en toda la placa"
              className={`flex min-w-[150px] flex-1 items-center justify-center gap-1.5 rounded-md border py-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap transition ${
                state.accentSwap ? 'border-cyan/70 bg-cyan/10 text-cyan' : 'border-fire/60 bg-fire/10 text-fire'
              }`}
            >
              <span className="size-3 rounded-sm" style={{ background: state.accentSwap ? '#38BDF8' : '#EA580C' }} />⚡ SWAP ACCENT · {state.accentSwap ? 'CIAN' : 'NARANJA'}
            </button>
            {onCopyStyle && slideCount > 1 && (
              <button
                type="button"
                onClick={onCopyStyle}
                title="Replica tipografía, viñeta y paleta de acentos de esta placa en todas las del set"
                className="min-w-[150px] flex-1 rounded-md border border-cyan/50 bg-cyan/5 px-2 py-1.5 font-mono text-[10px] font-semibold tracking-[0.06em] text-cyan transition hover:bg-cyan/10"
              >
                [ 📋 Copiar estilo a todas las placas ]
              </button>
            )}
          </div>
        </div>
      )}

      {tab === 'style' && (
        <Section
          index="05"
          title="Ajustes finos de tipografía"
          summary={`${HEADLINE_FONTS[state.headlineFont].label} · ${state.headlineScale}% · ${ALIGN_LABEL[state.contentAlign]}`}
          defaultOpen={false}
        >
          <button
            type="button"
            onClick={() =>
              update({
                typePreset: 'none',
                headlineFont: 'chakra',
                headlineScale: DEFAULT_STATE.headlineScale,
                contentAlign: DEFAULT_STATE.contentAlign,
                contentGap: DEFAULT_STATE.contentGap,
                remateNewLine: DEFAULT_STATE.remateNewLine,
                remateGap: DEFAULT_STATE.remateGap,
                headlineAdjust: undefined,
                bodyScale: undefined,
              })
            }
            className="w-full rounded-md border border-line py-1.5 font-mono text-[10px] tracking-[0.12em] text-steel transition hover:border-cyan/50 hover:text-cyan"
          >
            [ ⟲ RESET TIPOGRÁFICO ]
          </button>
          <Field label="Preset tipográfico" plain>
            <div className="grid grid-cols-3 gap-1.5">
              {TYPE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  title={p.hint}
                  onClick={() => update({ typePreset: state.typePreset === p.id ? 'none' : (p.id as TypePreset) })}
                  aria-pressed={state.typePreset === p.id}
                  className={`rounded-md border px-1 py-1.5 font-mono text-[9px] font-semibold tracking-wider whitespace-nowrap transition ${
                    state.typePreset === p.id ? 'border-cyan/70 bg-cyan/15 text-cyan' : 'border-line text-steel hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </Field>
          <Toggle label="↵ Remate en renglón nuevo" checked={state.remateNewLine !== false} onChange={(remateNewLine) => update({ remateNewLine })} />
          {state.remateNewLine !== false && (
            <Field label="Separación titular → remate" hint={(state.remateGap ?? 0) === 0 ? 'interlineado' : undefined}>
              <Range value={state.remateGap ?? 0} onChange={(remateGap) => update({ remateGap })} min={0} max={60} step={2} suffix="%" />
            </Field>
          )}
          <Field label="Separación titular ↔ bloque" hint={state.contentGap === 100 ? 'base' : undefined}>
            <Range value={state.contentGap} onChange={(contentGap) => update({ contentGap })} min={30} max={250} step={5} suffix="%" />
          </Field>
          <Field label="Alineación vertical" plain>
            <Segmented<ContentAlign>
              value={state.contentAlign}
              onChange={(contentAlign) => update({ contentAlign })}
              options={(['auto', 'top', 'center', 'bottom'] as ContentAlign[]).map((a) => ({ value: a, label: `[ ${ALIGN_LABEL[a]} ]` }))}
              size="sm"
            />
          </Field>
          <Field label="Familia tipográfica" plain>
            <Segmented<HeadlineFont>
              value={state.headlineFont}
              onChange={(headlineFont) => update({ headlineFont, typePreset: 'none' })}
              options={(Object.keys(HEADLINE_FONTS) as HeadlineFont[]).map((k) => ({ value: k, label: HEADLINE_FONTS[k].label }))}
              size="sm"
            />
          </Field>
          <Field label="Escala del titular">
            <Range value={state.headlineScale} onChange={(headlineScale) => update({ headlineScale })} min={60} max={140} step={2} suffix="%" />
          </Field>
          {state.nudge && Object.keys(state.nudge).length > 0 && (
            <button type="button" onClick={() => update({ nudge: undefined })} className="w-full rounded-md border border-line py-1.5 font-mono text-[10px] tracking-[0.12em] text-steel transition hover:border-cyan/50 hover:text-cyan">
              [ ⟲ RESTABLECER AJUSTES DEL LIENZO ]
            </button>
          )}
        </Section>
      )}

      {tab === 'export' && (
        <Section index="01" title="Carrusel continuo" help="El carrusel como una sola pieza: lo que cruza el borde de una placa sigue en la próxima." summary={[state.seamlessThread && 'Hilo', state.panoramaImageId && 'Panorámica'].filter(Boolean).join(' · ') || 'Placas sueltas'} defaultOpen>
          <SeamlessControls state={state} update={update} addImage={addImage} resolveImage={resolveImage} slideCount={slideCount} />
        </Section>
      )}

      {tab === 'export' && (
        <Section
          index="02"
          title="Historias 9:16"
          help="Con ⇅ REMIX 9:16 (barra superior) el carrusel pasa a historias con stickers asignados; el texto se reacomoda por encima de la zona del sticker."
          summary={state.aspect === 'story' ? `Sticker: ${STICKER_OPTIONS.find((o) => o.value === (state.storySticker ?? 'none'))?.label}` : 'Feed 4:5'}
          defaultOpen
        >
          <p className="-mt-1 font-mono text-[9px] tracking-[0.06em] text-steel/70">{state.aspect === 'story' ? 'Zona reservada para el sticker de esta historia.' : 'En 4:5 el sticker se usa al pasar a 9:16.'}</p>
          <Field label="Sticker de esta placa" plain>
            <Segmented<StickerKind> value={state.storySticker ?? 'none'} onChange={(storySticker) => update({ storySticker })} options={STICKER_OPTIONS} size="sm" />
          </Field>
          {(state.storySticker ?? 'none') !== 'none' && (
            <p className="font-mono text-[9px] leading-relaxed text-steel/60">▸ {STICKER_SPEC[state.storySticker as Exclude<StickerKind, 'none'>].hint}</p>
          )}
        </Section>
      )}

      {tab === 'text' && state.template !== 'manifesto' && state.template !== 'repeat' && (
        <Section index="02" title="Fuente científica" summary={state.citeMain.trim() ? `${CITE_MARK[citation?.state ?? 'none']}${state.citeMain.split('·')[0].trim()}` : 'Sin cita'} defaultOpen={false} focusKeys={['cite']}>
          <div className="tc-scroll -mt-1 flex gap-1.5 overflow-x-auto pb-1">
            {CITATION_LIBRARY.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => update({ citeMain: c.main, citeSub: c.sub })}
                title={`${c.main} — ${c.sub}`}
                className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] tracking-wider whitespace-nowrap transition ${
                  state.citeMain === c.main ? 'border-cyan/60 bg-cyan/10 text-cyan' : 'border-line text-steel hover:text-white'
                }`}
              >
                [ {c.label} ]
              </button>
            ))}
          </div>
          <TextInput value={state.citeMain} onChange={(citeMain) => update({ citeMain })} uppercase placeholder="AUTOR Y COL., AÑO · REVISTA" field="cite" />
          <TextInput value={state.citeSub} onChange={(citeSub) => update({ citeSub })} placeholder="Descripción del estudio" />
          <PaperBadge status={citation} onRecheck={onRecheckCitation} onFix={(citeMain) => update({ citeMain })} />
          <PaperPicker state={state} update={update} />
          <CitationSuggester {...ai} />
        </Section>
      )}

      {tab === 'text' && (
        <Section
          index="03"
          title="CTA / Servicios Coach JP"
          summary={state.template === 'service' ? (state.serviceMode === 'catalog' ? `Catálogo · ${state.serviceCatalog.length} disciplinas` : `Ficha · ${SERVICE_BY_ID[state.serviceSport]?.label ?? ''}`) : 'Llamado a la acción para la placa de cierre'}
          defaultOpen={state.template === 'service'}
        >
          <ServicesPanel state={state} update={update} onCaption={onCaption} />
        </Section>
      )}
    </div>
  )
}

/** Aviso de texto heredado de otra plantilla que igual se ve en la placa (y suma al Doctor). */
function Inherited({ what, onClear }: { what: string; onClear: () => void }) {
  return (
    <div className="-mt-1 flex items-center justify-between gap-2 rounded border border-gold/40 bg-gold/5 px-2 py-1 font-mono text-[9px] leading-relaxed text-gold">
      <span>⚠ {what}</span>
      <button type="button" onClick={onClear} className="shrink-0 rounded border border-gold/50 px-1.5 py-px font-semibold hover:bg-gold/15">
        QUITAR
      </button>
    </div>
  )
}
