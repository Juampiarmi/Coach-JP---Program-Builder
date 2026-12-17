import { describe, expect, it } from 'vitest'
import { importScript, splitHeadline, GEMINI_PROMPT } from '../../src/lib/scriptImport'

const TEXT = `PLACA 1:
TAG: RECOVERY · FISIOLOGÍA
TITULO: El hielo no es gratis. Frena la adaptación.
BAJADA: Agua fría después de fuerza baja la señal anabólica.
CITA: Roberts y col., 2015 · J Physiol | Agua fría y adaptaciones a la fuerza

---
PLANTILLA: compare
TITULO: MÁS FRÍO NO ES
REMATE: MÁS RECUPERACIÓN.
MITO: Después de entrenar, siempre hielo.
VERDAD: La inflamación aguda es parte de la señal que construye músculo.

PLACA 3
TITULO: LA DOSIS
REMATE: MANDA.
VALOR: 10-15
ETIQUETA: MINUTOS A 10-15 °C
DATOS: 10-15 MIN, 10-15 °C

PLACA 4
TITULO: ¿CUÁNDO SÍ?
✓ Torneo con partidos seguidos — prioridad: llegar fresco
✗ Bloque de hipertrofia — guardalo para otro momento

PLACA 5
TITULO: GUARDÁ ESTO
- Fuerza: sin hielo después.
- Torneo: sí, entre partidos.
CTA: Guardalo y compartilo con tu equipo

CAPTION:
El hielo tiene momento.
▸ Fuerza: evitalo.`

describe('importador de guiones', () => {
  it('texto estructurado → 5 placas con plantilla, remate naranja, cita y caption', () => {
    const r = importScript(TEXT)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.format).toBe('texto')
    const s = r.result.slides
    expect(s.map((x) => x.template)).toEqual(['statement', 'myth', 'metric', 'checklist', 'bookmark'])
    expect([s[0].headlineA, s[0].headlineB]).toEqual(['EL HIELO NO ES GRATIS.', 'FRENA LA ADAPTACIÓN.'])
    expect(s[0]).toMatchObject({ tag: 'RECOVERY · FISIOLOGÍA', citeMain: 'ROBERTS Y COL., 2015 · J PHYSIOL', citeSub: 'Agua fría y adaptaciones a la fuerza' })
    expect(s[1]).toMatchObject({ mythText: 'Después de entrenar, siempre hielo.', headlineB: 'MÁS RECUPERACIÓN.' })
    expect(s[2]).toMatchObject({ metricValue: '10-15', metricLabel: 'MINUTOS A 10-15 °C', dataChips: ['10-15 MIN', '10-15 °C'] })
    expect(s[3].structData?.checklist.items).toEqual([
      { status: 'ok', text: 'Torneo con partidos seguidos', detail: 'prioridad: llegar fresco' },
      { status: 'err', text: 'Bloque de hipertrofia', detail: 'guardalo para otro momento' },
    ])
    expect(s[4].bookmarkData).toMatchObject({ points: ['Fuerza: sin hielo después.', 'Torneo: sí, entre partidos.'], cta: 'GUARDALO Y COMPARTILO CON TU EQUIPO' })
    expect(r.result.caption).toBe('El hielo tiene momento.\n▸ Fuerza: evitalo.')
  })

  it('JSON compacto (el del prompt para Gemini), con o sin markdown alrededor', () => {
    const json = '```json\n{"caption":"c","slides":[{"plantilla":"statement","titulo":"A","remate":"B"},{"plantilla":"quote","frase":"Ningún ser humano tiene límites.","autor":"Eliud Kipchoge","rol":"Maratonista","regla":"ENTRENÁ HOY"},{"plantilla":"saved","puntos":["uno","dos","tres"],"cta":"guardá esto"}]}\n```'
    const r = importScript(json)
    expect(r.ok && r.format).toBe('json')
    if (!r.ok) return
    expect(r.result.slides.map((x) => x.template)).toEqual(['statement', 'quote', 'bookmark'])
    expect(r.result.slides[1]).toMatchObject({ quoteText: 'Ningún ser humano tiene límites.', quoteAuthor: 'Eliud Kipchoge', quoteRule: 'ENTRENÁ HOY' })
    expect(r.result.caption).toBe('c')
  })

  it('JSON completo del Generador IA pasa por el mismo parser', () => {
    const r = importScript(JSON.stringify({ format: 'single', caption: 'x', slides: [{ templateId: 'sentencia', text: { titleWhite: 'LA CARGA', titleAccent: 'MANDA.', parrafo: 'p' } }] }))
    expect(r.ok && r.result.slides[0]).toMatchObject({ template: 'statement', headlineA: 'LA CARGA', headlineB: 'MANDA.' })
  })

  it('sin estructura avisa en vez de inventar', () => {
    expect(importScript('')).toMatchObject({ ok: false })
    expect(importScript('   ')).toMatchObject({ ok: false })
  })

  it('caption de respaldo y regla del remate', () => {
    const r = importScript('PLACA 1\nTITULO: Sin registro no hay progreso\nPLACA 2\nTITULO: Anotá cada serie: carga y RIR')
    expect(r.ok && r.result.caption.length).toBeGreaterThan(10)
    expect(splitHeadline('Anotá cada serie: carga y RIR', undefined)).toEqual(['ANOTÁ CADA SERIE:', 'CARGA Y RIR'])
    expect(splitHeadline('LA CARGA', 'MANDA')).toEqual(['LA CARGA', 'MANDA'])
    expect(GEMINI_PROMPT).toContain('"slides"')
  })
})
