import { expect, test, type Page } from '@playwright/test'
import { canvas, doctorScore, exportedPng, isClipped, openApp } from './helpers'

const KEY = 'jp-tactical-canvas'
const deck = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(`${k}:v3`) ?? 'null'), KEY)
const library = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(`${k}:projects`) ?? '{"projects":[]}').projects, KEY)
const libraryDialog = (page: Page) => page.getByRole('dialog', { name: 'Biblioteca de proyectos' })

const SECTION_COUNT: Record<string, number> = { mitos: 2, fisiologia: 2, 'alto-rendimiento': 3, deportes: 2, fitness: 3, nutricion: 2 }

test('📁 PROYECTOS: filtro por las 6 secciones y sección editable en tarjeta y cabecera', async ({ page }) => {
  const saved = (id: string, name: string, section?: string) => ({ id, name, ...(section ? { section } : {}), deck: { slides: [{ template: 'statement', headlineA: name.toUpperCase() }], active: 0 }, createdAt: 1, updatedAt: 1 })
  await openApp(page, { [`${KEY}:projects`]: { projects: [saved('p1', 'Rugby', 'deportes'), saved('p2', 'Ayunas', 'mitos'), saved('p3', 'Sin clasificar')] } })
  await page.getByRole('button', { name: /PROYECTOS/ }).first().click()
  const filter = libraryDialog(page).getByTestId('section-filter')
  await expect(filter.getByRole('button')).toHaveText([/TODAS/, /Mitos/, /Fisiología/, /Alto Rendimiento/, /Deportes/, /Fitness General/, /Nutrición/])

  // Mis proyectos
  await filter.locator('[data-section-filter="deportes"]').click()
  await expect(libraryDialog(page).locator('li[data-project]')).toHaveCount(1)
  await expect(libraryDialog(page).locator('li[data-project="Rugby"]')).toBeVisible()
  // Asignar sección desde la tarjeta
  await filter.getByRole('button', { name: /TODAS/ }).click()
  await libraryDialog(page).getByLabel('Sección de Sin clasificar').selectOption('nutricion')
  await expect.poll(async () => (await library(page)).find((p: { id: string }) => p.id === 'p3').section).toBe('nutricion')
  await filter.locator('[data-section-filter="nutricion"]').click()
  await expect(libraryDialog(page).locator('li[data-project]')).toHaveText([/Sin clasificar/])

  // Catálogo: cada sección muestra sus carruseles modelo (≥ 2)
  await libraryDialog(page).getByRole('tab', { name: /CATÁLOGO COACH JP/ }).click()
  for (const [id, n] of Object.entries(SECTION_COUNT)) {
    await filter.locator(`[data-section-filter="${id}"]`).click()
    await expect(page.getByTestId('catalog').locator('[data-catalog]'), id).toHaveCount(n)
    await expect(page.getByTestId('catalog').locator(`[data-catalog]:not([data-section="${id}"])`)).toHaveCount(0)
  }
  // TODOS combina: los de deportes propios + del catálogo
  await libraryDialog(page).getByRole('tab', { name: '[ TODOS ]' }).click()
  await filter.locator('[data-section-filter="deportes"]').click()
  await expect(libraryDialog(page).locator('li[data-project]')).toHaveCount(1)
  await expect(page.getByTestId('catalog').locator('[data-catalog]')).toHaveCount(SECTION_COUNT.deportes)

  // Cabecera del proyecto abierto
  await libraryDialog(page).getByRole('tab', { name: /MIS PROYECTOS/ }).click()
  await libraryDialog(page).locator('li[data-project="Rugby"]').getByRole('button', { name: 'ABRIR', exact: true }).click()
  await page.getByLabel('Sección del proyecto').selectOption('alto-rendimiento')
  await expect.poll(async () => (await library(page)).find((p: { id: string }) => p.id === 'p1').section).toBe('alto-rendimiento')
})

test('📐 esquema vectorial + 🏷 sticker táctico: inserción, edición, exportación limpia y 100 en 4:5 y 9:16', async ({ page }) => {
  await openApp(page, {
    [`${KEY}:panel-tab`]: { tab: 'style' },
    [`${KEY}:v3`]: { slides: [{ template: 'statement', tag: 'RECOVERY', headlineA: 'PRIMERO', headlineB: 'LA BASE.', body: 'Sin sueño y comida, nada suma.', kicker: '', citeMain: '', citeSub: '', dataChips: [] }], active: 0 },
  })
  // Esquema: pirámide, con una etiqueta editada
  await page.getByRole('button', { name: /Esquema \/ Gráfico/ }).click()
  const editor = page.getByTestId('schematic-editor')
  await editor.locator('[data-schematic-kind="pyramid"]').click()
  await editor.getByLabel('Etiqueta 4').fill('SUEÑO Y COMIDA')
  await expect(canvas(page).locator('[data-part="schematic"][data-schematic="pyramid"]')).toBeVisible()
  await expect(canvas(page).locator('[data-part="schematic"]')).toContainText('SUEÑO Y COMIDA')
  await expect.poll(async () => (await deck(page))?.slides[0].schematic?.items[3]?.label).toBe('SUEÑO Y COMIDA')

  // Sticker desde el cajón: posición y color
  await page.getByRole('button', { name: /03 · 🏷 Stickers tácticos/ }).click()
  const drawer = page.getByTestId('sticker-drawer')
  await drawer.getByLabel('Posición del sticker').selectOption('block-foot')
  await drawer.getByRole('button', { name: 'Cian Blueprint' }).click()
  await drawer.locator('[data-sticker-option="sin-humo"]').click()
  await expect(canvas(page).locator('[data-sticker-kind="sin-humo"]')).toBeVisible()
  // …y otro con 1 clic desde el lienzo
  await page.getByRole('button', { name: 'Stickers tácticos', exact: true }).click()
  await page.getByRole('menuitem', { name: /EVIDENCIA TIER A/ }).click()
  await expect.poll(async () => (await deck(page)).slides[0].tacticalStickers).toEqual([
    { kind: 'sin-humo', pos: 'block-foot', color: 'cyan' },
    { kind: 'tier-a', pos: 'top-right', color: 'orange' },
  ])

  for (const aspect of ['feed', 'story'] as const) {
    if (aspect === 'story') await page.getByRole('button', { name: '9:16 STORY' }).click()
    await page.waitForTimeout(1200)
    expect(await isClipped(page), `${aspect}: texto cortado`).toBe(false)
    expect(await doctorScore(page), `${aspect}: doctor`).toBe(100)
    // Exportación limpia: el PNG trae el esquema y los stickers (no queda en blanco) y respeta el formato.
    const png = await exportedPng(page)
    const dims = await page.evaluate(async (b64) => {
      const img = new Image()
      img.src = `data:image/png;base64,${b64}`
      await img.decode()
      return { w: img.width, h: img.height }
    }, png.toString('base64'))
    expect(dims).toEqual(aspect === 'feed' ? { w: 1080, h: 1350 } : { w: 1080, h: 1920 })
  }
})

test('Doctor: un sticker que pisa texto baja el puntaje y el fix lo manda al pie del bloque', async ({ page }) => {
  await openApp(page, {
    [`${KEY}:panel-tab`]: { tab: 'export' },
    [`${KEY}:v3`]: {
      slides: [{ template: 'statement', tag: 'BIOENERGÉTICA · GASTO CALÓRICO · UMBRAL DE LACTATO', headlineA: 'EL TAG', headlineB: 'ES LARGO.', body: '', kicker: '', citeMain: '', citeSub: '', dataChips: [], tacticalStickers: [{ kind: 'tier-a', pos: 'top-right', color: 'orange' }] }],
      active: 0,
    },
  })
  await expect(page.getByText(/Sticker «EVIDENCIA TIER A» pisa texto en la placa 1/)).toBeVisible({ timeout: 5000 })
  expect(await doctorScore(page)).toBe(82)
  await page.getByRole('button', { name: /FIX · Mover al pie del bloque/ }).click()
  await expect.poll(async () => (await deck(page)).slides[0].tacticalStickers[0].pos).toBe('block-foot')
  await expect(page.getByText(/pisa texto/)).toHaveCount(0, { timeout: 5000 })
  expect(await doctorScore(page)).toBe(100)
})

test('importador: el prompt de Gemini lleva los modelos de la sección y el guion trae esquema + sticker', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openApp(page)
  await page.getByRole('button', { name: '+ CREAR', exact: true }).click()
  const drawer = page.getByRole('dialog', { name: 'Crear · Plan semanal e IA' })
  await drawer.getByRole('button', { name: /PEGAR GUIÓN/ }).click()
  const imp = page.getByTestId('script-importer')
  await imp.getByLabel('Sección del prompt').selectOption('mitos')
  await imp.getByRole('button', { name: /COPIAR PROMPT PARA GEMINI/ }).click()
  const prompt = await page.evaluate(() => navigator.clipboard.readText())
  expect(prompt).toContain('MODELOS ESTRUCTURALES · SECCIÓN MITOS')
  expect(prompt).toContain('«Mitos del Cardio en Ayunas y Sudoración»')
  await imp.getByLabel('Guion o JSON').fill('PLACA 1\nTITULO: EL HIELO\nREMATE: NO ES GRATIS.\nESQUEMA: flujo | ESTÍMULO · FRÍO · MENOS SEÑAL*\nSTICKER: MITO DERROTADO\n---\nTITULO: GUARDÁ\n- uno\n- dos\nCTA: guardalo y compartilo')
  await expect(page.getByTestId('script-preview')).toContainText('1 ESQUEMA · 1 STICKER')
  await imp.getByRole('button', { name: /CREAR CARRUSEL/ }).click()
  await expect.poll(async () => (await deck(page))?.slides[0].schematic?.kind).toBe('flow')
  await expect(canvas(page).locator('[data-sticker-kind="mito-derrotado"]')).toBeVisible()
})
