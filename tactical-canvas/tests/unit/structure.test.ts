import { describe, expect, it } from 'vitest'
import { parseGeneration } from '../../src/lib/ai/parser'
import { buildUserPrompt, templatesFor } from '../../src/lib/ai/prompts'
import { enforceCitations, fixSpacing, slotFor } from '../../src/lib/ai/structure'
import { findVerified, normalizeCite, papersFor, preVerified } from '../../src/lib/verifiedPapers'
import { BUILT_IN_KITS, kitPatch } from '../../src/lib/brandKits'
import { effectiveTheme } from '../../src/lib/theme'

/** Lo que devolvió la IA en el bug: 5 placas «athletic» oscuras, citas con «&» y un artículo pegado. */
const athletic = (i: number, extra: Record<string, unknown> = {}) => ({
  templateId: 'athletic',
  text: { tagSuperior: 'RECOMPOSICIÓN', titleWhite: i === 0 ? 'ELAYUNO INTERMITENTE' : `IDEA ${i + 1}`, titleAccent: 'NO ES MAGIA', parrafo: 'El déficit manda. La proteína sostiene el músculo. El horario es preferencia.' },
  athletic: { theme: 'dark', nr: String(i), cta: i === 4 ? 'COMENTÁ «AYUNO»' : '', mode: 'list', rows: [{ k: 'Déficit:', v: '300-500 kcal' }, { k: 'Proteína:', v: '1,6-2,2 g/kg' }, { k: 'Ventana:', v: '16:8 o 12:12' }] },
  datos_clave: ['DÉFICIT 300-500 KCAL', 'PROTEÍNA 1,6 G/KG'],
  ...extra,
})
const BUG_PAYLOAD = {
  format: 'carousel',
  caption: 'Ayuno',
  slides: [athletic(0), athletic(1), athletic(2, { citation: 'SCHOENFELD & ARAGON, 2014 · J INT SOC SPORTS NUTR' }), athletic(3, { citation: 'ARAGON & SCHOENFELD, 2013 · J INT SOC SPORTS NUTR' }), athletic(4)],
}
const ctx = { discipline: 'general' as const, topic: 'ayuno intermitente', structured: true, academic: true }

describe('carrusel estructurado del Estudio IA', () => {
  it('slots: portada, contraste, visual, datos y cierre', () => {
    expect(slotFor(0, 5)).toContain('statement')
    expect(slotFor(1, 5)).toContain('myth')
    expect(slotFor(2, 5)).toContain('diagram')
    expect(slotFor(3, 5)).toContain('checklist')
    expect(slotFor(4, 5)).toContain('bookmark')
  })

  it('5 «athletic» iguales → 4+ plantillas distintas, sin repetir seguidas, con CTA al cierre', () => {
    const r = parseGeneration(BUG_PAYLOAD, 'carousel', ctx)
    const ts = r.slides.map((s) => s.template)
    expect(new Set(ts).size).toBeGreaterThanOrEqual(4)
    ts.forEach((t, i) => i && expect(t).not.toBe(ts[i - 1]))
    expect(ts[0]).toMatch(/statement|metric/)
    expect(ts[2]).toMatch(/diagram|chart/)
    expect(r.slides[2].schematic?.items.length).toBeGreaterThanOrEqual(2)
    expect(ts[4]).toMatch(/bookmark|athletic/)
    expect(r.slides[4].template === 'bookmark' || r.slides[4].athleticCta).toBeTruthy()
  })

  it('citas normalizadas al registro verificado (formato exacto, sin «&»)', () => {
    const r = parseGeneration(BUG_PAYLOAD, 'carousel', ctx)
    const cites = r.slides.map((s) => s.citeMain).filter(Boolean)
    expect(cites).toContain('SCHOENFELD Y COL., 2014 · J INT SOC SPORTS NUTR')
    expect(cites).toContain('ARAGON Y SCHOENFELD, 2013 · J INT SOC SPORTS NUTR')
    for (const c of cites) expect(preVerified(c!)).not.toBeNull()
  })

  it('una cita inventada se borra y, sin ninguna, se suma el paper más pertinente', () => {
    const out = enforceCitations([{ template: 'statement', citeMain: 'PEREZ Y COL., 2021 · REV INVENTADA' }, { template: 'myth' }, { template: 'diagram' }], 'ayuno intermitente')
    expect(out[0].citeMain).toBe('')
    expect(out[2].citeMain).toBe(papersFor('ayuno intermitente', 1)[0].cite)
  })

  it('«ELAYUNO» → «EL AYUNO» sin partir palabras reales', () => {
    const r = parseGeneration(BUG_PAYLOAD, 'carousel', ctx)
    expect(r.slides[0].headlineA).toBe('EL AYUNO INTERMITENTE')
    expect(fixSpacing('ELASTICO Y ELAYUNO', 'ayuno')).toBe('ELASTICO Y EL AYUNO')
    expect(fixSpacing('Comé.Después entrená', 'ayuno')).toBe('Comé. Después entrená')
  })

  it('el prompt pide la secuencia y lista las citas permitidas', () => {
    const ed = { inputMode: 'concept' as const, goal: 'auto' as const, tone: 'academic' as const, structured: true }
    const p = buildUserPrompt('ayuno intermitente', 'carousel', 'general', ed)
    expect(p).toContain('SECUENCIA OBLIGATORIA DE 5 PLACAS')
    expect(p).toContain('MORO Y COL., 2016 · J TRANSL MED')
    expect(p).not.toContain('5 placas "athletic"')
    expect(templatesFor('science', 'carousel', ed)).toEqual(expect.arrayContaining(['sentencia', 'mito_fisiologia', 'diagrama', 'checklist', 'guardado']))
  })

  it('sin Estudio (structured) la generación clásica queda igual', () => {
    const r = parseGeneration(BUG_PAYLOAD, 'carousel', { discipline: 'general', topic: 'ayuno intermitente' })
    expect(r.slides.every((s) => s.template === 'athletic')).toBe(true)
  })
})

describe('registro de papers verificados', () => {
  it('normaliza «&» y «et al.» y encuentra por autor + año', () => {
    expect(normalizeCite('Schoenfeld & Aragon, 2014')).toBe('SCHOENFELD Y ARAGON, 2014')
    expect(findVerified('Hall et al., 2011 · Lancet')?.cite).toBe('HALL Y COL., 2011 · THE LANCET')
    expect(findVerified('HALL Y COL., 2012 · THE LANCET')).toBeNull()
  })
})

describe('kit OPUS PAPER', () => {
  it('propaga el tema claro (Minimal Paper) a las plantillas de datos', () => {
    const kit = BUILT_IN_KITS.find((k) => k.id === 'opus-paper')!
    const patch = kitPatch(kit, false)
    expect(patch.theme).toBe('paper')
    expect(patch.athleticTheme).toBe('light')
    for (const t of ['statement', 'metric', 'myth', 'diagram', 'checklist', 'bookmark'] as const) expect(effectiveTheme({ theme: 'paper', template: t })).toBe('paper')
    expect(kitPatch(BUILT_IN_KITS.find((k) => k.id === 'jp-dark')!, false).theme).toBe('dark')
  })
})
