import { getFontEmbedCSS, toCanvas, toJpeg } from 'html-to-image'
import { BRAND } from './brand'
import { encodeWithinBudget, type EncodedImage, type ExportFormat } from './exportBudget'

export { EXPORT_FORMATS, PNG_BUDGET, JPG_BUDGET, type ExportFormat } from './exportBudget'

/**
 * Multiplicador fijo de render: 2x = el doble de lo que muestra Instagram (1080 px de ancho).
 * Feed 4:5 → 2160×2700 px, Historia 9:16 → 2160×3840 px. Bordes vectoriales y tipografías nítidos,
 * con un peso de ~1 MB por placa (PNG sin pérdida) en vez de los +16 MB del PNG 4x.
 */
export const EXPORT_PIXEL_RATIO = 2
/** Tope de área segura para canvas (iOS Safari ~16,7 MP; 2x en 9:16 = 8,3 MP entra siempre). */
const MAX_CANVAS_AREA = 40_000_000
const isIOS = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const isSafari = () => /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent)

/** 2x por defecto, recortado solo si el navegador no soporta un canvas de ese tamaño. */
export function effectivePixelRatio(w: number, h: number) {
  const area = isIOS() ? 16_777_216 : MAX_CANVAS_AREA
  const max = Math.floor(Math.sqrt(area / (w * h)) * 100) / 100
  return Math.min(EXPORT_PIXEL_RATIO, max)
}

/**
 * CSS de fuentes embebidas, en caché por combinación de familias usadas: html-to-image sólo
 * incluye las fuentes presentes en el nodo, así que si cambia la tipografía hay que recalcularlo.
 */
const fontCSSCache = new Map<string, Promise<string>>()

function usedFontsKey(node: HTMLElement) {
  const fams = new Set<string>()
  const walk = (el: Element) => {
    fams.add(getComputedStyle(el).fontFamily)
    for (const child of Array.from(el.children)) walk(child)
  }
  walk(node)
  return [...fams].sort().join('|')
}

/** CSS de fuentes embebidas para este nodo (en caché por combinación de familias). */
function fontCSSFor(node: HTMLElement) {
  const key = usedFontsKey(node)
  let fontCSS = fontCSSCache.get(key)
  if (!fontCSS) {
    fontCSS = getFontEmbedCSS(node).catch((err) => {
      fontCSSCache.delete(key)
      throw err
    })
    fontCSSCache.set(key, fontCSS)
  }
  return fontCSS
}

/** Miniatura JPEG chica (≈ 216 px de ancho) para la biblioteca de proyectos. */
export async function renderThumb(node: HTMLElement, w: number, h: number): Promise<string> {
  await document.fonts.ready
  return toJpeg(node, {
    width: w,
    height: h,
    pixelRatio: 0.2,
    quality: 0.72,
    backgroundColor: getComputedStyle(node).backgroundColor || BRAND.bg,
    fontEmbedCSS: await fontCSSFor(node),
    style: { transform: 'none', margin: '0' },
  })
}

export interface RenderedImage extends EncodedImage {
  ratio: number
}

/**
 * Renderiza el nodo en alta resolución (2x) y lo codifica según el formato elegido:
 * - `png`: PNG sin pérdida; si una foto compleja lo lleva arriba de 5 MB, cae a JPEG 95 % (nunca > 5 MB).
 * - `jpg`: JPEG 95 % liviano (< 1,5 MB) para pasar carruseles enteros por WhatsApp.
 */
export async function renderPng(node: HTMLElement, w: number, h: number, format: ExportFormat = 'png'): Promise<RenderedImage> {
  await document.fonts.ready
  // Dos cuadros de animación: el layout final (fuentes, SVG, auto-ajuste) ya está pintado.
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
  const fontCSS = fontCSSFor(node)
  const ratio = effectivePixelRatio(w, h)
  const options = {
    width: w,
    height: h,
    pixelRatio: ratio,
    // El fondo de la propia placa (carbón o marfil de Minimal Paper).
    backgroundColor: getComputedStyle(node).backgroundColor || BRAND.bg,
    fontEmbedCSS: await fontCSS,
    style: { transform: 'none', margin: '0' },
  }
  // Safari a veces omite fuentes/SVG en la primera pasada: se hace una de calentamiento.
  if (isSafari()) await toCanvas(node, options)
  // Un solo rasterizado; después se codifica (y recodifica si hace falta) sin volver a renderizar.
  const canvas = await toCanvas(node, options)
  const encoded = await encodeWithinBudget(
    (mime, quality) =>
      new Promise<Blob | null>((res) => canvas.toBlob(res, mime, quality)),
    format,
  )
  // libera la memoria del canvas grande enseguida (importante en el celular)
  canvas.width = 0
  canvas.height = 0
  return { ...encoded, ratio }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export function canShareFiles() {
  try {
    const probe = new File([new Blob()], 'x.png', { type: 'image/png' })
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [probe] })
  } catch {
    return false
  }
}

export async function shareBlob(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type || 'image/png' })
  await navigator.share({ files: [file], title: 'Placa táctica · Coach JP' })
}

export function slugify(s: string) {
  return (
    s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/\*/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'placa'
  )
}

/** Comparte varias placas juntas (carrusel / historias) desde el celular. */
export async function shareBlobs(items: { blob: Blob; name: string }[]) {
  const files = items.map((i) => new File([i.blob], i.name, { type: i.blob.type || 'image/png' }))
  if (!navigator.canShare?.({ files })) throw new Error('No se pueden compartir varios archivos')
  await navigator.share({ files, title: 'Secuencia táctica · Coach JP' })
}
