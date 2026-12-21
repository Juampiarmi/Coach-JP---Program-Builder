// Grilla semanal en la app del alumno: lunes a domingo con Entreno / Descanso según sus días, totales del día, la
// Opción 1 de cada comida, columna de comidas fija y días deslizables dentro de la grilla (sin scroll horizontal de
// la página) a 1280, 390 y 360 px; tocar una celda abre ingredientes, pasos y Opción 1 / 2 / 3. Uso: npm run test:e2e
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  ({ chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs'));
}
let fails = 0;
const check = (ok, msg) => {
  console.log(`${ok ? '✓' : '✗'} ${msg}`);
  if (!ok) fails++;
};
const dir = mkdtempSync(join(tmpdir(), 'cjp-week-'));
execFileSync('npx', ['tsx', 'e2e/fixtures/weekFixtures.ts', dir], { encoding: 'utf8' });
const browser = await chromium.launch();

for (const w of [1280, 390, 360]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 860 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('file://' + join(dir, 'file', 'index.html'));
  await page.waitForTimeout(400);
  const welcome = page.getByText('Entendido, arrancar');
  if (await welcome.count()) await welcome.click();
  // Selector Día / Grilla semanal: arriba, antes de las métricas y de la primera comida, con la vista activa clara.
  const vs = page.locator('[data-view-switch]');
  const vsTop = await vs.evaluate((e) => e.getBoundingClientRect().top);
  const firstCard = await page.locator('section.card').first().evaluate((e) => e.getBoundingClientRect().top);
  const labels = (await vs.locator('button').allInnerTexts()).map((t) => t.trim());
  check(vsTop < firstCard && vsTop < 860 && labels.join('|').toLowerCase() === 'día|grilla semanal', `App ${w} px: [ Día ] [ Grilla semanal ] a la vista antes de las tarjetas (y ${Math.round(vsTop)} px)`);
  const vb = await vs.locator('button').evaluateAll((els) => els.map((e) => ({ h: e.getBoundingClientRect().height, bg: getComputedStyle(e).backgroundColor, on: e.classList.contains('on') })));
  check(vb.every((b) => b.h >= 44) && vb[0].on && vb[0].bg === 'rgb(249, 115, 22)' && vb[1].bg !== vb[0].bg, `App ${w} px: botones ≥ 44 px y la vista activa en naranja sólido`);
  // Fija al hacer scroll: sigue a mano mientras se baja por el día.
  await page.evaluate(() => window.scrollTo(0, 1400));
  await page.waitForTimeout(150);
  const stuck = await vs.evaluate((e) => e.getBoundingClientRect().top);
  check(stuck >= 0 && stuck <= 24, `App ${w} px: el selector queda fijo arriba al hacer scroll (y ${Math.round(stuck)} px)`);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/app-scroll-${w}.png` });
  await page.locator('[data-wview="semana"]').click();
  await page.waitForSelector('[data-week-grid]');
  const gTop = await page.locator('[data-week-grid]').evaluate((e) => e.getBoundingClientRect().top);
  check(gTop >= 0 && gTop < 700, `App ${w} px: la grilla aparece a la vista, debajo del selector (y ${Math.round(gTop)} px)`);
  if (process.env.SHOTS) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${process.env.SHOTS}/app-top-${w}.png` });
  }
  const days = await page.locator('[data-wg-day]').evaluateAll((els) => els.map((e) => `${e.querySelector('b').textContent}:${e.getAttribute('data-wg-mode')}`));
  check(days.join(' ') === 'Lun:on Mar:on Mié:on Jue:on Vie:on Sáb:off Dom:off', `App ${w} px: 7 días con su tipo (${days.join(' ')})`);
  const badges = await page.locator('[data-wg-badge]').allInnerTexts();
  check(badges.filter((b) => /Entreno/.test(b)).length === 5 && badges.filter((b) => /Descanso/.test(b)).length === 2, `App ${w} px: badges Entreno / Descanso`);
  const tot = await page.locator('[data-wg-total]').first().innerText();
  check(/kcal/.test(tot) && /HC \d/.test(tot) && /P \d/.test(tot) && /G \d/.test(tot), `App ${w} px: totales del día (${tot.replace(/\n/g, ' ')})`);
  const rows = await page.locator('[data-wg-row]').evaluateAll((els) => els.map((e) => e.getAttribute('data-wg-row')));
  check(rows[0] === 'desayuno' && rows[rows.length - 1] === 'cena' && rows.includes('almuerzo') && rows.includes('pre'), `App ${w} px: filas ${rows.join(' · ')}`);
  check((await page.locator('[data-wkcell]').count()) >= 7 * 4, `App ${w} px: celdas con la Opción 1 (${await page.locator('[data-wkcell]').count()})`);
  // Sin scroll horizontal de la página; los días se deslizan dentro de la grilla con la columna de comidas fija.
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const sc = page.locator('[data-wg-scroll]');
  const inner = await sc.evaluate((e) => ({ sw: e.scrollWidth, cw: e.clientWidth, right: e.getBoundingClientRect().right }));
  check(over <= 0 && inner.right <= w + 0.5, `App ${w} px: sin scroll horizontal de la página (${over}) y grilla dentro de la pantalla`);
  if (inner.sw > inner.cw) {
    await sc.evaluate((e) => (e.scrollLeft = e.scrollWidth));
    await page.waitForTimeout(100);
    const rh = await page.locator('[data-wg-row]').first().evaluate((e) => e.getBoundingClientRect().left - e.parentElement.parentElement.getBoundingClientRect().left);
    check(Math.abs(rh) <= 1, `App ${w} px: al deslizar, la columna de comidas queda fija (${rh.toFixed(1)} px)`);
    await sc.evaluate((e) => (e.scrollLeft = 0));
  } else check(w >= 1000, `App ${w} px: la grilla entra completa`);
  const small = await page.locator('[data-wkcell]').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44).length);
  check(small === 0, `App ${w} px: celdas táctiles ≥ 44 px (${small} chicas)`);
  // Tocar una celda: detalle con ingredientes, pasos y Opción 1 / 2 / 3.
  await page.locator('[data-wg-cell="1|almuerzo"]').click();
  await page.waitForSelector('#sheet [data-wk-opts]');
  const t1 = await page.locator('#sheet .wk-title').innerText();
  check((await page.locator('#sheet .ing li').count()) >= 2 && (await page.locator('#sheet .psteps li').count()) >= 1, `App ${w} px: detalle con ingredientes y pasos («${t1}»)`);
  await page.locator('#sheet [data-wkopt="2"]').click();
  const t2 = await page.locator('#sheet .wk-title').innerText();
  check(t1 !== t2 && (await page.locator('#sheet [data-wkopt="3"]').count()) === 1, `App ${w} px: alterna Opción 1 → 2 («${t2}») y ofrece la 3`);
  await page.locator('#sheet [data-close]').click();
  await page.waitForTimeout(150);
  if (process.env.SHOTS) await page.locator('[data-week-grid]').screenshot({ path: `${process.env.SHOTS}/week-app-${w}.png` });
  // Vuelta a la vista del día.
  await page.locator('[data-wview="dia"]').click();
  check((await page.locator('[data-week-grid]').count()) === 0 && (await page.locator('section.card.meal').count()) > 0, `App ${w} px: «Día» vuelve a las comidas del día`);
  check(errs.length === 0, `App ${w} px: sin errores de JS ${errs.join(' | ')}`);
  await ctx.close();
}
await browser.close();
if (fails) {
  console.error(`\n${fails} verificación(es) fallaron`);
  process.exit(1);
}
console.log('\nGrilla semanal (app) OK');
