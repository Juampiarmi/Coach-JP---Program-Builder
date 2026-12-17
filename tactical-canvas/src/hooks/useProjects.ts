import { useEffect, useState, type RefObject } from 'react'
import { ASPECTS } from '../lib/brand'
import { BLANK_DECK, DEFAULT_DECK, deckSig, isPristine, isUneditedCatalog, sig, type Deck } from '../lib/deck'
import { bankResult, CONTENT_BANK, type BankCarousel } from '../data/contentBank'
import { buildGeneratedDeck } from './useDeck'
import { downloadBlob, renderThumb } from '../lib/exporter'
import { DRAFT_ID, EMPTY_LIBRARY, exportLibrary, importLibrary, missingFromCatalog, newProjectId, suggestName, suggestSection, toSaved, type Project, type ProjectStore } from '../lib/projects'
import type { SectionId } from '../lib/sections'
import type { AspectId } from '../types'
import type { PostMetrics } from '../lib/performance'
import type { BankPhoto } from '../lib/photoBank'
import { importPapers, loadPaperLibrary } from '../lib/paperLibrary'
import { usePersistentState } from './usePersistentState'

interface Options {
  deck: Deck
  setDeck: (d: Deck | ((prev: Deck) => Deck)) => void
  /** Lienzo en pantalla (miniaturas de los proyectos) */
  canvasRef: RefObject<HTMLDivElement | null>
  aspect: AspectId
  /** Banco de fotos: viaja en el respaldo .json */
  photoBank?: BankPhoto[]
  onImportPhotos?: (photos: BankPhoto[]) => void
  /** Carga un carrusel del catálogo en el estudio */
  onOpenCatalog?: (c: BankCarousel) => void
}

/** Biblioteca de proyectos: vínculo del set con su proyecto, autoguardado, borrador automático y acciones. */
export function useProjects({ deck, setDeck, canvasRef, aspect, photoBank = [], onImportPhotos, onOpenCatalog }: Options) {
  // Biblioteca de proyectos: si el navegador se queda sin cuota, se avisa en la biblioteca (nunca en silencio).
  const [libraryFull, setLibraryFull] = useState(false)
  const [library, setLibrary] = usePersistentState<ProjectStore>('jp-tactical-canvas:projects', EMPTY_LIBRARY, () => setLibraryFull(true))
  const [libraryOpen, setLibraryOpen] = useState<null | 'browse' | 'save' | 'catalog'>(null)
  // Proyecto recién abierto con miniatura vieja: se captura su portada cuando ya está en pantalla.
  const [pendingThumb, setPendingThumb] = useState<string | null>(null)

  // Biblioteca: el set vinculado a un proyecto se guarda solo en cada edición.
  useEffect(() => {
    const id = deck.projectId
    if (!id) return
    const p = library.projects.find((x) => x.id === id)
    // Proyecto borrado (en otra pestaña, por ejemplo): el set queda suelto, sin perder nada.
    if (!p) return setDeck((d) => ({ ...d, projectId: undefined }))
    const changed = p.deck.slides !== deck.slides || p.deck.caption !== deck.caption
    if (!changed && p.deck.active === deck.active) return
    // Tras recargar las referencias difieren aunque el contenido sea igual: se compara una vez.
    const same = !changed || (JSON.stringify(p.deck.slides) === JSON.stringify(deck.slides) && p.deck.caption === deck.caption)
    setLibrary((l) => ({
      projects: l.projects.map((x) => (x.id === id ? { ...x, deck: toSaved(deck), updatedAt: same ? x.updatedAt : Date.now() } : x)),
    }))
  }, [deck, library.projects, setDeck, setLibrary])

  /**
   * Nunca perder trabajo: antes de reemplazar un set que no está guardado en ningún lado (ni proyecto
   * ni día del plan), se guarda como BORRADOR AUTOMÁTICO. Hay uno solo y se pisa cada vez.
   */
  const saveDraftIfNeeded = () => {
    if (deck.projectId || deck.packDay) return
    if (isPristine(deck.slides) || isUneditedCatalog(deck)) return
    const now = Date.now()
    setLibrary((l) => {
      const prev = l.projects.find((p) => p.id === DRAFT_ID)
      const draft: Project = { id: DRAFT_ID, name: 'Borrador automático', draft: true, deck: toSaved(deck), createdAt: prev?.createdAt ?? now, updatedAt: now }
      return { projects: [draft, ...l.projects.filter((p) => p.id !== DRAFT_ID)] }
    })
  }

  /**
   * Miniatura del proyecto = su PORTADA (es lo que se ve en la grilla del perfil y en la Vista Feed
   * 3×3). Si en pantalla hay otra placa, se muestra la portada un instante, se captura y se vuelve.
   */
  const captureThumb = async (id: string, cover = deck.slides[0]) => {
    if (!canvasRef.current) return
    const back = deck.active
    try {
      if (back !== 0) {
        setDeck((d) => ({ ...d, active: 0 }))
        // Dos cuadros: React pinta la portada y el titular termina su ajuste por ancho.
        await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
      }
      const { w, h } = ASPECTS[aspect]
      const thumb = await renderThumb(canvasRef.current!, w, h)
      setLibrary((l) => ({ projects: l.projects.map((p) => (p.id === id ? { ...p, thumb, thumbSig: sig(cover) } : p)) }))
    } catch {
      /* sin miniatura */
    } finally {
      if (back !== 0) setDeck((d) => ({ ...d, active: back }))
    }
  }

  const projectActions = {
    /** Guarda el set actual como proyecto nuevo y lo deja vinculado. */
    saveAs: (name: string, section?: SectionId) => {
      const id = newProjectId()
      const now = Date.now()
      // Sección: la del catálogo de origen, la elegida o la que sugiere el tema.
      const sec = section ?? CONTENT_BANK.find((c) => c.id === deck.catalogId)?.section ?? suggestSection(deck)
      setLibrary((l) => ({ projects: [...l.projects, { id, name: name.trim() || suggestName(deck), deck: toSaved(deck), createdAt: now, updatedAt: now, section: sec }] }))
      setDeck((d) => ({ ...d, projectId: id, packDay: undefined, catalogId: undefined, catalogSig: undefined }))
      void captureThumb(id)
    },
    open: (id: string) => {
      const p = library.projects.find((x) => x.id === id)
      if (!p) return
      if (id !== deck.projectId) saveDraftIfNeeded()
      // Miniatura vieja (de otra placa o de antes del fix de portada): se abre en la portada y se regenera.
      const stale = !p.draft && (!p.thumb || p.thumbSig !== sig(p.deck.slides[0]))
      // El borrador se abre suelto (guardarlo es ponerle nombre); el resto queda vinculado.
      setDeck({ ...p.deck, active: stale ? 0 : Math.min(p.deck.active ?? 0, p.deck.slides.length - 1), projectId: p.draft ? undefined : p.id, packDay: undefined })
      setLibraryOpen(null)
      if (stale) setPendingThumb(p.id)
    },
    /** Abre un carrusel del Catálogo Coach JP (lo carga App: foto del banco y base en blanco). */
    openCatalog: (c: BankCarousel) => {
      onOpenCatalog?.(c)
      setLibraryOpen(null)
    },
    /** [ ⬇ IMPORTAR CATÁLOGO A MIS PROYECTOS ]: copia los que falten (por título normalizado). */
    importCatalog: () => {
      const missing = missingFromCatalog(CONTENT_BANK, library.projects)
      if (!missing.length) return 0
      const now = Date.now()
      const imported: Project[] = missing.map((c, i) => ({
        id: newProjectId(),
        name: c.title,
        section: c.section,
        deck: toSaved(buildGeneratedDeck(DEFAULT_DECK, bankResult(c), { topic: c.title, discipline: c.discipline })),
        createdAt: now + i,
        updatedAt: now + i,
      }))
      setLibrary((l) => ({ projects: [...l.projects, ...imported] }))
      return imported.length
    },
    /** + NUEVO EN BLANCO: guarda el trabajo suelto como borrador y arranca una portada limpia, sin vínculos. */
    newSet: () => {
      saveDraftIfNeeded()
      setDeck(BLANK_DECK)
      setLibraryOpen(null)
    },
    duplicate: (id: string) => {
      const p = library.projects.find((x) => x.id === id)
      if (!p) return
      const now = Date.now()
      setLibrary((l) => ({ projects: [...l.projects, { ...p, id: newProjectId(), name: p.draft ? suggestName(p.deck) : `${p.name} (copia)`, draft: false, createdAt: now, updatedAt: now }] }))
    },
    rename: (id: string, name: string) => {
      const n = name.trim()
      if (!n) return
      // Renombrar el borrador lo convierte en un proyecto propio.
      setLibrary((l) => ({ projects: l.projects.map((p) => (p.id === id ? { ...p, name: n, draft: false, id: p.draft ? newProjectId() : p.id } : p)) }))
    },
    remove: (id: string) => {
      setLibrary((l) => ({ projects: l.projects.filter((p) => p.id !== id) }))
      if (deck.projectId === id) setDeck((d) => ({ ...d, projectId: undefined }))
    },
    /** Asigna o cambia la sección temática de un proyecto (no cuenta como edición del set). */
    setSection: (id: string, section: SectionId | null) => {
      setLibrary((l) => ({ projects: l.projects.map((p) => (p.id === id ? { ...p, section: section ?? undefined } : p)) }))
    },
    /** Métricas de Instagram cargadas tras publicar (null = borrarlas). No cuenta como edición del set. */
    setMetrics: (id: string, metrics: PostMetrics | null) => {
      setLibrary((l) => ({ projects: l.projects.map((p) => (p.id === id ? { ...p, metrics: metrics ?? undefined } : p)) }))
    },
    exportAll: async () => {
      const blob = await exportLibrary(library.projects, photoBank, loadPaperLibrary().papers)
      downloadBlob(blob, `coachjp_proyectos_${new Date().toISOString().slice(0, 10)}.json`)
    },
    importFile: async (file: File) => {
      const { projects: imported, photoBank: photos, papers } = await importLibrary(await file.text())
      setLibrary((l) => ({ projects: [...l.projects, ...imported] }))
      if (photos.length) onImportPhotos?.(photos)
      if (papers.length) importPapers(papers)
      return imported.length
    },
  }

  // Catálogo: la primera edición convierte el carrusel en un proyecto propio (el original no cambia).
  const catalogEdited = Boolean(deck.catalogId && !deck.projectId && deck.catalogSig !== deckSig(deck))
  useEffect(() => {
    if (!catalogEdited) return
    const c = CONTENT_BANK.find((x) => x.id === deck.catalogId)
    projectActions.saveAs(c?.title ?? suggestName(deck))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalogEdited])

  useEffect(() => {
    if (!pendingThumb || deck.projectId !== pendingThumb) return
    // Dos cuadros + fuentes: la portada pintada y con su ajuste de titular antes de capturar.
    const t = window.setTimeout(() => {
      setPendingThumb(null)
      void captureThumb(pendingThumb)
    }, 450)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingThumb, deck.projectId])

  const currentProject = library.projects.find((p) => p.id === deck.projectId) ?? null
  const openLibrary = (mode: 'browse' | 'save' | 'catalog') => {
    // La miniatura del proyecto abierto se refresca con su portada actual.
    if (deck.projectId) void captureThumb(deck.projectId)
    setLibraryOpen(mode)
  }

  return { library, libraryFull, libraryOpen, setLibraryOpen, saveDraftIfNeeded, captureThumb, projectActions, currentProject, openLibrary }
}
