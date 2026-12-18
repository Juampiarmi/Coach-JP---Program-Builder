import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ASPECTS, CONTRAST_GRADIENT, FONT_BRAND, MONO_FILTER, TEXT_SHADOW } from '../../lib/brand'
import { headlineType } from '../../lib/typography'
import type { CanvasState, NudgeTarget } from '../../types'
import { Footer } from './Footer'
import { Paragraph } from './Paragraph'
import { BodyScaleContext } from './BodyScale'
import { Headline } from './Headline'
import { ChartTemplate } from './templates/ChartTemplate'
import { CompareTemplate } from './templates/CompareTemplate'
import { MetricTemplate } from './templates/MetricTemplate'
import { ManifestoTemplate } from './templates/ManifestoTemplate'
import { OpusTemplate } from './templates/OpusTemplate'
import { QuoteTemplate } from './templates/QuoteTemplate'
import { TacticalBackdrop } from './TacticalBackdrop'
import { EssayTemplate } from './templates/EssayTemplate'
import { WorkoutTemplate } from './templates/WorkoutTemplate'
import { FixTemplate } from './templates/FixTemplate'
import { ServiceTemplate } from './templates/ServiceTemplate'
import { CaseTemplate } from './templates/CaseTemplate'
import { MythTemplate } from './templates/MythTemplate'
import { SlideCounter } from './SlideCounter'
import { DataChips } from './DataChips'
import { PanoramaLayer, ThreadLayer } from './SeamlessLayer'
import { StickerZone } from './StickerZone'
import { stickerReserve } from '../../lib/remix'
import { AthleticLayout } from './templates/AthleticLayout'
import { athleticPalette, LayoutOpusBrutalist } from './templates/LayoutOpusBrutalist'
import { StatementTemplate } from './templates/StatementTemplate'
import { DiagramTemplate } from './templates/DiagramTemplate'
import { RepeatTemplate } from './templates/RepeatTemplate'
import { StructTemplate } from './templates/StructTemplate'
import { BookmarkTemplate } from './templates/BookmarkTemplate'
import { STRUCT_TEMPLATES } from '../../lib/structPillar'
import { effectiveTheme, PALETTES } from '../../lib/theme'
import { CanvasThemeContext, PAPER_INK } from '../../lib/canvasTheme'
import { AccentSwapContext, swapHex } from '../../lib/accent'
import { TacticalDiagram } from '../TacticalDiagrams'
import { AnchoredStickers, InlineStickers } from './TacticalStickers'
import { rendersSchematic, rendersStickers } from '../../lib/retentionDoctor'

const SIDE = 88
/**
 * Márgenes. En Story todo (header, contenido, footer y logo) queda dentro de la
 * zona segura central de 1080×1420: 250 px libres arriba y abajo para la UI de Instagram.
 */
export const STORY_SAFE = 250
const PAD = {
  feed: { top: 96, bottom: 84 },
  story: { top: STORY_SAFE, bottom: STORY_SAFE },
}
/** Placa flotante: margen exterior y relleno interior (el texto queda alineado igual). */
const PLATE_INSET = 44
const PLATE_PAD_Y = 48
const MIN_FIT = 0.55
const FIT_SLACK = 12

/** Story: escala inicial del contenido (se reduce sola si no entra) y tope del aire extra repartido. */
const STORY_BOOST = 1.16
const STORY_SPREAD_MAX = 300

/**
 * Auto-ajuste: si el bloque central no entra entre el header y el footer, se reduce
 * su escala en pasos hasta que entre. Así ninguna placa se exporta con texto pisado.
 * En Story arranca más grande (startFit) y, una vez que entra, reparte la mitad del alto
 * sobrante entre el titular y el bloque central (spread) para que no quede una isla al medio.
 */
function useAutoFit(deps: unknown, startFit = 1, spreadOn = false) {
  const mainRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(startFit)
  const [spread, setSpread] = useState(0)
  // Se incrementa cuando cambia el tamaño real del contenido sin que React re-renderice
  // (p. ej. cuando termina de cargar una fuente web) para volver a medir.
  const [tick, setTick] = useState(0)
  const key = JSON.stringify(deps)
  const startRef = useRef(startFit)
  startRef.current = startFit

  useLayoutEffect(() => {
    setFit(startFit)
    setSpread(0)
  }, [key, startFit])

  useEffect(() => {
    const box = mainRef.current
    const content = contentRef.current
    if (!box || !content) return
    const ro = new ResizeObserver(() => setTick((t) => t + 1))
    ro.observe(content)
    ro.observe(box)
    const onFonts = () => {
      setFit(startRef.current)
      setTick((t) => t + 1)
    }
    document.fonts?.addEventListener('loadingdone', onFonts)
    return () => {
      ro.disconnect()
      document.fonts?.removeEventListener('loadingdone', onFonts)
    }
  }, [])

  useLayoutEffect(() => {
    const box = mainRef.current
    const content = contentRef.current
    if (!box || !content) return
    // Alto natural del contenido, sin el aire repartido (así el reparto nunca fuerza a achicar).
    const natural = content.offsetHeight - spread
    // Margen de seguridad: el render de exportación puede cortar líneas unos px distinto.
    if (natural > box.clientHeight - FIT_SLACK && fit > MIN_FIT) {
      setFit((f) => Math.max(MIN_FIT, Math.round((f - 0.03) * 100) / 100))
      return
    }
    const slack = box.clientHeight - FIT_SLACK - natural
    const target = spreadOn && slack > 0 ? Math.round(Math.min(slack * 0.5, STORY_SPREAD_MAX)) : 0
    if (Math.abs(target - spread) > 3 || (target === 0 && spread !== 0)) setSpread(target)
  }, [fit, key, tick, spread, spreadOn])

  return { mainRef, contentRef, fit, spread }
}

/**
 * Placa en resolución nativa (1080 px de ancho). La vista previa la escala con un
 * transform en el contenedor padre; la exportación captura este nodo sin escala.
 */
/**
 * Encuadre de la foto en píxeles del lienzo (sin transforms): la caja se agranda con el
 * zoom y se desplaza dentro del sobrante; object-position recorre el recorte del cover.
 * Al ser geometría explícita, html-to-image la reproduce idéntica en el PNG 2K.
 */
function bgGeometry(state: CanvasState, w: number, h: number) {
  const z = Math.min(1.6, Math.max(1, state.bgZoom / 100))
  // +X mueve la foto a la derecha, +Y la baja: se ve más del borde opuesto.
  const px = Math.min(1, Math.max(0, (50 - state.bgX) / 100))
  const py = Math.min(1, Math.max(0, (50 - state.bgY) / 100))
  const bw = w * z
  const bh = h * z
  return {
    left: -(bw - w) * px,
    top: -(bh - h) * py,
    width: bw,
    height: bh,
    objectFit: 'cover' as const,
    objectPosition: `${px * 100}% ${py * 100}%`,
  }
}

interface Props {
  state: CanvasState
  /** Foto de fondo (data URL). Va aparte del estado para no inflar el autosave. */
  bgImage?: string | null
  /** Posición de la placa en el carrusel (encuadre automático de Opus Athletic y contador) */
  slideIndex?: number
  /** Cantidad de placas del carrusel (contador «01 / 05») */
  slideCount?: number
  /** Imágenes extra de la placa (ej: Error vs Corrección) por id de IndexedDB */
  resolveImage?: (id: string | null | undefined) => string | null
}

export const TacticalCanvas = forwardRef<HTMLDivElement, Props>(function TacticalCanvas({ state, bgImage, slideIndex = 0, slideCount = 1, resolveImage }, ref) {
  const { w, h } = ASPECTS[state.aspect]
  const isStory = state.aspect === 'story'
  const baseScale = isStory ? 1.08 : 1
  // Tipo de fondo: con «photo» manda la imagen de la placa; los fondos tácticos la reemplazan.
  // Manifiesto texto sin foto: arranca con la luz radial texturada (nunca un plano vacío).
  const bgStyle = state.template === 'essay' && (state.bgStyle ?? 'photo') === 'photo' && !bgImage ? 'radial' : (state.bgStyle ?? 'photo')
  // Carrusel continuo: la panorámica (una foto para todo el set) manda sobre el fondo de cada placa.
  const panorama = state.panoramaImageId ? (resolveImage?.(state.panoramaImageId) ?? null) : null
  const bgPhoto = panorama ? null : bgStyle === 'photo' ? bgImage : null
  const hasBg = Boolean(bgPhoto)
  const plate = hasBg && state.floatingPlate
  // Story adaptativo: con alineación AUTO el contenido arranca más grande y el aire sobrante se
  // reparte (tag → titular → bloque → footer) en lugar de quedar compactado al centro.
  const adaptive = isStory && state.contentAlign === 'auto' && state.template !== 'repeat'
  const { mainRef, contentRef, fit, spread } = useAutoFit([state, hasBg], adaptive ? STORY_BOOST : 1, adaptive && state.template !== 'manifesto')
  const scale = baseScale * fit
  // Remix 9:16: la zona del sticker (encuesta / preguntas / link) se reserva debajo del contenido.
  const reserve = stickerReserve(state)
  const pad = reserve ? { ...PAD.story, bottom: PAD.story.bottom + reserve } : PAD[state.aspect]
  const sticker = reserve ? state.storySticker : 'none'
  // Tipografía del titular (fuente elegida o preset BRUTALIST / TACTICAL CLEAN / EDITORIAL).
  const font = headlineType(state)
  const isStatement = state.template === 'statement'
  const isManifesto = state.template === 'manifesto'
  const isDiagram = state.template === 'diagram'
  const isRepeat = state.template === 'repeat'
  const isOpus = state.template === 'opus'
  const isQuote = state.template === 'quote'
  const isEssay = state.template === 'essay'
  const isWorkout = state.template === 'workout'
  const isFix = state.template === 'fix'
  const isStruct = (STRUCT_TEMPLATES as readonly string[]).includes(state.template)
  const centered = isStatement || isManifesto || isRepeat || isOpus || isQuote || isEssay
  // Tema: Minimal Paper sólo en Diagrama / Repetición; 01–05 usan siempre la paleta Táctico Dark.
  const theme = effectiveTheme(state)
  const swap = Boolean(state.accentSwap)
  const basePalette = PALETTES[theme]
  // SWAP ACCENT: naranja ⇄ cian en toda la placa (titular, tag, plantillas vía contexto).
  const palette = swap ? { ...basePalette, accent: swapHex(basePalette.accent, true), tag: swapHex(basePalette.tag, true) } : basePalette
  const headlineWeight = font.weight
  const contentWidth = w - SIDE * 2

  const headlineSize = Math.round(
    (isStory ? 86 : 78) *
      font.sizeFactor *
      (state.headlineScale / 100) *
      // Opus: título protagonista pero contenido (nunca 80 % de la placa): deja aire para los bloques.
      (isManifesto ? 1.45 : isStatement ? 1.3 : isOpus ? 1.12 : isEssay ? 0.92 : 1) *
      // Ajuste fino de esta placa (− / AUTO / +); el auto-ajuste por alto sigue actuando encima.
      ((state.headlineAdjust ?? 100) / 100) *
      fit,
  )

  /** Ajuste fino en el lienzo (arrastre / escala desde la vista previa). Sin ajuste no hay transform. */
  const nudge = (t: NudgeTarget): React.CSSProperties => {
    const n = state.nudge?.[t]
    if (!n || (!n.x && !n.y && n.s === 1)) return {}
    return { transform: `translate(${n.x}px, ${n.y}px) scale(${n.s})`, transformOrigin: 'center top' }
  }
  const vignette = Math.min(100, Math.max(0, state.bgVignette ?? 0)) / 100

  const tag = state.tag.trim()
  // Esquema vectorial: en Gráfico, Diagrama y Pirámide reemplaza al dibujo propio; en el resto se suma al bloque.
  const schematic = rendersSchematic(state.template) ? (state.schematic ?? null) : null
  const nativeVisual = !(schematic && ['chart', 'diagram', 'pyramid'].includes(state.template))
  const stickers = rendersStickers(state.template) ? (state.tacticalStickers ?? []) : []
  const bgGeo = bgGeometry(state, w, h)
  const gap = Math.min(2.5, Math.max(0.3, state.contentGap / 100))
  // Alineación del bloque central dentro de la zona segura (auto = criterio por plantilla).
  const justify = isRepeat
    ? 'center' // 07 · Repetición: la matriz siempre centrada verticalmente
    : state.contentAlign === 'top'
      ? 'flex-start'
      : state.contentAlign === 'center'
        ? 'center'
        : state.contentAlign === 'bottom'
          ? 'flex-end'
          : centered || isStory
            ? 'center'
            : 'flex-start'

  // Caja que contiene todo el texto. Con placa flotante se agranda hacia afuera y
  // gana relleno interior, así el texto conserva sus márgenes.
  const frame = plate
    ? {
        left: PLATE_INSET,
        right: PLATE_INSET,
        top: isStory ? pad.top : pad.top - PLATE_INSET,
        bottom: isStory ? pad.bottom : pad.bottom - PLATE_INSET,
        padX: SIDE - PLATE_INSET,
        padY: PLATE_PAD_Y,
      }
    : { left: SIDE, right: SIDE, top: pad.top, bottom: pad.bottom, padX: 0, padY: 0 }

  // Hilo del carrusel continuo en Opus Athletic: entre su fondo propio y el texto.
  const athleticThread = state.seamlessThread ? (
    <ThreadLayer w={w} h={h} index={slideIndex} count={slideCount} accent={state.accentSwap ? '#0EA5E9' : '#F97316'} side={84 * (w / 1080)} scale={w / 1080} />
  ) : null
  // 15 · Opus Athletic: composición Light Editorial propia (papel claro, anillos y recorte del atleta).
  if (state.template === 'athletic') {
    return (
      <AccentSwapContext.Provider value={swap}>
    <BodyScaleContext.Provider value={(state.bodyScale ?? 100) / 100}>
        <div ref={ref} style={{ width: w, height: h, overflow: 'hidden', position: 'relative', background: athleticPalette(state).base }}>
          {state.athleticTheme === 'dark' ? (
            <LayoutOpusBrutalist state={state} w={w} h={h} cutout={bgImage} slideIndex={slideIndex} under={athleticThread} />
          ) : (
            <AthleticLayout state={state} w={w} h={h} cutout={bgImage} slideIndex={slideIndex} under={athleticThread} />
          )}
          <StickerZone kind={sticker} w={w} bottom={STORY_SAFE} side={84 * (w / 1080)} accent={state.accentSwap ? '#0EA5E9' : '#F97316'} muted={state.athleticTheme === 'dark' ? '#94A3B8' : '#525252'} />
          {state.slideCounter && (
            <SlideCounter
              index={slideIndex}
              count={slideCount}
              top={(isStory ? 250 : 92) * (w / 1080)}
              bottom={(isStory ? 250 : 64) * (w / 1080)}
              side={84 * (w / 1080)}
              scale={w / 1080}
              accent={state.accentSwap ? '#0EA5E9' : '#F97316'}
              muted={state.athleticTheme === 'dark' ? '#94A3B8' : '#525252'}
            />
          )}
        </div>
      </BodyScaleContext.Provider>
    </AccentSwapContext.Provider>
    )
  }

  return (
    <CanvasThemeContext.Provider value={theme}>
    <AccentSwapContext.Provider value={swap}>
    <BodyScaleContext.Provider value={(state.bodyScale ?? 100) / 100}>
    <div
      ref={ref}
      style={{
        width: w,
        height: h,
        background: palette.bg,
        overflow: 'hidden',
        position: 'relative',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        textRendering: 'geometricPrecision',
      }}
    >
      {panorama && (
        <PanoramaLayer src={panorama} w={w} h={h} index={slideIndex} count={slideCount} overlay={state.bgOverlay / 100} overlayRgb={palette.overlayRgb} mono={state.bgMono} />
      )}
      {state.seamlessThread && <ThreadLayer w={w} h={h} index={slideIndex} count={slideCount} accent={palette.accent} side={SIDE} scale={baseScale} />}
      {!panorama && bgStyle !== 'photo' && theme === 'dark' && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
          <TacticalBackdrop style={bgStyle} w={w} h={h} accent={palette.accent} />
        </div>
      )}
      {state.slideCounter && (
        <SlideCounter index={slideIndex} count={slideCount} top={pad.top} bottom={pad.bottom + 20 * baseScale} side={SIDE} scale={baseScale} accent={palette.accent} muted={palette.muted} />
      )}
      <StickerZone kind={sticker} w={w} bottom={STORY_SAFE} side={SIDE} accent={palette.accent} muted={palette.muted} />
      {stickers.length > 0 && <AnchoredStickers list={stickers} s={baseScale} swap={swap} top={frame.top + frame.padY} bottom={frame.bottom + frame.padY} side={SIDE} />}
      {hasBg && (
        // Foto, velo y degradé en su propio contexto de apilado (z 0): ningún filtro alcanza al texto.
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, isolation: 'isolate', overflow: 'hidden', pointerEvents: 'none' }}>
          <img
            src={bgPhoto!}
            alt=""
            style={{ position: 'absolute', maxWidth: 'none', ...bgGeo, filter: state.bgMono ? MONO_FILTER : undefined }}
          />
          <div style={{ position: 'absolute', inset: 0, background: `rgba(${palette.overlayRgb},${state.bgOverlay / 100})` }} />
          {state.bgGradient && theme === 'dark' && <div style={{ position: 'absolute', inset: 0, background: CONTRAST_GRADIENT }} />}
          {vignette > 0 && (
            // Gradiente inferior + viñeta: oscurece la base (texto y firma) y los bordes.
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(180deg, rgba(${palette.overlayRgb},0) 30%, rgba(${palette.overlayRgb},${(0.96 * vignette).toFixed(3)}) 100%), radial-gradient(ellipse 85% 75% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,${(0.7 * vignette).toFixed(3)}) 100%)`,
              }}
            />
          )}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          zIndex: 1,
          left: frame.left,
          right: frame.right,
          top: frame.top,
          bottom: frame.bottom,
          padding: `${frame.padY}px ${frame.padX}px`,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          borderRadius: plate ? 30 : 0,
          border: plate ? (theme === 'dark' ? '2px solid rgba(30,38,56,.95)' : `2px solid ${palette.line}`) : undefined,
          boxShadow: plate ? '0 40px 120px -30px rgba(0,0,0,.9)' : undefined,
          // Placa translúcida: en pantalla actúa el backdrop-filter; en el PNG lo reproduce la
          // copia desenfocada de abajo (html-to-image no rasteriza backdrop-filter).
          backdropFilter: plate ? 'blur(12px)' : undefined,
          WebkitBackdropFilter: plate ? 'blur(12px)' : undefined,
          // Sombra de legibilidad heredada por todos los textos (tag, titular, párrafos, citas).
          textShadow: theme === 'dark' ? TEXT_SHADOW : 'none',
        }}
      >
        {plate && (
          <>
            {/* Vidrio esmerilado: copia desenfocada de la foto alineada con el fondo (html-to-image no soporta backdrop-filter). */}
            <img
              src={bgPhoto!}
              alt=""
              style={{
                position: 'absolute',
                maxWidth: 'none',
                ...bgGeo,
                left: bgGeo.left - frame.left - 2,
                top: bgGeo.top - frame.top - 2,
                filter: `${state.bgMono ? `${MONO_FILTER} ` : ''}blur(12px)`,
              }}
            />
            <div style={{ position: 'absolute', inset: 0, background: `rgba(${palette.overlayRgb}, 0.75)` }} />
          </>
        )}
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          {tag && (
            <p
              data-part="tag"
              style={{
                margin: 0,
                fontFamily: FONT_BRAND,
                fontWeight: 600,
                fontSize: 27 * baseScale,
                letterSpacing: '0.16em',
                color: palette.tag,
                textTransform: 'uppercase',
              }}
            >
              [&nbsp;{tag}&nbsp;]
            </p>
          )}

          <main
            ref={mainRef}
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              justifyContent: justify,
              marginTop: (centered ? 20 : 44) * baseScale,
              minHeight: 0,
              overflow: 'hidden',
            }}
          >
            <div ref={contentRef} style={{ flexShrink: 0 }}>
              <InlineStickers list={stickers} pos="over-title" s={scale} swap={swap} />
              {isRepeat ? (
                <div data-nudge="block" style={nudge('block')}>
                <RepeatTemplate
                  state={state}
                  palette={palette}
                  theme={theme}
                  fontFamily={font.family}
                  fontWeight={headlineWeight}
                  contentWidth={contentWidth}
                  maxHeight={(h - pad.top - pad.bottom) * (isStory ? 0.76 : 0.72)}
                  scale={scale}
                />
                </div>
              ) : isQuote ? (
                <div data-nudge="block" style={nudge('block')}>
                  <QuoteTemplate state={state} palette={palette} contentWidth={contentWidth} scale={scale} />
                </div>
              ) : isManifesto ? (
                <div data-nudge="block" style={nudge('block')}>
                <ManifestoTemplate
                  state={state}
                  fontFamily={font.family}
                  fontSize={headlineSize}
                  tracking={font.tracking}
                  scale={scale}
                  gap={gap}
                />
                </div>
              ) : (
                <>
                  <div data-nudge="headline" style={{ ...(isOpus ? { maxWidth: contentWidth * 0.9 } : {}), ...nudge('headline') }}>
                    <Headline
                      partA={state.headlineA}
                      partB={state.headlineB}
                      fontFamily={font.family}
                      fontSize={headlineSize}
                      tracking={font.tracking}
                      ink={palette.ink}
                      accent={palette.accent}
                      fontWeight={headlineWeight}
                      lineHeight={font.lineHeight}
                      newLine={state.remateNewLine !== false}
                      remateGap={(state.remateGap ?? 0) / 100}
                    />
                  </div>
                  <div data-nudge="block" style={{ marginTop: (isOpus ? (isStory ? 110 : 84) : isStatement ? 56 : isStory ? 80 : 54) * scale * gap * font.gapFactor + spread, ...nudge('block') }}>
                    {state.template === 'metric' && <MetricTemplate state={state} fontFamily={font.family} scale={scale} />}
                    {state.template === 'compare' && <CompareTemplate state={state} fontFamily={font.family} scale={scale} />}
                    {state.template === 'chart' && nativeVisual && (
                      <ChartTemplate state={state} contentWidth={contentWidth} fontFamily={font.family} scale={scale} />
                    )}
                    {isStatement && <StatementTemplate state={state} scale={scale} />}
                    {isDiagram && nativeVisual && <DiagramTemplate state={state} palette={palette} contentWidth={contentWidth} scale={scale} />}
                    {isStruct && (nativeVisual || state.template !== 'pyramid') && <StructTemplate state={state} palette={palette} theme={theme} contentWidth={contentWidth} scale={scale} />}
                    {state.template === 'case' && <CaseTemplate state={state} palette={palette} contentWidth={contentWidth} scale={scale} />}
                    {state.template === 'myth' && <MythTemplate state={state} palette={palette} contentWidth={contentWidth} scale={scale} />}
                    {state.template === 'service' && <ServiceTemplate state={state} palette={palette} contentWidth={contentWidth} scale={scale} />}
                    {isFix && <FixTemplate state={state} palette={palette} contentWidth={contentWidth} scale={scale} resolveImage={resolveImage} />}
                    {isWorkout && <WorkoutTemplate state={state} palette={palette} contentWidth={contentWidth} scale={scale} />}
                    {isEssay && <EssayTemplate state={state} palette={palette} contentWidth={contentWidth} scale={scale} />}
                    {isOpus && <OpusTemplate state={state} palette={palette} contentWidth={contentWidth} scale={scale} />}
                    {state.template === 'bookmark' && <BookmarkTemplate state={state} palette={palette} theme={theme} contentWidth={contentWidth} scale={scale} />}
                    {/* El esquema reemplaza el dibujo propio de Gráfico / Diagrama / Pirámide: la bajada queda. */}
                    {!nativeVisual && <Paragraph text={state.body} scale={scale} color={palette.muted} />}
                    {schematic && (
                      <div style={{ marginTop: (nativeVisual && state.template !== 'statement' ? 40 : state.body.trim() ? 34 : 8) * scale }}>
                        {theme === 'paper' ? (
                          // Minimal Paper: el esquema vectorial (trazo claro) va en un panel oscuro sobre el papel.
                          <div data-part="schematic-panel" style={{ background: PAPER_INK.panel, borderRadius: 18 * scale, padding: 26 * scale }}>
                            <TacticalDiagram schematic={schematic} width={contentWidth - 52 * scale} scale={scale} swap={swap} />
                          </div>
                        ) : (
                          <TacticalDiagram schematic={schematic} width={contentWidth} scale={scale} swap={swap} />
                        )}
                      </div>
                    )}
                    {(state.dataChips ?? []).length > 0 && <DataChips chips={state.dataChips} scale={scale} width={contentWidth} />}
                  </div>
                </>
              )}
              <InlineStickers list={stickers} pos="block-foot" s={scale} swap={swap} />
            </div>
          </main>

          <Footer
            citeMain={isManifesto || isRepeat || isQuote ? '' : state.citeMain}
            citeSub={isManifesto || isRepeat || isQuote ? '' : state.citeSub}
            scale={baseScale}
            ink={palette.ink}
            muted={palette.muted}
            line={palette.line}
          />
        </div>
      </div>
    </div>
    </BodyScaleContext.Provider>
    </AccentSwapContext.Provider>
    </CanvasThemeContext.Provider>
  )
})
