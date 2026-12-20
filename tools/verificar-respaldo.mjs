#!/usr/bin/env node
/* =========================================================
   Verifica un respaldo del Builder ANTES de publicar: compara cómo lee los planes la versión publicada y cómo los lee la de esta carpeta.
   Uso:  node tools/verificar-respaldo.mjs                toma el respaldo más nuevo de Descargas
         node tools/verificar-respaldo.mjs "C:\ruta\respaldo.json"
         --contra <rama o commit>   contra qué versión comparar (por defecto origin/main, lo publicado)
   Todo pasa en esta máquina: servidor en 127.0.0.1, salida a internet bloqueada, Builder en ?jpSandbox=1. El respaldo se abre solo para leer.
   Primero arma una copia anónima (respaldo-anonimo.json): solo título, formato y renglones de cada bloque, sin alumnos, contactos, fichas, objetivos, tips ni registros;
   los nombres, mails, teléfonos y enlaces escritos dentro de un renglón se tapan y las notas se reemplazan. Esa copia es la que se mide y la que cita el informe.
   Además, con el texto original y solo en memoria, se controla que ningún ejercicio cambie de posición (la clave de las cargas).
   Los resultados quedan en «coachjp-verificacion», al lado del respaldo; nunca dentro del repositorio.
   Termina con código 0 si ninguna carga cambia de lugar y los planes salen intactos; 1 si hay algo para revisar.
========================================================= */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), arg = process.argv.slice(2), iC = arg.indexOf('--contra');
const CONTRA = iC >= 0 ? arg[iC + 1] : 'origin/main', ARCH = arg.find((x, i) => !x.startsWith('--') && !(iC >= 0 && i === iC + 1));
const salir = t => { console.error(t); process.exit(2); };
/* sin archivo: el respaldo más nuevo de Descargas, sea el que se baja a mano (coach_jp_backup_…) o el automático (coachjp-backup-…) */
function ultimo(){
  const d = path.join(os.homedir(), 'Downloads'); let l = []; try{ l = fs.readdirSync(d).filter(n => /^coach_?jp[-_]backup[-_].*\.json$/i.test(n)).map(n => path.join(d, n)); }catch(e){}
  if(!l.length) salir('No encontré un respaldo en ' + d + '. Descargalo desde «Backup y datos» o pasá la ruta del archivo.');
  return l.map(p => [p, fs.statSync(p).mtimeMs]).sort((a, b) => b[1] - a[1])[0][0];
}
const FP = path.resolve(ARCH || ultimo()); if(!fs.existsSync(FP)) salir('No existe el archivo: ' + FP);
const rel = path.relative(RAIZ, FP); if(!rel.startsWith('..') && !path.isAbsolute(rel)) salir('El respaldo está dentro del repositorio: movelo a Descargas para que no se publique por error.');
console.log('Respaldo: ' + path.basename(FP) + ' · ' + fs.statSync(FP).mtime.toLocaleDateString('es-AR'));
const crudo = fs.readFileSync(FP), huella = b => crypto.createHash('sha256').update(b).digest('hex');
let S; try{ S = JSON.parse(crudo.toString('utf8').replace(/^\uFEFF/, '')); }catch(e){ salir('El archivo no es un JSON legible.'); }
let ANTES; try{ ANTES = execFileSync('git', ['show', CONTRA + ':index.html'], { cwd: RAIZ, maxBuffer: 64 * 1024 * 1024 }); }catch(e){ salir('No pude leer index.html de «' + CONTRA + '».'); }

/* ---------- copia anónima ---------- */
const limpio = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ramas = [S, ...Object.values(S.otrasRamas || {}).map(x => { try{ return typeof x === 'string' ? JSON.parse(x) : x; }catch(e){ return null; } })].filter(x => x && typeof x === 'object');
const GENTE = new Set(); ramas.forEach(r => (r.athletes || []).forEach(a => a && [a.nombre, a.apellido].forEach(n => limpio(n).split(/[^A-Za-z]+/).forEach(p => { if(p.length > 2) GENTE.add(p.toLowerCase()); }))));
const RX_NOTA = /^(\s*(?:[-•*]\s*)?(?:\p{Extended_Pictographic}\uFE0F?\s*)?(?:notas?|nota del coach|obs(?:ervaci[oó]n(?:es)?)?|objetivo|comentario|aclaraci[oó]n|importante|ojo)\s*[:.\-–—]\s*).+$/iu;
let tapados = 0, notas = 0;
function anonimo(t){
  let s = String(t == null ? '' : t); const m = s.match(RX_NOTA); if(m){ notas++; return m[1] + 'texto quitado.'; }
  const a = s;
  s = s.replace(/https?:\/\/\S+|www\.\S+/gi, 'enlace').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, 'mail').replace(/\+?\d[\d ()-]{8,}\d/g, x => x.replace(/\D/g, '').length >= 9 && !/\d\s*-\s*\d{1,3}\s*-\s*\d/.test(x) ? 'teléfono' : x)
    .replace(/\p{L}+/gu, w => GENTE.has(limpio(w).toLowerCase()) && /^\p{Lu}/u.test(w) ? 'Alumno' : w);
  if(s !== a) tapados++; return s;
}
const semanas = (w, f) => Array.isArray(w) ? w.map(x => Array.isArray(x) ? x.map(f) : x ? f(x) : x) : w && typeof w === 'object' ? Object.fromEntries(Object.entries(w).map(([k, x]) => [k, Array.isArray(x) ? x.map(f) : x ? f(x) : x])) : undefined;
/* además del texto van solo las marcas de formato (cortas, sí/no o números): deciden cómo se exporta el bloque */
const MARCAS = ['category', 'modalidad', 'sportsPizarra', 'cfPizarra', 'cfTipo', 'cfModo', 'cfFmt', 'cfFormato', 'cfFase', 'accesorioCF', 'coreBlock', 'coreModo', 'cardioMinutes', 'restSeconds'];
const bloque = (b, f) => { const o = { tipo: 'list', titulo: f(b.titulo || ''), items: b.items.map(f) }; MARCAS.forEach(k => { if(b[k] != null && typeof b[k] !== 'object' && String(b[k]).length < 40) o[k] = b[k]; }); const w = semanas(b.weekItems, f); if(w) o.weekItems = w; return o; };
const originales = [], anon = []; let nPlan = 0, otros = 0; const vistos = new Set();
ramas.forEach(r => Object.values(r.plans || {}).forEach(p => {
  if(!p || !Array.isArray(p.dias)) return; const h = JSON.stringify(p.dias); if(vistos.has(h)) return; vistos.add(h); nPlan++;      /* el mismo plan puede venir en las dos ramas */
  /* CrossFit guarda cada semana con sus propios bloques (bloquesPorSemana); el resto, un solo juego de bloques con weekItems */
  p.dias.forEach((d, i) => (p.meta && p.meta.mesoDisc === 'crossfit' && d && Array.isArray(d.bloquesPorSemana) && d.bloquesPorSemana.length ? d.bloquesPorSemana : [(d && d.bloques) || []]).forEach((lista, sem, todas) => (lista || []).forEach((b, j) => {
    if(b && b.tipo && b.tipo !== 'list') otros++;      /* bloques con campos propios: no pasan por los lectores de texto */
    if(!b || b.tipo !== 'list' || !Array.isArray(b.items) || !b.items.length) return;
    const de = `Plan ${nPlan} · día ${i + 1}${todas.length > 1 ? ' · semana ' + (sem + 1) : ''} · bloque ${j + 1}`, cf = p.meta && p.meta.mesoDisc === 'crossfit' ? { cfPizarra: true } : {}; originales.push({ ...bloque(b, x => String(x == null ? '' : x)), ...cf, de }); anon.push({ ...bloque(b, anonimo), ...cf, de });
  })));
}));
if(!anon.length) salir('El respaldo no tiene bloques de texto para comparar.');
const DIR = path.join(path.dirname(FP), 'coachjp-verificacion'); fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(path.join(DIR, 'respaldo-anonimo.json'), JSON.stringify({ que: 'Copia anónima de un respaldo de Coach JP: solo la estructura de los bloques', bloques: anon }, null, 1));
console.log(`Copia anónima lista: ${nPlan} planes, ${anon.length} bloques, ${notas} notas quitadas, ${tapados} renglones con un dato tapado.${otros ? ` ${otros} bloques con campos propios no entran: no se leen como texto.` : ''}`);

/* ---------- navegador: dos ventanas con la versión publicada y dos con la local ---------- */
async function cargarPlaywright(){
  try{ return await import('playwright'); }catch(e){}
  for(const sub of ['nutrition-system', 'tactical-canvas']){ try{ return createRequire(path.join(RAIZ, sub, 'package.json'))('playwright'); }catch(e){} }
  salir('No encontré el paquete «playwright». Instalalo con: npm i --no-save playwright; npx playwright install chromium');
}
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), da = (t, d) => { r.writeHead(200, { 'Content-Type': t, 'Cache-Control': 'no-store' }); r.end(d); };
  if(u === '/__publicada.html') return da(TIPOS['.html'], ANTES);
  const fp = path.join(RAIZ, u); if(!fp.startsWith(RAIZ)){ r.writeHead(403); return r.end(); }
  fs.readFile(fp, (e, d) => { if(e){ r.writeHead(404); return r.end(); } da(TIPOS[path.extname(fp).toLowerCase()] || 'application/octet-stream', d); });
});
/* corre DENTRO de la página: exporta con buildProgramConfig y lee con la app del alumno, el PDF y la planilla */
function leer({ bloques, exportar }){
  const w = JP_LISTO.win, a = JP_LISTO.alu, st = w.eval('S'), J = JSON.stringify, sal = { textos: [], intactos: true, ejs: [], ejsMal: 0 };
  const bl = bloques.map((b, i) => Object.assign({}, b, { id: 'ver' + i })); let out = bl.map(b => ({ title: b.titulo, items: b.items, weekItems: b.weekItems }));
  if(exportar){
    const f = { id: 'ath_ver', nombre: 'Prueba', apellido: 'Local', freq: 4, nivel: 'intermedio', genero: 'M', createdAt: Date.now() }, foto = J(bl);
    st.athletes.push(f); try{ const pl = w.newPlan(f); pl.dias[0].bloques = bl; st.plans[f.id] = pl; const cfg = w.buildProgramConfig(f), r = cfg.days[0].blocks;
      /* Fase 2: el lugar donde GUARDA cada ejercicio es el que viaja en `claves`, como al exportar de verdad por primera vez */
      if(w.jpCl && w.jpEjs.estado){ const l0 = w.jpEjs.estado(); w.jpEjs.estado(true); w.jpEjs.recordar(f.id, cfg); w.jpEjs.estado(l0); }
      out = bl.map((b, i) => r.find(x => x.id === b.id) || r[i] || out[i]); } finally { st.plans[f.id] = undefined; st.athletes.splice(st.athletes.indexOf(f), 1); }
    sal.intactos = J(bl) === foto;
    /* Fase 1: cuánto ocuparía `ejs` en cada bloque y si el Builder calcula las mismas posiciones que la app. No escribe en el respaldo */
    if(w.jpEjs && exportar === true) out.forEach((b, i) => { const s = w.jpEjs.semanas(b); if(!s) return; const e = w.jpEi.actualizar(null, b.id, s, { indice: w.jpEjs.indice(), nuevoId: w.jpEjs.nuevoId });
      e.b = 'b_1234567abcd'; sal.ejs.push([i, new TextEncoder().encode(',"ejs":' + J(e)).length, e.l.length]);
      Object.keys(s).forEach(k => { const ls = (+k ? b.weekItems[k] : b.items).filter(l => l != null && String(l).trim() !== ''); let en = a.parsearPizarraSB(ls, { titulo: b.title }); en = a.jpAgruparBisetPorTitulo(en, b.title, false);
        if(J(w.jpEi.posiciones(en).map(x => x.k)) !== J(s[k].map(x => x.k)) && !ls.some(l => /(?:rest|descanso|pausa)\s*:?\s*0/i.test(l))) sal.ejsMal++; }); });
  }
  const tr = e => (e.tramos ? e.tramos.map(t => t.sets + 'x' + t.reps + (t.carga ? ' ' + t.carga : '') + (t.etq ? ' (' + t.etq + ')' : '')).join(' + ') : (e.sets || 1) + 'x' + (e.reps || '?'));
  out.forEach((b, i) => {
    const sem = [['base', b.items]].concat(Object.entries(b.weekItems || {}).map(([k, v]) => ['S' + (+k + 1), v]));
    sem.forEach(([s, its]) => {
      if(!Array.isArray(its) || !its.length || its.some(x => typeof x !== 'string')) return;
      const t = { i, s, pos: {}, dosis: {}, pdf: '', plan: '' }, tit = b.title || bloques[i].titulo || '';
      try{
        const lib = a.jpFormatoBloque ? a.jpFormatoBloque(its.slice(), tit) : null;
        if(lib && lib.libre) t.libre = J(lib);
        else {
          let en = a.parsearPizarraSB(its.slice(), { titulo: tit }); if(a.jpAgruparBisetPorTitulo) en = a.jpAgruparBisetPorTitulo(en, tit, false);
          const donde = k => w.jpCl ? w.jpCl.pos(b.claves, s === 'base' ? 0 : +s.slice(1) - 1, k) : k, pon = (v, n, e) => { const k = donde(v); t.pos[k] = n; t.dosis[k] = tr(e) + (e.unilateral ? " · " + String(e.unilateral).toLowerCase() : "") + (e.restSeconds ? ' · descanso ' + e.restSeconds + ' s' : ''); };
          Array.from(en).forEach((e, k) => { if(e.tipo === 'simple') pon('e' + k, e.titulo, e); else if(e.tipo === 'hueco'){ if(t.pos['e' + k] == null) t.pos['e' + k] = '\u0000' + e.nombre; } else if(e.tipo === 'biserie') e.subs.forEach((x, j) => pon(x.idxOrig != null ? 'e' + x.idxOrig : 'b' + k + 's' + j, x.nombre, x)); });
          if(exportar === true){
            t.pdf = (w.JPFS.bloque(its.slice(), tit).ejercicios || []).map(e => e.nombre + ': ' + (e.dosis ? (e.dosis.series || '?') + ' × ' + (e.dosis.reps || '?') + (e.dosis.rest ? ' · descanso ' + e.dosis.rest + ' s' : '') : '')).join(' | ');
            t.af = w.jpAutoFormat.procesarTexto(its.join('\n'), tit).lineas.join('\n');
          }
        }
      }catch(e){ t.error = String(e && e.message || e); }
      sal.textos.push(t);
    });
  });
  return sal;
}
const pw = await cargarPlaywright(); await new Promise(r => srv.listen(0, '127.0.0.1', r));
const nav = await pw.chromium.launch({ headless: true }), ORIGEN = `http://127.0.0.1:${srv.address().port}`; let codigo = 0, bloqueadas = 0;
try{
  const abrir = async q => {
    const c = await nav.newContext({ serviceWorkers: 'block' }); await c.route(u => u.origin !== ORIGEN && /^(?:https?|wss?):$/.test(u.protocol), r => { bloqueadas++; return r.abort(); });
    const p = await c.newPage(); await p.goto(ORIGEN + '/tests/parsers/contrato/banco-de-prueba.html' + q); await p.waitForFunction(() => /LISTO|ERROR/.test(document.title), null, { timeout: 90000 });
    if(/ERROR/.test(await p.title())) throw new Error(await p.title()); return p;
  };
  const VER = { antes: await Promise.all([abrir('?app=/__publicada.html'), abrir('?app=/__publicada.html')]), ahora: await Promise.all([abrir(''), abrir('')]) };
  const medir = async (v, bloques, exportar) => {      /* de a tandas, repartidas en las dos ventanas */
    const tandas = []; for(let i = 0; i < bloques.length; i += 40) tandas.push([i, bloques.slice(i, i + 40)]);
    const out = { textos: [], intactos: true, ejs: [], ejsMal: 0 };
    await Promise.all(VER[v].map(async p => { let t; while((t = tandas.shift())){ const r = await p.evaluate(leer, { bloques: t[1], exportar }); r.textos.forEach(x => { x.i += t[0]; out.textos.push(x); }); out.intactos = out.intactos && r.intactos; r.ejs.forEach(x => out.ejs.push([x[0] + t[0], x[1], x[2]])); out.ejsMal += r.ejsMal; } }));
    out.mapa = new Map(out.textos.map(x => [x.i + '|' + x.s, x])); return out;
  };
  const norma = s => limpio(s).toLowerCase().replace(/^\s*[a-f]\d\s*[.):-]\s*/, '').replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(), RX_DOSIS = /^\s*(?:\d+\s*(?:x|×|series|sets?\s*(?:x|×))\s*\d|pausa\b|\d+\s*x\s*$)/i;
  /* qué pasa con cada lugar donde hoy se guardan cargas */
  function lugares(x, y){
    const r = { movidos: [], unidos: [], completados: [], traducidos: [] };
    for(const k in x.pos){ const a = x.pos[k], b = y.pos[k]; if(b && b[0] !== '\u0000' && norma(b) !== norma(a) && TRAD.get(a) && norma(TRAD.get(a)) === norma(b)){ r.traducidos.push([a, b]); continue; } if(b != null && (b === a || (b[0] !== '\u0000' && norma(b) === norma(a)))) continue; if(RX_DOSIS.test(a) && b && b[0] === '\u0000') r.unidos.push(k); else if(RX_DOSIS.test(a) && b && !RX_DOSIS.test(b)) r.completados.push(k); else r.movidos.push({ k, a, b: b || '(nada)' }); }
    for(const k in y.pos) if(!(k in x.pos) && y.pos[k][0] !== '\u0000') r.movidos.push({ k, a: '(nada)', b: y.pos[k] });
    return r;
  }
  const TRAD = new Map(), soloDosis = t => String(t).split(' | ').map(q => q.slice(q.lastIndexOf(': ') + 1)).join('|');
  console.log('Comparando la versión publicada (' + CONTRA + ') con la de esta carpeta…');
  const [a1, b1, a0, b0] = await Promise.all([medir('antes', anon, true), medir('ahora', anon, true), medir('antes', originales, 'lugares'), medir('ahora', originales, 'lugares')]);
  /* nombre de la biblioteca para cada nombre publicado, con la función del Builder (coincidencia exacta): es el mismo ejercicio con otro nombre */
  const nombres = [...new Set([a1, a0].flatMap(r => r.textos.flatMap(t => Object.values(t.pos))))];
  (await VER.ahora[0].evaluate(l => l.map(n => JP_LISTO.win.exLineaAEspanol(n)), nombres)).forEach((t, i) => { if(t !== nombres[i]) TRAD.set(nombres[i], t); }); const trad = new Set(); let nTrad = 0;
  const R = { textos: 0, iguales: 0, libres: 0, errores: 0, movidos: 0, movidosOriginal: 0, unidos: 0, completados: 0, alumno: 0, pdf: 0, pdfDosis: 0, formato: 0 }, cambios = new Map(), rev = [], af = new Map();
  for(const [k, y] of b1.mapa){
    const x = a1.mapa.get(k); R.textos++; if(!x || x.error || y.error){ R.errores++; rev.push(`${anon[y.i].de} (${y.s}): no se pudo leer en ${!x || x.error ? 'la versión publicada' : 'la versión local'}`); continue; }
    if(x.libre || y.libre){ if(x.libre === y.libre){ R.libres++; R.iguales++; } else { R.movidos++; rev.push(`${anon[y.i].de} (${y.s}): cambia la lectura de un formato abierto`); } continue; }
    const l = lugares(x, y); if(l.movidos.length){ R.movidos += l.movidos.length; l.movidos.forEach(m => rev.push(`${anon[y.i].de} (${y.s}) ${m.k}: ${m.a} → ${m.b}`)); }
    R.unidos += l.unidos.length; R.completados += l.completados.length; nTrad += l.traducidos.length; l.traducidos.forEach(q => trad.add(q.join(' → ')));
    const al = Object.keys(y.dosis).filter(q => x.dosis[q] !== y.dosis[q] || l.completados.includes(q)), pdf = x.pdf !== y.pdf; if(al.length) R.alumno++; if(pdf) R.pdf++; if(pdf && soloDosis(x.pdf) !== soloDosis(y.pdf)) R.pdfDosis++; if(x.af !== y.af) R.formato++;
    const b = anon[y.i], its = y.s === 'base' ? b.items : (b.weekItems[+y.s.slice(1) - 1] || b.items), txt = [].concat(its).join('\n');
    if(x.af !== y.af && !af.has(txt)) af.set(txt, { de: b.de, txt, x: x.af, y: y.af });
    if(!al.length && !pdf){ R.iguales++; continue; }
    if(!cambios.has(b.titulo + '\n' + txt)) cambios.set(b.titulo + '\n' + txt, { de: b.de + ' (' + y.s + ')', titulo: b.titulo, txt, n: 0, al: al.map(q => [y.pos[q], x.dosis[q] || '(no figuraba)', y.dosis[q]]), pdf: pdf ? [x.pdf, y.pdf] : null }); cambios.get(b.titulo + '\n' + txt).n++;
  }
  for(const [k, y] of b0.mapa){ const x = a0.mapa.get(k); if(x && !x.error && !y.error && !x.libre && !y.libre) R.movidosOriginal += lugares(x, y).movidos.length; else if(!x || x.error || y.error || x.libre !== y.libre) R.movidosOriginal++; }
  const intactos = b1.intactos && huella(fs.readFileSync(FP)) === huella(crudo), bien = !R.movidos && !R.movidosOriginal && !R.errores && !b1.ejsMal && intactos; codigo = bien ? 0 : 1;
  const filas = [['Textos leídos (bloque y semana)', R.textos], ['Se leen igual que hoy', R.iguales], ['Cambia lo que ve el alumno', R.alumno], ['Cambia lo que cuenta el PDF', R.pdf + (R.pdf ? ` (${R.pdfDosis} con otra dosis; el resto, solo el nombre)` : '')], ['Lugares de carga que cambian de ejercicio', R.movidos], ['Lo mismo, con el texto original', R.movidosOriginal], ['Mismo ejercicio, ahora con el nombre de la biblioteca', nTrad + (nTrad ? ' (' + trad.size + ' nombres)' : '')],
    ['Renglones de dosis que dejan de figurar como ejercicio', R.unidos], ['Ejercicios que recuperan su nombre', R.completados], ['Textos que el botón de auto-formato escribe distinto', R.formato], ['Errores de lectura', R.errores], ['Planes y archivo sin modificar', intactos ? 'sí' : 'NO']];
  if(b1.ejs.length){
    const por = {}; b1.ejs.forEach(([i, n]) => { const p = anon[i].de.split(' · ')[0]; por[p] = (por[p] || 0) + n; }); const v = Object.values(por).sort((x, y) => x - y), kb = n => (n / 1024).toFixed(1).replace('.', ',') + ' KB', tot = v.reduce((x, y) => x + y, 0);
    filas.push(['Peso de ejs si exportaras todos los planes', `${kb(tot)} (${(tot / crudo.length * 100).toFixed(1).replace('.', ',')} % del respaldo)`], ['Peso de ejs por plan: mediana y máximo', `${kb(v[v.length >> 1])} y ${kb(v[v.length - 1])}, en ${v.length} planes`], ['Ejercicios identificados / bloques', `${b1.ejs.reduce((x, y) => x + y[2], 0)} / ${b1.ejs.length}`], ['Posiciones que el Builder calcula distinto que la app', b1.ejsMal]);
    if(b1.ejsMal) rev.push('El Builder y la app no coinciden en la posición de ' + b1.ejsMal + ' textos');
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const titular = bien ? 'Ninguna carga cambia de lugar y los planes quedan intactos' : 'Hay algo para revisar antes de publicar';
  fs.writeFileSync(path.join(DIR, 'informe.html'), `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Verificación del respaldo</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:1000px;margin:32px auto;padding:0 16px;color:#16202e}h1{font-size:26px}h2{font-size:20px;margin-top:36px}table{border-collapse:collapse;width:100%;margin:8px 0}td,th{border-bottom:1px solid #d5dbe3;padding:8px;text-align:left;vertical-align:top}pre{background:#f3f5f8;padding:12px;white-space:pre-wrap;margin:8px 0;font:14px/1.5 ui-monospace,monospace}article{border-top:2px solid #16202e;margin-top:24px;padding-top:8px}</style><h1>${titular}</h1><p>Comparación entre la versión publicada (${esc(CONTRA)}) y la local, sobre una copia anónima de ${nPlan} planes.</p><table>${filas.map(f => `<tr><td>${f[0]}<td>${f[1]}`).join('')}</table>`
    + (rev.length ? `<h2>Para revisar</h2><ul>${rev.map(x => `<li>${esc(x)}`).join('')}</ul>` : '')
    + (trad.size ? `<h2>Nombres que pasan al de la biblioteca (${trad.size})</h2><ul>${[...trad].sort().map(x => `<li>${esc(x)}`).join('')}</ul>` : '')
    + `<h2>Dosis que cambian (${cambios.size} textos distintos)</h2>${cambios.size ? '' : '<p>Ninguna.</p>'}` + [...cambios.values()].map(c => `<article><b>${esc(c.titulo || 'Sin título')}</b> · ${esc(c.de)}${c.n > 1 ? ` y ${c.n - 1} más` : ''}<pre>${esc(c.txt)}</pre>${c.al.length ? `<table><tr><th>Ejercicio (app del alumno)<th>Publicada<th>Local</tr>${c.al.map(z => `<tr>${z.map(q => `<td>${esc(q)}`).join('')}`).join('')}</table>` : ''}${c.pdf ? `<table><tr><th>PDF publicado<th>PDF local</tr><tr><td>${esc(c.pdf[0])}<td>${esc(c.pdf[1])}</table>` : ''}</article>`).join('')
    + `<h2>Auto-formato: qué escribiría el botón (${af.size} textos distintos)</h2><p>Solo se aplica si apretás el botón. Ningún plan guardado cambia.</p>` + [...af.values()].map(c => `<article>${esc(c.de)}<table><tr><th>Texto<th>Publicada<th>Local</tr><tr>${[c.txt, c.x, c.y].map(q => `<td><pre>${esc(q)}</pre>`).join('')}</table></article>`).join(''));
  console.log(''); filas.forEach(f => console.log('  ' + f[0].padEnd(58) + f[1])); rev.slice(0, 15).forEach(x => console.log('  REVISAR  ' + x));
  console.log(`\n${bien ? 'OK' : 'REVISAR'} · ${titular}.\nInforme: ${path.join(DIR, 'informe.html')}\nConexiones a internet bloqueadas: ${bloqueadas}`);
}catch(e){ console.error(e && e.message || e); codigo = 1; }finally{ await nav.close(); srv.close(); }
process.exit(codigo);
