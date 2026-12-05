import { describe, expect, it } from 'vitest'
import { BANK_CATEGORIES, bankResult, CONTENT_BANK } from '../../src/data/contentBank'
import { blankSlide } from '../../src/lib/deck'
import { diagnose } from '../../src/lib/retentionDoctor'
import { parseCitation } from '../../src/lib/paperVerify'
import { aiTells } from '../../src/lib/language'
import type { CanvasState } from '../../src/types'

/** Como lo arma el lienzo: cada placa sobre una placa en blanco. */
const slidesOf = (id: string, aspect: 'feed' | 'story' = 'feed') =>
  bankResult(CONTENT_BANK.find((c) => c.id === id)!).slides.map((p) => ({ ...blankSlide(p.template), ...p, aspect }) as CanvasState)

describe('banco de contenido', () => {
  it('14 carruseles de 5 placas, al menos 2 por cada una de las 6 secciones', () => {
    expect(CONTENT_BANK).toHaveLength(14)
    expect(new Set(CONTENT_BANK.map((c) => c.section))).toEqual(new Set(BANK_CATEGORIES.map((c) => c.id)))
    for (const c of CONTENT_BANK) expect(c.script.slides, c.title).toHaveLength(5)
  })
  for (const c of CONTENT_BANK) {
    it(`${c.title}: 100 en el Doctor, plantillas alternadas, CTA final y cita válida`, () => {
      const slides = slidesOf(c.id)
      expect(diagnose(slides, () => null).findings, c.title).toEqual([])
      const templates = slides.map((s) => s.template)
      for (let i = 1; i < templates.length; i++) expect(templates[i], `${c.title} placa ${i + 1}`).not.toBe(templates[i - 1])
      expect(templates.at(-1)).toBe('bookmark')
      for (const s of slides) if (s.citeMain) expect(parseCitation(s.citeMain), s.citeMain).not.toBeNull()
      if (c.cite) expect(slides.some((s) => s.citeMain === c.cite)).toBe(true)
      expect(aiTells(c.script.caption ?? '')).toEqual([])
      expect(bankResult(c).caption).toContain('▸ ')
      // Un sello arriba a la derecha comparte renglón con el tag: tag corto para que nunca lo pise (4:5 y 9:16).
      for (const s of slides) if (s.tacticalStickers?.some((x) => x.pos === 'top-right')) expect(s.tag.length, `${c.title}: «${s.tag}»`).toBeLessThanOrEqual(22)
    })
  }
})
