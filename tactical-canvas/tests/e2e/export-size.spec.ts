import { expect, test, type Page } from '@playwright/test'
import { exportedFile, imageSize, openApp } from './helpers'

const KEY = 'jp-tactical-canvas'
const MB = 1024 * 1024
/** WhatsApp rechaza archivos de más de 16 MB; exigimos muy por debajo. */
const LIMIT = 6 * MB

/**
 * Foto «difícil» de comprimir (degradés + grano de cámara en cada píxel, 3000×4000) guardada en el
 * banco de fondos (IndexedDB), como una foto real de celular. Devuelve su id.
 */
async function putNoisyPhoto(page: Page) {
  return page.evaluate(async () => {
    const c = document.createElement('canvas')
    c.width = 3000
    c.height = 4000
    const g = c.getContext('2d')!
    const grad = g.createLinearGradient(0, 0, 3000, 4000)
    grad.addColorStop(0, '#5b6b3a')
    grad.addColorStop(0.5, '#a0784e')
    grad.addColorStop(1, '#1f2a36')
    g.fillStyle = grad
    g.fillRect(0, 0, 3000, 4000)
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `hsla(${(i * 47) % 360},40%,${30 + (i % 5) * 10}%,.35)`
      g.beginPath()
      g.arc((i * 733) % 3000, (i * 1171) % 4000, 150 + (i % 7) * 60, 0, Math.PI * 2)
      g.fill()
    }
    const img = g.getImageData(0, 0, 3000, 4000)
    let seed = 7
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647
      const n = ((seed / 2147483647) - 0.5) * 36
      img.data[i] += n
      img.data[i + 1] += n
      img.data[i + 2] += n
    }
    g.putImageData(img, 0, 0)
    const url = c.toDataURL('image/jpeg', 0.92)
    const id = 'test-noisy-photo'
    await new Promise<void>((res, rej) => {
      const req = indexedDB.open('jp-tactical-canvas', 1)
      req.onupgradeneeded = () => req.result.createObjectStore('bg-images')
      req.onsuccess = () => {
        const tx = req.result.transaction('bg-images', 'readwrite')
        tx.objectStore('bg-images').put(url, id)
        tx.oncomplete = () => (req.result.close(), res())
        tx.onerror = () => rej(tx.error)
      }
      req.onerror = () => rej(req.error)
    })
    return id
  })
}

/** Placa compleja: foto de fondo + esquema SVG (diagrama radar) + datos clave + sticker de historia. */
async function openComplex(page: Page, aspect: 'feed' | 'story', format: 'png' | 'jpg') {
  await openApp(page)
  const id = await putNoisyPhoto(page)
  await page.evaluate(
    ({ key, id, aspect, format }) => {
      localStorage.setItem(
        `${key}:v3`,
        JSON.stringify({
          slides: [{ template: 'diagram', diagramKind: 'radar', aspect, bgImageId: id, bgStyle: 'photo', bgOverlay: 35, dataChips: ['RIR 2', 'PAUSA 90 S', '75 % 1RM'], storySticker: 'poll' }],
          active: 0,
          caption: '',
        }),
      )
      localStorage.setItem(`${key}:export`, JSON.stringify({ format }))
    },
    { key: KEY, id, aspect, format },
  )
  await page.reload()
  // la foto ya decodificada dentro de la placa
  await expect(page.locator('div[style*="width: 1080px"] img').first()).toBeVisible()
  await page.evaluate(() => Promise.all([...document.querySelectorAll('img')].map((i) => i.decode().catch(() => undefined))))
}

for (const aspect of ['feed', 'story'] as const) {
  test(`placa compleja ${aspect === 'feed' ? '4:5' : '9:16'}: PNG 2K (2160 px) y siempre < 6 MB`, async ({ page }) => {
    await openComplex(page, aspect, 'png')
    const { buf, name } = await exportedFile(page)
    const { w, h, type } = imageSize(buf)
    console.log(`  ${aspect} · ${type} · ${w}×${h} · ${(buf.length / MB).toFixed(2)} MB · ${name}`)
    expect(w).toBe(2160)
    expect(h).toBe(aspect === 'feed' ? 2700 : 3840)
    expect(buf.length).toBeLessThan(LIMIT)
    expect(buf.length).toBeLessThanOrEqual(5 * MB)
    // la extensión coincide con lo que realmente se codificó (PNG o JPEG 95 % de respaldo)
    expect(name.endsWith(`.${type}`)).toBe(true)
  })
}

test('placas sin foto (plantillas 01–05): siguen siendo PNG sin pérdida, 2160 px y < 5 MB', async ({ page }) => {
  for (const template of ['metric', 'compare', 'chart', 'statement', 'manifesto']) {
    await openApp(page, { [`${KEY}:v3`]: { slides: [{ template }], active: 0, caption: '' } })
    const { buf } = await exportedFile(page)
    const { w, h, type } = imageSize(buf)
    console.log(`  ${template} · ${type} · ${w}×${h} · ${(buf.length / MB).toFixed(2)} MB`)
    expect(type).toBe('png')
    expect([w, h]).toEqual([2160, 2700])
    expect(buf.length).toBeLessThanOrEqual(5 * MB)
  }
})

test('modo Ligero (JPG 95 %): mismo 2K, mucho más liviano que el PNG', async ({ page }) => {
  await openComplex(page, 'feed', 'jpg')
  const { buf, name } = await exportedFile(page)
  const { w, type } = imageSize(buf)
  console.log(`  ligero · ${type} · ${w} px · ${(buf.length / MB).toFixed(2)} MB · ${name}`)
  expect(type).toBe('jpg')
  expect(w).toBe(2160)
  expect(name.endsWith('.jpg')).toBe(true)
  expect(buf.length).toBeLessThan(LIMIT)
})

test('el selector de formato vive en el menú Exportar y se recuerda', async ({ page }) => {
  await openApp(page)
  await page.getByRole('button', { name: 'Exportar' }).click()
  const png = page.getByRole('menuitemradio', { name: /IG \/ WhatsApp \(PNG 2K · Óptimo\)/ })
  const jpg = page.getByRole('menuitemradio', { name: /Ligero \(JPG 95% · < 1,5 MB\)/ })
  await expect(png).toHaveAttribute('aria-checked', 'true')
  await jpg.click()
  await expect(jpg).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByRole('menuitem', { name: /DESCARGAR PLACA TÁCTICA \[JPG LIGERO\]/ })).toBeVisible()
  await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(`${k}:export`) ?? '{}').format, KEY)).toBe('jpg')
})
