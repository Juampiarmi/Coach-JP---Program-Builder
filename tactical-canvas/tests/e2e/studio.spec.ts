import { expect, test, type Page } from '@playwright/test'
import { canvas, doctorScore, openApp } from './helpers'

const KEY = 'jp-tactical-canvas'
const deck = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(`${k}:v3`) ?? 'null'), KEY)
const focused = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute('data-field'))
const studioTab = (page: Page, name: RegExp) => page.getByRole('tablist', { name: 'Estudio' }).getByRole('tab', { name })

/** Respuesta simulada de la IA (OpenAI): carrusel de 5 placas con un esquema y un sticker sugeridos. */
const AI_PAYLOAD = {
  format: 'carousel',
  caption: 'Más fallo no es más músculo.\n\n▸ RIR 1-2\n▸ Pausá 2-3 min\n▸ Medí la carga\n\nComentá «FALLO» y te mando la guía.\n#hipertrofia #fuerza #coachjp',
  slides: [
    { templateId: 'sentencia', text: { tagSuperior: 'HIPERTROFIA · ESFUERZO', titleWhite: 'MÁS FALLO NO ES', titleAccent: 'MÁS MÚSCULO.', parrafo: 'Cortá la serie a 1-2 reps del fallo.' } },
    {
      templateId: 'mito_fisiologia',
      text: { tagSuperior: 'MITO VS FISIOLOGÍA', titleWhite: 'EL ARDOR NO', titleAccent: 'MIDE EL ESTÍMULO.', parrafo: '' },
      mito_fisiologia: { myth: 'Si no terminás al fallo, no creciste.', truth: 'Cortar a 1-2 reps del fallo da un estímulo parecido con mucha menos fatiga.' },
      sticker: { tipo: 'MITO DERROTADO', pos: 'top-right' },
    },
    {
      templateId: 'metrica',
      text: { tagSuperior: 'PROXIMIDAD AL FALLO', titleWhite: 'TU ZONA', titleAccent: 'DE TRABAJO.', parrafo: 'Series efectivas cerca del fallo, sin llegar.' },
      metrica: { value: '1-2', label: 'REPETICIONES EN RESERVA' },
      esquema: { tipo: 'intensity', titulo: 'MÁS CERCA DEL FALLO', items: ['RIR 4', 'RIR 3', { label: 'RIR 2', destacado: true }, { label: 'RIR 1', destacado: true }, 'FALLO'] },
    },
    {
      templateId: 'checklist',
      text: { tagSuperior: 'AUDITORÍA', titleWhite: '¿TU SERIE', titleAccent: 'SUMÓ?', parrafo: '' },
      checklist: { items: [{ status: 'ok', text: 'Pausa de 2-3 min', detail: 'En los básicos.' }, { status: 'err', text: 'Bajada sin control', detail: 'Bajá en 2-3 s.' }] },
    },
    { templateId: 'guardado', text: { tagSuperior: 'GUARDÁ ESTO', titleWhite: 'TENSIÓN SÍ,', titleAccent: 'FATIGA NO.', parrafo: '' }, guardado: { points: ['RIR 1-2 en cada serie.', 'Pausa 2-3 min.', 'Medí la carga.'], cta: 'GUARDALO Y COMPARTILO' } },
  ],
}

test('✨ Generar con IA → ✏️ Editar lienzo: enfoque + estética, set generado y click-to-edit', async ({ page }) => {
  await openApp(page, { [`${KEY}:ai`]: { provider: 'openai', keys: { openai: 'sk-test', anthropic: '', gemini: '' }, models: { openai: 'gpt-4o-mini' } } })
  let prompt = ''
  await page.route('https://api.openai.com/v1/chat/completions', async (r) => {
    prompt = JSON.parse(r.request().postData() ?? '{}').messages?.map((m: { content: string }) => m.content).join('\n') ?? ''
    await r.fulfill({ json: { choices: [{ message: { content: JSON.stringify(AI_PAYLOAD) } }] } })
  })

  // Estudio de creación protagonista
  await studioTab(page, /GENERAR CON IA/).click()
  const studio = page.getByTestId('ai-studio')
  await expect(studio).toBeVisible()
  await studio.getByRole('button', { name: 'Paper de hipertrofia' }).click()
  await expect(studio.getByLabel('¿Sobre qué querés crear hoy?')).toHaveValue(/proximidad al fallo/)
  await expect(studio.getByRole('button', { name: '🔬 Científico / Paper' })).toHaveAttribute('aria-pressed', 'true')
  await studio.getByRole('button', { name: '⚡ Viral / Contrarian' }).click()
  await studio.getByRole('button', { name: '🔬 Científico / Paper' }).click()
  await studio.locator('[data-kit="blueprint-cyan"]').click()
  await studio.getByRole('button', { name: 'Carrusel 5 Placas' }).click()
  await studio.getByRole('button', { name: 'Fuerza / Hipertrofia' }).click()
  await studio.getByRole('button', { name: '[ ✨ GENERAR CARRUSEL ]' }).click()

  // Al terminar, pasa solo a ✏️ Editar lienzo con el set listo
  await expect(studioTab(page, /EDITAR LIENZO/)).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByTestId('ai-studio')).toHaveCount(0)
  await expect.poll(async () => (await deck(page))?.slides?.length).toBe(5)
  const d = await deck(page)
  // Enfoque científico → tono académico; la sección viaja como modelos estructurales.
  expect(prompt).toContain('TONO ACADÉMICO')
  expect(prompt).toContain('MODELOS ESTRUCTURALES')
  // Estética Blueprint Cian aplicada a todo el set (sin banco de fotos: fondo grilla y acento cian).
  expect(d.slides.every((s: { accentSwap?: boolean; bgStyle?: string }) => s.accentSwap === true && s.bgStyle === 'blueprint')).toBe(true)
  // Esquema y sticker sugeridos por la IA
  expect(d.slides.some((s: { schematic?: { kind: string } }) => s.schematic?.kind === 'intensity')).toBe(true)
  expect(d.slides.some((s: { tacticalStickers?: { kind: string }[] }) => s.tacticalStickers?.[0]?.kind === 'mito-derrotado')).toBe(true)
  await expect(page.getByRole('tab', { name: 'PLACA 5', exact: true })).toBeVisible()
  expect(await doctorScore(page)).toBeGreaterThan(0)

  // Click-to-edit: hover con recuadro y clic → pestaña, acordeón y foco en el campo
  const titular = (await canvas(page).locator('[data-part="titular"]').first().boundingBox())!
  await page.mouse.move(titular.x + 12, titular.y + titular.height / 2)
  await expect(page.getByTestId('canvas-hover')).toContainText('TITULAR · CLIC PARA EDITAR')
  await page.mouse.click(titular.x + 12, titular.y + titular.height / 2)
  await expect.poll(() => focused(page)).toBe('headlineA')
  await expect(page.getByRole('tab', { name: /CONTENIDO/ })).toHaveAttribute('aria-selected', 'true')

  // Placa 3: el esquema abre su editor en Diseño & Foto
  await page.getByRole('tab', { name: 'PLACA 3', exact: true }).click()
  const sch = (await canvas(page).locator('[data-part="schematic"]').first().boundingBox())!
  await page.mouse.move(sch.x + sch.width / 2, sch.y + sch.height / 2)
  await expect(page.getByTestId('canvas-hover')).toContainText('DATO / GRÁFICO')
  await page.mouse.click(sch.x + sch.width / 2, sch.y + sch.height / 2)
  await expect(page.getByRole('tab', { name: /DISEÑO & FOTO/ })).toHaveAttribute('aria-selected', 'true')
  await expect.poll(() => focused(page)).toBe('schematic')
  await expect(page.getByTestId('schematic-editor').locator('[data-schematic-kind="intensity"]')).toHaveAttribute('aria-pressed', 'true')

  // Placa 2: el sticker abre el cajón de stickers
  await page.getByRole('tab', { name: 'PLACA 2', exact: true }).click()
  const st = (await canvas(page).locator('[data-sticker-kind="mito-derrotado"]').first().boundingBox())!
  await page.mouse.click(st.x + st.width / 2, st.y + st.height / 2)
  await expect.poll(() => focused(page)).toBe('stickers')
})

test('acciones rápidas al pie de la placa y generación sin API desde el estudio', async ({ page }) => {
  await openApp(page)
  const qa = page.getByTestId('quick-actions')
  await qa.getByRole('button', { name: /Plantilla/ }).click()
  await expect(page.getByRole('tab', { name: /DISEÑO & FOTO/ })).toHaveAttribute('aria-selected', 'true')
  await expect.poll(() => focused(page)).toBe('template')
  await page.getByRole('tab', { name: /CONTENIDO/ }).click()
  await qa.getByRole('button', { name: /Esquema \/ Sticker/ }).click()
  await expect.poll(() => focused(page)).toBe('schematic')
  await expect(page.getByTestId('sticker-drawer')).toBeVisible()
  await qa.getByRole('button', { name: /Foto/ }).click()
  await expect.poll(() => focused(page)).toBe('bg')
  // Reescribir sin API Key: avisa (no rompe nada)
  await qa.getByRole('button', { name: /Reescribir esta placa/ }).click()
  await expect(page.getByText(/API Key/).first()).toBeVisible()

  // Generar sin API (offline) desde el estudio → pasa a editar con el set armado
  await studioTab(page, /GENERAR CON IA/).click()
  await page.getByTestId('ai-studio').getByLabel('¿Sobre qué querés crear hoy?').fill('cuánto pausar entre series pesadas')
  await page.getByTestId('ai-studio').getByRole('button', { name: /Generar sin API/ }).click()
  await expect(studioTab(page, /EDITAR LIENZO/)).toHaveAttribute('aria-selected', 'true')
  await expect.poll(async () => (await deck(page))?.slides?.length).toBeGreaterThan(1)
})

test('set en blanco: bienvenida con 3 caminos sobre el lienzo vacío', async ({ page }) => {
  page.on('dialog', (d) => d.accept())
  await openApp(page)
  await page.getByRole('button', { name: 'Nuevo en blanco' }).click()
  const welcome = page.getByTestId('empty-onboarding')
  await expect(welcome).toBeVisible()
  await expect(welcome.getByRole('button')).toHaveText([/Crear con IA/, /Elegir del Catálogo/, /Empezar a escribir/])

  await welcome.getByRole('button', { name: /Crear con IA/ }).click()
  await expect(studioTab(page, /GENERAR CON IA/)).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByTestId('ai-studio')).toBeVisible()

  await welcome.getByRole('button', { name: /Elegir del Catálogo/ }).click()
  const lib = page.getByRole('dialog', { name: 'Biblioteca de proyectos' })
  await expect(lib.getByRole('tab', { name: /CATÁLOGO COACH JP/ })).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Escape')

  await welcome.getByRole('button', { name: /Empezar a escribir/ }).click()
  await expect(welcome).toHaveCount(0)
  await expect(studioTab(page, /EDITAR LIENZO/)).toHaveAttribute('aria-selected', 'true')
  await expect.poll(() => focused(page)).toBe('headlineA')
  await page.keyboard.type('MI PRIMERA PLACA')
  await expect.poll(async () => (await deck(page))?.slides[0].headlineA).toBe('MI PRIMERA PLACA')
})

/**
 * Bug real (Doctor 47): «ayuno intermitente» en Científico / Paper + OPUS PAPER devolvió 5 placas
 * «athletic» oscuras, con citas sin formato («SCHOENFELD & ARAGON») y «ELAYUNO» en el titular.
 */
const athleticSlide = (i: number, extra: Record<string, unknown> = {}) => ({
  templateId: 'athletic',
  text: { tagSuperior: 'RECOMPOSICIÓN', titleWhite: i === 0 ? 'ELAYUNO NO' : `PUNTO ${i + 1}:`, titleAccent: i === 0 ? 'QUEMA MÁS GRASA.' : 'EL DÉFICIT MANDA.', parrafo: 'El déficit manda. La proteína sostiene el músculo. El horario es preferencia.' },
  athletic: { theme: 'dark', nr: i === 0 || i === 4 ? '' : String(i), cta: i === 4 ? 'COMENTÁ «AYUNO» Y TE PASO LA GUÍA' : '', mode: 'list', rows: [{ k: 'Déficit:', v: '300-500 kcal' }, { k: 'Proteína:', v: '1,6-2,2 g/kg' }, { k: 'Ventana:', v: '16:8 o 12:12' }] },
  datos_clave: ['DÉFICIT 300-500 KCAL', 'PROTEÍNA 1,6 G/KG'],
  ...extra,
})
const FASTING_PAYLOAD = {
  format: 'carousel',
  caption: 'El ayuno no quema más grasa.\n\n▸ Déficit 300-500 kcal\n▸ Proteína 1,6 g/kg\n\nComentá «AYUNO» y te paso la guía.\n#recomposicion #coachjp',
  slides: [
    athleticSlide(0),
    athleticSlide(1),
    athleticSlide(2, { citation: 'SCHOENFELD & ARAGON, 2014 · J INT SOC SPORTS NUTR', description: 'Cardio en ayunas vs comido: misma pérdida de grasa' }),
    athleticSlide(3, { citation: 'ARAGON & SCHOENFELD, 2013 · J INT SOC SPORTS NUTR' }),
    athleticSlide(4),
  ],
}

test('Científico / Paper + OPUS PAPER: 4+ plantillas, tema claro en las 5 placas, cita visible y Doctor > 85', async ({ page }) => {
  await openApp(page, { [`${KEY}:ai`]: { provider: 'openai', keys: { openai: 'sk-test', anthropic: '', gemini: '' }, models: { openai: 'gpt-4o-mini' } } })
  let prompt = ''
  await page.route('https://api.openai.com/v1/chat/completions', async (r) => {
    prompt = JSON.parse(r.request().postData() ?? '{}').messages?.map((m: { content: string }) => m.content).join('\n') ?? ''
    await r.fulfill({ json: { choices: [{ message: { content: JSON.stringify(FASTING_PAYLOAD) } }] } })
  })
  await studioTab(page, /GENERAR CON IA/).click()
  const studio = page.getByTestId('ai-studio')
  await studio.getByLabel('¿Sobre qué querés crear hoy?').fill('ayuno intermitente')
  await studio.getByRole('button', { name: '🔬 Científico / Paper' }).click()
  await studio.locator('[data-kit="opus-paper"]').click()
  await studio.getByRole('button', { name: 'Carrusel 5 Placas' }).click()
  await studio.getByRole('button', { name: 'Recomposición' }).click()
  await studio.getByRole('button', { name: '[ ✨ GENERAR CARRUSEL ]' }).click()
  await expect(studioTab(page, /EDITAR LIENZO/)).toHaveAttribute('aria-selected', 'true')
  await expect.poll(async () => (await deck(page))?.slides?.length).toBe(5)

  // El prompt pide la secuencia variada y lista las citas verificadas.
  expect(prompt).toContain('SECUENCIA OBLIGATORIA DE 5 PLACAS')
  expect(prompt).toContain('CITAS PERMITIDAS')

  type Slide = { template: string; theme?: string; athleticTheme?: string; headlineA: string; citeMain?: string }
  const slides: Slide[] = (await deck(page)).slides
  // 1 · Variedad: al menos 4 plantillas distintas y ninguna repetida en placas seguidas.
  const ts = slides.map((s) => s.template)
  expect(new Set(ts).size, ts.join(' → ')).toBeGreaterThanOrEqual(4)
  ts.forEach((t, i) => i && expect(t, ts.join(' → ')).not.toBe(ts[i - 1]))
  // 2 · OPUS PAPER en las 5 placas: Minimal Paper (y Athletic en su versión clara).
  expect(slides.every((s) => s.theme === 'paper' && s.athleticTheme === 'light')).toBe(true)
  // Typo corregido y citas con el formato exacto del registro verificado.
  expect(slides[0].headlineA).toBe('EL AYUNO NO')
  const cites = slides.map((s) => s.citeMain).filter(Boolean)
  expect(cites).toContain('SCHOENFELD Y COL., 2014 · J INT SOC SPORTS NUTR')
  expect(cites.join(' ')).not.toContain('&')

  // Cada placa se ve en papel claro (fondo marfil o el claro de Athletic, nunca negro).
  let citeShown = 0
  for (let i = 0; i < 5; i++) {
    await page.getByRole('tab', { name: `PLACA ${i + 1}`, exact: true }).click()
    const bg = await canvas(page).evaluate((el) => getComputedStyle(el).backgroundColor)
    const [r, g, b] = bg.match(/\d+/g)!.map(Number)
    expect((r + g + b) / 3, `placa ${i + 1}: ${bg}`).toBeGreaterThan(200)
    const cite = canvas(page).locator('[data-part="cite"]')
    if (await cite.count()) {
      await expect(cite.first()).toBeVisible()
      await expect(cite.first()).toContainText(/Y COL\.|Y SCHOENFELD/)
      citeShown++
    }
  }
  // 3 · Al menos una cita en el lienzo, verificada (sin △) y Doctor por encima de 85.
  expect(citeShown).toBeGreaterThan(0)
  await expect(page.getByText('△')).toHaveCount(0)
  await expect.poll(() => doctorScore(page)).toBeGreaterThan(85)
})
