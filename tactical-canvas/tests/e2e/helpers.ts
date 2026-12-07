import { expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

/** APIs públicas del verificador de papers */
export const PAPER_APIS = /api\.crossref\.org|eutils\.ncbi\.nlm\.nih\.gov/

/** App limpia en modo canvas, con el estado inicial que se le pase (localStorage). */
export async function openApp(page: Page, storage: Record<string, unknown> = {}) {
  // Crossref / PubMed nunca se consultan de verdad en los tests: por defecto «sin servicio» (el
  // verificador queda en error y no suma alertas); cada spec puede registrar sus respuestas.
  await page.route(PAPER_APIS, (r) => r.fulfill({ status: 503, body: '{}' }))
  await page.goto('/')
  await page.evaluate((s) => {
    localStorage.clear()
    localStorage.setItem('jp-tactical-canvas:mode', JSON.stringify({ mode: 'canvas' }))
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v))
  }, storage)
  await page.reload()
  await expect(canvas(page)).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

/** La placa en resolución nativa (1080 px de ancho). */
export const canvas = (page: Page) => page.locator('div[style*="width: 1080px"]').first()

/** ¿El bloque central se desborda de su caja? (texto cortado) */
export const isClipped = (page: Page) =>
  canvas(page).evaluate((el) => {
    const main = el.querySelector('main')
    const c = main?.firstElementChild
    return Boolean(main && c && c.scrollHeight > main.clientHeight + 2)
  })

/** Descarga la placa activa con el botón real del menú ⬇ Exportar (el archivo tal cual sale). */
export async function exportedFile(page: Page): Promise<{ buf: Buffer; name: string }> {
  await page.getByRole('button', { name: 'Exportar' }).click()
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('menuitem', { name: /DESCARGAR PLACA TÁCTICA/ }).click()])
  return { buf: readFileSync((await dl.path())!), name: dl.suggestedFilename() }
}

/** Ancho × alto de un PNG o JPEG leyendo su cabecera. */
export function imageSize(buf: Buffer): { w: number; h: number; type: 'png' | 'jpg' } {
  if (buf.readUInt32BE(0) === 0x89504e47) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), type: 'png' }
  // JPEG: busca el marcador SOF0/SOF2
  let i = 2
  while (i < buf.length) {
    const marker = buf[i + 1]
    const len = buf.readUInt16BE(i + 2)
    if (marker === 0xc0 || marker === 0xc2) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7), type: 'jpg' }
    i += 2 + len
  }
  throw new Error('Formato de imagen desconocido')
}

/** Exporta la placa con el botón real y la devuelve reducida a su tamaño nativo (1080 px de ancho). */
export async function exportedPng(page: Page): Promise<Buffer> {
  const { buf } = await exportedFile(page)
  const { type } = imageSize(buf)
  const small = await page.evaluate(
    async ({ src, mime }) => {
      const img = new Image()
      img.src = `data:${mime};base64,${src}`
      await img.decode()
      const k = img.width / 1080
      const c = document.createElement('canvas')
      c.width = Math.round(img.width / k)
      c.height = Math.round(img.height / k)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      return c.toDataURL('image/png').split(',')[1]
    },
    { src: buf.toString('base64'), mime: type === 'png' ? 'image/png' : 'image/jpeg' },
  )
  return Buffer.from(small, 'base64')
}

/** Puntaje que muestra el chip del Doctor de retención. */
export const doctorScore = async (page: Page) => Number((await page.locator('button[title^="Doctor"]').innerText()).replace(/\D+/g, ''))

const DAY_ID: Record<string, string> = { LUN: 'lun', MAR: 'mar', 'MIÉ': 'mie', JUE: 'jue', VIE: 'vie', 'SÁB': 'sab', DOM: 'dom' }

/** Modo Crear: abre «+ CREAR», elige el día en el Plan Semanal y carga el set listo (el drawer se cierra solo). */
export async function loadDay(page: Page, day: string) {
  await page.getByRole('button', { name: '+ CREAR', exact: true }).click()
  const drawer = page.getByRole('dialog', { name: 'Crear · Plan semanal e IA' })
  await drawer.getByRole('tab', { name: /PLAN SEMANAL/ }).click()
  await drawer.getByRole('button', { name: day, exact: true }).click()
  await drawer.getByRole('button', { name: /CARGAR SET LISTO/ }).click()
  await expect(drawer).toBeHidden()
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('jp-tactical-canvas:v3') ?? 'null')?.packDay)).toBe(DAY_ID[day])
}

/** Remix 9:16: vive en la pestaña 03 · Carrusel & Caption. */
export async function remix(page: Page) {
  const tab = page.getByRole('tab', { name: /CARRUSEL & CAPTION/ })
  if ((await tab.getAttribute('aria-selected')) !== 'true') await tab.click()
  await page.getByRole('button', { name: /REMIX 9:16/ }).click()
}
