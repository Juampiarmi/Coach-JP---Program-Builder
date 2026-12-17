import { expect, test, type Page } from '@playwright/test'
import { canvas, openApp } from './helpers'

const KEY = 'jp-tactical-canvas'
const deck = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(`${k}:v3`) ?? 'null'), KEY)
const focused = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute('data-field'))
const THREE = {
  slides: ['UNO', 'DOS', 'TRES'].map((h) => ({ template: 'statement', tag: 'MÓVIL', headlineA: h, headlineB: 'MANDA.', body: 'Bajada corta.', kicker: '', citeMain: '', citeSub: '', dataChips: [] })),
  active: 0,
}

/** Swipe horizontal real (touchstart → touchend) sobre la zona del lienzo. */
const swipe = (page: Page, dx: number) =>
  page.getByTestId('mobile-canvas').evaluate((el, d) => {
    const r = el.getBoundingClientRect()
    const y = r.top + r.height / 2
    const x0 = r.left + r.width / 2 - d / 2
    const t = (x: number) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y })
    el.dispatchEvent(new TouchEvent('touchstart', { touches: [t(x0)], changedTouches: [t(x0)], bubbles: true }))
    el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(x0 + d)], bubbles: true }))
  }, dx)

test.describe('celular · iPhone 14 (390×844)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('layout nativo: sin overflow horizontal, lienzo y barra táctil visibles a la vez, sin scroll de página', async ({ page }) => {
    await openApp(page, { [`${KEY}:v3`]: THREE })
    const dims = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight, ih: innerHeight }))
    expect(dims.sw).toBeLessThanOrEqual(dims.cw)
    expect(dims.sh).toBeLessThanOrEqual(dims.ih)
    const panel = page.getByTestId('mobile-panel')
    expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)

    const zone = (await page.getByTestId('mobile-canvas').boundingBox())!
    const bar = (await page.getByTestId('mobile-tabbar').boundingBox())!
    const c = (await canvas(page).boundingBox())!
    // Lienzo arriba (~46 % del alto) y barra al pie, los dos dentro de la pantalla.
    expect(c.y).toBeGreaterThanOrEqual(48)
    expect(c.y + c.height).toBeLessThanOrEqual(zone.y + zone.height + 1)
    expect(zone.height / 844).toBeGreaterThan(0.4)
    expect(bar.y + bar.height).toBeLessThanOrEqual(844)
    expect(bar.y).toBeGreaterThan(zone.y + zone.height)
    // Pestañas táctiles de 48 px como mínimo
    await expect(page.getByTestId('mobile-tabbar').getByRole('tab')).toHaveText([/Crear IA/, /Contenido/, /Diseño/, /Extras/])
    for (const b of await page.getByTestId('mobile-tabbar').getByRole('tab').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(48)
    // Barra superior minimalista de 48 px con formato, Doctor y exportar
    expect((await page.locator('[data-testid="mobile-app"] header').boundingBox())!.height).toBe(48)
    await expect(page.getByRole('group', { name: 'Formato' }).getByRole('button')).toHaveText(['4:5', '9:16'])
    await expect(page.locator('button[title^="Doctor"]')).toHaveText(/^\d{1,3}$/)
    // Scrollear el panel no mueve el lienzo
    await panel.evaluate((el) => el.scrollTo({ top: 600 }))
    expect((await canvas(page).boundingBox())!.y).toBeCloseTo(c.y, 0)
  })

  test('flujo: swipe y puntos entre placas, tocar el titular y editarlo, y abrir el Estudio IA', async ({ page }) => {
    await openApp(page, { [`${KEY}:v3`]: THREE })
    await swipe(page, -160)
    await expect.poll(async () => (await deck(page))?.active).toBe(1)
    await page.getByRole('tab', { name: 'Ir a la placa 3' }).click()
    await expect.poll(async () => (await deck(page))?.active).toBe(2)
    await swipe(page, 160)
    await expect.poll(async () => (await deck(page))?.active).toBe(1)
    // Un scroll vertical no cambia de placa
    await page.getByTestId('mobile-canvas').evaluate((el) => {
      const t = (y: number) => new Touch({ identifier: 2, target: el, clientX: 200, clientY: y })
      el.dispatchEvent(new TouchEvent('touchstart', { touches: [t(100)], changedTouches: [t(100)], bubbles: true }))
      el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(300)], bubbles: true }))
    })
    expect((await deck(page)).active).toBe(1)

    // Toque sobre el titular: foco en su campo dentro del panel, sin recuadro de hover y sin mover el lienzo
    await page.getByTestId('mobile-tabbar').getByRole('tab', { name: /Diseño/ }).click()
    const before = (await canvas(page).boundingBox())!
    const t = (await canvas(page).locator('[data-part="titular"]').first().boundingBox())!
    await page.touchscreen.tap(t.x + 10, t.y + t.height / 2)
    await expect.poll(() => focused(page)).toBe('headlineA')
    await expect(page.getByTestId('mobile-tabbar').getByRole('tab', { name: /Contenido/ })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByTestId('canvas-hover')).toHaveCount(0)
    const field = page.locator('[data-field="headlineA"]')
    const fb = (await field.boundingBox())!
    const pb = (await page.getByTestId('mobile-panel').boundingBox())!
    expect(fb.y).toBeGreaterThanOrEqual(pb.y)
    expect(fb.y + fb.height).toBeLessThanOrEqual(pb.y + pb.height)
    expect((await canvas(page).boundingBox())!.y).toBeCloseTo(before.y, 0)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    await field.fill('DOS EDITADO')
    await expect.poll(async () => (await deck(page))?.slides[1].headlineA).toBe('DOS EDITADO')
    await expect(canvas(page).locator('[data-part="titular"]')).toContainText('DOS EDITADO')

    // Estudio IA en la pestaña táctil; sin API Key, el modal se abre con un aviso claro
    await page.getByTestId('mobile-tabbar').getByRole('tab', { name: /Crear IA/ }).click()
    const studio = page.getByTestId('ai-studio')
    await expect(studio).toBeVisible()
    await studio.getByLabel('¿Sobre qué querés crear hoy?').fill('cardio en ayunas')
    await studio.getByRole('button', { name: /GENERAR CARRUSEL/ }).click()
    const modal = page.getByRole('dialog', { name: 'Configurar IA' })
    await expect(modal.getByTestId('api-key-notice')).toContainText('necesitás tu API Key')
  })

  test('compartir nativo: placa y carrusel completo van al menú del celular (Web Share API)', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __shared: string[][] }
      w.__shared = []
      Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true })
      Object.defineProperty(navigator, 'share', { configurable: true, value: async (d: { files: File[] }) => void w.__shared.push(d.files.map((f) => f.name)) })
    })
    await openApp(page, { [`${KEY}:v3`]: { ...THREE, slides: THREE.slides.slice(0, 2) } })
    await page.getByRole('button', { name: 'Exportar' }).click()
    await page.getByRole('menuitem', { name: /📲 COMPARTIR PLACA \(IG \/ WHATSAPP\)/ }).click()
    await expect.poll(() => page.evaluate(() => (window as unknown as { __shared: string[][] }).__shared)).toHaveLength(1)
    const one = await page.evaluate(() => (window as unknown as { __shared: string[][] }).__shared[0])
    expect(one).toHaveLength(1)
    expect(one[0]).toMatch(/\.(png|jpg)$/)

    await page.getByRole('button', { name: 'Exportar' }).click()
    await page.getByRole('menuitem', { name: /📲 COMPARTIR CARRUSEL COMPLETO/ }).click()
    await expect.poll(() => page.evaluate(() => (window as unknown as { __shared: string[][] }).__shared.length), { timeout: 20_000 }).toBe(2)
    expect(await page.evaluate(() => (window as unknown as { __shared: string[][] }).__shared[1].length)).toBe(2)
  })
})

test.describe('escritorio · atajos y pulido', () => {
  test('← / → cambian de placa (no dentro de un campo) y ⌘/Ctrl + S guarda al instante', async ({ page }) => {
    await openApp(page, { [`${KEY}:v3`]: THREE })
    await page.locator('body').click({ position: { x: 5, y: 500 } })
    await page.keyboard.press('ArrowRight')
    await expect.poll(async () => (await deck(page))?.active).toBe(1)
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowLeft')
    await expect.poll(async () => (await deck(page))?.active).toBe(1)
    // Dentro de un campo, las flechas mueven el cursor (no la placa)
    await page.getByLabel('Titular · blanco').focus()
    await page.keyboard.press('ArrowLeft')
    expect((await deck(page)).active).toBe(1)
    // Ctrl/Cmd + S: proyecto nuevo con nombre sugerido, sin diálogo del navegador
    await page.keyboard.press('Control+s')
    await expect(page.getByTestId('toast')).toContainText('Guardado en Mis proyectos')
    await expect.poll(async () => (await deck(page))?.projectId).toBeTruthy()
    await page.locator('body').click({ position: { x: 5, y: 500 } })
    await page.keyboard.press('Control+s')
    await expect(page.getByTestId('toast')).toContainText('guardado')
    // Deshacer / rehacer siguen en ⌘/Ctrl + Z
    await page.keyboard.press('Control+z')
  })

  test('estudio IA sin API Key: el modal se abre con el aviso claro', async ({ page }) => {
    await openApp(page, { [`${KEY}:studio`]: { studio: 'create' } })
    await page.getByTestId('ai-studio').getByLabel('¿Sobre qué querés crear hoy?').fill('proteína')
    await page.getByTestId('ai-studio').getByRole('button', { name: /GENERAR CARRUSEL/ }).click()
    await expect(page.getByRole('dialog', { name: 'Configurar IA' }).getByTestId('api-key-notice')).toBeVisible()
  })
})

for (const width of [375, 430]) {
  test.describe(`celular · ${width} px`, () => {
    test.use({ viewport: { width, height: 812 }, hasTouch: true, isMobile: true })
    test(`${width} px: sin overflow horizontal en las 4 pestañas`, async ({ page }) => {
      await openApp(page, { [`${KEY}:v3`]: THREE })
      for (const tab of [/Crear IA/, /Contenido/, /Diseño/, /Extras/]) {
        await page.getByTestId('mobile-tabbar').getByRole('tab', { name: tab }).click()
        // Lo que se salga del panel se nombra en el error (texto del elemento que desborda).
        const overflow = await page.evaluate(() => {
          const panel = document.querySelector('[data-testid="mobile-panel"]') as HTMLElement
          const right = panel.getBoundingClientRect().right
          const clipped = (el: Element) => {
            for (let e = el.parentElement; e && e !== panel; e = e.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(e).overflowX)) return true
            return false
          }
          const offenders = [...panel.querySelectorAll('*')].filter((el) => el.getBoundingClientRect().right > right + 1 && !clipped(el)).map((el) => `${el.tagName} «${(el.textContent ?? '').trim().slice(0, 40)}»`)
          const page = document.documentElement.scrollWidth > document.documentElement.clientWidth || document.documentElement.scrollHeight > innerHeight ? ['PÁGINA'] : []
          return [...page, ...offenders]
        })
        expect(overflow, `${width} ${tab}`).toEqual([])
      }
    })
  })
}
