import type { CSSProperties } from 'react'
import { FONT_BRAND, FONT_MONO } from '../../lib/brand'
import { STICKER_CATALOG, stickerHex, stickerLabel, type StickerColor, type TacticalSticker } from '../../lib/visuals'

/**
 * STICKERS TÁCTICOS: sellos de estado, badges técnicos y elementos direccionales con la estética
 * Coach JP (trazo fino, mono / Chakra, un solo color). Cada uno lleva `data-sticker` para que el
 * Doctor mida que no pise texto ni salga del margen seguro.
 */

const swapColor = (c: StickerColor, swap: boolean): StickerColor => (!swap ? c : c === 'orange' ? 'cyan' : c === 'cyan' ? 'orange' : c)

/** Un sticker dibujado a escala `s` (1 = placa de 1080 de ancho). */
export function StickerMark({ sticker, s, swap = false, index }: { sticker: TacticalSticker; s: number; swap?: boolean; index?: number }) {
  const hex = stickerHex(swapColor(sticker.color, swap))
  const group = STICKER_CATALOG.find((x) => x.id === sticker.kind)?.group ?? 'sello'
  const base: CSSProperties = { display: 'inline-flex', flexShrink: 0, textShadow: 'none', lineHeight: 1 }
  const data = { 'data-sticker': index ?? 0, 'data-sticker-kind': sticker.kind }
  const sw = Math.max(2, 3 * s)

  if (group === 'sello') {
    return (
      <span
        {...data}
        style={{
          ...base,
          alignItems: 'center',
          gap: 10 * s,
          padding: `${10 * s}px ${18 * s}px`,
          border: `${sw}px solid ${hex}`,
          outline: `${Math.max(1, 1.2 * s)}px solid ${hex}`,
          outlineOffset: 5 * s,
          transform: 'rotate(-4deg)',
          margin: 8 * s,
          fontFamily: FONT_BRAND,
          fontWeight: 700,
          fontSize: 26 * s,
          letterSpacing: '0.14em',
          color: hex,
          background: 'rgba(11,14,20,0.55)',
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ width: 9 * s, height: 9 * s, background: hex, display: 'inline-block' }} />
        {stickerLabel(sticker.kind)}
      </span>
    )
  }
  if (group === 'badge') {
    return (
      <span {...data} style={{ ...base, alignItems: 'stretch', border: `${sw * 0.8}px solid ${hex}`, background: 'rgba(11,14,20,0.6)', whiteSpace: 'nowrap' }}>
        <span style={{ width: 12 * s, background: hex }} />
        <span style={{ padding: `${10 * s}px ${16 * s}px`, fontFamily: FONT_MONO, fontWeight: 600, fontSize: 24 * s, letterSpacing: '0.1em', color: hex }}>{stickerLabel(sticker.kind)}</span>
      </span>
    )
  }
  // Direccionales: SVG de trazo fino.
  const line = { fill: 'none', stroke: hex, strokeWidth: 3, strokeLinecap: 'square' as const }
  if (sticker.kind === 'flecha') {
    return (
      <svg {...data} width={150 * s} height={44 * s} viewBox="0 0 150 44" style={base}>
        <line x1={4} y1={22} x2={140} y2={22} {...line} />
        <polyline points="118,6 142,22 118,38" {...line} />
        <line x1={4} y1={12} x2={4} y2={32} {...line} />
        <line x1={20} y1={16} x2={20} y2={28} {...line} strokeWidth={2} />
      </svg>
    )
  }
  if (sticker.kind === 'corchetes') {
    return (
      <svg {...data} width={120 * s} height={70 * s} viewBox="0 0 120 70" style={base}>
        <polyline points="26,4 6,4 6,66 26,66" {...line} />
        <polyline points="94,4 114,4 114,66 94,66" {...line} />
        <circle cx={60} cy={35} r={4} fill={hex} />
      </svg>
    )
  }
  if (sticker.kind === 'mira') {
    return (
      <svg {...data} width={84 * s} height={84 * s} viewBox="0 0 84 84" style={base}>
        <circle cx={42} cy={42} r={30} {...line} />
        <circle cx={42} cy={42} r={4} fill={hex} />
        <line x1={42} y1={2} x2={42} y2={22} {...line} />
        <line x1={42} y1={62} x2={42} y2={82} {...line} />
        <line x1={2} y1={42} x2={22} y2={42} {...line} />
        <line x1={62} y1={42} x2={82} y2={42} {...line} />
      </svg>
    )
  }
  // Sello escudo COACH JP
  return (
    <span {...data} style={{ ...base, alignItems: 'center', gap: 12 * s, padding: `${8 * s}px ${16 * s}px ${8 * s}px ${10 * s}px`, border: `${sw * 0.8}px solid ${hex}`, background: 'rgba(11,14,20,0.55)', whiteSpace: 'nowrap' }}>
      <svg width={34 * s} height={40 * s} viewBox="0 0 34 40">
        <path d="M17 2 L31 7 L31 19 C31 29 24 35 17 38 C10 35 3 29 3 19 L3 7 Z" fill="none" stroke={hex} strokeWidth={2.6} />
        <polygon points="19,9 11,21 17,21 15,31 23,18 17,18" fill={hex} />
      </svg>
      <span style={{ fontFamily: FONT_BRAND, fontWeight: 700, fontSize: 24 * s, letterSpacing: '0.16em', color: hex }}>COACH JP</span>
    </span>
  )
}

/** Stickers en el flujo del texto (sobre el titular o al pie del bloque): nunca lo pisan. */
export function InlineStickers({ list, pos, s, swap }: { list: TacticalSticker[]; pos: 'over-title' | 'block-foot'; s: number; swap: boolean }) {
  const mine = list.map((x, i) => ({ x, i })).filter(({ x }) => x.pos === pos)
  if (!mine.length) return null
  return (
    <div
      data-sticker-row={pos}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 18 * s,
        alignItems: 'center',
        justifyContent: pos === 'block-foot' ? 'flex-end' : 'flex-start',
        ...(pos === 'over-title' ? { marginBottom: 22 * s } : { marginTop: 30 * s }),
      }}
    >
      {mine.map(({ x, i }) => (
        <StickerMark key={i} sticker={x} s={s} swap={swap} index={i} />
      ))}
    </div>
  )
}

/** Stickers anclados (arriba a la derecha / esquina inferior), dentro de los márgenes de la placa. */
export function AnchoredStickers({ list, s, swap, top, bottom, side }: { list: TacticalSticker[]; s: number; swap: boolean; top: number; bottom: number; side: number }) {
  const corner = (pos: 'top-right' | 'bottom-corner') => list.map((x, i) => ({ x, i })).filter(({ x }) => x.pos === pos)
  const tr = corner('top-right')
  const br = corner('bottom-corner')
  const box = (style: CSSProperties) => ({ position: 'absolute' as const, zIndex: 2, right: side, display: 'flex', gap: 14 * s, alignItems: 'center', pointerEvents: 'none' as const, ...style })
  return (
    <>
      {tr.length > 0 && (
        <div style={box({ top: top + 4 * s })}>
          {tr.map(({ x, i }) => (
            <StickerMark key={i} sticker={x} s={s * 0.85} swap={swap} index={i} />
          ))}
        </div>
      )}
      {br.length > 0 && (
        <div style={box({ bottom })}>
          {br.map(({ x, i }) => (
            <StickerMark key={i} sticker={x} s={s * 0.85} swap={swap} index={i} />
          ))}
        </div>
      )}
    </>
  )
}
