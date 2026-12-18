// Formulario público de ingreso (/ingreso): co-branding, wizard de 5 pasos, validación, autoguardado, cero scroll
// horizontal a 360-430 px y salida por WhatsApp / copiar con el formato de la ficha. Uso: npm run test:e2e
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
// Igual que smoke.mjs: en CI el build lleva basePath (BASE_PATH=/repo/nutrition).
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
const browser = await chromium.launch();

for (const w of [360, 390, 430]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(`${ROOT}/ingreso/?wa=5493814445566`, { waitUntil: 'networkidle' });
  const overflow = async () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const small = async () =>
    page.evaluate(() => [...document.querySelectorAll('[data-ingreso] main input, [data-ingreso] main select, [data-ingreso] main textarea, [data-ingreso] main button, [data-ingreso] main a')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 44 && !e.closest('[data-progress]'); }).map((e) => e.getAttribute('name') || e.textContent.trim().slice(0, 20)));
  // Ningún control se sale de su tarjeta (lo que en iOS Safari pasaba con las horas en 2 columnas).
  const fuera = async () =>
    page.evaluate(() => {
      const card = document.querySelector('[data-step]');
      if (!card) return ['sin tarjeta'];
      const c = card.getBoundingClientRect();
      return [...card.querySelectorAll('input, select, textarea, button, label')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > c.right - 1 || r.left < c.left + 1); }).map((e) => e.getAttribute('name') || e.textContent.trim().slice(0, 20));
    });
  // Reglas que evitan el desborde en Safari iOS: columnas con min-width 0 y horas sin apariencia nativa, al 100 % de su columna.
  const reglas = async () =>
    page.evaluate(() => {
      const card = document.querySelector('[data-step]');
      const malGrid = [...card.querySelectorAll('.grid > *')].filter((x) => getComputedStyle(x).minWidth !== '0px').length;
      const malHora = [...card.querySelectorAll('input[type="time"]')].filter((x) => { const st = getComputedStyle(x); return st.minWidth !== '0px' || st.appearance !== 'none' || st.boxSizing !== 'border-box' || Math.abs(x.getBoundingClientRect().width - x.parentElement.getBoundingClientRect().width) > 1; }).length;
      return { malGrid, malHora, oculto: getComputedStyle(card).overflowX };
    });
  const pasoOk = async (n) => {
    const f = await fuera(), r = await reglas();
    check(f.length === 0 && r.malGrid === 0 && r.malHora === 0 && r.oculto === 'hidden', `Ingreso ${w} px: paso ${n} sin controles fuera de la tarjeta${f.length ? ' · ' + f.join(', ') : ''}${r.malGrid || r.malHora ? ` · grid ${r.malGrid} / horas ${r.malHora}` : ''}`);
  };
  await pasoOk(1);
  for (const q of ['header [data-ingreso-cobrand]', 'footer [data-ingreso-cobrand]']) {
    const r = await page.locator(q).evaluate((el, sel) => { const a = el.querySelector('[data-cobrand-amp]'); if (!a) return 'sin conector'; const [L, Rr] = sel.map((q) => el.querySelector(q)); if (!L || !Rr) return 'sin logos'; const ra = a.getBoundingClientRect(), rl = L.getBoundingClientRect(), rr = Rr.getBoundingClientRect(), ln = a.querySelector('rect'); const mid = (r) => r.top + r.height / 2; if (a.querySelector('text, circle')) return 'quedó un símbolo'; if (!ln) return 'sin línea'; const rq = ln.getBoundingClientRect(); if (rq.width > 1.6 || rq.height < 28) return `línea ${rq.width.toFixed(1)}×${Math.round(rq.height)} px`; const stops = [...a.querySelectorAll('stop')].map((x) => x.getAttribute('stop-opacity')); if (stops.join() !== '0,0.85,0' || !/229,195,120/.test(a.querySelector('stop').getAttribute('stop-color'))) return 'la línea no es dorada con degradado'; if (!(rl.right <= ra.left + 1 && ra.right <= rr.left + 1)) return 'no está entre los logos'; const gl = rq.left - rl.right, gr = rr.left - rq.right; if (Math.min(gl, gr) < 6) return `sin respiro lateral (${Math.round(gl)}/${Math.round(gr)} px)`; if (Math.abs(mid(rq) - mid(rl)) > 6 || Math.abs(mid(rq) - mid(rr)) > 6) return `descentrado ${Math.round(mid(rq) - mid(rl))}/${Math.round(mid(rq) - mid(rr))} px`; return 'ok'; }, ['[data-nc-logo]', '[data-cj-logo]']);
    check(r === 'ok', `Ingreso ${w} px: conector (línea dorada) en ${q.split(' ')[0]} centrado entre los logos (${r})`);
  }
  if (w === 360) {
    // Co-branding: NutrirCe a la izquierda, Coach JP a la derecha con «JP» naranja, y el subtítulo.
    const cb = await page.locator('header [data-ingreso-cobrand]').evaluate((el) => {
      const nc = el.querySelector('[data-nc-logo]'), cj = el.querySelector('[data-cobrand-coach]'), jp = cj?.querySelector('b span');
      return !!nc && !!cj && nc.getBoundingClientRect().left < cj.getBoundingClientRect().left && getComputedStyle(cj.querySelector('b')).color === 'rgb(255, 255, 255)' && getComputedStyle(jp).color === 'rgb(249, 115, 22)';
    });
    check(cb, 'Ingreso: cabecera [NutrirCe] & [Coach JP] con «COACH» blanco y «JP» naranja');
    check((await page.locator('[data-ingreso-sub]').innerText()).includes('Evaluación Inicial · Entrenamiento & Nutrición · Lic. María Cecilia Rollán'), 'Ingreso: subtítulo «Evaluación Inicial · Entrenamiento & Nutrición · Lic. María Cecilia Rollán»');
    check((await page.locator('footer [data-ingreso-cobrand] [data-nc-logo]').count()) === 1, 'Ingreso: pie con el co-branding');
    // Validación: no avanza sin los datos obligatorios.
    await page.locator('[data-next]').click();
    check((await page.locator('[data-field-error]').count()) >= 5 && (await page.locator('[data-step="1"]').count()) === 1, 'Ingreso: no avanza sin los datos obligatorios y marca cada campo');
  }
  // Paso 1.
  await page.fill('input[name="nombre"]', 'Juan Pérez');
  await page.locator('[data-chip="Masculino"]').click();
  await page.fill('input[name="edad"]', '32');
  await page.fill('input[name="peso"]', '82');
  await page.fill('input[name="altura"]', '178');
  await page.fill('input[name="whatsapp"]', '381 555-1234');
  await page.fill('input[name="grasa"]', '18');
  check((await small()).length === 0, `Ingreso ${w} px: controles táctiles ≥ 44 px (paso 1)${(await small()).length ? ' · ' + (await small()).join(', ') : ''}`);
  await page.locator('[data-next]').click();
  // Autoguardado: si cierra el navegador, vuelve al mismo paso con sus datos.
  await page.reload({ waitUntil: 'networkidle' });
  check((await page.locator('[data-step="2"]').count()) === 1, `Ingreso ${w} px: autoguardado (al volver sigue en el paso 2)`);
  await page.locator('[data-prev]').click();
  check((await page.inputValue('input[name="nombre"]')) === 'Juan Pérez', `Ingreso ${w} px: autoguardado de las respuestas`);
  await page.locator('[data-next]').click();
  // Paso 2.
  await page.locator('[data-chip="Recomposición corporal"]').click();
  await page.locator('[data-chip="CrossFit"]').click();
  await page.locator('[data-chip="Musculación / Gimnasio"]').click();
  await page.selectOption('select[name="dias"]', '5');
  await page.selectOption('select[name="duracion"]', '60');
  await page.fill('input[name="horario"]', '19:00');
  await page.locator('[data-chip="Moderado"]').click();
  await pasoOk(2);
  check((await overflow()) <= 0, `Ingreso ${w} px: sin scroll horizontal (paso 2)`);
  await page.locator('[data-next]').click();
  // Paso 3.
  await page.locator('[data-chip="Estándar / Balanceado"]').click();
  await page.locator('[data-chip="Lactosa"]').click();
  await page.fill('input[name="suplementos"]', 'Creatina 5g, Whey');
  await pasoOk(3);
  await page.locator('[data-next]').click();
  // Paso 4: las horas arrancan con un valor sugerido visible (Safari iOS muestra vacío un input de hora sin valor).
  const sugeridas = await page.evaluate(() => ['despertar', 'dormir', 'desayuno', 'almuerzo', 'merienda', 'cena'].map((k) => { const e = document.querySelector(`input[name="${k}"]`); return e.value + (getComputedStyle(e).color === 'rgba(0, 0, 0, 0)' ? '(oculto)' : ''); }).join(' '));
  check(sugeridas === '08:00 23:30 09:00 13:00 18:00 21:30', `Ingreso ${w} px: horas sugeridas visibles (${sugeridas})`);
  await pasoOk(4);
  // Paso 4.
  for (const [k, v] of [['despertar', '07:30'], ['dormir', '23:30'], ['desayuno', '08:00'], ['almuerzo', '13:00'], ['merienda', '18:00'], ['cena', '21:30']]) await page.fill(`input[name="${k}"]`, v);
  await page.locator('[data-chip="No"]').click();
  await page.locator('[data-chip="4"]').click();
  check(/4 comidas principales/.test(await page.locator('[data-step="4"]').innerText()), `Ingreso ${w} px: sin colación, ayuda «4 comidas principales» en comidas por día`);
  await page.locator('[data-chip="2.5"]').click();
  // Hambre / antojos (varios; «No tengo» excluye a los demás) y sueño / estrés.
  await page.locator('[data-chip="No tengo"]').click();
  await page.locator('[data-chip="Noche"]').click();
  await page.locator('[data-chip="Dulce"]').click();
  check((await page.locator('[data-chip="No tengo"][aria-checked="true"]').count()) === 0, `Ingreso ${w} px: «No tengo» se desmarca al elegir un momento de antojo`);
  await page.locator('[data-chip="Regular"]').click();
  await pasoOk('4 completo');
  check((await overflow()) <= 0, `Ingreso ${w} px: sin scroll horizontal (paso 4)`);
  await page.locator('[data-next]').click();
  // Paso 5.
  await page.fill('input[name="favProteinas"]', 'Pollo,,  carne ,huevo,');
  await page.fill('input[name="favCarbos"]', 'arroz');
  await page.fill('textarea[name="noCome"]', 'Mondongo, hígado, brócoli');
  await page.locator('[data-chip="2"]').click();
  await page.fill('textarea[name="notas"]', 'Prefiero almuerzos rápidos para llevar al trabajo.');
  await pasoOk(5);
  check((await small()).length === 0 && (await overflow()) <= 0, `Ingreso ${w} px: paso 5 sin desbordes y con controles ≥ 44 px`);
  await page.locator('[data-next]').click();
  // Confirmación: resumen + WhatsApp al número del coach + copiar.
  check((await page.locator('[data-done] [data-summary] > div').count()) >= 5, `Ingreso ${w} px: pantalla de confirmación con resumen`);
  const href = await page.locator('[data-send-wa]').getAttribute('href');
  const msg = decodeURIComponent(href.split('?text=')[1] || '');
  check(href.startsWith('https://wa.me/5493814445566?text='), `Ingreso ${w} px: «Enviar ficha a Coach JP por WhatsApp» va al número del coach`);
  const lines = msg.split('\n');
  check(lines[0] === '--- FICHA DE INGRESO NUTRIRCE & COACH JP ---' && lines.at(-1) === '--- FIN FICHA ---' && lines.includes('[DATOS]') && lines.includes('[PREFERENCIAS]'), `Ingreso ${w} px: bloque delimitado de la ficha`);
  for (const l of ['Nombre: Juan Pérez', 'Sexo: Masculino', 'Peso: 82 kg', 'Altura: 178 cm', 'Objetivo: Recomposición corporal', 'Disciplina: CrossFit + Musculación / Gimnasio', 'Dias/semana: 5', 'Duracion: 60 min', 'Horario_entreno: 19:00', 'NEAT: Moderado', 'Enfoque: Estándar / Balanceado', 'Alergias: Lactosa', 'Suplementos: Creatina 5g, Whey', 'Colacion_media_manana: No', 'Desayuno: 08:00 | Almuerzo: 13:00 | Merienda: 18:00 | Cena: 21:30', 'Agua: 2.5 L', 'Grasa_%: 18 %', 'Comidas_dia: 4', 'Antojos: Noche, Dulce', 'Sueno: Regular', 'Favoritos: Pollo, carne, huevo, arroz', 'No_come: Mondongo, hígado, brócoli', 'Salidas_semana: 2']) check(lines.includes(l), `Ingreso ${w} px: «${l}»`);
  await page.locator('[data-copy]').click();
  await page.waitForTimeout(150);
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  check(clip === msg && (await page.locator('[data-copied]').count()) === 1, `Ingreso ${w} px: «Copiar texto de la ficha» copia el mismo texto`);
  check((await overflow()) <= 0, `Ingreso ${w} px: confirmación sin scroll horizontal`);
  check(errs.length === 0, `Ingreso ${w} px: sin errores de JS ${errs.join(' | ')}`);
  await ctx.close();
}
// Builder: «Importar ficha de ingreso» → pegar el mensaje de WhatsApp → vista previa → alumno nuevo en un clic.
let ficha = '';
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  // La ficha de ejemplo de la nutri (mismo formato que arma el formulario).
  ficha = [
    '--- FICHA DE INGRESO NUTRIRCE & COACH JP ---', '[DATOS]', 'Nombre: Juan Pérez', 'Sexo: Masculino', 'Edad: 32', 'Peso: 82 kg', 'Altura: 178 cm', 'WhatsApp: +549381555', 'Objetivo: Recomposición corporal',
    '[DEPORTE]', 'Disciplina: CrossFit + Musculación', 'Dias/semana: 5', 'Duracion: 60 min', 'Horario_entreno: 19:00', 'NEAT: Moderado', 'Lesiones: Ninguna',
    '[PROTOCOLO]', 'Enfoque: Estándar', 'Alergias: Lactosa', 'Suplementos: Creatina 5g, Whey',
    '[HORARIOS]', 'Despertar: 07:30', 'Dormir: 23:30', 'Colacion_media_manana: No', 'Desayuno: 08:00 | Almuerzo: 13:00 | Merienda: 18:00 | Cena: 21:30', 'Agua: 2.5 L',
    '[PREFERENCIAS]', 'Favoritos: Pollo, carne, arroz, huevo, palta, yogur', 'No_come: Mondongo, hígado, brócoli', 'Salidas_semana: 2', 'Notas: Prefiero almuerzos rápidos para llevar al trabajo.', '--- FIN FICHA ---',
  ].join('\n');
  await page.goto(`${ROOT}/`, { waitUntil: 'networkidle' });
  await page.locator('[data-intake-import]').click();
  await page.waitForSelector('[data-intake-modal]');
  check(/\/ingreso\/$|\/ingreso\/\?wa=/.test(await page.locator('[data-intake-url]').innerText()), 'Builder: link del formulario de ingreso para mandarle al alumno');
  await page.fill('[data-intake-text]', 'Hola, te paso mis datos');
  check((await page.locator('[data-intake-error]').count()) === 1 && (await page.locator('[data-intake-apply]').isDisabled()), 'Builder: un texto sin ficha avisa y no deja cargar');
  await page.fill('[data-intake-text]', 'Hola Juampi!\n' + ficha);
  const prev = await page.locator('[data-intake-preview]').innerText();
  check(/Juan Pérez/.test(prev) && /Lactosa/.test(prev) && /Colación de media mañana:\s*No/.test(prev) && /19:00/.test(prev), 'Builder: vista previa de lo que se carga (nombre, alergias, colación, horario)');
  await page.locator('[data-intake-mode="new"]').click();
  await page.locator('[data-intake-apply]').click();
  await page.waitForSelector('[data-intake-done]');
  await page.locator('[data-intake-modal] button', { hasText: 'Listo' }).click();
  await page.waitForTimeout(300);
  const nameInput = page.locator('input[value="Juan Pérez"]').first();
  check((await nameInput.count()) > 0, 'Builder: la ficha crea al alumno «Juan Pérez» y abre su perfil');
  await ctx.close();
}
await browser.close();
srv.close();
if (fails) {
  console.error(`\n${fails} verificación(es) fallaron`);
  process.exit(1);
}
console.log('\nFormulario de ingreso OK');
