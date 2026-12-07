import { describe, expect, it } from 'vitest'
import { BLANK_DECK, blankSlide, DEFAULT_DECK, inheritedStyle, isPristine } from '../../src/lib/deck'
import { DEFAULT_STATE } from '../../src/defaults'
import { slideCopy } from '../../src/lib/retentionDoctor'
import type { CanvasState } from '../../src/types'

describe('placa en blanco', () => {
  it('sin textos de ejemplo en ningún campo que se lee', () => {
    const s = blankSlide('statement')
    expect(slideCopy(s)).toEqual({ headline: ' ', body: [] })
    for (const t of ['metric', 'myth', 'checklist', 'bookmark', 'quote', 'compare'] as const) {
      expect(slideCopy(blankSlide(t)).body.join(' ').trim(), t).toBe('')
    }
    expect(s).toMatchObject({ kicker: '', citeMain: '', dataChips: [], quoteText: '', mythText: '', metricValue: '' })
  })
  it('una placa nueva hereda formato y estilo, nunca textos', () => {
    const current = { ...DEFAULT_STATE, aspect: 'story', headlineFont: 'archivo', bgOverlay: 40, headlineA: 'NO HEREDAR' } as CanvasState
    const s = blankSlide('metric', inheritedStyle(current))
    expect(s).toMatchObject({ template: 'metric', aspect: 'story', headlineFont: 'archivo', bgOverlay: 40, headlineA: '' })
  })
  it('el set de ejemplo y el en blanco no generan borrador', () => {
    expect(isPristine(DEFAULT_DECK.slides)).toBe(true)
    expect(isPristine(BLANK_DECK.slides)).toBe(true)
    expect(isPristine([{ ...BLANK_DECK.slides[0], headlineA: 'X' }])).toBe(false)
  })
})
