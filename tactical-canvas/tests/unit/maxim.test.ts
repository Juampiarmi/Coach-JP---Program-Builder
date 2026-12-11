import { describe, expect, it } from 'vitest'
import { DEFAULT_STUDIO, studioRequest } from '../../src/components/AiStudio'
import { isOwnMaxim } from '../../src/lib/quoteIntent'
import { polishQuoteSlide, quoteToStatement } from '../../src/lib/quoteFacts'
import { parseGeneration } from '../../src/lib/ai/parser'
import { buildUserPrompt } from '../../src/lib/ai/prompts'
import { diagnose } from '../../src/lib/retentionDoctor'
import { blankSlide } from '../../src/lib/deck'
import type { CanvasState } from '../../src/types'

const QUOTE = { ...DEFAULT_STUDIO, focus: 'quote' as const }

describe('frase propia vs cita de atleta (no inventar autores)', () => {
  it('detecta la frase propia del usuario', () => {
    expect(isOwnMaxim('entrenar los días sin ganas es lo que te separa')).toBe(true)
    expect(isOwnMaxim('«El plan decide, el ánimo opina»')).toBe(true)
    expect(isOwnMaxim('mi lema: cumplir')).toBe(true)
    expect(isOwnMaxim('disciplina')).toBe(false)
    expect(isOwnMaxim('fracaso y resiliencia')).toBe(false)
    expect(isOwnMaxim('lionel messi sobre entrenar los días sin ganas')).toBe(false)
  })
  it('el estudio: autor real → cita; frase propia → sentencia sin cita; tema → la IA elige la figura', () => {
    expect(studioRequest('lionel messi', QUOTE).editorial).toMatchObject({ quote: { author: 'Lionel Messi' }, maxim: false })
    expect(studioRequest('entrenar los días sin ganas...', QUOTE).editorial).toMatchObject({ quote: null, maxim: true })
    expect(studioRequest('disciplina', QUOTE).editorial).toMatchObject({ quote: { author: '' }, maxim: false })
  })
  it('el pedido de una frase propia prohíbe atribuirla y no ofrece la plantilla cita', () => {
    const p = buildUserPrompt('entrenar los días sin ganas', 'carousel', 'sports', { inputMode: 'concept', goal: 'auto', tone: 'viral', quote: null, maxim: true })
    expect(p).toContain('FRASE PROPIA DE COACH JP')
    expect(p).toContain('Prohibido atribuírsela a un atleta')
    expect(p).not.toContain('"cita": frase REAL')
    expect(p).toContain('"sentencia"')
    expect(p).toContain('"opus"')
  })
  it('si la IA igual devuelve una cita con autor inventado para la frase propia, sale como Sentencia', () => {
    const r = parseGeneration(
      { slides: [{ templateId: 'cita', text: { tagSuperior: 'BIOMECÁNICA APLICADA', titleWhite: 'ENTRENAR SIN GANAS', titleAccent: 'TE SEPARA.', parrafo: 'Cumplí el bloque igual.' }, cita: { quote: 'Entrenar los días sin ganas te separa del resto.', author: 'Eliud Kipchoge', role: 'Atleta', source: 'Entrevista', regla: 'CUMPLÍ EL BLOQUE' } }] },
      'single',
      { discipline: 'sports', topic: 'entrenar los días sin ganas', maxim: true },
    )
    expect(r.slides[0]).toMatchObject({ template: 'statement', headlineA: 'ENTRENAR SIN GANAS', headlineB: 'TE SEPARA.', kicker: 'CUMPLÍ EL BLOQUE', quoteAuthor: '' })
    expect(r.slides[0].tag).not.toMatch(/BIOMEC/)
  })
  it('una placa de cita sin autor nunca queda como cita (14 sólo con autor real)', () => {
    const s = polishQuoteSlide({ template: 'quote', quoteText: 'El plan decide y el ánimo opina.', quoteAuthor: '', quoteRule: 'CUMPLÍ EL PLAN', body: 'Contexto.' })
    expect(s.template).toBe('statement')
    expect(`${s.headlineA} ${s.headlineB}`).toBe('EL PLAN DECIDE Y EL ÁNIMO OPINA.')
    expect(s.kicker).toBe('CUMPLÍ EL PLAN')
    expect(quoteToStatement({ template: 'quote', headlineA: 'YA', headlineB: 'TENÍA', quoteText: 'x' })).toMatchObject({ headlineA: 'YA', headlineB: 'TENÍA' })
  })
})

describe('Doctor: texto cortado', () => {
  it('lo que el lienzo midió como cortado penaliza como crítico', () => {
    const s = { ...blankSlide('quote'), quoteText: 'Una cita.', quoteAuthor: 'Séneca' } as CanvasState
    expect(diagnose([s], () => null).score).toBe(100)
    const r = diagnose([s], () => null, undefined, undefined, () => ['el contexto Coach JP'])
    expect(r.score).toBe(82)
    expect(r.findings[0].title).toBe('Texto cortado en la placa 1: el contexto Coach JP')
  })
})
