import { ASPECTS } from './brand'
import { auditStickerRects, type Rect, type StickerAudit } from './visuals'
import type { AspectId } from '../types'

/** Zona segura de historias (UI de Instagram arriba y abajo); igual que en TacticalCanvas. */
const STORY_SAFE = 250
/** Margen mínimo del feed: nada se estampa pegado al borde (se corta en la grilla y en el recorte). */
const FEED_MARGIN = 40

/** Zona segura de la placa en px del lienzo nativo. */
export function safeZone(aspect: AspectId): Rect {
  const { w, h } = ASPECTS[aspect]
  return aspect === 'story'
    ? { left: FEED_MARGIN, right: w - FEED_MARGIN, top: STORY_SAFE, bottom: h - STORY_SAFE }
    : { left: FEED_MARGIN, right: w - FEED_MARGIN, top: FEED_MARGIN, bottom: h - FEED_MARGIN }
}

/**
 * Mide en el lienzo real cada sticker (`data-sticker`) contra las líneas de texto legible (rectángulos
 * de cada línea, no de la caja entera) y la zona segura. null = no hay lienzo montado.
 */
export function measureStickers(root: HTMLElement | null, aspect: AspectId): StickerAudit[] | null {
  if (!root) return null
  const c = root.getBoundingClientRect()
  const k = c.width / ASPECTS[aspect].w
  if (!(k > 0)) return null
  const local = (r: DOMRect): Rect => ({ left: (r.left - c.left) / k, top: (r.top - c.top) / k, right: (r.right - c.left) / k, bottom: (r.bottom - c.top) / k })
  const stickers = [...root.querySelectorAll('[data-sticker]')].map((el) => ({ index: Number(el.getAttribute('data-sticker')) || 0, rect: local(el.getBoundingClientRect()) }))
  if (!stickers.length) return []
  const text: Rect[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent?.trim()) continue
    const parent = n.parentElement
    if (!parent || parent.closest('[data-sticker]')) continue
    range.selectNodeContents(n)
    for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) text.push(local(r))
  }
  return auditStickerRects(stickers, text, safeZone(aspect))
}
