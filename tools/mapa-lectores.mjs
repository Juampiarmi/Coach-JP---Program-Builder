#!/usr/bin/env node
/* =========================================================
   Mapa de divergencias entre los lectores de dosis (contrato jp.v1, Fase 0).
   Uso:  node tools/mapa-lectores.mjs                        mide y muestra qué cambió contra la línea base
         node tools/mapa-lectores.mjs --fijar                además reescribe docs/contrato/mapa-lectores.md y tests/parsers/contrato/linea-base.js
         node tools/mapa-lectores.mjs --respaldo copia.json  mide los planes de un respaldo descargado del Builder: solo en esta máquina, imprime conteos, no guarda ni muestra textos ni nombres
   Abre los lectores reales en Chromium (tests/parsers/contrato/banco-de-prueba.html, Builder en ?jpSandbox=1). No escribe planes.
========================================================= */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), arg = process.argv.slice(2);
async function cargarPlaywright(){
  try{ return await import('playwright'); }catch(e){}
  for(const sub of ['nutrition-system', 'tactical-canvas']){ try{ return createRequire(path.join(RAIZ, sub, 'package.json'))('playwright'); }catch(e){} }
  console.error('No encontré el paquete «playwright». Instalalo con: npm i --no-save playwright && npx playwright install chromium'); process.exit(2);
}
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const fp = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if(!fp.startsWith(RAIZ)){ r.writeHead(403); return r.end(); }
  fs.readFile(fp, (e, d) => { if(e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(fp).toLowerCase()] || 'application/octet-stream' }); r.end(d); }); });
/* junta los bloques de un respaldo sin importar su forma: cualquier objeto { tipo: 'list', items: [...] } */
function bloquesDe(x, out = []){ if(Array.isArray(x)) x.forEach(y => bloquesDe(y, out)); else if(x && typeof x === 'object'){ if(x.tipo === 'list' && Array.isArray(x.items)) out.push({ tipo: 'list', titulo: x.titulo || '', category: x.category, modalidad: x.modalidad, sportsPizarra: x.sportsPizarra, items: x.items, weekItems: x.weekItems }); else Object.values(x).forEach(y => bloquesDe(y, out)); }
  else if(typeof x === 'string' && /^\s*[{[]/.test(x) && x.length > 40){ try{ bloquesDe(JSON.parse(x), out); }catch(e){} } return out; }
const lineasLote = (o, A, C) => Object.entries(o.tipos).filter(([k]) => !k.startsWith('formatosClasico')).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => { const [l, c, e] = k.split('|'); return { lector: A[l].nombre, campo: C[c], estado: e, n: v.n, ej: v.ej[0] || '' }; });

const pw = await cargarPlaywright(); await new Promise(r => srv.listen(0, '127.0.0.1', r));
const nav = await pw.chromium.launch({ headless: true }); let codigo = 0;
try{
  const abrir = async () => {
    const p = await (await nav.newContext({ serviceWorkers: 'block' })).newPage();
    await p.goto(`http://127.0.0.1:${srv.address().port}/tests/parsers/contrato/banco-de-prueba.html`);
    await p.waitForFunction(() => /LISTO|ERROR/.test(document.title), null, { timeout: 90000 });
    if(/ERROR/.test(await p.title())) throw new Error(await p.title());
    return p;
  };
  const pag = await abrir();
  /* la exportación cuesta unos 40 ms por bloque: se reparte en 4 ventanas. Los bloques con el mismo título van juntos, así los textos repetidos se cuentan una sola vez, igual que en una sola pasada */
  const loteEnPartes = async (bloques, conTexto) => {
    const partes = [[], [], [], []], donde = {};
    bloques.forEach(b => { const t = b.titulo || ''; if(!(t in donde)) donde[t] = partes.indexOf(partes.reduce((x, y) => y.length < x.length ? y : x)); partes[donde[t]].push(b); });
    const pags = [pag, ...await Promise.all([1, 2, 3].map(abrir))];
    const rs = await Promise.all(partes.map((p, i) => pags[i].evaluate(([b, t]) => JP_LECT.lote(JP_LISTO.win, JP_LISTO.alu, b, t), [p, conTexto])));
    return rs.reduce((o, r) => { for(const k in r) if(k !== 'tipos') o[k] += r[k]; for(const k in r.tipos){ const z = o.tipos[k] || (o.tipos[k] = { n: 0, ej: [] }); z.n += r.tipos[k].n; z.ej = z.ej.concat(r.tipos[k].ej).slice(0, 2); } return o; });
  };
  const meta = await pag.evaluate(() => ({ A: Object.fromEntries(Object.entries(JP_LECT.ADAP).map(([k, v]) => [k, { nombre: v.nombre, donde: v.donde, usa: v.usa, candidato: !!v.candidato }])), C: JP_LECT.CAMPOS, casos: JP_CORPUS.map(c => ({ id: c.id, familia: c.familia, items: c.items })) }));
  const ir = arg.indexOf('--respaldo');
  if(ir >= 0){
    const bl = bloquesDe(JSON.parse(fs.readFileSync(arg[ir + 1], 'utf8').replace(/^\uFEFF/, '')));
    const o = await loteEnPartes(bl, false);
    console.log(`Respaldo: ${o.bloques} bloques · ${o.textos} textos distintos · ${o.dosis} dosis · ${o.abiertos} formatos abiertos · ${o.sinDosis} sin dosis`);
    console.log(`Nombre solo en el título: ${o.soloTitulo} (la exportación no completa ${o.soloTituloMal}) · bloques donde alguna semana corre la posición de las cargas: ${o.mueve}`);
    console.table(lineasLote(o, meta.A, meta.C).map(({ ej, ...r }) => r));
  } else {
    const foto = await pag.evaluate(() => JP_LECT.foto(JP_LISTO.win, JP_LISTO.alu, JP_CORPUS));
    const fb = path.join(RAIZ, 'tests/parsers/contrato/linea-base.js');
    const base = fs.existsSync(fb) ? JSON.parse(fs.readFileSync(fb, 'utf8').replace(/^[\s\S]*?window\.JP_BASE = /, '').replace(/;\s*$/, '')) : { divergencias: {}, posiciones: {}, formato: {} };
    const dif = await pag.evaluate(([b, f]) => Object.fromEntries(Object.keys(f).map(k => [k, JP_LECT.diferencia(b[k] || {}, f[k])])), [base, foto]);
    for(const k in dif) for(const t in dif[k]) if(dif[k][t].length){ console.log(`${k} ${t}: ${dif[k][t].length}`); if(!arg.includes('--fijar')) dif[k][t].slice(0, 30).forEach(x => console.log('   ' + x)); }
    console.log(`${Object.keys(foto.divergencias).length} divergencias en ${meta.casos.length} casos.`);
    if(!arg.includes('--fijar')){ if(Object.values(dif).some(d => d.nuevas.length || d.cambiadas.length || d.resueltas.length)) codigo = 1; }
    else {
      const todo = await pag.evaluate(() => [].concat(...JP_CORPUS.map(c => JP_LECT.comparar(JP_LISTO.win, JP_LISTO.alu, c))));
      const lote = await loteEnPartes(await pag.evaluate(() => { const b = []; JP_LISTO.banco.forEach(t => (t.dias || []).forEach(d => (d.bloques || []).forEach(x => b.push(x)))); return JSON.parse(JSON.stringify(b)); }), true);
      fs.writeFileSync(fb, '/* Generado por tools/mapa-lectores.mjs --fijar. No editar a mano: es la foto de HOY de las divergencias conocidas, de la posición de las cargas y de lo que cambia el auto-formato. */\nwindow.JP_BASE = ' + JSON.stringify(foto, null, 1) + ';\n');
      fs.writeFileSync(path.join(RAIZ, 'docs/contrato/mapa-lectores.md'), documento(meta, todo, foto, lote));
      console.log('Escrito docs/contrato/mapa-lectores.md y tests/parsers/contrato/linea-base.js');
    }
  }
}catch(e){ console.error(e && e.message || e); codigo = 1; }finally{ await nav.close(); srv.close(); }
process.exit(codigo);

function documento({ A, C, casos }, todo, foto, lote){
  const L = Object.keys(A), orden = ['nulo', 'ejercicios', 'nombre', 'series', 'reps', 'u', 'esf', 'escala', 'pct', 'kg', 'tempo', 'rest', 'lado'], esc = s => String(s).replace(/\|/g, '\\|');
  const abiertos = new Set(todo.filter(d => d.lector === 'formatos' && d.estado !== 'nocubre').map(d => d.caso)), cla = todo.filter(d => !abiertos.has(d.caso));
  const celda = (l, c) => { const x = cla.filter(d => d.lector === l && d.campo === c), n = s => x.filter(d => d.estado === s).length; if(!x.length) return ''; const m = [[n('igual'), 'bien'], [n('texto'), 'como texto'], [n('distinto'), '**mal**'], [n('vacio'), '**pierde**'], [n('nocubre'), 'no lo lee']].filter(y => y[0]); return m.map(y => y[0] + ' ' + y[1]).join(', '); };
  const tabla = (cab, fil) => '| ' + cab.join(' | ') + ' |\n|' + cab.map(() => '---').join('|') + '|\n' + fil.map(f => '| ' + f.map(esc).join(' | ') + ' |').join('\n') + '\n';
  const uso = L.filter(l => l !== 'formatos' && l !== 'formatosClasico');
  const puntaje = l => { const x = cla.filter(d => d.lector === l && d.estado !== 'nocubre'), b = x.filter(d => d.estado === 'igual').length; return [b, x.length, x.length ? Math.round(b / x.length * 100) : 0]; };
  let o = '# Mapa de divergencias entre lectores\n\n_Generado por `node tools/mapa-lectores.mjs --fijar`. No editar a mano; la lectura de estos datos está en [README.md](README.md)._\n\n';
  o += `${casos.length} casos de referencia con el resultado anotado a mano: ${casos.length - abiertos.size} clásicos y ${abiertos.size} formatos abiertos. ${Object.keys(foto.divergencias).filter(k => !/\|formatosClasico\|/.test(k)).length} divergencias de los lectores en uso.\n\n`;
  o += '- **bien**: coincide con lo anotado. **como texto**: no lo interpreta, pero lo conserva y lo muestra. **mal**: lee otra cosa. **pierde**: lo deja vacío. **no lo lee**: ese lector no tiene ese campo.\n\n';
  o += '## Los lectores\n\n' + tabla(['Lector', 'Dónde', 'Quién lo usa', 'Acierto en bloques clásicos'], L.filter(l => l !== 'formatos').sort((a, b) => puntaje(b)[2] - puntaje(a)[2]).map(l => [A[l].nombre, '`' + A[l].donde + '`', A[l].usa, puntaje(l)[0] + ' de ' + puntaje(l)[1] + ' (' + puntaje(l)[2] + ' %)']));
  o += '\nEl acierto cuenta solo los campos que cada lector intenta leer: volumen y lectura del día miran pocos.\n\n';
  const fa = todo.filter(d => abiertos.has(d.caso)), faMal = fa.filter(d => d.estado !== 'igual' && d.estado !== 'nocubre' && !/^(?:volumen|dia|canon|banco)$/.test(d.lector));
  o += `## Formatos abiertos (EMOM, For Time, rondas, escalera, acumulado)\n\nPlanilla, PDF y app del alumno usan el mismo \`jpFormatoBloque\`: ${faMal.length ? faMal.length + ' divergencias' : 'ninguna divergencia'} en los ${abiertos.size} casos.\n\n`;
  o += '## Bloques clásicos, campo por campo\n\n' + tabla(['Campo', ...uso.map(l => A[l].nombre)], orden.filter(c => uso.some(l => celda(l, c))).map(c => [C[c], ...uso.map(l => celda(l, c))]));
  o += '\n## Caso por caso (lo que se lee mal o se pierde)\n\nLa escala va aparte: la app del alumno muestra como RIR lo que está escrito en RPE, en todos los casos con RPE.\n\n';
  const filas = cla.filter(d => /distinto|vacio/.test(d.estado) && d.campo !== 'escala' && d.lector !== 'formatosClasico');
  o += tabla(['Caso', 'Texto', 'Lector', 'Campo', 'Debería', 'Lee'], filas.map(d => [d.caso, casos.find(c => c.id === d.caso).items.join(' / ').slice(0, 110), A[d.lector].nombre, C[d.campo], d.esp, d.act || '(vacío)']));
  o += '\n## El auto-formato cambia la dosis\n\nSeries, reps, esfuerzo, %, kg, tempo, descanso y lado, leídos por la planilla antes y después de apretar el botón (solo los casos donde cambian):\n\n' + tabla(['Caso', 'Texto', 'Antes → después'], Object.keys(foto.formato).map(k => [k, casos.find(c => c.id === k).items.join(' / ').slice(0, 130), '`' + foto.formato[k].replace(/`/g, '') + '`']));
  o += `\n## El Banco de Rutinas\n\n${lote.bloques} bloques, ${lote.textos} textos distintos (base y semanas), ${lote.dosis} dosis. Acá no hay nada anotado a mano: la referencia es la planilla, así que un renglón dice «no coincide con la planilla», no quién tiene razón.\n\n${lote.soloTitulo} bloques traen el nombre del ejercicio solo en el título; la exportación lo completa en ${lote.soloTitulo - lote.soloTituloMal} y falla en ${lote.soloTituloMal}. Bloques donde una semana corre la posición de las cargas respecto de otra: ${lote.mueve}.\n\n`;
  o += tabla(['Lector', 'Campo', 'Estado', 'Veces', 'Ejemplo'], lineasLote(lote, A, C).map(x => [x.lector, x.campo, { distinto: 'mal', vacio: 'pierde', texto: 'como texto' }[x.estado], x.n, x.ej]));
  return o;
}
