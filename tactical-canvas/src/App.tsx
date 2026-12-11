import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { BrandBar } from './components/BrandBar'
import { ModeSwitch, type WorkMode } from './components/ModeSwitch'
import { ControlPanel, type PanelTab } from './components/controls/ControlPanel'
import { normalizeTab, PanelTabs } from './components/PanelTabs'
import { FOCUS_EVENT } from './components/controls/primitives'
import { ScriptImporter } from './components/ScriptImporter'
import { AiStudio, type StudioResultMeta } from './components/AiStudio'
import { kitPatch } from './lib/brandKits'
import { EditBar } from './components/EditBar'
import { bankResult, CONTENT_BANK } from './data/contentBank'
import type { GenerationResult } from './lib/ai/parser'
import { useExportPng } from './components/ExportButtons'
import { Menu, MenuItem } from './components/Menu'
import { CreateDrawer } from './components/CreateDrawer'
import type { CanvasPick } from './components/CanvasGizmo'
import { pickTarget } from './lib/canvasFocus'
import { Preview } from './components/Preview'
import { AiGenerator } from './components/AiGenerator'
import { SlideBar } from './components/SlideBar'
import { DEFAULT_STATE } from './defaults'
import { harmonizeChart } from './lib/chartPillar'
import { deriveBookmarkPoints, resolveBookmark } from './lib/bookmark'
import { DEFAULT_AI_SETTINGS, regenerateSlide, type AiSettings, type Discipline, type EditorialTone } from './lib/ai'
import { ASPECTS } from './lib/brand'
import { canShareFiles, downloadBlob, EXPORT_FORMATS, renderPng, shareBlobs, slugify, type ExportFormat } from './lib/exporter'
import { withExt } from './lib/exportBudget'
import { zipFiles } from './lib/zip'
import { remixToStories } from './lib/remix'
import { diagnose, SCORE_COLOR, type DoctorFix } from './lib/retentionDoctor'
import { RetentionDoctor } from './components/RetentionDoctor'
import { WEEKLY_PACK } from './lib/weeklyPack'
import { deckImageIds, suggestName } from './lib/projects'
import { useViewportHeight } from './hooks/useViewportHeight'
import { ProjectBar } from './components/ProjectBar'
import { ProjectLibrary } from './components/ProjectLibrary'
import { FeedGridPreview } from './components/FeedGridPreview'
import { usePhotoLuma } from './hooks/usePhotoLuma'
import { CaptionBar } from './components/CaptionBar'
import { BrandKitBar } from './components/controls/BrandKitBar'
import { dropLegacyBackground, pruneBackgrounds, readLegacyBackground, useBackgroundImages } from './hooks/useBackgroundImage'
import { useMediaQuery } from './hooks/useMediaQuery'
import { usePersistentState } from './hooks/usePersistentState'
import { useUndoHistory } from './hooks/useUndoHistory'
import { useDeck } from './hooks/useDeck'
import { useProjects } from './hooks/useProjects'
import { useWeeklyPlan } from './hooks/useWeeklyPlan'
import { useCitationChecks } from './hooks/useCitationChecks'
import { usePhotoBank } from './hooks/usePhotoBank'
import { applyFixes, fallbackCaption, GLOBAL_KEYS, BG_KEYS, isBlank, isPristine, sig } from './lib/deck'
import { measureClipping, measureStickers } from './lib/stickerMeasure'
import type { StickerAudit } from './lib/visuals'
import { rendersStickers } from './lib/retentionDoctor'
import type { AspectId, CanvasState } from './types'


// Video Studio en un chunk aparte: el editor de placas no carga su código hasta que se usa.
const VideoStudio = lazy(() => import('./video/VideoStudio'))


const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function App() {
  const { deck, setDeck, slides, active, state, update, copyStyle, applyKit, nudge, applyGeneration, moveSlide, selectSlide, addSlide, insertSlide, removeSlide, setCaption, caption, remix } = useDeck()
  // Placa de guardado sin viñetas propias: se extraen del resto del carrusel en cada render.
  const bookmarkAuto = state.template === 'bookmark' ? deriveBookmarkPoints(slides, active) : []
  const canvasState: CanvasState =
    state.template === 'bookmark' && !state.bookmarkData ? { ...state, bookmarkData: resolveBookmark(state, slides, active) } : state
  const canvasRef = useRef<HTMLDivElement>(null)
  /** Panel inferior con scroll propio (celular): ahí se enfocan los campos tocados en el lienzo. */
  const mobilePanelRef = useRef<HTMLDivElement>(null)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [exporting, setExporting] = useState<string | null>(null)
  // Deshacer / rehacer: cualquier edición del set (no la selección de placa ni la exportación).
  const history = useUndoHistory(deck, setDeck, {
    meaningful: (a, b) => a.slides !== b.slides || a.caption !== b.caption,
    paused: Boolean(exporting),
  })
  // Modo de trabajo: placas o video. Cada uno conserva su estado al alternar.
  const [modeState, setModeState] = usePersistentState<{ mode: WorkMode }>('jp-tactical-canvas:mode', { mode: 'canvas' })
  const mode = modeState.mode
  const [videoVisited, setVideoVisited] = useState(mode === 'video')
  // ⌘/Ctrl+Z deshace y ⌘/Ctrl+⇧+Z (o Ctrl+Y) rehace. Dentro de un campo de texto manda el deshacer
  // nativo del campo; en el Video Studio, sus propios atajos.
  const { undo, redo } = history
  useEffect(() => {
    if (mode !== 'canvas') return
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      const k = e.key.toLowerCase()
      if (k === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
      } else if ((k === 'z' && e.shiftKey) || k === 'y') {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, undo, redo])
  const setMode = (m: WorkMode) => {
    if (m === 'video') setVideoVisited(true)
    setModeState({ mode: m })
  }
  // Simulador de UI de Instagram (sólo pantalla; nunca entra en el PNG ni en el ZIP).
  const [overlay, setOverlay] = useState(false)
  // Guía de recorte de la grilla del perfil (sólo pantalla; nunca entra en el PNG).
  const [gridGuide, setGridGuide] = useState(false)
  // Vista previa en grilla 3×3 del perfil (modal; sólo pantalla).
  const [feedGrid, setFeedGrid] = useState(false)
  // Fotos de todas las placas: fondo y las imágenes propias de Error vs Corrección.
  const bg = useBackgroundImages(slides.flatMap((s) => [s.bgImageId, s.fixWrongImageId, s.fixRightImageId, s.panoramaImageId]).filter((id): id is string => Boolean(id)))
  const bgImage = bg.get(state.bgImageId)
  // Biblioteca de proyectos y Plan Semanal (el set suelto se guarda como borrador antes de reemplazarlo).
  // Banco de fotos reales etiquetadas: el generador y el Plan Semanal eligen una acorde al tema.
  const photos = usePhotoBank(bg)
  const { library, libraryFull, libraryOpen, setLibraryOpen, saveDraftIfNeeded, projectActions, currentProject, openLibrary } = useProjects({
    deck,
    setDeck,
    canvasRef,
    aspect: state.aspect,
    photoBank: photos.bank.photos,
    onImportPhotos: photos.importPhotos,
    // Catálogo Coach JP: mismo camino que un guion pegado, marcado hasta la primera edición.
    onOpenCatalog: (c) => applyExternal(bankResult(c), { topic: c.title, discipline: c.discipline, catalogId: c.id }),
  })
  const { weekly, loadDay } = useWeeklyPlan({ deck, setDeck, bg, saveDraftIfNeeded, takePhoto: photos.take })
  // Doctor de retención: diagnóstico en vivo del set (la foto de cada placa se mide una vez).
  const photoId = (s: CanvasState) => s.panoramaImageId ?? ((s.bgStyle ?? 'photo') === 'photo' ? s.bgImageId : null)
  const luma = usePhotoLuma(slides.map(photoId), bg.get)
  // Verificador de papers: cada cita científica visible del set se contrasta con Crossref / PubMed.
  const citations = useCitationChecks(slides.filter((s) => !['manifesto', 'repeat', 'quote'].includes(s.template)).map((s) => s.citeMain))
  // Stickers tácticos: se miden en el lienzo real cada vez que se ve una placa (por huella de la placa).
  const [stickerAudits, setStickerAudits] = useState<Record<string, StickerAudit[]>>({})
  // Texto cortado (… / line-clamp / bloque desbordado), medido igual que los stickers: por huella de placa.
  const [clipAudits, setClipAudits] = useState<Record<string, string[]>>({})
  const hasStickers = (s: CanvasState) => rendersStickers(s.template) && (s.tacticalStickers ?? []).length > 0
  const activeStickerSig = sig(state)
  useEffect(() => {
    let raf = 0
    let alive = true
    const measure = () => {
      raf = requestAnimationFrame(() => {
        if (!alive) return
        const cut = measureClipping(canvasRef.current)
        setClipAudits((m) => (JSON.stringify(m[activeStickerSig]) === JSON.stringify(cut) ? m : { ...m, [activeStickerSig]: cut }))
        if (!hasStickers(state)) return
        const res = measureStickers(canvasRef.current, state.aspect)
        if (!res) return
        setStickerAudits((m) => (JSON.stringify(m[activeStickerSig]) === JSON.stringify(res) ? m : { ...m, [activeStickerSig]: res }))
      })
    }
    // Después del auto-ajuste del texto y con las fuentes cargadas (y una segunda pasada por si el ajuste siguió).
    const t1 = window.setTimeout(() => void document.fonts.ready.then(measure), 300)
    const t2 = window.setTimeout(measure, 900)
    return () => {
      alive = false
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStickerSig])
  const report = diagnose(
    slides,
    (i) => luma(photoId(slides[i])),
    citations.get,
    (i) => (hasStickers(slides[i]) ? (stickerAudits[sig(slides[i])] ?? null) : null),
    (i) => clipAudits[sig(slides[i])] ?? null,
  )
  const [doctorOpen, setDoctorOpen] = usePersistentState<{ open: boolean }>('jp-tactical-canvas:doctor', { open: true })
  const doctorRef = useRef<HTMLDivElement>(null)
  // Formato de exportación: PNG 2K óptimo (< 5 MB) o JPG 95 % liviano para WhatsApp.
  const [exportPref, setExportPref] = usePersistentState<{ format: ExportFormat }>('jp-tactical-canvas:export', { format: 'png' })
  const exportFormat: ExportFormat = exportPref.format === 'jpg' ? 'jpg' : 'png'
  const [panelTab, setPanelTab] = usePersistentState<{ tab: PanelTab }>('jp-tactical-canvas:panel-tab', { tab: 'text' })
  // Estudio: ✨ Generar con IA (configurador paso a paso) o ✏️ Editar lienzo (pestañas del panel).
  const [studioState, setStudioState] = usePersistentState<{ studio: 'create' | 'edit' }>('jp-tactical-canvas:studio', { studio: 'edit' })
  const studio = studioState.studio
  const setStudio = (s: 'create' | 'edit') => setStudioState({ studio: s })
  // Set en blanco: bienvenida sobre el lienzo hasta que el usuario elige cómo empezar.
  const [writing, setWriting] = useState(false)
  // Una sola vez: la foto global de versiones anteriores pasa a ser la foto propia de cada placa
  // existente (se ven igual que antes, pero desde ahora cada una se cambia por separado).
  const migrated = useRef(false)
  useEffect(() => {
    if (migrated.current) return
    migrated.current = true
    const legacy = readLegacyBackground()
    // Todas las fotos referenciadas (fondo + Error vs Corrección): ninguna se borra en la limpieza.
    const ids = deck.slides.flatMap((s) => [s.bgImageId, s.fixWrongImageId, s.fixRightImageId, s.panoramaImageId]).filter((id): id is string => Boolean(id))
    // Los proyectos guardados del Plan Semanal (y sus fondos) también se conservan.
    ids.push(...Object.values(weekly.bg), ...Object.values(weekly.decks).flatMap((d) => d.slides.flatMap((s) => [s.bgImageId, s.fixWrongImageId, s.fixRightImageId, s.panoramaImageId]).filter((id): id is string => Boolean(id))))
    // …y las de todos los proyectos de la biblioteca.
    ids.push(...library.projects.flatMap((p) => deckImageIds(p.deck)))
    // …y las del banco de fotos reales.
    ids.push(...photos.bank.photos.map((p) => p.id))
    if (!legacy) {
      void pruneBackgrounds(ids)
      return
    }
    const { id, saved } = bg.add(legacy)
    setDeck((d) => ({ ...d, slides: d.slides.map((s) => (s.bgImageId ? s : { ...s, bgImageId: id })) }))
    void saved.then((ok) => {
      if (!ok) return
      dropLegacyBackground()
      void pruneBackgrounds([...ids, id])
    })
  }, [bg, deck.slides, setDeck])




  const catalogOpen = !deck.projectId && deck.catalogId ? (CONTENT_BANK.find((c) => c.id === deck.catalogId) ?? null) : null
  const projectBar = (compact = false) => (
    <ProjectBar
      projectName={currentProject?.name ?? null}
      packDayLabel={deck.packDay ? `PLAN · ${WEEKLY_PACK.find((d) => d.id === deck.packDay)?.day ?? ''}` : null}
      count={library.projects.filter((p) => !p.draft).length}
      pristine={isPristine(deck.slides)}
      onOpenLibrary={() => openLibrary('browse')}
      onSave={() => openLibrary('save')}
      onRename={currentProject ? (name) => projectActions.rename(currentProject.id, name) : undefined}
      catalogName={catalogOpen?.title ?? null}
      section={currentProject?.section ?? null}
      onSection={currentProject ? (sec) => projectActions.setSection(currentProject.id, sec) : undefined}
      onSaveCatalog={() => catalogOpen && projectActions.saveAs(catalogOpen.title)}
      compact={compact}
    />
  )

  /** Foto nueva SÓLO para la placa activa (null = quitarla de esta placa). */
  const setBgImage = useCallback(
    (img: string | null) => {
      if (!img) return update({ bgImageId: null })
      update({ bgImageId: bg.add(img).id })
    },
    [bg, update],
  )

  /** Pilar activo: el chip del generador IA si está marcado; si no, el de la última generación. */
  const getDiscipline = useCallback((): Discipline => {
    try {
      const chip = (JSON.parse(localStorage.getItem('jp-tactical-canvas:ai-mode') ?? '{}') as { discipline?: Discipline }).discipline
      if (chip && chip !== 'general') return chip
    } catch {
      /* sin preferencia guardada */
    }
    return deck.discipline ?? 'general'
  }, [deck.discipline])


  /** Recorre la secuencia y renderiza cada placa en 2K con nombre numerado (prefix = carpeta del ZIP). */
  const renderAll = async (aspect: AspectId = state.aspect, prefix = '', label = 'RENDER') => {
    const { w, h } = ASPECTS[aspect]
    const files: { blob: Blob; name: string }[] = []
    for (let i = 0; i < slides.length; i++) {
      setExporting(`${label} ${i + 1}/${slides.length}…`)
      selectSlide(i)
      await wait(450) // deja que React pinte y el auto-ajuste converja
      if (!canvasRef.current) continue
      // Cada placa tiene su propia foto: se espera a que esté decodificada antes de rasterizar.
      await Promise.all([...canvasRef.current.querySelectorAll('img')].map((img) => img.decode().catch(() => undefined)))
      const { blob, ext } = await renderPng(canvasRef.current, w, h, exportFormat)
      const s = slides[i]
      files.push({ blob, name: withExt(`${prefix}coachjp_${String(i + 1).padStart(2, '0')}_${s.template}_${slugify(`${s.headlineA} ${s.headlineB}`)}`, ext) })
    }
    return files
  }


  /**
   * ZIP unificado: /feed_4x5/ + /stories_9x16/ + caption.txt. Renderiza el set en los dos formatos
   * (las historias con sus stickers o, si nunca se remixó, con la asignación automática) y al final
   * devuelve el deck exactamente como estaba.
   */
  const runDual = async () => {
    const back = active
    const snapshot = deck.slides
    const full = snapshot.map((s) => ({ ...DEFAULT_STATE, ...s }) as CanvasState)
    try {
      setDeck((d) => ({ ...d, slides: full.map((s) => ({ ...s, aspect: 'feed' })) }))
      await wait(300)
      const feed = await renderAll('feed', 'feed_4x5/', 'FEED')
      setDeck((d) => ({ ...d, slides: remixToStories(full) }))
      await wait(300)
      const stories = await renderAll('story', 'stories_9x16/', 'HISTORIA')
      setExporting('EMPAQUETANDO .ZIP…')
      const extras = [{ name: 'caption.txt', text: caption.trim() ? caption : fallbackCaption(slides) }]
      const zip = await zipFiles([...feed, ...stories], extras)
      downloadBlob(zip, `coachjp_feed+historias_${slugify(`${slides[0].headlineA} ${slides[0].headlineB}`)}.zip`)
    } catch (err) {
      console.error(err)
      alert('Falló la exportación Feed + Historias.')
    } finally {
      setDeck((d) => ({ ...d, slides: snapshot, active: back }))
      setExporting(null)
    }
  }

  const runBatch = async (kind: 'png' | 'zip' | 'share') => {
    const back = active
    try {
      const files = await renderAll()
      if (kind === 'zip') {
        setExporting('EMPAQUETANDO .ZIP…')
        const first = slides[0]
        // caption.txt siempre: el de la IA o, si no hay, uno armado con los textos de las placas.
        const extras = [{ name: 'caption.txt', text: caption.trim() ? caption : fallbackCaption(slides) }]
        const zip = await zipFiles(files, extras)
        downloadBlob(zip, `coachjp_${state.aspect === 'story' ? 'historias' : 'carrusel'}_${slugify(`${first.headlineA} ${first.headlineB}`)}.zip`)
      } else if (kind === 'share' || (!isDesktop && canShareFiles())) {
        try {
          await shareBlobs(files)
        } catch (err) {
          if (!(err instanceof DOMException && err.name === 'AbortError')) files.forEach((f) => downloadBlob(f.blob, f.name))
        }
      } else {
        for (const f of files) {
          downloadBlob(f.blob, f.name)
          await wait(250)
        }
      }
    } catch (err) {
      console.error(err)
      alert('Falló la exportación de la secuencia.')
    } finally {
      selectSlide(back)
      setExporting(null)
    }
  }

  const [regen, setRegen] = useState<{ busy: boolean; note: string }>({ busy: false, note: '' })
  const regenAbort = useRef<AbortController | null>(null)

  /** Re-genera sólo la placa activa con IA; el resto de la secuencia queda intacto. */
  const regenerateActive = async () => {
    if (regen.busy) {
      regenAbort.current?.abort()
      return
    }
    let settings: AiSettings = DEFAULT_AI_SETTINGS
    try {
      const raw = JSON.parse(localStorage.getItem('jp-tactical-canvas:ai') ?? '{}') as Partial<AiSettings>
      settings = { ...DEFAULT_AI_SETTINGS, ...raw, keys: { ...DEFAULT_AI_SETTINGS.keys, ...raw.keys }, models: { ...DEFAULT_AI_SETTINGS.models, ...raw.models } }
    } catch {
      /* se usan los defaults */
    }
    const index = active
    const slide = slides[index]
    const topic = deck.topic?.trim() || `${slide.headlineA} ${slide.headlineB}`.replace(/\*/g, '').trim()
    regenAbort.current = new AbortController()
    setRegen({ busy: true, note: '' })
    try {
      const patch = await regenerateSlide(
        settings,
        {
          topic,
          discipline: deck.discipline ?? 'general',
          slide,
          index,
          others: slides.map((s, i) => ({ index: i, title: `${s.headlineA} ${s.headlineB}`.trim() })).filter((o) => o.index !== index),
          tone: (() => {
            try {
              return (JSON.parse(localStorage.getItem('jp-tactical-canvas:ai-mode') ?? '{}') as { tone?: EditorialTone }).tone ?? 'viral'
            } catch {
              return 'viral' as const
            }
          })(),
        },
        regenAbort.current.signal,
        (note) => note && setRegen({ busy: true, note }),
      )
      // El payload trae datos de todas las plantillas: se aplican todos, pero la placa conserva su
      // plantilla, el subtipo de diagrama y el modo de repetición que eligió el usuario.
      const safe: Partial<CanvasState> = { ...patch, template: slide.template, diagramKind: slide.diagramKind, repeatMode: slide.repeatMode }
      for (const k of [...GLOBAL_KEYS, ...BG_KEYS]) delete (safe as Record<string, unknown>)[k]
      if (safe.chart) safe.chart = harmonizeChart(safe.chart, deck.discipline ?? 'general')
      setDeck((d) => ({ ...d, slides: d.slides.map((s, i) => (i === index ? { ...DEFAULT_STATE, ...s, ...safe } : s)) }))
      setRegen({ busy: false, note: `Placa ${index + 1} re-generada ✓` })
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === 'AbortError'
      const note = aborted ? '' : err instanceof Error ? err.message : 'No se pudo re-generar.'
      setRegen({ busy: false, note })
      // En pantallas chicas la nota no entra en la barra: se avisa con un alert.
      if (note && !isDesktop) window.alert(note)
    }
    window.setTimeout(() => setRegen((r) => (r.busy ? r : { busy: false, note: '' })), 9000)
  }

  const slideBar = (trailing?: ReactNode, compact = false) => (
    <SlideBar
      compact={compact}
      trailing={trailing}
      count={slides.length}
      active={active}
      onSelect={selectSlide}
      onAdd={addSlide}
      onInsert={insertSlide}
      onRemove={removeSlide}
      onRegenerate={regenerateActive}
      onMove={moveSlide}
      regenBusy={regen.busy}
      regenNote={regen.note}
      exporting={exporting}
    />
  )

  const fixDoctor = (fixes: DoctorFix[]) => setDeck((d) => applyFixes(d, fixes))
  const showDoctor = () => {
    setPanelTab({ tab: 'export' })
    setDoctorOpen({ open: true })
    window.setTimeout(() => doctorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }

  /**
   * CLICK-TO-FOCUS: abre la pestaña del campo, despliega su sección y lo enfoca con un destello.
   * Las secciones plegadas escuchan FOCUS_EVENT (ver Section · focusKeys).
   */
  const focusField = (tab: PanelTab, key: string, also: string[] = []) => {
    setStudio('edit')
    setPanelTab({ tab })
    window.setTimeout(() => {
      for (const k of [key, ...also]) window.dispatchEvent(new CustomEvent(FOCUS_EVENT, { detail: k }))
      window.setTimeout(() => {
        const el = document.querySelector<HTMLElement>(`[data-field="${key}"]`)
        if (!el) return
        const panelEl = mobilePanelRef.current
        if (!isDesktop && panelEl?.contains(el)) {
          // Celular: el campo sube al tope del panel inferior; el lienzo de arriba nunca se mueve.
          const top = el.getBoundingClientRect().top - panelEl.getBoundingClientRect().top + panelEl.scrollTop - 56
          panelEl.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
        } else el.scrollIntoView({ block: 'center', behavior: 'smooth' })
        el.focus({ preventScroll: true })
        el.classList.add('tc-flash')
        window.setTimeout(() => el.classList.remove('tc-flash'), 1200)
      }, 90)
    }, 60)
  }
  const onPick = ({ part, block }: CanvasPick) => {
    const target = pickTarget(part, block, state.template)
    focusField(target[0], target[1])
  }

  const controls = (tab: PanelTab) => (
    <ControlPanel
      state={state}
      update={update}
      brandKit={tab === 'style' ? <BrandKitBar state={state} onApply={applyKit} slideCount={slides.length} inline /> : undefined}
      bgImage={bgImage}
      setBgImage={setBgImage}
      addImage={(img) => bg.add(img).id}
      resolveImage={bg.get}
      bgPersisted={bg.persisted}
      getDiscipline={getDiscipline}
      slideIndex={active}
      topic={deck.topic?.trim() || `${slides[0].headlineA} ${slides[0].headlineB}`.replace(/\*/g, '').trim()}
      bookmarkAuto={bookmarkAuto}
      onCopyStyle={copyStyle}
      slideCount={slides.length}
      onCaption={setCaption}
      tab={tab}
      citation={['manifesto', 'repeat', 'quote'].includes(state.template) ? null : citations.get(state.citeMain)}
      onRecheckCitation={() => citations.recheck(state.citeMain)}
      photoBank={photos}
    />
  )

  // MODO CREAR: Plan Semanal + Generador IA + variantes sin API. Al cargar o generar, se cierra solo.
  const [createOpen, setCreateOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  /** Un set que llega de afuera (IA, guion pegado, banco): borrador del trabajo suelto, base en blanco y al estudio. */
  const applyExternal = (r: GenerationResult, meta: { topic: string; discipline: Discipline; catalogId?: string }, usePhotos = true) => {
    saveDraftIfNeeded()
    const photoId = usePhotos ? photos.take(`${meta.topic} ${r.slides.map((x) => `${x.tag ?? ''} ${x.headlineA ?? ''} ${x.headlineB ?? ''}`).join(' ')}`, meta.discipline) : null
    applyGeneration(r, { ...meta, photoId })
    setCreateOpen(false)
    setImportOpen(false)
  }
  /** Estudio de IA: set generado + estética elegida (sin pisar los tags de la IA) y directo a editar. */
  const applyStudio = (r: GenerationResult, meta: StudioResultMeta) => {
    applyExternal(r, { topic: meta.topic, discipline: meta.discipline }, meta.usePhotos)
    const patch = kitPatch(meta.kit, false)
    // Con fotos del banco, el fondo de foto se respeta (la estética sólo cambia tipografía y acentos).
    if (meta.usePhotos && photos.bank.photos.length) delete patch.bgStyle
    applyKit(patch)
    setWriting(false)
    setStudio('edit')
    setPanelTab({ tab: 'text' })
  }
  /** + NUEVO EN BLANCO: el trabajo suelto queda como borrador y arranca una portada limpia, sin vínculos. */
  const newBlank = () => {
    setWriting(false)
    projectActions.newSet()
    setCreateOpen(false)
    setPanelTab({ tab: 'text' })
  }
  const createFlow = (
    <>
      <div className="grid grid-cols-2 gap-1.5 border-b border-line px-4 py-3">
        <button
          type="button"
          onClick={newBlank}
          title="Portada limpia, sin textos ni citas del proyecto anterior (el trabajo sin guardar queda como borrador)"
          className="rounded-lg border border-line px-2 py-2 font-mono text-[10px] font-semibold tracking-[0.08em] text-white transition hover:border-cyan/60 hover:text-cyan"
        >
          [ + NUEVO EN BLANCO ]
        </button>
        <button
          type="button"
          onClick={() => setImportOpen((o) => !o)}
          aria-expanded={importOpen}
          className={`rounded-lg border px-2 py-2 font-mono text-[10px] font-semibold tracking-[0.08em] transition ${importOpen ? 'border-gold/70 bg-gold/10 text-gold' : 'border-gold/40 text-gold hover:bg-gold/10'}`}
        >
          [ 📋 PEGAR GUIÓN / JSON DE GEMINI ]
        </button>
      </div>
      {importOpen && (
        <div className="border-b border-line px-4 py-3">
          <ScriptImporter onImport={(r, topic) => applyExternal(r, { topic, discipline: deck.discipline ?? 'general' })} />
        </div>
      )}
      <div className="border-b border-line px-4 py-3">
        <button
          type="button"
          onClick={() => {
            setCreateOpen(false)
            openLibrary('catalog')
          }}
          className="flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-surface-2/50 px-3 py-2 text-left transition hover:border-gold/50"
        >
          <span className="font-mono text-[10px] font-semibold tracking-[0.1em] text-gold">[ 📚 CATÁLOGO COACH JP ({CONTENT_BANK.length}) ]</span>
          <span className="font-mono text-[9px] text-steel">carruseles listos · en 📁 Proyectos →</span>
        </button>
      </div>
      {deck.packDay && (
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2 font-mono text-[10px] text-steel">
          <span>📅 En el lienzo: {WEEKLY_PACK.find((d) => d.id === deck.packDay)?.day} (con tus ediciones)</span>
          <button
            type="button"
            onClick={() => {
              const day = WEEKLY_PACK.find((d) => d.id === deck.packDay)
              if (day && confirm(`¿Descartar tus cambios del ${day.day} y volver al set original?`)) (setCreateOpen(false), void loadDay(day.id, true))
            }}
            className="shrink-0 rounded-md border border-line px-2 py-1 tracking-[0.1em] transition hover:border-fire/50 hover:text-fire"
          >
            ↺ ORIGINAL
          </button>
        </div>
      )}
      <AiGenerator
        onResult={(r, meta) => applyExternal(r, meta)}
        // Cargar el set listo: si ya lo editaste, vuelve tu versión (↺ ORIGINAL lo rehace desde el pack).
        onLoadDay={(id) => (setCreateOpen(false), void loadDay(id))}
        onBurst={(b) => update({ headlineA: b.white, headlineB: b.accent })}
      />
    </>
  )

  const exportPng = useExportPng(canvasRef, state, exportFormat)

  /** Panel lateral en 3 pestañas: contenido · diseño & foto · carrusel & caption. */
  const tab = normalizeTab(panelTab.tab)
  const studioSwitch = (
    <div role="tablist" aria-label="Estudio" className="grid grid-cols-2 gap-1 border-b border-line bg-carbon/60 px-2 py-2">
      {(
        [
          ['create', '✨ GENERAR CON IA'],
          ['edit', '✏️ EDITAR LIENZO'],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={studio === id}
          onClick={() => setStudio(id)}
          className={`rounded-lg px-2 py-2 font-mono text-[11px] font-bold tracking-[0.1em] whitespace-nowrap transition ${
            studio === id ? (id === 'create' ? 'bg-fire text-carbon' : 'bg-cyan text-carbon') : 'border border-line text-steel hover:text-white'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
  /** Contenido del panel sin el switch de estudio ni las pestañas (en el celular van en la barra inferior). */
  const panelBody = studio === 'create' ? (
    <AiStudio onResult={applyStudio} photoCount={photos.bank.photos.length} />
  ) : (
    <>
      {tab === 'text' && controls('text')}
      {tab === 'style' && controls('style')}
      {tab === 'export' && (
        <>
          <RetentionDoctor
            ref={doctorRef}
            report={report}
            active={active}
            open={doctorOpen.open}
            onToggle={() => setDoctorOpen({ open: !doctorOpen.open })}
            onSelect={selectSlide}
            onFix={(f) => fixDoctor([f])}
            onFixAll={() => fixDoctor(report.findings.flatMap((f) => (f.fix ? [f.fix] : [])))}
          />
          <div className="space-y-2 border-b border-line px-4 py-3">
            <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-cyan uppercase">Caption + hashtags</p>
            <CaptionBar caption={caption} onChange={setCaption} slides={slides} fallback={fallbackCaption(slides)} />
          </div>
          {controls('export')}
          <div className="space-y-2 border-b border-line px-4 py-3" data-testid="panel-export">
            <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-cyan uppercase">Exportar</p>
            <div role="radiogroup" aria-label="Calidad de exportación" className="grid grid-cols-2 gap-1 rounded-lg border border-line p-1">
              {(Object.keys(EXPORT_FORMATS) as ExportFormat[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={exportFormat === f}
                  title={EXPORT_FORMATS[f].hint}
                  onClick={() => setExportPref({ format: f })}
                  className={`rounded-md px-1.5 py-1.5 font-mono text-[9.5px] leading-tight font-semibold tracking-[0.04em] transition ${exportFormat === f ? 'bg-cyan text-carbon' : 'text-steel hover:text-white'}`}
                >
                  {EXPORT_FORMATS[f].label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => void exportPng.run('download')} disabled={exportPng.status === 'busy'} className="rounded-lg bg-fire px-2 py-2 font-mono text-[10px] font-bold tracking-[0.08em] whitespace-nowrap text-carbon transition hover:brightness-110 disabled:opacity-60">
                ⬇ {exportFormat === 'jpg' ? 'JPG' : 'PNG 2K'} · ESTA PLACA
              </button>
              <button type="button" onClick={() => runBatch('zip')} disabled={Boolean(exporting)} className="rounded-lg border border-fire/60 px-2 py-2 font-mono text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-fire transition hover:bg-fire/10 disabled:opacity-50">
                ⬇ ZIP COMPLETO + CAPTION
              </button>
            </div>
            {(exporting || exportPng.note) && <p className="font-mono text-[10px] text-steel">{exporting ?? exportPng.note}</p>}
          </div>
        </>
      )}
    </>
  )
  const panel = (
    <>
      {studioSwitch}
      {studio === 'edit' && <PanelTabs tab={tab} onChange={(t) => setPanelTab({ tab: t })} score={report.score} />}
      {panelBody}
    </>
  )

  const newButton = (
    <button
      type="button"
      onClick={newBlank}
      aria-label="Nuevo en blanco"
      title="+ Nuevo en blanco: portada limpia (el trabajo sin guardar queda como borrador)"
      className="shrink-0 rounded-lg border border-line px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.1em] whitespace-nowrap text-steel transition hover:border-cyan/50 hover:text-cyan"
    >
      + NUEVO
    </button>
  )
  const iconBtn = 'rounded-lg border border-line px-2.5 py-1.5 font-mono text-[12px] text-steel transition hover:text-white disabled:opacity-30'
  const undoButtons = (
    <span className="flex shrink-0 items-center gap-1">
      <button type="button" onClick={history.undo} disabled={!history.canUndo} title="Deshacer (⌘/Ctrl + Z)" aria-label="Deshacer" className={iconBtn}>
        ↶
      </button>
      <button type="button" onClick={history.redo} disabled={!history.canRedo} title="Rehacer (⌘/Ctrl + ⇧ + Z)" aria-label="Rehacer" className={iconBtn}>
        ↷
      </button>
    </span>
  )

  /** Centro: formato (4:5 · 9:16) + Vista Feed 3×3 en un solo selector segmentado. */
  const seg = (on: boolean) =>
    `rounded-md px-2 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap transition ${on ? 'bg-cyan text-carbon' : 'text-steel hover:bg-white/5 hover:text-white'}`
  const formatSwitch = (
    <div role="group" aria-label="Formato" className="flex shrink-0 items-center gap-0.5 rounded-lg border border-line bg-surface-2 p-0.5">
      <button type="button" aria-pressed={state.aspect === 'feed'} onClick={() => update({ aspect: 'feed' })} className={seg(state.aspect === 'feed')}>
        4:5{isDesktop && <span className="hidden min-[1400px]:inline"> FEED</span>}
      </button>
      <button type="button" aria-pressed={state.aspect === 'story'} onClick={() => update({ aspect: 'story' })} className={seg(state.aspect === 'story')}>
        9:16{isDesktop && <span className="hidden min-[1400px]:inline"> STORY</span>}
      </button>
      {state.aspect === 'feed' && slides.length > 0 && (
        <button
          type="button"
          onClick={remix}
          title="Remix 9:16: todo el carrusel pasa a historias, con el texto reacomodado en vertical y zonas para stickers (encuesta, preguntas, link)"
          aria-label="⇅ REMIX 9:16"
          className={`${seg(false)} text-gold`}
        >
          ⇅{isDesktop && <span className="hidden min-[1600px]:inline"> REMIX</span>}
        </button>
      )}
      <button
        type="button"
        onClick={() => setFeedGrid(true)}
        title="Grilla 3×3: la portada nueva junto a tus últimos posts del perfil, con contraste y armonía (no se exporta)"
        aria-label="Grilla 3×3"
        className={seg(false)}
      >
        ⊞{isDesktop && <span className="hidden min-[1400px]:inline"> 3×3</span>}
      </button>
    </div>
  )

  /** ⬇ Exportar: descarga 2K / JPG, ZIP y, en el celular, compartir nativo. `compact` = barra móvil. */
  const exportMenu = (compact = false) => (
      <Menu
        ariaLabel="Exportar"
        buttonClass={`rounded-lg bg-fire font-mono font-bold tracking-[0.1em] whitespace-nowrap text-carbon transition hover:brightness-110 ${compact ? 'min-h-9 px-2.5 text-[11px]' : 'px-3 py-1.5 text-[10px]'}`}
        label={exportPng.status === 'busy' || exporting ? '⬇ …' : compact ? (exportPng.shareable ? '⬇ 📲' : '⬇') : '⬇ EXPORTAR ▾'}
      >
        {(close) => (
          <>
            {/* Compartir nativo (iOS Safari / Android Chrome): los archivos van directo a WhatsApp o Instagram. */}
            {exportPng.shareable && (
              <>
                <MenuItem onSelect={() => (close(), void exportPng.run('share'))} disabled={exportPng.status === 'busy'} hint={`Placa activa · ${exportFormat === 'jpg' ? 'JPG' : 'PNG 2K'} · menú de compartir del celular`}>
                  📲 COMPARTIR PLACA (IG / WHATSAPP)
                </MenuItem>
                {slides.length > 1 && (
                  <MenuItem onSelect={() => (close(), runBatch('share'))} disabled={Boolean(exporting)} hint={`Las ${slides.length} placas juntas`}>
                    📲 COMPARTIR CARRUSEL COMPLETO
                  </MenuItem>
                )}
                <div className="my-1 border-t border-line" role="separator" />
              </>
            )}
            {(Object.keys(EXPORT_FORMATS) as ExportFormat[]).map((f) => (
              <MenuItem key={f} radio checked={exportFormat === f} onSelect={() => setExportPref({ format: f })} hint={EXPORT_FORMATS[f].hint}>
                {EXPORT_FORMATS[f].label}
              </MenuItem>
            ))}
            <div className="my-1 border-t border-line" role="separator" />
            <MenuItem onSelect={() => (close(), void exportPng.run('download'))} disabled={exportPng.status === 'busy'} hint={exportFormat === 'jpg' ? 'Placa activa · 2160 px · JPG 95 %' : 'Placa activa · 2160 px · PNG < 5 MB'}>
              {exportPng.label}
            </MenuItem>

            {slides.length > 1 && (
              <MenuItem onSelect={() => (close(), runBatch('zip'))} disabled={Boolean(exporting)} hint="Todas las placas + caption.txt">
                DESCARGAR TODAS (.ZIP)
              </MenuItem>
            )}
            {slides.length > 1 && (
              <MenuItem onSelect={() => (close(), runBatch('png'))} disabled={Boolean(exporting)} hint="Cada placa por separado (en el celular: compartir)">
                {slides.length} PNG SUELTOS
              </MenuItem>
            )}
            <MenuItem onSelect={() => (close(), runDual())} disabled={Boolean(exporting)} hint="Un .zip con /feed_4x5/ y /stories_9x16/">
              FEED + HISTORIAS (.ZIP)
            </MenuItem>
          </>
        )}
      </Menu>
  )

  /** Derecha: guías de pantalla, doctor y exportar (cada grupo en un solo control). */
  const guidesOn = [overlay, gridGuide, Boolean(state.slideCounter), Boolean(state.accentSwap)].filter(Boolean).length
  const toolsRight = (
    <>
      <button
        type="button"
        onClick={() => setCreateOpen(true)}
        title="Plan Semanal, Generador IA y variantes sin API"
        className="shrink-0 rounded-lg border border-cyan bg-cyan/10 px-2.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.1em] whitespace-nowrap text-cyan transition hover:bg-cyan/20"
      >
        + CREAR
      </button>
      <Menu
        ariaLabel="Guías"
        title="Overlay de Instagram, grilla del perfil, contador y swap de acento"
        buttonClass={`rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.1em] whitespace-nowrap transition ${guidesOn ? 'border-cyan/60 text-cyan' : 'border-line text-steel hover:text-white'}`}
        label={<>👁{guidesOn ? ` ${guidesOn}` : ''} ▾</>}
      >
        {() => (
          <>
            <MenuItem checked={overlay} onSelect={() => setOverlay((o) => !o)} hint="Simula la interfaz de Instagram (no se exporta)">
              OVERLAY INSTAGRAM
            </MenuItem>
            <MenuItem checked={gridGuide} onSelect={() => setGridGuide((g) => !g)} hint="Recorte de la miniatura en el perfil (no se exporta)">
              GRILLA PERFIL
            </MenuItem>
            <MenuItem checked={Boolean(state.slideCounter)} onSelect={() => update({ slideCounter: !state.slideCounter })} hint="«01 / 05» y «DESLIZÁ →» en todas las placas (se exporta)">
              CONTADOR 01/05
            </MenuItem>
            <MenuItem checked={Boolean(state.accentSwap)} onSelect={() => update({ accentSwap: !state.accentSwap })} hint="Naranja ⇄ cian en toda la placa (se exporta)">
              SWAP ACCENT
            </MenuItem>
          </>
        )}
      </Menu>
      <button
        type="button"
        onClick={showDoctor}
        title={`Doctor de retención: ${report.score}/100 · ${report.findings.length} hallazgo(s). Revisalo antes de exportar.`}
        className="flex shrink-0 items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.1em] whitespace-nowrap text-steel transition hover:text-white"
      >
        🩺
        <span className="rounded px-1 text-[10px] font-bold text-carbon" style={{ background: SCORE_COLOR(report.score) }}>
          {report.score}
        </span>
      </button>
      {exportMenu()}
    </>
  )

  /** Acciones rápidas al pie de la placa activa: lo que más se usa en el día a día. */
  const quickActions = (
    <div className="scrollbar-none flex items-center gap-1.5 overflow-x-auto" role="group" aria-label="Acciones rápidas" data-testid="quick-actions">
      {(
        [
          ['🎨 Plantilla', () => focusField('style', 'template')],
          ['🖼 Foto', () => focusField('style', 'bg')],
          ['📐 Esquema / Sticker', () => focusField('style', 'schematic', ['stickers'])],
        ] as const
      ).map(([label, onClick]) => (
        <button key={label} type="button" onClick={onClick} className="shrink-0 rounded-lg border border-line px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-steel transition hover:border-cyan/50 hover:text-cyan">
          [ {label} ]
        </button>
      ))}
      <button
        type="button"
        onClick={regenerateActive}
        title="Re-escribe sólo esta placa con IA (el resto del set queda igual)"
        className="shrink-0 rounded-lg border border-fire/50 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-fire transition hover:bg-fire/10"
      >
        {regen.busy ? '[ ✨ REESCRIBIENDO… · CANCELAR ]' : '[ ✨ Reescribir esta placa ]'}
      </button>
    </div>
  )

  /** Set en blanco: 3 caminos claros sobre el lienzo vacío. */
  const onboarding =
    isBlank(deck.slides) && !writing && !exporting ? (
      <div className="absolute inset-0 z-20 flex items-center justify-center bg-carbon/70 p-4 backdrop-blur-[2px]" data-testid="empty-onboarding">
        <div className="w-full max-w-sm space-y-2.5 rounded-2xl border border-line bg-surface/95 p-5 shadow-2xl">
          <p className="text-center font-mono text-[11px] font-semibold tracking-[0.16em] text-steel">¿CÓMO QUERÉS EMPEZAR?</p>
          <button type="button" onClick={() => setStudio('create')} className="w-full rounded-xl bg-fire px-4 py-3.5 text-left font-mono text-[13px] font-bold tracking-[0.08em] text-carbon transition hover:brightness-110">
            ✨ Crear con IA
            <span className="block text-[10px] font-medium tracking-normal opacity-80">Tema, enfoque y estética → carrusel listo para editar</span>
          </button>
          <button type="button" onClick={() => openLibrary('catalog')} className="w-full rounded-xl border border-gold/50 px-4 py-3 text-left font-mono text-[13px] font-bold tracking-[0.08em] text-gold transition hover:bg-gold/10">
            📚 Elegir del Catálogo
            <span className="block text-[10px] font-medium tracking-normal text-steel">14 carruseles modelo, con 100 en el Doctor</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setWriting(true)
              focusField('text', 'headlineA')
            }}
            className="w-full rounded-xl border border-line px-4 py-3 text-left font-mono text-[13px] font-bold tracking-[0.08em] text-white transition hover:border-cyan/50"
          >
            ✍️ Empezar a escribir
            <span className="block text-[10px] font-medium tracking-normal text-steel">Portada en blanco, el titular con el cursor listo</span>
          </button>
        </div>
      </div>
    ) : null

  const preview = (gutter: number) => (
    <Preview
      state={canvasState}
      bgImage={bgImage}
      canvasRef={canvasRef}
      gutter={gutter}
      overlay={overlay && !exporting}
      gridGuide={gridGuide && !exporting}
      resolveImage={bg.get}
      slideCount={slides.length}
      slideIndex={active}
      onNudge={exporting ? undefined : nudge}
      onPick={exporting ? undefined : onPick}
      drag={isDesktop}
    />
  )

  // Aviso breve (guardado con ⌘/Ctrl + S, etc.).
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef(0)
  const showToast = (t: string) => {
    setToast(t)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }
  /** ⌘/Ctrl + S: el set queda guardado ya (proyecto, plan del día o proyecto nuevo con nombre sugerido). */
  const saveNow = () => {
    if (currentProject) return showToast(`✓ «${currentProject.name}» guardado`)
    if (deck.packDay) return showToast('✓ Guardado en el Plan Semanal')
    if (isPristine(deck.slides)) return showToast('Todavía no hay cambios para guardar')
    const name = catalogOpen?.title ?? suggestName(deck)
    projectActions.saveAs(name)
    showToast(`✓ Guardado en Mis proyectos como «${name}»`)
  }
  // Atajos de escritorio: ← / → cambian de placa y ⌘/Ctrl + S guarda (deshacer / rehacer, arriba).
  const shortcuts = useRef<(e: KeyboardEvent) => void>(() => undefined)
  shortcuts.current = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase()
    if ((e.metaKey || e.ctrlKey) && !e.altKey && k === 's') {
      // Siempre se evita el «Guardar página» del navegador (también con el cursor en un campo).
      e.preventDefault()
      saveNow()
      return
    }
    const t = e.target as HTMLElement | null
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || exporting) return
    // Con un modal o menú abierto (visible), las flechas son de ese control.
    if ([...document.querySelectorAll('[role="dialog"], [role="menu"]')].some((el) => el.getClientRects().length > 0)) return
    if (e.key === 'ArrowLeft' && active > 0) {
      e.preventDefault()
      selectSlide(active - 1)
    } else if (e.key === 'ArrowRight' && active < slides.length - 1) {
      e.preventDefault()
      selectSlide(active + 1)
    }
  }
  useEffect(() => {
    if (mode !== 'canvas') return
    const on = (e: KeyboardEvent) => shortcuts.current(e)
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [mode])

  // CELULAR: alto visible real (el teclado achica el layout) y swipe horizontal entre placas.
  const viewportH = useViewportHeight(!isDesktop)
  const keyboardOpen = !isDesktop && viewportH !== null && window.innerHeight - viewportH > 150
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    swipe.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const s0 = swipe.current
    swipe.current = null
    const t = e.changedTouches[0]
    if (!s0 || !t) return
    const dx = t.clientX - s0.x
    const dy = t.clientY - s0.y
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5 || Date.now() - s0.t > 900) return
    const next = Math.min(slides.length - 1, Math.max(0, active + (dx < 0 ? 1 : -1)))
    if (next !== active) selectSlide(next)
  }
  type MobileTab = 'ai' | PanelTab
  const mobileTab: MobileTab = studio === 'create' ? 'ai' : tab
  const setMobileTab = (t: MobileTab) => {
    if (t === 'ai') return setStudio('create')
    setStudio('edit')
    setPanelTab({ tab: t })
    mobilePanelRef.current?.scrollTo({ top: 0 })
  }
  const MOBILE_TABS: [MobileTab, string, string][] = [
    ['ai', '✨', 'Crear IA'],
    ['text', '✏️', 'Contenido'],
    ['style', '🎨', 'Diseño'],
    ['export', '📐', 'Extras'],
  ]
  const mobileSeg = (on: boolean) => `min-h-9 rounded-md px-2.5 font-mono text-[11px] font-semibold transition ${on ? 'bg-cyan text-carbon' : 'text-steel'}`

  const canvasUI = isDesktop ? (
      <div className="flex h-dvh overflow-hidden">
        <aside className="flex w-[420px] shrink-0 flex-col border-r border-line bg-surface/40">
          <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
            <BrandBar compact />
            <div className="w-44 shrink-0">
              <ModeSwitch mode={mode} onChange={setMode} compact />
            </div>
          </div>
          <div className="tc-scroll flex-1 overflow-y-auto">
            {panel}
          </div>
        </aside>
        <main className="tc-grid-bg flex min-w-0 flex-1 flex-col">
          {/* Barra superior en UNA fila: proyecto + deshacer · formato · crear, guías, doctor y exportar. */}
          <div className="relative z-30 flex min-w-0 items-center gap-2.5 border-b border-line bg-carbon/80 px-4 py-2.5 backdrop-blur">
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
              {projectBar()}
              {undoButtons}
              {newButton}
            </div>
            {formatSwitch}
            <div className="flex shrink-0 items-center justify-end gap-1.5">{toolsRight}</div>
          </div>
          <div className="relative min-h-0 flex-1 p-6 pb-3">
            {preview(16)}
            {onboarding}
          </div>
          <div className="space-y-2 border-t border-line bg-carbon/60 px-5 py-2.5">
            {!exporting && quickActions}
            {!exporting && <EditBar state={state} update={update} />}
            {slideBar()}
          </div>
        </main>
      </div>
  ) : (
    // CELULAR: app nativa en 100dvh sin doble scroll — barra de 48 px, lienzo fijo arriba (swipe entre
    // placas) y panel de edición con scroll propio + pestañas táctiles al pie.
    <div
      className="fixed inset-x-0 top-0 flex flex-col overflow-hidden bg-carbon pt-[env(safe-area-inset-top)]"
      style={{ height: viewportH ?? '100dvh' }}
      data-testid="mobile-app"
    >
      <header className="relative z-30 flex h-12 shrink-0 items-center gap-1.5 border-b border-line px-2">
        <div className="flex min-w-0 flex-1 items-center overflow-hidden">{projectBar(true)}</div>
        <div role="group" aria-label="Formato" className="flex shrink-0 items-center gap-0.5 rounded-lg border border-line bg-surface-2 p-0.5">
          <button type="button" aria-pressed={state.aspect === 'feed'} onClick={() => update({ aspect: 'feed' })} className={mobileSeg(state.aspect === 'feed')}>
            4:5
          </button>
          <button type="button" aria-pressed={state.aspect === 'story'} onClick={() => update({ aspect: 'story' })} className={mobileSeg(state.aspect === 'story')}>
            9:16
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            setMobileTab('export')
            setDoctorOpen({ open: true })
          }}
          title={`Doctor de retención: ${report.score}/100 · ${report.findings.length} hallazgo(s).`}
          className="min-h-9 shrink-0 rounded-md px-1.5 font-mono text-[11px] font-bold text-carbon"
          style={{ background: SCORE_COLOR(report.score) }}
        >
          {report.score}
        </button>
        <div className="shrink-0">{exportMenu(true)}</div>
        <Menu ariaLabel="Más opciones" buttonClass="min-h-9 shrink-0 rounded-md border border-line px-2 font-mono text-[14px] text-steel" label="⋯">
          {(close) => (
            <>
              <MenuItem onSelect={() => (close(), newBlank())} hint="Portada limpia (lo suelto queda como borrador)">
                + NUEVO EN BLANCO
              </MenuItem>
              <MenuItem onSelect={() => (close(), history.undo())} disabled={!history.canUndo}>
                ↶ DESHACER
              </MenuItem>
              <MenuItem onSelect={() => (close(), history.redo())} disabled={!history.canRedo}>
                ↷ REHACER
              </MenuItem>
              <MenuItem onSelect={() => (close(), setCreateOpen(true))} hint="Plan Semanal y generador completo">
                📅 PLAN SEMANAL / + CREAR
              </MenuItem>
              {state.aspect === 'feed' && (
                <MenuItem onSelect={() => (close(), remix())} hint="Todo el carrusel a historias con stickers">
                  ⇅ REMIX 9:16
                </MenuItem>
              )}
              <MenuItem onSelect={() => (close(), setFeedGrid(true))}>⊞ GRILLA 3×3 DEL PERFIL</MenuItem>
              <MenuItem checked={overlay} onSelect={() => setOverlay((o) => !o)}>
                OVERLAY INSTAGRAM
              </MenuItem>
              <MenuItem checked={Boolean(state.slideCounter)} onSelect={() => update({ slideCounter: !state.slideCounter })}>
                CONTADOR 01/05
              </MenuItem>
              <MenuItem onSelect={() => (close(), setMode('video'))}>🎬 TACTICAL VIDEO</MenuItem>
            </>
          )}
        </Menu>
      </header>

      <section
        className="tc-grid-bg relative shrink-0 border-b border-line"
        style={{ height: keyboardOpen ? '34%' : '46%' }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        data-testid="mobile-canvas"
      >
        <div className="absolute inset-0 px-3 pt-2 pb-6">{preview(2)}</div>
        {slides.length > 1 && (
          <div className="absolute inset-x-0 bottom-1.5 z-10 flex items-center justify-center gap-1.5" role="tablist" aria-label="Placas">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={`Ir a la placa ${i + 1}`}
                onClick={() => selectSlide(i)}
                className="flex h-6 items-center px-0.5"
              >
                <span className={`block h-1.5 rounded-full transition-all ${i === active ? 'w-5 bg-fire' : 'w-1.5 bg-steel/50'}`} />
              </button>
            ))}
          </div>
        )}
        {onboarding}
      </section>

      <section className="flex min-h-0 flex-1 flex-col">
        <div ref={mobilePanelRef} className="tc-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain" data-testid="mobile-panel">
          {studio === 'edit' && <div className="sticky top-0 z-20 border-b border-line bg-carbon/95 px-2 py-1.5 backdrop-blur">{slideBar(undefined, true)}</div>}
          {studio === 'edit' && tab === 'style' && !exporting && (
            <div className="border-b border-line px-3 py-2">
              <EditBar state={state} update={update} />
            </div>
          )}
          {panelBody}
        </div>
        {!keyboardOpen && (
          <nav role="tablist" aria-label="Panel móvil" className="grid shrink-0 grid-cols-4 border-t border-line bg-carbon pb-[env(safe-area-inset-bottom)]" data-testid="mobile-tabbar">
            {MOBILE_TABS.map(([id, icon, label]) => {
              const on = mobileTab === id
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setMobileTab(id)}
                  className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 font-mono text-[10px] font-semibold tracking-[0.04em] transition ${on ? (id === 'ai' ? 'text-fire' : 'text-cyan') : 'text-steel'}`}
                >
                  <span className="text-[16px] leading-none" aria-hidden>
                    {icon}
                  </span>
                  {label}
                  {on && <span className={`absolute top-0 h-0.5 w-8 ${id === 'ai' ? 'bg-fire' : 'bg-cyan'}`} />}
                  {id === 'export' && report.score < 100 && <span className="absolute top-1 right-[22%] rounded bg-gold px-1 text-[8px] font-bold text-carbon">{report.score}</span>}
                </button>
              )
            })}
          </nav>
        )}
      </section>
    </div>
  )

  return (
    <>
      {mode === 'canvas' && canvasUI}
      {toast && (
        <div role="status" data-testid="toast" className="pointer-events-none fixed inset-x-0 top-14 z-[60] flex justify-center px-4">
          <span className="rounded-lg border border-cyan/50 bg-carbon/95 px-3 py-2 font-mono text-[11px] font-semibold tracking-[0.06em] text-cyan shadow-xl">{toast}</span>
        </div>
      )}
      {mode === 'canvas' && (
        <CreateDrawer open={createOpen} onClose={() => setCreateOpen(false)}>
          {createFlow}
        </CreateDrawer>
      )}
      {mode === 'canvas' && libraryOpen && (
        <ProjectLibrary
          projects={library.projects}
          currentId={deck.projectId ?? null}
          current={deck}
          currentSaved={Boolean(deck.projectId || deck.packDay)}
          initialMode={libraryOpen}
          currentCatalogId={catalogOpen?.id ?? null}
          actions={projectActions}
          storageFull={libraryFull}
          photoCount={photos.bank.photos.length}
          onClose={() => setLibraryOpen(null)}
        />
      )}
      {feedGrid && (
        <FeedGridPreview
          cover={slides[0]}
          coverImage={bg.get(slides[0].bgImageId)}
          resolveImage={bg.get}
          slideCount={slides.length}
          projects={library.projects}
          currentProjectId={deck.projectId ?? null}
          onClose={() => setFeedGrid(false)}
        />
      )}
      {/* El estudio queda montado tras la primera visita: alternar de modo no pierde el clip ni el timeline. */}
      {videoVisited && (
        <div hidden={mode !== 'video'}>
          <Suspense fallback={<div className="flex h-dvh items-center justify-center font-mono text-[11px] tracking-[0.18em] text-steel">CARGANDO VIDEO STUDIO…</div>}>
            <VideoStudio
              active={mode === 'video'}
              header={
                <>
                  <BrandBar />
                  <ModeSwitch mode={mode} onChange={setMode} compact={!isDesktop} />
                </>
              }
            />
          </Suspense>
        </div>
      )}
    </>
  )
}
