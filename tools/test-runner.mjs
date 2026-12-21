#!/usr/bin/env node
/* =========================================================
   Corre TODA la suite de tests/parsers (runner.html) en Chromium headless y sale con código 1 si algo falla.
   Uso:  node tools/test-runner.mjs            (local o en CI; necesita el paquete «playwright» con Chromium instalado)
         node tools/test-runner.mjs --solo=v88,ctr   solo los casos cuyo id empieza así (para iterar)
   - Levanta un servidor estático propio sobre la raíz del repo (puerto libre), abre /tests/parsers/runner.html a 1440 × 900 (escritorio,
     como se corre a mano) y espera el título «✓ N/N · Tests de parsers» o «✗ x/N …».
   - Imprime el resumen y, si hay fallas, cada caso con lo esperado y lo obtenido.
   - No toca ningún dato: el runner ya trabaja con la app del alumno compilada en memoria y el Builder en ?jpSandbox=1.
========================================================= */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOLO = (process.argv.find(x => x.startsWith('--solo=')) || '').slice(7);
const TOPE_MS = Number(process.env.JP_TESTS_TOPE_MS || 8 * 60 * 1000);

async function cargarPlaywright(){
  try{ return await import('playwright'); }catch(e){}
  /* en este repo el paquete ya está instalado dentro de nutrition-system (se reutiliza si existe) */
  for(const sub of ['nutrition-system', 'tactical-canvas']){
    try{ const req = createRequire(path.join(RAIZ, sub, 'package.json')); return req('playwright'); }catch(e){}
  }
  console.error('No encontré el paquete «playwright». Instalalo con: npm i --no-save playwright && npx playwright install chromium');
  process.exit(2);
}

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
function servidor(){
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if(u.endsWith('/')) u += 'index.html';
    const fp = path.join(RAIZ, u);
    if(!fp.startsWith(RAIZ)){ r.writeHead(403); r.end(); return; }
    fs.readFile(fp, (e, d) => {
      if(e){ r.writeHead(404); r.end('no encontrado'); return; }
      r.writeHead(200, { 'Content-Type': TIPOS[path.extname(fp).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(d);
    });
  });
  return new Promise(res => srv.listen(0, '127.0.0.1', () => res(srv)));
}

const pw = await cargarPlaywright();
const srv = await servidor(), puerto = srv.address().port;
const nav = await pw.chromium.launch({ headless: true });
let codigo = 1;
try{
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
  const pag = await ctx.newPage();
  const errores = [];
  pag.on('pageerror', e => errores.push(String(e && e.message || e)));
  const t0 = Date.now();
  await pag.goto(`http://127.0.0.1:${puerto}/tests/parsers/runner.html${SOLO ? '?solo=' + encodeURIComponent(SOLO) : ''}`, { waitUntil: 'load' });
  await pag.waitForFunction(() => /\d+\/\d+ · Tests/.test(document.title), null, { timeout: TOPE_MS, polling: 1000 });
  const titulo = await pag.title();
  const fallas = await pag.evaluate(() => document.body.innerText.split(/\n(?=FALLA)/).filter(x => /^FALLA/.test(x))
    .map(x => x.replace(/\s+/g, ' ').slice(0, 1400)));
  const m = /(\d+)\/(\d+)/.exec(titulo), ok = !!m && m[1] === m[2] && !fallas.length;
  console.log(`${titulo}  ·  ${Math.round((Date.now() - t0) / 1000)} s`);
  fallas.forEach(f => console.log('\n' + f));
  if(errores.length) console.log('\nErrores de página (informativos):\n  ' + errores.slice(0, 8).join('\n  '));
  codigo = ok ? 0 : 1;
}catch(e){
  console.error('La suite no terminó:', e && e.message || e);
  codigo = 1;
}finally{
  await nav.close(); srv.close();
}
process.exit(codigo);
