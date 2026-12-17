import { describe, expect, it } from 'vitest'
import { CONTENT_BANK } from '../../src/data/contentBank'
import { geminiPromptFor, layoutLine, resolveSection, sectionLayoutRule, sectionModels, slideArchetypes } from '../../src/lib/ai/models'
import { buildUserPrompt } from '../../src/lib/ai/prompts'
import { GEMINI_PROMPT } from '../../src/lib/scriptImport'
import { inferSection, SECTIONS } from '../../src/lib/sections'
import { suggestSection } from '../../src/lib/projects'

describe('secciones temáticas', () => {
  it('6 secciones exactas', () => {
    expect(SECTIONS.map((s) => s.label)).toEqual(['Mitos', 'Fisiología', 'Alto Rendimiento', 'Deportes', 'Fitness General', 'Nutrición'])
  })
  it('al menos 2 carruseles modelo por sección, cada uno con esquema y sticker', () => {
    for (const s of SECTIONS) expect(sectionModels(s.id).length, s.label).toBeGreaterThanOrEqual(2)
    expect(CONTENT_BANK.length).toBeGreaterThanOrEqual(12)
    for (const c of CONTENT_BANK) {
      const kinds = c.script.slides.flatMap(slideArchetypes)
      expect(kinds.some((k) => ['grafico', 'esquema', 'piramide'].includes(k)), `${c.title}: esquema`).toBe(true)
      expect(kinds, `${c.title}: sticker`).toContain('sticker')
    }
  })
  it('inferencia de sección por tema', () => {
    expect(inferSection('mitos del cardio en ayunas')).toBe('mitos')
    expect(inferSection('cuánta proteína comer en déficit')).toBe('nutricion')
    expect(inferSection('fuerza para rugby y hockey')).toBe('deportes')
    expect(inferSection('supercompensación y fatiga')).toBe('fisiologia')
    expect(inferSection('RIR y autorregulación de cargas')).toBe('alto-rendimiento')
    expect(inferSection('algo sin señales')).toBe('fitness')
    expect(resolveSection('proteína', 'deportes')).toBe('deportes')
    expect(resolveSection('proteína', 'auto')).toBe('nutricion')
    expect(suggestSection({ slides: [{ tag: 'MITOS · GRASA', headlineA: 'SUDAR', headlineB: '' } as never], active: 0 })).toBe('mitos')
  })
})

describe('modelos estructurales para la IA (few-shot de layout)', () => {
  it('cada sección arma su bloque con los arquetipos de sus carruseles', () => {
    for (const s of SECTIONS) {
      const rule = sectionLayoutRule(s.id)
      expect(rule).toContain(`SECCIÓN ${s.label.toUpperCase()}`)
      for (const m of sectionModels(s.id).slice(0, 2)) expect(rule).toContain(`«${m.title}»`)
      expect(rule).toMatch(/esquema (bars-h|bars-v|supercomp|stimulus-fatigue|pyramid|balance|intensity|levers|flow|icons)/)
      expect(rule).toContain('sticker ')
      expect(rule).toContain('"esquema"')
    }
  })
  it('una línea por placa: plantilla · esquema · sticker', () => {
    const slide = CONTENT_BANK.find((c) => c.id === 'estimulo-fatiga')!.script.slides[1]
    expect(layoutLine(slide, 1)).toBe('2. metrica · esquema stimulus-fatigue [6 / 12 / 18 / 24] · sticker VOLUMEN EFECTIVO @top-right')
    expect(slideArchetypes(slide)).toEqual(['metrica', 'grafico', 'sticker'])
  })
  it('el pedido al Generador IA lleva los modelos de la sección elegida (y no cambia sin sección)', () => {
    const base = buildUserPrompt('cardio en ayunas', 'carousel', 'general', { inputMode: 'concept', goal: 'science', tone: 'viral' })
    const withSec = buildUserPrompt('cardio en ayunas', 'carousel', 'general', { inputMode: 'concept', goal: 'science', tone: 'viral', section: 'mitos' })
    expect(base).not.toContain('MODELOS ESTRUCTURALES')
    expect(withSec.startsWith(base)).toBe(true)
    expect(withSec).toContain('MODELOS ESTRUCTURALES · SECCIÓN MITOS')
    expect(withSec).toContain('«Mitos del Cardio en Ayunas y Sudoración»')
    // Pilares de plantilla única: no se mezclan modelos.
    expect(buildUserPrompt('x', 'single', 'general', { inputMode: 'concept', goal: 'mindset', pillar: 'mindset', section: 'mitos' })).not.toContain('MODELOS ESTRUCTURALES')
  })
  it('el prompt para Gemini suma los modelos antes del TEMA', () => {
    expect(geminiPromptFor(null)).toBe(GEMINI_PROMPT)
    const p = geminiPromptFor('deportes')
    expect(p).toContain('SECCIÓN DEPORTES')
    expect(p).toContain('«Fuerza Explosiva y Economía de Carrera/Pedaleo»')
    expect(p.endsWith('TEMA: ')).toBe(true)
    expect(GEMINI_PROMPT).toContain('"esquema"')
  })
})
