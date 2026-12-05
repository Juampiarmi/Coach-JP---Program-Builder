import { describe, expect, it } from 'vitest'
import { bankResult, CONTENT_BANK } from '../../src/data/contentBank'
import { buildGeneratedDeck } from '../../src/hooks/useDeck'
import { DEFAULT_DECK, deckSig, isUneditedCatalog, sig } from '../../src/lib/deck'
import { missingFromCatalog, normalizeTitle } from '../../src/lib/projects'
import { diagnose } from '../../src/lib/retentionDoctor'
import { DEFAULT_STATE } from '../../src/defaults'
import type { CanvasState } from '../../src/types'

const fromCatalog = (id: string) => {
  const c = CONTENT_BANK.find((x) => x.id === id)!
  return buildGeneratedDeck(DEFAULT_DECK, bankResult(c), { topic: c.title, discipline: c.discipline, catalogId: c.id })
}

describe('catálogo Coach JP en la biblioteca', () => {
  it('abrir desde el catálogo marca el set con su huella; la primera edición lo desmarca', () => {
    const d = fromCatalog('sueno')
    expect(d.catalogId).toBe('sueno')
    expect(isUneditedCatalog(d)).toBe(true)
    // La huella sobrevive el viaje por localStorage (JSON).
    expect(isUneditedCatalog(JSON.parse(JSON.stringify(d)))).toBe(true)
    // Cambiar de placa no es editar; cambiar un texto sí.
    expect(isUneditedCatalog({ ...d, active: 3 })).toBe(true)
    const edited = { ...d, slides: d.slides.map((s, i) => (i === 0 ? { ...s, headlineA: 'OTRO' } : s)) }
    expect(isUneditedCatalog(edited)).toBe(false)
    expect(isUneditedCatalog({ ...d, caption: 'otro caption' })).toBe(false)
    // Ya guardado como proyecto propio, deja de ser «del catálogo».
    expect(isUneditedCatalog({ ...d, projectId: 'p1' })).toBe(false)
  })

  it('una generación común (IA o guion) no queda marcada como catálogo', () => {
    const c = CONTENT_BANK[0]
    const d = buildGeneratedDeck(DEFAULT_DECK, bankResult(c), { topic: c.title, discipline: c.discipline })
    expect(d.catalogId).toBeUndefined()
    expect(d.catalogSig).toBeUndefined()
  })

  it('los 14 carruseles armados como en el lienzo (base del set de ejemplo) dan 100 en 4:5 y 9:16', () => {
    for (const c of CONTENT_BANK) {
      const d = fromCatalog(c.id)
      expect(d.slides).toHaveLength(5)
      for (const aspect of ['feed', 'story'] as const) {
        const slides = d.slides.map((s) => ({ ...DEFAULT_STATE, ...s, aspect }) as CanvasState)
        expect(diagnose(slides, () => null).findings, `${c.title} ${aspect}`).toEqual([])
      }
      expect(JSON.stringify(d.slides)).not.toContain('HALL Y COL.')
    }
  })

  it('importación masiva: compara por título normalizado y no duplica', () => {
    expect(normalizeTitle('  Sueño y Rendimiento: El Anabólico Gratuito ')).toBe('sueno y rendimiento el anabolico gratuito')
    const projects = [
      { name: 'sueño y rendimiento — el anabólico gratuito', draft: false },
      { name: 'Crioterapia y Agua Fría: Cuándo Sí y Cuándo No', draft: true }, // el borrador no cuenta
    ]
    const missing = missingFromCatalog(CONTENT_BANK, projects)
    expect(missing).toHaveLength(CONTENT_BANK.length - 1)
    expect(missing.map((c) => c.id)).not.toContain('sueno')
    expect(missing.map((c) => c.id)).toContain('crioterapia')
    expect(missingFromCatalog(CONTENT_BANK, CONTENT_BANK.map((c) => ({ name: c.title })))).toEqual([])
  })

  it('huella estable y sensible al contenido (miniaturas y catálogo)', () => {
    const a = { template: 'statement', headlineA: 'UNO' }
    expect(sig(a)).toBe(sig({ ...a }))
    expect(sig(a)).not.toBe(sig({ ...a, headlineA: 'DOS' }))
    expect(deckSig({ slides: [], caption: '' })).toBe(deckSig({ slides: [] }))
  })
})
