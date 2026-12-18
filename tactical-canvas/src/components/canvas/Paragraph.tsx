import { BRAND, FONT_BODY } from '../../lib/brand'
import { useContext } from 'react'
import { keepRanges } from './KeepRanges'
import { BodyScaleContext } from './BodyScale'
import { PAPER_INK, useCanvasTheme } from '../../lib/canvasTheme'

export function Paragraph({ text, scale, size = 31, color: colorProp, leading = 1.42 }: { text: string; scale: number; size?: number; color?: string; leading?: number }) {
  const k = useContext(BodyScaleContext)
  const paper = useCanvasTheme() === 'paper'
  const color = colorProp ?? (paper ? PAPER_INK.label : BRAND.gray)
  if (!text.trim()) return null
  return (
    <p
      data-part="body"
      style={{
        margin: 0,
        fontFamily: FONT_BODY,
        fontSize: size * scale * k,
        lineHeight: leading,
        color,
        whiteSpace: 'pre-line',
        textWrap: 'pretty',
      }}
    >
      {keepRanges(text.trim())}
    </p>
  )
}
