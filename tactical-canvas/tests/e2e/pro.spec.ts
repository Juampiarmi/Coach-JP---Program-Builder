import { expect, test, type Page } from '@playwright/test'
import { canvas, doctorScore, isClipped, openApp, remix } from './helpers'

const KEY = 'jp-tactical-canvas'
const deck = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(`${k}:v3`) ?? 'null'), KEY)
const library = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(`${k}:projects`) ?? '{"projects":[]}').projects, KEY)
const drawer = (page: Page) => page.getByRole('dialog', { name: 'Crear · Plan semanal e IA' })
const openCreate = (page: Page) => page.getByRole('button', { name: '+ CREAR', exact: true }).click()

test('+ NUEVO EN BLANCO: portada limpia, sin arrastre y con el trabajo suelto en borrador', async ({ page }) => {
  page.on('dialog', (d) => d.accept())
  await openApp(page, { [`${KEY}:panel-tab`]: { tab: 'text' } })
  await page.getByLabel('Titular · blanco').fill('IDEA SUELTA SIN GUARDAR')
  await expect.poll(async () => (await deck(page))?.slides[0]?.headlineA).toBe('IDEA SUELTA SIN GUARDAR')

  await page.getByRole('button', { name: 'Nuevo en blanco' }).click()
  await expect.poll(async () => (await deck(page)).slides.map((x: { template: string; headlineA: string }) => `${x.template}:${x.headlineA}`)).toEqual(['statement:'])
  const s = (await deck(page)).slides[0]
  expect(s).toMatchObject({ template: 'statement', headlineA: '', headlineB: '', body: '', kicker: '', citeMain: '', citeSub: '', dataChips: [], metricValue: '', mythText: '', quoteText: '' })
  expect((await deck(page)).projectId).toBeUndefined()
  // El trabajo suelto no se perdió: quedó como borrador automático.
  await expect.poll(async () => (await library(page)).find((p: { draft?: boolean }) => p.draft)?.deck.slides[0].headlineA).toBe('IDEA SUELTA SIN GUARDAR')
  // El formulario no muestra textos de ejemplo ni remate de barra activo.
  await expect(page.getByLabel('Titular · blanco')).toHaveValue('')
  await expect(page.getByTestId('kicker-active')).toHaveCount(0)
  expect(await doctorScore(page)).toBe(100)
})

test('+ NUEVO EN BLANCO desvincula el proyecto abierto sin tocarlo', async ({ page }) => {
  const saved = { id: 'p1', name: 'Rugby', deck: { slides: [{ template: 'metric', headlineA: 'RUGBY', citeMain: 'X Y COL., 2020 · J' }], active: 0 }, createdAt: 1, updatedAt: 1 }
  await openApp(page, { [`${KEY}:projects`]: { projects: [saved] }, [`${KEY}:v3`]: { ...saved.deck, projectId: 'p1' } })
  await openCreate(page)
  await drawer(page).getByRole('button', { name: '[ + NUEVO EN BLANCO ]' }).click()
  await expect(drawer(page)).toBeHidden()
  await expect.poll(async () => (await deck(page)).projectId).toBeUndefined()
  expect((await deck(page)).slides[0]).toMatchObject({ headlineA: '', citeMain: '' })
  expect((await library(page))[0].deck.slides[0].headlineA).toBe('RUGBY')
})

const SCRIPT = `PLACA 1
TAG: RECOVERY · FISIOLOGÍA
TITULO: El hielo no es gratis. Frena la adaptación.
BAJADA: Agua fría después de fuerza baja la señal anabólica.
---
PLANTILLA: compare
TITULO: MÁS FRÍO NO ES
REMATE: MÁS RECUPERACIÓN.
MITO: Después de entrenar, siempre hielo.
VERDAD: La inflamación aguda es parte de la señal que construye músculo.
---
TITULO: LA DOSIS
REMATE: MANDA.
VALOR: 10-15
ETIQUETA: MINUTOS A 10-15 °C
---
TITULO: ¿CUÁNDO SÍ?
✓ Torneo con partidos seguidos — llegar fresco
✗ Bloque de hipertrofia — guardalo para otro momento
---
TITULO: GUARDÁ ESTO
- Fuerza: sin hielo después.
- Torneo: sí, entre partidos.
CTA: Guardalo y compartilo con tu equipo
CAPTION:
El hielo tiene momento.`

test('importador: guion pegado → carrusel en 0 ms, y prompt para Gemini al portapapeles', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openApp(page)
  await openCreate(page)
  await drawer(page).getByRole('button', { name: /PEGAR GUIÓN/ }).click()
  const imp = page.getByTestId('script-importer')
  await imp.getByRole('button', { name: /COPIAR PROMPT PARA GEMINI/ }).click()
  await expect(imp).toContainText('✓ Prompt copiado')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('"plantilla": "statement"')

  await imp.getByLabel('Guion o JSON').fill(SCRIPT)
  await expect(page.getByTestId('script-preview')).toContainText('GUION · 5 PLACAS · Sentencia → Mito → Métrica → Checklist → Guardado · CON CAPTION')
  await imp.getByRole('button', { name: /CREAR CARRUSEL/ }).click()
  await expect(drawer(page)).toBeHidden()
  await expect.poll(async () => (await deck(page))?.slides.map((s: { template: string }) => s.template)).toEqual(['statement', 'myth', 'metric', 'checklist', 'bookmark'])
  const d = await deck(page)
  expect([d.slides[0].headlineA, d.slides[0].headlineB]).toEqual(['EL HIELO NO ES GRATIS.', 'FRENA LA ADAPTACIÓN.'])
  expect(d.slides[0].kicker).toBe('')
  expect(d.caption).toBe('El hielo tiene momento.')

  // JSON compacto (lo que devuelve Gemini con el prompt)
  await openCreate(page)
  await drawer(page).getByRole('button', { name: /PEGAR GUIÓN/ }).click()
  await imp.getByLabel('Guion o JSON').fill('{"caption":"c","slides":[{"plantilla":"statement","titulo":"LA CARGA","remate":"MANDA."},{"plantilla":"saved","puntos":["uno","dos","tres"],"cta":"guardalo"}]}')
  await expect(page.getByTestId('script-preview')).toContainText('JSON · 2 PLACAS · Sentencia → Guardado')
  await imp.getByRole('button', { name: /CREAR CARRUSEL/ }).click()
  await expect.poll(async () => (await deck(page)).slides.length).toBe(2)
})

const libraryDialog = (page: Page) => page.getByRole('dialog', { name: 'Biblioteca de proyectos' })
const openLibrary = (page: Page) => page.getByRole('button', { name: /PROYECTOS/ }).first().click()

test('catálogo Coach JP en Proyectos: los 14 carruseles (esquemas + stickers) abren en 1 clic con 100 en el Doctor en 4:5 y 9:16', async ({ page }) => {
  test.setTimeout(540_000)
  await openApp(page, { [`${KEY}:panel-tab`]: { tab: 'export' } })
  await openLibrary(page)
  // Sin proyectos propios, la biblioteca abre directo en el catálogo.
  await expect(libraryDialog(page).getByRole('tab', { name: /CATÁLOGO COACH JP \(14\)/ })).toHaveAttribute('aria-selected', 'true')
  const ids = await page.getByTestId('catalog').locator('[data-catalog]').evaluateAll((els) => els.map((e) => e.getAttribute('data-catalog')))
  expect(ids).toHaveLength(14)
  await libraryDialog(page).getByPlaceholder('Buscar en el catálogo…').fill('peso muerto')
  await expect(page.getByTestId('catalog').locator('[data-catalog]')).toHaveCount(1)
  await page.keyboard.press('Escape')

  for (const id of ids) {
    await openLibrary(page)
    await libraryDialog(page).getByRole('tab', { name: /CATÁLOGO COACH JP/ }).click()
    await page.locator(`[data-catalog="${id}"]`).getByRole('button', { name: 'ABRIR' }).click()
    await expect(libraryDialog(page)).toHaveCount(0)
    await expect(page.getByRole('tab', { name: 'PLACA 5', exact: true })).toBeVisible()
    // Abierto tal cual: marcado como del catálogo, sin proyecto propio todavía.
    await expect.poll(async () => (await deck(page))?.catalogId).toBe(id)
    expect((await deck(page)).projectId).toBeUndefined()
    for (const aspect of ['feed', 'story'] as const) {
      if (aspect === 'story') await remix(page)
      for (let i = 1; i <= 5; i++) {
        await page.getByRole('tab', { name: `PLACA ${i}`, exact: true }).click()
        // El Doctor mide los stickers en el lienzo real (~300 ms después de pintar la placa).
        await page.waitForTimeout(450)
        expect(await isClipped(page), `${id} ${aspect} placa ${i}: texto cortado`).toBe(false)
      }
      if (aspect === 'story') expect(await canvas(page).evaluate((el) => el.getBoundingClientRect().height / el.getBoundingClientRect().width)).toBeCloseTo(16 / 9, 1)
      await page.waitForTimeout(500)
      expect(await doctorScore(page), `${id} ${aspect}: doctor`).toBe(100)
    }
    // Sin arrastre: ningún texto de ejemplo (la cita de ejemplo es de Hall 2011).
    const slides = (await deck(page)).slides
    expect(JSON.stringify(slides)).not.toContain('HALL Y COL.')
    // Cada carrusel modelo usa esquemas vectoriales y stickers tácticos.
    expect(slides.some((s: { schematic?: unknown }) => s.schematic), `${id}: esquema`).toBe(true)
    expect(slides.some((s: { tacticalStickers?: unknown[] }) => s.tacticalStickers?.length), `${id}: sticker`).toBe(true)
  }
})

test('catálogo: la primera edición lo guarda en Mis proyectos sin tocar el original; 💾 y la importación masiva', async ({ page }) => {
  await openApp(page, { [`${KEY}:panel-tab`]: { tab: 'text' } })
  await openLibrary(page)
  await page.locator('[data-catalog="sueno"]').getByRole('button', { name: 'ABRIR' }).click()
  await expect.poll(async () => (await deck(page))?.catalogId).toBe('sueno')
  await expect(page.getByRole('button', { name: /GUARDAR EN MIS PROYECTOS/ })).toBeVisible()
  expect(await library(page)).toEqual([])

  // Editar = proyecto propio vinculado (el catálogo queda igual).
  await page.getByLabel('Titular · blanco').fill('EL ANABÓLICO MÁS BARATO')
  await expect.poll(async () => (await library(page)).map((p: { name: string }) => p.name)).toEqual(['Sueño y Rendimiento: El Anabólico Gratuito'])
  await expect.poll(async () => (await deck(page)).projectId).toBe((await library(page))[0].id)
  expect((await deck(page)).catalogId).toBeUndefined()
  await expect.poll(async () => (await library(page))[0].deck.slides[0].headlineA).toBe('EL ANABÓLICO MÁS BARATO')
  await openLibrary(page)
  await libraryDialog(page).getByRole('tab', { name: /CATÁLOGO COACH JP/ }).click()
  await expect(page.locator('[data-catalog="sueno"]')).toContainText('✓ EN MIS PROYECTOS')
  await expect(page.locator('[data-catalog="sueno"]')).toContainText('EL ANABÓLICO MÁS FUERTE')

  // 💾 GUARDAR EN MIS PROYECTOS sin editar.
  await page.locator('[data-catalog="fuerza-40"]').getByRole('button', { name: 'ABRIR' }).click()
  await page.getByRole('button', { name: /GUARDAR EN MIS PROYECTOS/ }).click()
  await expect.poll(async () => (await library(page)).length).toBe(2)
  await expect.poll(async () => (await deck(page)).projectId).toBeTruthy()

  // Importación masiva: copia los 12 que faltan (por título normalizado) y no duplica.
  await openLibrary(page)
  await libraryDialog(page).getByRole('tab', { name: '[ TODOS ]' }).click()
  await libraryDialog(page).getByRole('button', { name: /IMPORTAR CATÁLOGO A MIS PROYECTOS · 12/ }).click()
  await expect(libraryDialog(page)).toContainText('✓ 12 carruseles copiados')
  await expect.poll(async () => (await library(page)).length).toBe(14)
  await expect(libraryDialog(page).getByRole('button', { name: '✓ CATÁLOGO IMPORTADO' })).toBeDisabled()
  const names: string[] = (await library(page)).map((p: { name: string }) => p.name)
  expect(new Set(names).size).toBe(14)
  // Un proyecto importado abre con 100 en el Doctor.
  await libraryDialog(page).getByRole('tab', { name: /MIS PROYECTOS/ }).click()
  await page.locator('li[data-project="Sentadilla y Peso Muerto: 3 Ajustes Técnicos Inmediatos"]').getByRole('button', { name: 'ABRIR', exact: true }).click()
  await expect(page.getByRole('tab', { name: 'PLACA 5', exact: true })).toBeVisible()
  expect(await doctorScore(page)).toBe(100)
})

test('miniatura vieja: al abrir el proyecto se regenera con su Placa 1', async ({ page }) => {
  const stale = 'data:image/jpeg;base64,AAAA'
  const old = { id: 'p1', name: 'Viejo', thumb: stale, deck: { slides: [{ template: 'statement', headlineA: 'PORTADA' }, { template: 'metric', headlineA: 'INTERIOR' }], active: 1 }, createdAt: 1, updatedAt: 1 }
  await openApp(page, { [`${KEY}:projects`]: { projects: [old] } })
  await openLibrary(page)
  await page.locator('li[data-project="Viejo"]').getByRole('button', { name: 'ABRIR', exact: true }).click()
  // Abre en la portada y captura una miniatura nueva con su huella.
  await expect.poll(async () => (await deck(page))?.active).toBe(0)
  await expect.poll(async () => (await library(page))[0].thumbSig, { timeout: 10_000 }).toBeTruthy()
  expect((await library(page))[0].thumb).not.toBe(stale)
  expect((await library(page))[0].thumb).toMatch(/^data:image\//)
})

test('edición pro: tamaño − AUTO +, velo/zoom de foto y placas con plantilla, duplicar y reordenar', async ({ page }) => {
  await openApp(page, { [`${KEY}:v3`]: { slides: [{ template: 'statement', headlineA: 'UNO', bgImageId: 'img' }, { template: 'metric', headlineA: 'DOS' }], active: 0 } })
  const bar = page.getByTestId('edit-bar')
  await bar.getByRole('button', { name: 'Agrandar titular' }).click()
  await bar.getByRole('button', { name: 'Agrandar titular' }).click()
  await expect.poll(async () => (await deck(page)).slides[0].headlineAdjust).toBe(120)
  await expect(bar.getByRole('button', { name: 'Titular: automático' })).toHaveText('120%')
  await bar.getByRole('button', { name: 'Achicar bajada' }).click()
  await expect.poll(async () => (await deck(page)).slides[0].bodyScale).toBe(90)
  await bar.getByRole('button', { name: 'Titular: automático' }).click()
  await expect.poll(async () => (await deck(page)).slides[0].headlineAdjust).toBeUndefined()
  // Foto: velo y zoom
  await bar.getByLabel('Velo').fill('30')
  await bar.getByLabel('Zoom').fill('140')
  await expect.poll(async () => (await deck(page)).slides[0]).toMatchObject({ bgOverlay: 30, bgZoom: 140 })

  // + PLACA con plantilla: vacía, después de la activa, hereda el formato
  await page.getByRole('button', { name: 'Agregar placa' }).click()
  await page.getByRole('menuitem', { name: /MITO VS FISIOLOGÍA/ }).click()
  await expect.poll(async () => (await deck(page)).slides.map((s: { template: string; headlineA: string }) => `${s.template}:${s.headlineA}`)).toEqual(['statement:UNO', 'myth:', 'metric:DOS'])
  // Duplicar y reordenar desde la pestaña activa
  await page.getByRole('button', { name: 'Duplicar placa' }).click()
  await expect.poll(async () => (await deck(page)).slides).toHaveLength(4)
  await page.getByRole('tab', { name: 'PLACA 4', exact: true }).click()
  await page.getByRole('button', { name: 'Mover placa a la izquierda' }).click()
  await expect.poll(async () => (await deck(page)).slides.map((s: { template: string }) => s.template)).toEqual(['statement', 'myth', 'metric', 'myth'])
})
