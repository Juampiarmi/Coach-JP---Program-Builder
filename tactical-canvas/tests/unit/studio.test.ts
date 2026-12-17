import { describe, expect, it } from 'vitest'
import { DEFAULT_STUDIO, studioRequest } from '../../src/components/AiStudio'
import { hoverLabel } from '../../src/components/CanvasGizmo'
import { pickTarget } from '../../src/lib/canvasFocus'
import { BLANK_DECK, DEFAULT_DECK, isBlank } from '../../src/lib/deck'

describe('✨ Generar con IA · configurador', () => {
  it('enfoque → tono / cita, formato y disciplina → pilar + sección', () => {
    const sci = studioRequest('proximidad al fallo', { ...DEFAULT_STUDIO, focus: 'science', format: 'carousel', discipline: 'fuerza' })
    expect(sci).toMatchObject({ mode: 'carousel', discipline: 'sports', section: 'alto-rendimiento', editorial: { tone: 'academic', quote: null, section: 'alto-rendimiento' } })
    const viral = studioRequest('cuánta proteína', { ...DEFAULT_STUDIO, focus: 'viral', format: 'single', discipline: 'recomp' })
    expect(viral).toMatchObject({ mode: 'single', discipline: 'general', section: 'nutricion', editorial: { tone: 'viral' } })
    const quote = studioRequest('disciplina diaria', { ...DEFAULT_STUDIO, focus: 'quote', format: 'stories', discipline: 'crossfit' })
    expect(quote.mode).toBe('stories')
    expect(quote.discipline).toBe('crossfit')
    expect(quote.editorial.quote).toMatchObject({ reason: 'explicit' })
    expect(studioRequest('sprint', { ...DEFAULT_STUDIO, discipline: 'deportes' }).section).toBe('deportes')
  })
})

describe('✏️ Editar lienzo · click-to-edit', () => {
  it('rótulo del recuadro de hover por elemento', () => {
    expect(hoverLabel('titular', 'headline')).toBe('TITULAR')
    expect(hoverLabel('body', 'block')).toBe('BAJADA')
    expect(hoverLabel('cite', null)).toBe('CITA')
    expect(hoverLabel('schematic', 'block')).toBe('DATO / GRÁFICO')
    expect(hoverLabel('sticker', null)).toBe('STICKER')
    expect(hoverLabel(null, null)).toBe('FONDO')
  })
  it('cada elemento abre su campo (pestaña + data-field)', () => {
    expect(pickTarget('tag', null, 'statement')).toEqual(['text', 'tag'])
    expect(pickTarget('sticker', null, 'statement')).toEqual(['style', 'stickers'])
    expect(pickTarget('schematic', 'block', 'metric')).toEqual(['style', 'schematic'])
    expect(pickTarget(null, null, 'statement')).toEqual(['style', 'bg'])
  })
  it('bienvenida sólo con el set en blanco (no con el de ejemplo)', () => {
    expect(isBlank(BLANK_DECK.slides)).toBe(true)
    expect(isBlank(DEFAULT_DECK.slides)).toBe(false)
    expect(isBlank([{ ...BLANK_DECK.slides[0], headlineA: 'X' }])).toBe(false)
  })
})
