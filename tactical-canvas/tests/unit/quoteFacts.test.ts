import { describe, expect, it } from 'vitest'
import { figureAchievement, isGenericRole, isGenericSource, mindsetTag, polishQuoteSlide, TECH_TAG_RX } from '../../src/lib/quoteFacts'
import { parseGeneration } from '../../src/lib/ai/parser'
import { buildUserPrompt } from '../../src/lib/ai/prompts'

describe('citas célebres sin edición manual', () => {
  it('logros reales de las figuras (no roles genéricos)', () => {
    expect(figureAchievement('Lionel Messi')).toBe('8× Balón de Oro · Campeón del Mundo 2022')
    expect(figureAchievement('lionel messi')).toBe('8× Balón de Oro · Campeón del Mundo 2022')
    expect(figureAchievement('Messi')).toBe('8× Balón de Oro · Campeón del Mundo 2022')
    expect(figureAchievement('Ronnie Coleman')).toBe('8× Mr. Olympia')
    expect(figureAchievement('Séneca')).toContain('Cartas a Lucilio')
    expect(figureAchievement('Fulano Desconocido')).toBeNull()
  })
  it('detecta roles y fuentes genéricas', () => {
    for (const r of ['Jugador de fútbol', 'Atleta', 'Futbolista argentino', 'Deportista profesional', 'Filósofo estoico', 'Entrenador']) expect(isGenericRole(r), r).toBe(true)
    for (const r of ['8× Balón de Oro', 'Bicampeón olímpico de maratón', 'Emperador romano · «Meditaciones»']) expect(isGenericRole(r), r).toBe(false)
    for (const f of ['Entrevista oficial', 'Declaraciones', 'Redes sociales', 'Entrevista']) expect(isGenericSource(f), f).toBe(true)
    for (const f of ['Entrevista TyC Sports, 2019', '«Mamba Mentality», 2018', 'Discurso de Stanford, 2005', '']) expect(isGenericSource(f), f).toBe(false)
  })
  it('tag de mindset según la cita; los técnicos se detectan', () => {
    expect(mindsetTag('Me caí muchas veces y me levanté')).toBe('RESILIENCIA')
    expect(mindsetTag('La disciplina de todos los días')).toBe('DISCIPLINA')
    expect(mindsetTag('Quiero ganar siempre, competir contra el mejor')).toBe('MENTALIDAD COMPETITIVA')
    expect(mindsetTag('Hay que luchar para alcanzar el sueño')).toBe('ALTO RENDIMIENTO')
    expect(TECH_TAG_RX.test('BIOMECÁNICA APLICADA')).toBe(true)
    expect(TECH_TAG_RX.test('MENTALIDAD COMPETITIVA')).toBe(false)
  })
  it('pulido de la placa: tag técnico → mindset, rol genérico → logro, fuente vaga fuera', () => {
    const p = polishQuoteSlide({ template: 'quote', tag: 'BIOMECÁNICA APLICADA', quoteText: 'Hay que luchar para alcanzar el sueño.', quoteAuthor: 'Lionel Messi', quoteRole: 'Jugador de fútbol', quoteSource: 'Entrevista oficial' })
    expect(p).toMatchObject({ tag: 'ALTO RENDIMIENTO', quoteRole: '8× Balón de Oro · Campeón del Mundo 2022', quoteSource: '' })
    // Lo concreto se respeta; otras plantillas no se tocan.
    const ok = polishQuoteSlide({ template: 'quote', tag: 'DISCIPLINA', quoteAuthor: 'X', quoteRole: '3× campeón', quoteSource: 'Libro «Y», 2010' })
    expect(ok).toMatchObject({ tag: 'DISCIPLINA', quoteRole: '3× campeón', quoteSource: 'Libro «Y», 2010' })
    expect(polishQuoteSlide({ template: 'statement', tag: 'BIOMECÁNICA APLICADA' }).tag).toBe('BIOMECÁNICA APLICADA')
  })
  it('respuesta de la IA en modo cita (Messi): sale lista sin edición manual', () => {
    const r = parseGeneration(
      {
        slides: [
          {
            templateId: 'cita',
            text: { tagSuperior: 'BIOMECÁNICA APLICADA', titleWhite: 'HAY QUE LUCHAR', titleAccent: 'PARA ALCANZAR EL SUEÑO.', parrafo: 'La diferencia está en el día que cumplís el bloque sin ganas.' },
            cita: { quote: 'Hay que luchar para alcanzar el sueño.', author: 'Lionel Messi', role: 'Jugador de fútbol', source: 'Entrevista oficial', regla: 'CUMPLÍ EL BLOQUE AUNQUE NO TENGAS GANAS' },
          },
        ],
      },
      'single',
      { discipline: 'sports', topic: 'lionel messi', quote: { author: 'Lionel Messi', reason: 'iconic' } },
    )
    // La cita no da señal clara: manda la regla («CUMPLÍ EL BLOQUE…») → DISCIPLINA.
    expect(r.slides[0]).toMatchObject({ template: 'quote', tag: 'DISCIPLINA', quoteRole: '8× Balón de Oro · Campeón del Mundo 2022', quoteSource: '' })
  })
  it('el pedido en modo cita no sugiere tags técnicos y exige rol, fuente y regla concretos', () => {
    const p = buildUserPrompt('lionel messi', 'single', 'sports', { inputMode: 'concept', goal: 'auto', tone: 'viral', quote: { author: 'Lionel Messi', reason: 'iconic' } })
    expect(p).not.toContain('Tags sugeridos: BIOMECÁNICA APLICADA')
    expect(p).toContain('tag de MINDSET')
    expect(p).toContain('8× Balón de Oro')
    expect(p).toContain('Entrevista TyC Sports, 2019')
    expect(p).toContain('CUMPLÍ EL BLOQUE AUNQUE NO TENGAS GANAS')
    // Sin cita, el pilar sigue sugiriendo sus tags técnicos.
    expect(buildUserPrompt('sentadilla', 'single', 'sports', { inputMode: 'concept', goal: 'auto', tone: 'viral' })).toContain('Tags sugeridos: BIOMECÁNICA APLICADA')
  })
})
