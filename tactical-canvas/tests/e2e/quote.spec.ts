import { expect, test, type Page } from '@playwright/test'
import { openApp } from './helpers'

const KEY = 'jp-tactical-canvas'
const QUOTE_DECK = {
  slides: [{ template: 'quote', tag: 'BIOMECÁNICA APLICADA', headlineA: 'HAY QUE LUCHAR', headlineB: 'PARA ALCANZAR EL SUEÑO.', quoteText: 'Hay que luchar para alcanzar el sueño.', quoteAuthor: 'Lionel Messi', quoteRole: '', quoteSource: '', body: '', kicker: '', citeMain: '', citeSub: '', dataChips: [] }],
  active: 0,
  topic: 'lionel messi',
}
const AI = { [`${KEY}:ai`]: { provider: 'openai', keys: { openai: 'sk-test', anthropic: '', gemini: '' }, models: { openai: 'gpt-4o-mini' } } }

/** Buscador: campo precompletado y 🔍 Buscar en la misma fila, entero dentro del panel. */
async function searchRow(page: Page, panelRight: number) {
  const input = page.getByLabel('Tema o autor de la cita')
  const btn = page.getByRole('button', { name: '🔍 Buscar' })
  await input.scrollIntoViewIfNeeded()
  await expect(input).toHaveValue('Lionel Messi')
  await expect(btn).toBeVisible()
  const a = (await input.boundingBox())!
  const b = (await btn.boundingBox())!
  expect(Math.abs(a.y + a.height / 2 - (b.y + b.height / 2))).toBeLessThan(4)
  expect(b.x + b.width).toBeLessThanOrEqual(panelRight)
  return btn
}

test('cita célebre: buscador precompletado con 🔍 Buscar en la misma fila; las sugerencias traen logro y fuente reales', async ({ page }) => {
  await openApp(page, { ...AI, [`${KEY}:v3`]: QUOTE_DECK, [`${KEY}:panel-tab`]: { tab: 'text' } })
  let asked = ''
  await page.route('https://api.openai.com/v1/chat/completions', async (r) => {
    asked = JSON.parse(r.request().postData() ?? '{}').messages?.map((m: { content: string }) => m.content).join('\n') ?? ''
    await r.fulfill({
      json: {
        choices: [
          {
            message: {
              content: JSON.stringify({
                quotes: [
                  { quote: 'Hay que luchar para alcanzar el sueño.', original: '', author: 'Lionel Messi', role: 'Jugador de fútbol', source: 'Entrevista con TyC Sports, 2019' },
                  { quote: 'Frase sin fuente concreta.', original: '', author: 'Lionel Messi', role: 'Atleta', source: 'Entrevista oficial' },
                ],
              }),
            },
          },
        ],
      },
    })
  })
  const aside = (await page.locator('aside').boundingBox())!
  const btn = await searchRow(page, aside.x + aside.width)
  await btn.click()
  const option = page.getByRole('button', { name: /Hay que luchar para alcanzar el sueño/ }).last()
  await expect(option).toContainText('8× Balón de Oro · Campeón del Mundo 2022')
  await expect(option).toContainText('Entrevista con TyC Sports, 2019')
  // La de fuente vaga no se ofrece
  await expect(page.getByText('Frase sin fuente concreta.')).toHaveCount(0)
  expect(asked).toContain('Persona pedida: «Lionel Messi»')
  expect(asked).toContain('nunca «Jugador de fútbol»')
})

test.describe('celular', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  test('cita célebre en el celular: la fila del buscador entra completa en el panel', async ({ page }) => {
    await openApp(page, { ...AI, [`${KEY}:v3`]: QUOTE_DECK, [`${KEY}:panel-tab`]: { tab: 'text' } })
    const panel = (await page.getByTestId('mobile-panel').boundingBox())!
    const btn = await searchRow(page, panel.x + panel.width)
    const b = (await btn.boundingBox())!
    expect(b.y + b.height).toBeLessThanOrEqual(panel.y + panel.height)
  })
})
