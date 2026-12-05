import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { TacticalDiagram, diagramHeight } from '../../src/components/TacticalDiagrams'
import { StickerMark } from '../../src/components/canvas/TacticalStickers'
import {
  auditStickerRects,
  MAX_STICKERS,
  normalizeSchematic,
  SCHEMATIC_ITEMS,
  SCHEMATIC_KINDS,
  schematicDefaults,
  schematicFromRaw,
  schematicToCompact,
  STICKER_CATALOG,
  stickerFromRaw,
  stickersFromRaw,
} from '../../src/lib/visuals'
import { applyFixes, blankSlide } from '../../src/lib/deck'
import { diagnose, slideCopy } from '../../src/lib/retentionDoctor'
import { compactToResult, importScript } from '../../src/lib/scriptImport'
import { parseGeneration } from '../../src/lib/ai/parser'
import { safeZone } from '../../src/lib/stickerMeasure'
import type { CanvasState } from '../../src/types'

const svg = (kind: (typeof SCHEMATIC_KINDS)[number]['id'], width = 904, scale = 1) => renderToStaticMarkup(createElement(TacticalDiagram, { schematic: schematicDefaults(kind), width, scale }))

describe('TacticalDiagrams · render SVG', () => {
  for (const k of SCHEMATIC_KINDS) {
    it(`${k.label}: SVG vectorial con viewBox de 1000, rótulos y trazo fino`, () => {
      const out = svg(k.id)
      const s = schematicDefaults(k.id)
      expect(out).toMatch(/^<svg data-part="schematic"/)
      expect(out).toContain(`data-schematic="${k.id}"`)
      expect(out).toContain(`viewBox="0 0 1000 ${diagramHeight(s)}"`)
      // Ningún bitmap: escala perfecto en el PNG 4K.
      expect(out).not.toMatch(/<image|<img|data:image/)
      for (const it of s.items.filter((i) => i.label)) expect(out).toContain(it.label)
      expect(out).toContain('#F97316')
    })
  }
  it('ancho = bloque de contenido × escala del auto-ajuste (nunca se agranda), alto proporcional', () => {
    const s = schematicDefaults('bars-h')
    const out = svg('bars-h', 904, 0.8)
    const w = Math.round(904 * 0.8)
    expect(out).toContain(`width="${w}"`)
    expect(out).toContain(`height="${Math.round((w * diagramHeight(s)) / 1000)}"`)
    expect(svg('bars-h', 904, 1.2)).toContain('width="904"')
  })
  it('valores reales en las barras y acento cian a pedido', () => {
    const out = renderToStaticMarkup(createElement(TacticalDiagram, { schematic: { ...schematicDefaults('bars-h'), accent: 'cyan' }, width: 900 }))
    expect(out).toContain('14')
    expect(out).toContain('SERIES')
    expect(out).toContain('#38BDF8')
  })
  it('íconos técnicos: barra, cronómetro, célula, plato, corazón y rayo', () => {
    const s = normalizeSchematic({ kind: 'icons', title: '', accent: 'orange', items: (['barbell', 'timer', 'cell', 'plate'] as const).map((icon) => ({ label: icon.toUpperCase(), icon })) })
    const out = renderToStaticMarkup(createElement(TacticalDiagram, { schematic: s, width: 900 }))
    expect((out.match(/<g data-diagram-item/g) ?? []).length).toBe(4)
  })
  it('datos parciales (guardados viejos / guiones): se normalizan sin romper', () => {
    expect(normalizeSchematic({ kind: 'pyramid' } as never).items.length).toBeGreaterThanOrEqual(SCHEMATIC_ITEMS.pyramid[0])
    expect(normalizeSchematic({ kind: 'nope' } as never).kind).toBe('bars-h')
    expect(() => renderToStaticMarkup(createElement(TacticalDiagram, { schematic: { kind: 'flow' } as never, width: 500 }))).not.toThrow()
  })
  it('stickers: cada uno se dibuja con data-sticker y su texto', () => {
    for (const x of STICKER_CATALOG) {
      const out = renderToStaticMarkup(createElement(StickerMark, { sticker: { kind: x.id, pos: 'top-right', color: 'orange' }, s: 1, index: 1 }))
      expect(out).toContain('data-sticker="1"')
      if (x.group !== 'direccional') expect(out).toContain(x.label.replace(/'/g, '&#x27;'))
    }
  })
})

describe('esquemas y stickers desde guiones / IA', () => {
  it('alias en castellano para tipos, íconos, posiciones y colores', () => {
    expect(schematicFromRaw({ tipo: 'Pirámide', items: ['A', 'B', 'C'] })?.kind).toBe('pyramid')
    expect(schematicFromRaw('supercompensación')?.kind).toBe('supercomp')
    expect(schematicFromRaw({ tipo: 'balanza', items: [{ label: 'Ingesta', valor: '2.200' }, { label: 'Gasto', valor: 2600, destacado: true }] })?.items[1]).toEqual({ label: 'GASTO', value: 2600, highlight: true })
    expect(schematicFromRaw({ tipo: 'iconos', items: [{ label: 'fc', icono: 'corazón' }] })?.items[0].icon).toBe('heart')
    expect(schematicFromRaw({ tipo: 'inexistente' })).toBeNull()
    expect(stickerFromRaw('Mito derrotado')).toEqual({ kind: 'mito-derrotado', pos: 'top-right', color: 'orange' })
    expect(stickerFromRaw({ tipo: "PAUSA 2–3'", pos: 'pie de bloque', color: 'cian' })).toEqual({ kind: 'pausa', pos: 'block-foot', color: 'cyan' })
    expect(stickersFromRaw(['SIN HUMO', 'GUARDALO', 'DATO CLAVE'])).toHaveLength(MAX_STICKERS)
  })
  it('ida y vuelta del formato compacto', () => {
    for (const k of SCHEMATIC_KINDS) {
      const s = schematicDefaults(k.id)
      expect(schematicFromRaw(schematicToCompact(s))).toEqual(normalizeSchematic(s))
    }
  })
  it('guion de texto: ESQUEMA y STICKER en una línea', () => {
    const r = importScript('PLACA 1\nTITULO: LA DOSIS\nREMATE: MANDA.\nESQUEMA: barras | PRINCIPIANTE 8 · INTERMEDIO 14* · AVANZADO 20\nSTICKER: DATO CLAVE · RIR 1–2\n---\nTITULO: GUARDÁ\n- uno\n- dos\nCTA: guardalo')
    expect(r.ok).toBe(true)
    if (!r.ok) return
    const s0 = r.result.slides[0]
    expect(s0.schematic?.kind).toBe('bars-h')
    expect(s0.schematic?.items.map((i) => [i.label, i.value, Boolean(i.highlight)])).toEqual([
      ['PRINCIPIANTE', 8, false],
      ['INTERMEDIO', 14, true],
      ['AVANZADO', 20, false],
    ])
    expect(s0.tacticalStickers?.map((x) => x.kind)).toEqual(['dato-clave', 'rir'])
  })
  it('JSON de la IA: "esquema" y "sticker" en cada slide', () => {
    const r = parseGeneration({ slides: [{ templateId: 'metrica', text: { titleWhite: 'LA DOSIS', titleAccent: 'MANDA' }, metrica: { value: '10-20', label: 'SERIES' }, esquema: { tipo: 'stimulus-fatigue', items: ['6', '12', '18'] }, sticker: { tipo: 'VOLUMEN EFECTIVO', pos: 'top-right' } }] }, 'single')
    expect(r.slides[0].schematic?.kind).toBe('stimulus-fatigue')
    expect(r.slides[0].tacticalStickers).toEqual([{ kind: 'volumen', pos: 'top-right', color: 'orange' }])
  })
})

describe('Doctor de retención · stickers y esquemas', () => {
  const R = (left: number, top: number, right: number, bottom: number) => ({ left, top, right, bottom })
  it('auditStickerRects: pisa texto / sale de la zona segura (4:5 y 9:16)', () => {
    const feed = safeZone('feed')
    const story = safeZone('story')
    expect(feed).toEqual(R(40, 40, 1040, 1310))
    expect(story).toEqual(R(40, 250, 1040, 1670))
    const text = [R(88, 96, 500, 130)]
    const [ok, over, out, storyTop] = auditStickerRects(
      [
        { index: 0, rect: R(700, 96, 990, 140) },
        { index: 1, rect: R(400, 100, 620, 140) },
        { index: 2, rect: R(900, 10, 1060, 60) },
        { index: 3, rect: R(700, 200, 990, 240) },
      ],
      text,
      feed,
    )
    expect(ok).toEqual({ index: 0, overlap: false, outOfSafe: false })
    expect(over.overlap).toBe(true)
    expect(out.outOfSafe).toBe(true)
    expect(storyTop.outOfSafe).toBe(false)
    // En historias, lo que queda arriba de los 250 px de UI de Instagram está fuera de zona.
    expect(auditStickerRects([{ index: 0, rect: R(700, 200, 990, 240) }], [], story)[0].outOfSafe).toBe(true)
  })
  it('un sticker que pisa texto baja el puntaje y su fix lo pasa al pie del bloque', () => {
    const s = { ...blankSlide('statement'), headlineA: 'LA CARGA', headlineB: 'MANDA.', tacticalStickers: [{ kind: 'dato-clave', pos: 'top-right', color: 'orange' }] } as CanvasState
    expect(diagnose([s], () => null).score).toBe(100)
    const r = diagnose([s], () => null, undefined, () => [{ index: 0, overlap: true, outOfSafe: false }])
    expect(r.score).toBe(82)
    const f = r.findings.find((x) => x.id === 'sticker-0-0')!
    expect(f.title).toContain('DATO CLAVE')
    expect(f.fix).toEqual({ kind: 'sticker', slide: 0, index: 0 })
    const fixed = applyFixes({ slides: [s], active: 0 }, [f.fix!])
    expect(fixed.slides[0].tacticalStickers?.[0].pos).toBe('block-foot')
    // Fuera del margen seguro en 9:16
    const out = diagnose([{ ...s, aspect: 'story' }], () => null, undefined, () => [{ index: 0, overlap: false, outOfSafe: true }])
    expect(out.findings[0].title).toContain('sale del margen seguro (UI de Instagram)')
  })
  it('más de 2 stickers: aviso y fix que deja el tope', () => {
    const s = { ...blankSlide('statement'), headlineA: 'X', tacticalStickers: STICKER_CATALOG.slice(0, 3).map((x) => ({ kind: x.id, pos: 'top-right' as const, color: 'orange' as const })) } as CanvasState
    const f = diagnose([s], () => null).findings.find((x) => x.id === 'stickers-max-0')!
    expect(f).toBeTruthy()
    expect(applyFixes({ slides: [s], active: 0 }, [f.fix!]).slides[0].tacticalStickers).toHaveLength(MAX_STICKERS)
  })
  it('los rótulos del esquema suman al conteo de palabras (se leen en la placa)', () => {
    const s = { ...blankSlide('statement'), headlineA: 'UNO', schematic: schematicDefaults('flow') } as CanvasState
    expect(slideCopy(s).body).toEqual(['ESTÍMULO', 'RECUPERACIÓN', 'ADAPTACIÓN'])
    // En plantillas de póster / cita no se dibuja ni se cuenta.
    expect(slideCopy({ ...s, template: 'quote' }).body).toEqual([])
  })
  it('compactToResult lleva los visuales al parche de cada placa', () => {
    const r = compactToResult({ slides: [{ titulo: 'A', esquema: 'piramide', sticker: 'SIN HUMO' }] })
    expect(r.slides[0].schematic?.kind).toBe('pyramid')
    expect(r.slides[0].tacticalStickers?.[0].kind).toBe('sin-humo')
  })
})
