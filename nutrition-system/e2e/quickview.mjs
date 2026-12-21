// Vista rápida del día (Builder · Comidas), con el caso testigo real: se importa la ficha de Juan Pablo, se le
// asigna el plan sugerido (Rendimiento) y se revisa el día completo en orden cronológico con sus momentos
// (pre / post entreno, colación, postre), macros e ingredientes, y las acciones en la misma tarjeta: cambiar plato,
// ingredientes (gramos y reemplazo cruzado), ajustar gramos y regenerar. A 1280, 390 y 360 px sin scroll
// horizontal y con botones táctiles de 44 px. También la grilla semanal (lunes a domingo, entreno / descanso).
// Uso: npm run test:e2e
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  ({ chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs'));
}
const OUT = new URL('../out/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
const BASE = (process.env.BASE_PATH || '').replace(/\/$/, '');
const srv = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length) || '/';
  p = p.replace(/^\/+/, '');
  let f = normalize(join(OUT, p));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) {
    res.statusCode = 404;
    return res.end('404');
  }
  res.setHeader('Content-Type', TYPES[extname(f)] ?? 'application/octet-stream');
  res.end(readFileSync(f));
}).listen(0);
const ROOT = `http://127.0.0.1:${srv.address().port}${BASE}`;

let fails = 0;
const check = (ok, msg) => {
  console.log(`${ok ? '✓' : '✗'} ${msg}`);
  if (!ok) fails++;
};
const FICHA = [
  '--- FICHA DE INGRESO NUTRIRCE & COACH JP ---', '[DATOS]', 'Nombre: Juan Pablo', 'Sexo: Masculino', 'Edad: 34', 'Peso: 84 kg', 'Altura: 177 cm', 'WhatsApp: +5493815550000', 'Objetivo: Rendimiento deportivo',
  '[DEPORTE]', 'Disciplina: CrossFit + HYROX + Musculación / Gimnasio', 'Dias/semana: 5', 'Duracion: 90 min', 'Horario_entreno: 16:00', 'NEAT: Escritorio', 'Lesiones: Ninguna',
  '[PROTOCOLO]', 'Enfoque: Estándar / Balanceado', 'Alergias: Ninguna', 'Suplementos: Ninguna',
  '[HORARIOS]', 'Despertar: 08:00', 'Dormir: 23:40', 'Colacion_media_manana: Sí', 'Desayuno: 09:00 | Almuerzo: 13:00 | Merienda: 18:00 | Cena: 22:00', 'Agua: 2.5 L',
  '[PREFERENCIAS]', 'Favoritos: pollo, carne, atún, arroz, papa, avena, fideo integral, pan negro/semillas/masa madre, quinoa, frutas, palta, maní, nueces, aceite de oliva', 'No_come: Ninguna', 'Cocina: Casi no cocino', 'Salidas_semana: 1', 'Notas: Tengo muchos antojos', '--- FIN FICHA ---',
].join('\n');

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.goto(`${ROOT}/`, { waitUntil: 'networkidle' });

// 1 · Ficha de ingreso → alumno nuevo.
await page.locator('[data-intake-import]').click();
await page.fill('[data-intake-text]', FICHA);
await page.locator('[data-intake-mode="new"]').click();
await page.locator('[data-intake-apply]').click();
await page.waitForSelector('[data-intake-done]');
await page.locator('[data-intake-modal] button', { hasText: 'Listo' }).click();
await page.waitForTimeout(250);

// 2 · Plan sugerido (Asignar rápido): «Rendimiento deportivo» llega como plan de Rendimiento.
await page.locator('[data-quick-assign]').click();
const qm = page.locator('[data-quick-modal]');
const renOn = await qm.locator('[data-qa-goal="ren"]').evaluate((b) => b.className.includes('border-fire'));
check(renOn, 'Asignar rápido: la ficha «Rendimiento deportivo» preselecciona el plan de Rendimiento CrossFit / Híbrido');
await qm.locator('[data-qa-next]').click();
await qm.locator('[data-qa-next]').click();
await qm.locator('[data-qa-apply]').click();
await page.waitForSelector('[data-quick-view]');
await page.waitForTimeout(200);

// 3 · Día de entreno en orden cronológico real con sus momentos.
const qv = page.locator('[data-quick-view]');
const rows = await qv.locator('[data-qv-meal], [data-qv-training]').evaluateAll((els) =>
  els.map((e) => (e.hasAttribute('data-qv-training') ? 'ENTRENO' : `${e.querySelector('.font-mono').textContent.trim()} ${e.getAttribute('data-qv-moment')}`)),
);
check(rows.join(' · ') === '09:00 desayuno · 11:00 colacion · 13:00 almuerzo · 15:15 pre · ENTRENO · 18:00 post · 22:00 cena', `Vista rápida (entreno): ${rows.join(' · ')}`);
const tags = await qv.locator('[data-qv-tag]').allInnerTexts();
check(['PRE-ENTRENO', 'POST-ENTRENO', 'COLACIÓN'].every((t) => tags.map((x) => x.toUpperCase()).includes(t)), `Etiquetas de momento: ${tags.join(', ')}`);
check((await qv.getByText('+ Postre').count()) > 0, 'Antojos: la cena muestra «+ Postre»');
const card = qv.locator('[data-qv-meal]').filter({ has: page.locator('[data-qv-moment]') }).nth(2);
const macros = await qv.locator('[data-qv-meal]').nth(2).locator('[data-qv-macros]').innerText();
check(/HC \d+ g/.test(macros) && /P \d+ g/.test(macros) && /G \d+ g/.test(macros), `Cada comida con HC / P / G (${macros.replace(/\n/g, ' ')})`);
check((await qv.locator('[data-qv-meal]').nth(2).locator('[data-qv-ingredients] li').count()) >= 2, 'Cada comida con sus ingredientes y gramos');
check((await qv.locator('[data-qv-flags-count]').count()) === 0, 'El plan sugerido no tiene avisos clínicos');
check(/kcal/.test(await qv.locator('[data-qv-totals]').innerText()), 'Totales del día contra la meta');
void card;

// 4 · Acciones en la misma tarjeta.
const lunch = qv.locator('[data-qv-meal][data-qv-moment="almuerzo"]');
await lunch.locator('[data-qv-bank]').click();
await page.waitForSelector('[data-bank-swap-modal]');
check((await page.locator('[data-bank-cand]').count()) > 0, 'Cambiar plato: abre el Banco Global filtrado para el alumno');
await page.locator('[data-bank-swap-modal] button[aria-label="Cerrar"]').click();
await lunch.locator('[data-qv-ingr-toggle]').click();
const g0 = await lunch.locator('[data-qv-ingr] li').first().locator('[data-qv-grams]').innerText();
await lunch.locator('[data-qv-ingr] li').first().getByRole('button', { name: /Sumar a/ }).click();
const g1 = await lunch.locator('[data-qv-ingr] li').first().locator('[data-qv-grams]').innerText();
check(g0 !== g1, `Ingredientes: − / + cambia los gramos (${g0} → ${g1})`);
const cross = lunch.locator('[data-qv-cross]').first();
if (await cross.count()) {
  await cross.click();
  await page.waitForSelector('[data-cross-modal]');
  await page.locator('[data-cross-opt]').first().click();
  await page.waitForTimeout(150);
  check((await page.locator('[data-cross-modal]').count()) === 0, 'Ingredientes: reemplazo cruzado por macro en un clic');
} else check(false, 'Ingredientes: falta el reemplazo cruzado');
await lunch.locator('[data-qv-adjust-toggle]').click();
await lunch.locator('[data-qv-fit]').click();
check(/kcal|cierra/.test(await lunch.locator('[data-qv-msg]').innerText()), 'Ajustar gramos al día: responde en la tarjeta');
const t0 = await lunch.locator('[data-qv-title]').innerText();
await lunch.locator('[data-qv-regen]').click();
await page.waitForTimeout(200);
const t1 = await qv.locator('[data-qv-meal][data-qv-moment="almuerzo"] [data-qv-title]').innerText();
check(t0 !== t1, `Regenerar esta comida: otro plato («${t0}» → «${t1}»)`);

// 5 · Día de descanso: sin entreno ni pre / post.
await qv.locator('[data-qv-day="off"]').click();
const offRows = await qv.locator('[data-qv-meal]').evaluateAll((els) => els.map((e) => e.getAttribute('data-qv-moment')));
check((await qv.locator('[data-qv-training]').count()) === 0 && !offRows.some((m) => m === 'pre' || m === 'post'), `Vista rápida (descanso): ${offRows.join(' · ')}`);
await qv.locator('[data-qv-day="on"]').click();

// 6 · Móvil: 390 y 360 px sin scroll horizontal, tarjetas dentro de la pantalla y botones de 44 px.
for (const w of [390, 360]) {
  await page.setViewportSize({ width: w, height: 800 });
  await page.waitForTimeout(150);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const out = await qv.locator('[data-qv-meal]').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().right > window.innerWidth + 0.5).length);
  const small = await qv.locator('[data-qv-bank], [data-qv-ingr-toggle], [data-qv-adjust-toggle]').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44).length);
  check(over <= 0 && out === 0 && small === 0, `Vista rápida a ${w} px: sin scroll horizontal (${over}), tarjetas dentro (${out} fuera) y botones ≥ 44 px (${small} chicos)`);
  if (process.env.SHOTS) await qv.screenshot({ path: `${process.env.SHOTS}/quickview-${w}.png` });
}
if (process.env.SHOTS) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await qv.screenshot({ path: `${process.env.SHOTS}/quickview-1280.png` });
}
// 7 · Grilla semanal (Builder): lunes a domingo, Entreno / Descanso, totales, Opción 1 y celda → editor del día.
// El selector «Vista del plan» está arriba de todo en Comidas, grande y con la vista activa marcada.
await page.evaluate(() => window.scrollTo(0, 0));
const pvs = page.locator('[data-plan-view-switch]');
const pvTop = await pvs.evaluate((e) => e.getBoundingClientRect().top);
const sumTop = await page.locator('[data-sticky-summary]').evaluate((e) => e.getBoundingClientRect().top);
const qvTop = await qv.evaluate((e) => e.getBoundingClientRect().top);
check(pvTop < sumTop && pvTop < qvTop && pvTop + 60 < 900, `Vista del plan: arriba de todo en Comidas (y ${Math.round(pvTop)} px, antes del resumen y la Vista rápida)`);
const pvBtn = await page.locator('[data-plan-view]').evaluateAll((els) => els.map((e) => ({ h: e.getBoundingClientRect().height, t: e.innerText.replace(/\s+/g, ' '), on: e.getAttribute('aria-pressed') })));
check(pvBtn.length === 2 && pvBtn.every((b) => b.h >= 44) && /Día/i.test(pvBtn[0].t) && /Semana/i.test(pvBtn[1].t) && pvBtn[0].on === 'true', `Vista del plan: [ Día ] [ Semana ] ≥ 44 px, Día activo (${pvBtn.map((b) => `${b.t} ${Math.round(b.h)} px`).join(' | ')})`);
await page.locator('[data-sticky-week]').click();
await page.waitForSelector('[data-week-grid]');
check((await page.locator('[data-plan-view="semana"]').getAttribute('aria-pressed')) === 'true', 'Resumen del día: «Ver grilla semanal» abre la grilla y marca Semana arriba');
await page.locator('[data-plan-view="dia"]').click();
check((await page.locator('[data-week-grid]').count()) === 0, 'Vista del plan: «Día» vuelve a la Vista rápida');
for (const w of [1280, 390, 360]) {
  await page.setViewportSize({ width: w, height: 900 });
  await page.locator('[data-plan-view="semana"]').click();
  const sb = await page.locator('[data-plan-view]').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44 || e.getBoundingClientRect().right > window.innerWidth + 0.5).length);
  check(sb === 0, `Vista del plan ${w} px: botones ≥ 44 px y dentro de la pantalla`);
  await page.waitForSelector('[data-week-grid]');
  const wdays = await page.locator('[data-week-grid] [data-wg-day]').evaluateAll((els) => els.map((e) => e.getAttribute('data-wg-mode')));
  const wtxt = await page.locator('[data-week-grid] [data-wg-day]').allInnerTexts();
  check(wdays.length === 7 && wdays.filter((m) => m === 'on').length === 5 && /^LUN/i.test(wtxt[0]) && /^DOM/i.test(wtxt[6]), `Grilla ${w} px: Lun → Dom con ${wdays.filter((m) => m === 'on').length} días de entreno`);
  check(wtxt.every((t) => /kcal/.test(t) && /HC \d+ · P \d+ · G \d+/.test(t)), `Grilla ${w} px: totales kcal y HC / P / G por día`);
  const wrows = await page.locator('[data-week-grid] [data-wg-row]').evaluateAll((els) => els.map((e) => e.getAttribute('data-wg-row')));
  check(wrows[0] === 'desayuno' && wrows[wrows.length - 1] === 'cena', `Grilla ${w} px: filas ${wrows.join(' · ')}`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const right = await page.locator('[data-wg-scroll]').evaluate((e) => e.getBoundingClientRect().right);
  check(over <= 0 && right <= w + 0.5, `Grilla ${w} px: sin scroll horizontal de la página (${over}) y grilla dentro de la pantalla`);
  if (process.env.SHOTS) {
    await page.locator('[data-week-grid]').screenshot({ path: `${process.env.SHOTS}/week-builder-${w}.png` });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${process.env.SHOTS}/comidas-top-${w}.png` });
  }
  await page.locator('[data-wg-cell="6|almuerzo"]').click();
  await page.waitForSelector('[data-qv-focused="1"]');
  const fm = await page.locator('[data-qv-focused="1"]').getAttribute('data-qv-moment');
  check(fm === 'almuerzo' && (await qv.locator('[data-qv-day="off"]').getAttribute('aria-pressed')) === 'true' && (await page.locator('[data-qv-focused="1"] [data-qv-bank]').count()) === 1, `Grilla ${w} px: el almuerzo del sábado abre el día de descanso con Cambiar plato / Ingredientes / Ajustar`);
}
check(errs.length === 0, `Sin errores de JS ${errs.join(' | ')}`);
await browser.close();
srv.close();
if (fails) {
  console.error(`\n${fails} verificación(es) fallaron`);
  process.exit(1);
}
console.log('\nVista rápida del día OK');
