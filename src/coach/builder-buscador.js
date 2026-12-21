/* =========================================================
   v48 · BUSCADOR CON AUTOCOMPLETADO EN EL EDITOR DEL BLOQUE (Builder, pensado para el celular)
   Sobre el texto de cada bloque de Sports aparece «Agregar ejercicio…»: busca en la biblioteca (nombre en español o en inglés y sus alias, sin tildes,
   por palabras), muestra hasta 8 resultados con su estado de video y, al elegir uno, lo agrega al texto del bloque en el formato de siempre
   («Nombre ES (Name EN)» + «3x10-12 | RIR 2»), antes de la línea de descanso y, si el bloque es un biset / triset, con la letra que sigue (A3.).
   v49 · CAMBIAR UN EJERCICIO: el botón «Cambiar» de cada fila de dosis (builder-mesa.js) pone este buscador en modo reemplazo: muestra primero las
   alternativas de la misma familia (las mismas del editor del Banco: PB.EST.alternativas, filtradas por género) y, al elegir, reemplaza SOLO la línea
   del nombre: se mantienen la letra (A2.), las series, reps, RPE / RIR, tempo, descanso y tips. Si el título del bloque nombraba al ejercicio, lo acompaña.
   El video se vincula solo por el nombre (como cualquier ejercicio de la biblioteca). Escribe por el mismo camino que el teclado (evento input
   del textarea → guardado de siempre) y deja el cambio en «Deshacer». API: window.JPQ = { buscar, insertar, reemplazarTexto, alternativas, cambiar, salir }.
========================================================= */
(function(){
  'use strict';
  if(window.JPQ) return;
  var D = document;
  function S_(){ try{ return window.eval('S'); }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nrm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function aviso(t, k){ try{ if(typeof window.toast === 'function') window.toast(t, k); }catch(e){} }
  function tieneVideo(e){ return !!(e && (e.videoId || e.video)); }
  /* resultados ordenados: el nombre empieza con lo escrito > alguna palabra empieza > contiene todas las palabras; con video primero ante el empate */
  function buscar(q, lista, max){
    var t = nrm(q); if(t.length < 2) return [];
    var ws = t.split(' '), out = [];
    (lista || []).forEach(function(e){
      if(!e || !e.es) return;
      var es = nrm(e.es), en = nrm(e.en), todo = es + ' ' + en + ' ' + nrm((e.aliases || []).join(' '));
      if(!ws.every(function(w){ return todo.indexOf(w) >= 0; })) return;
      var p = es.indexOf(t) === 0 || en.indexOf(t) === 0 ? 0 : ((' ' + todo).indexOf(' ' + ws[0]) >= 0 ? 1 : 2);
      out.push({ e: e, p: p, v: tieneVideo(e) ? 0 : 1 });
    });
    out.sort(function(a, b){ return (a.p - b.p) || (a.v - b.v) || String(a.e.es).length - String(b.e.es).length || String(a.e.es).localeCompare(String(b.e.es)); });
    return out.slice(0, max || 8).map(function(x){ return x.e; });
  }
  function nombreDe(e){ return e.en && nrm(e.en) !== nrm(e.es) ? e.es + ' (' + e.en + ')' : e.es; }
  /* inserta el ejercicio en el texto: antes de la línea de descanso; con letra si el bloque ya usa A1. / B2. ... */
  function insertar(ta, e, dosis){
    var ls = String(ta.value || '').split('\n'), resto = -1;
    ls.forEach(function(l, i){ if(/^\s*(?:rest|descanso|pausa)\b/i.test(l)) resto = i; });
    var cods = ls.map(function(l){ var m = /^\s*([A-F])(\d{1,2})[.)]\s/i.exec(l); return m ? { L: m[1].toUpperCase(), n: +m[2] } : null; }).filter(Boolean);
    var pre = '';
    if(cods.length){ var u = cods[cods.length - 1]; pre = u.L + (u.n + 1) + '. '; }
    var nuevas = [pre + nombreDe(e), dosis || '3x10-12 | RIR 2'];
    if(resto >= 0) Array.prototype.splice.apply(ls, [resto, 0].concat(nuevas));
    else { if(ls.length && !String(ls[ls.length - 1]).trim()) ls.pop(); ls = ls.concat(nuevas); }
    ta.value = ls.join('\n').replace(/^\n+/, '');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    return ta.value;
  }

  /* ---------- v49 · reemplazo (parte pura) ---------- */
  var RX_PRE = /^\s*([A-F]?\d{1,2}[.)])\s+/i;
  /* «A2. Curl femoral acostado (Lying Leg Curl)» → { cod: 'A2.', es: 'Curl femoral acostado', en: 'Lying Leg Curl' } */
  function partesLinea(l){
    var t = String(l || '').trim(), m = RX_PRE.exec(t), cod = m ? m[1].toUpperCase() : '';
    if(m) t = t.slice(m[0].length);
    var p = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(t);
    return { cod: cod, es: (p ? p[1] : t).trim(), en: p ? p[2].trim() : '' };
  }
  /* el ejercicio de la biblioteca con ese nombre: primero por nombre en español, después en inglés y recién al final por alias (un alias puede ser el nombre
     de OTRO ejercicio: «Puente de glúteo con barra» es alias del hip thrust) */
  function enLibreria(nombre, lista){
    var n = nrm(nombre); if(!n) return null;
    var L = (lista || []).filter(function(e){ return e && e.es; });
    return L.filter(function(e){ return nrm(e.es) === n; })[0] || L.filter(function(e){ return nrm(e.en) === n; })[0] ||
      L.filter(function(e){ return (e.aliases || []).some(function(a){ return nrm(a) === n; }); })[0] || null;
  }
  /* reemplaza la línea «ni» por el ejercicio nuevo conservando su letra; si se pasa la línea esperada y ya no está en «ni», la busca (el texto cambió en el medio); null = no está */
  function reemplazarTexto(texto, ni, e, esperada){
    var ls = String(texto == null ? '' : texto).split('\n');
    if(esperada != null && ls[ni] !== esperada) ni = ls.indexOf(esperada);
    if(!(ni >= 0 && ni < ls.length) || !e || !e.es) return null;
    var cod = partesLinea(ls[ni]).cod;
    ls[ni] = (cod ? cod + ' ' : '') + nombreDe(e);
    return ls.join('\n');
  }
  /* nombre escrito a mano que no está tal cual en la biblioteca («Aperturas con mancuernas en banco plano»): el más parecido, que comparta la primera
     palabra y al menos 2 palabras con contenido; ante el empate, el más corto */
  var VACIAS = { con: 1, en: 1, de: 1, del: 1, la: 1, el: 1, los: 1, las: 1, a: 1, al: 1, y: 1, para: 1, sin: 1, por: 1 };
  function palabras(s){ return nrm(s).split(' ').filter(function(w){ return w.length > 1 && !VACIAS[w]; }); }
  function comunes(a, b){ return a.filter(function(w){ return b.indexOf(w) >= 0; }).length; }
  function parecido(nombre, lista){
    var ws = palabras(nombre), mejor = null, pm = 1; if(ws.length < 2) return null;
    (lista || []).forEach(function(e){
      if(!e || !e.es) return; var we = palabras(e.es); if(we.indexOf(ws[0]) < 0) return;
      var c = comunes(ws, we);
      if(c > pm || (c === pm && mejor && String(e.es).length < String(mejor.es).length)){ if(c >= 2){ mejor = e; pm = c; } }
    });
    return mejor;
  }
  /* v57 · AJUSTES DEL COACH (clave aprobada: S.altAjustes, solo existe si el coach ajusta algo):
       S.altAjustes = { v: 1, porEjercicio: { 'nombre normalizado': { ocultar: [...], agregar: [...], ts } }, nunca: [...] }
     agregar = equivalentes fijados arriba (en ese orden); ocultar = no se ofrecen para ese ejercicio; nunca = no se ofrecen para ningún ejercicio. */
  /* casi el mismo ejercicio: uno tiene las mismas palabras de contenido que el otro (3 o más) y una sola palabra de más que no cambia la variante
     («Remo apoyado en banco inclinado» / «Remo Pecho Apoyado en banco inclinado»). Equipo, ángulo, agarre, unilateral, pausa o postura sí son otra variante. */
  var VARIANTE = { multipower: 1, smith: 1, mancuerna: 1, mancuernas: 1, barra: 1, polea: 1, poleas: 1, maquina: 1, cable: 1, banda: 1, bandas: 1, kettlebell: 1, landmine: 1, inclinado: 1, inclinada: 1, declinado: 1, declinada: 1, sentado: 1, sentada: 1, pie: 1, unilateral: 1, alterno: 1, alternado: 1, deficit: 1, pausa: 1, agarre: 1, ancho: 1, cerrado: 1, estrecho: 1, neutro: 1, supinado: 1, prono: 1, una: 1, dos: 1, pierna: 1, brazo: 1, mano: 1, acostado: 1, tumbado: 1 };
  function casiIgual(a, b){
    var A = palabras(a), B = palabras(b); if(A.length > B.length){ var t = A; A = B; B = t; }
    if(A.length < 3 || B.length !== A.length + 1 || !A.every(function(w){ return B.indexOf(w) >= 0; })) return false;
    var extra = B.filter(function(w){ return A.indexOf(w) < 0; })[0];
    return !!extra && !VARIANTE[extra];
  }
  /* v85 · ¿el ejercicio se hace de a un lado? La regla del motor de plantillas más las variantes que se nombran de otra forma (en español o en inglés) */
  var RX_UNI = /\b(?:single|one) ?(?:arm|leg|hand)\b|\b(?:un|una|1) (?:solo |sola )?(?:brazo|pierna|mano)\b|alternad|alternat|alterna\b|\blunge|estocada|step ?(?:up|down)|subida al (?:cajon|banco)|half kneeling|semi ?arrodillad|\bclam|almeja|kickback|patada|\brotacion|\brotation|rotacional|suitcase|maleta|\b90 90\b|gorila|gorilla|meadow|kroc|renegad|lat sweep|lateral inclinada polea|leaning|lateral tras la espalda|cross body|lateral bound|salto lateral|cossack|cosaca|curtsy|skater|paloma|pigeon|extension de cadera en polea|(?:remo|snatch|clean|arranque|cargada|curl) (?:con )?mancuerna$|(?:unilateral|lateral) en polea|split\b/;
  /* v90 · 1 de a un lado, 2 alternado, 0 los dos a la vez: lo elegido en la ficha > la tabla aprobada (ejercicios-lado.js) > la regla por nombre */
  function ladoPorNombre(){
    var ns = Array.prototype.filter.call(arguments, Boolean), T = window.jpLado, M = window.__jpPB, i, v;
    for(i = 0; T && i < ns.length; i++){ v = T.tabla(ns[i]); if(v != null) return v; }
    return !ns.some(function(x){ return RX_UNI.test(nrm(x)) || !!(M && M.esUnilateral && M.esUnilateral(x)); }) ? 0 : ns.some(function(x){ return /\balterna|\balternat/.test(nrm(x)); }) ? 2 : 1;
  }
  function lado(nombre){
    var p = partesLinea(nombre), ex = enLibreria(p.es, lista_());
    return ex && window.jpLado && window.jpLado.valido(ex.lado) ? ex.lado : ladoPorNombre(p.es, ex && ex.es, ex && ex.en, p.en);
  }
  function esUnilateral(nombre){ return lado(nombre) > 0; }
  /* el mismo ejercicio escrito de otra forma (una tilde, una palabra vacía, su nombre en inglés): no es un cambio */
  function mismoEj(a, b){
    var x = partesLinea(a).es, y = partesLinea(b).es, L = lista_(), ex = enLibreria(x, L);
    return nrm(x) === nrm(y) || claveContenido(x) === claveContenido(y) || casiIgual(x, y) || (!!ex && ex === enLibreria(y, L));
  }
  function claveContenido(s){ return palabras(s).slice().sort().join(' '); }      /* «Press de banca agarre cerrado» = «Press banca con agarre cerrado» */
  function ajustesTodo(){ var S = S_(); return (S && S.altAjustes && typeof S.altAjustes === 'object') ? S.altAjustes : null; }
  function baseDe(nombre, lista){ var ex = enLibreria(nombre, lista), lib = ex || parecido(nombre, lista); return { exacto: ex, lib: lib, es: lib ? lib.es : nombre }; }
  /* el ejercicio del ajuste: el de la biblioteca si coincide (nombre, inglés o alias); si no, el nombre tal como lo escribió el coach */
  function claveEj(nombre, lista){ var ex = enLibreria(nombre, lista || lista_()); return nrm(ex ? ex.es : nombre); }
  function ajusteDe(nombre, lista){
    var A = ajustesTodo(); if(!A || !A.porEjercicio) return null;
    var b = baseDe(nombre, lista || lista_());
    return A.porEjercicio[claveEj(nombre, lista)] || null;
  }
  /* v71 · REEMPLAZOS POR ALUMNO (aprobado por el coach, dentro de la misma clave S.altAjustes; solo existe si se ajustó algo para ese alumno):
       S.altAjustes.porAlumno = { 'id del alumno': { 'nombre normalizado': { ocultar: [...], agregar: [...], ts } } }
     Guarda solo lo que el coach cambió (no copia listas): agregar = los que eligió para ese alumno, en ese orden, arriba de todo; ocultar = los que quitó.
     Se suman a los ajustes generales de v57 (porEjercicio / nunca), que siguen valiendo para todos. */
  function ajusteAlumnoDe(nombre, athId, lista){
    var A = ajustesTodo(); if(!A || !athId || !A.porAlumno || !A.porAlumno[athId]) return null;
    return A.porAlumno[athId][claveEj(nombre, lista)] || null;
  }
  function ajustar(nombre, fn, claveFija, athId){
    var S = S_(); if(!S) return null;
    var A = (S.altAjustes && typeof S.altAjustes === 'object') ? S.altAjustes : { v: 1, porEjercicio: {}, nunca: [] };
    A.v = 1; A.porEjercicio = A.porEjercicio || {}; A.nunca = Array.isArray(A.nunca) ? A.nunca : [];
    var k = claveFija || claveEj(nombre), mapa = A.porEjercicio;
    if(athId){ A.porAlumno = (A.porAlumno && typeof A.porAlumno === 'object') ? A.porAlumno : {}; mapa = A.porAlumno[athId] = A.porAlumno[athId] || {}; }
    var aj = mapa[k] || { ocultar: [], agregar: [] };
    aj.ocultar = aj.ocultar || []; aj.agregar = aj.agregar || [];
    fn(aj, A);
    var quita = function(arr){ var vis = {}; return arr.filter(function(x){ var c = claveContenido(x); if(!x || vis[c]) return false; vis[c] = 1; return true; }); };
    aj.ocultar = quita(aj.ocultar); aj.agregar = quita(aj.agregar); A.nunca = quita(A.nunca); aj.ts = Date.now();
    if(aj.ocultar.length || aj.agregar.length) mapa[k] = aj; else delete mapa[k];
    if(A.porAlumno){ Object.keys(A.porAlumno).forEach(function(id){ if(!A.porAlumno[id] || !Object.keys(A.porAlumno[id]).length) delete A.porAlumno[id]; }); if(!Object.keys(A.porAlumno).length) delete A.porAlumno; }
    if(Object.keys(A.porEjercicio).length || A.nunca.length || A.porAlumno) S.altAjustes = A; else delete S.altAjustes;
    try{ if(typeof window.save === 'function') window.save(); }catch(e){}
    return S.altAjustes || null;
  }
  /* alternativas para cambiar un ejercicio: su familia de swaps del Banco (filtrada por género) y, si quedan pocas, los de la biblioteca del mismo grupo y
     patrón. v57: sin repetidos (mismo nombre normalizado, mismas palabras de contenido o el mismo ejercicio de la biblioteca), ordenadas por equivalencia
     biomecánica (mismo patrón de movimiento, nombre más parecido, con video) y con los ajustes del coach (fijados primero, ocultos fuera). */
  /* v90 · LESIONES Y PROHIBIDOS DEL ALUMNO en lo que su app le ofrece. null si su ficha no tiene nada que cuidar; si tiene: f(ejercicio) →
       { prohibido: 'texto de la ficha' | '', zonas: zonas lesionadas que carga, nuevas: las que el ejercicio indicado no cargaba ya, fuera: no se ofrece } */
  function cuidado(ath, nombre, lista){
    if(!ath || typeof zonasDeTag !== 'function' || typeof matchNombre !== 'function') return null;
    var pro = (ath.prohibidos || []).filter(function(x){ return String(x || '').trim(); }), les = {};
    (ath.tags || []).forEach(function(t){ zonasDeTag(t).forEach(function(z){ les[z] = 1; }); });
    if(!pro.length && !Object.keys(les).length) return null;
    var lib = baseDe(nombre, lista).lib, propias = (lib && lib.riesgo) || [];
    return function(x){
      var e = (x && x.riesgo) ? x : (enLibreria(x && x.es, lista) || x || {}), zs = (e.riesgo || []).filter(function(z){ return les[z]; });
      var p = pro.filter(function(t){ return matchNombre(t, e.es) || matchNombre(t, e.en); })[0] || '', nv = zs.filter(function(z){ return propias.indexOf(z) < 0; });
      return { prohibido: p, zonas: zs, nuevas: nv, fuera: !!p || nv.length > 0 };
    };
  }
  function alternativas(nombre, lista, genero, athId, cuida){
    var PB = window.__jpPB, b = baseDe(nombre, lista), exacto = b.exacto, lib = b.lib, base = b.es;
    var fem = String(genero || '').toLowerCase() === 'f', noFem = (PB && PB.ELITE && PB.ELITE.NO_FEM) || [];
    var A = ajustesTodo(), aj0 = ajusteDe(nombre, lista) || { ocultar: [], agregar: [] }, al = (athId && ajusteAlumnoDe(nombre, athId, lista)) || { ocultar: [], agregar: [] };
    /* v71: lo elegido para el alumno va primero; lo quitado para él sale aunque el ajuste general lo fije */
    var fueraAl = {}; (al.ocultar || []).forEach(function(x){ fueraAl[claveContenido(x)] = 1; });
    var aj = { ocultar: (aj0.ocultar || []).concat(al.ocultar || []), agregar: (al.agregar || []).concat((aj0.agregar || []).filter(function(x){ return !fueraAl[claveContenido(x)]; })) };
    var fuera = {}; (aj.ocultar || []).concat((A && A.nunca) || []).forEach(function(x){ fuera[claveContenido(x)] = 1; });
    (al.agregar || []).forEach(function(x){ if(!fueraAl[claveContenido(x)]) delete fuera[claveContenido(x)]; });      /* elegido para el alumno: gana sobre «ocultar» / «nunca» generales */
    var vistos = {}, out = [], wb = palabras(base), patron = lib && lib.patron;
    var marcar = function(x){ vistos[nrm(x.es)] = 1; vistos['c:' + claveContenido(x.es)] = 1; if(x.id) vistos['id:' + x.id] = 1; };
    var visto = function(x){ return !x || !x.es || vistos[nrm(x.es)] || vistos['c:' + claveContenido(x.es)] || (x.id && vistos['id:' + x.id]) || fuera[claveContenido(x.es)]; };
    marcar({ es: nombre }); if(exacto) marcar({ es: base, id: exacto.id });      /* un nombre escrito a mano NO marca su versión de la biblioteca: esa va primera */
    /* 1 · fijados por el coach, en su orden */
    var fijados = [];
    var suyos = {}; (al.agregar || []).forEach(function(n){ suyos[claveContenido(n)] = 1; });
    /* lo que el coach eligió para ESTE alumno se respeta aunque cargue la zona; un prohibido de su ficha no sale nunca */
    (aj.agregar || []).forEach(function(n){ var x = enLibreria(n, lista) || { es: n, en: '' }, c = cuida && cuida(x); if(visto(x) || (c && (c.prohibido || (c.fuera && !suyos[claveContenido(n)])))) return; marcar(x); fijados.push(x); });
    /* 2 · candidatos: la versión de la biblioteca de un nombre escrito a mano, su familia del Banco y, si quedan pocos, el mismo grupo y patrón */
    var cand = [], apto = function(x){ return !cuida || !cuida(x).fuera; };
    if(lib && !exacto && apto(lib)){ cand.push({ x: lib, o: -1 }); }
    var E = PB && PB.ELITE, conoce = !!(E && ((E.CAT && E.CAT[base]) || (E.FAM || []).some(function(fm){ return fm.indexOf(base) >= 0; })));
    var nombres = []; try{ if(conoce && PB.EST && typeof PB.EST.alternativas === 'function') nombres = PB.EST.alternativas(base, genero) || []; }catch(e){}
    nombres.forEach(function(n, i){ var x = enLibreria(n, lista) || { es: n, en: '' }; if(apto(x)) cand.push({ x: x, o: i }); });
    if(cand.length < 6 && lib && lib.grupo) (lista || []).forEach(function(e, i){
      if(!e || !e.es || e.grupo !== lib.grupo || e.patron !== lib.patron) return;
      if((fem && noFem.indexOf(e.es) >= 0) || !apto(e)) return;
      cand.push({ x: e, o: 1000 + i });
    });
    var puntaje = function(c){ var x = c.x, we = palabras(x.es); return { pat: (patron && x.patron) ? (x.patron === patron ? 0 : 2) : 1, com: comunes(wb, we) + (wb.length && we.indexOf(wb[0]) >= 0 ? 0.5 : 0), vid: tieneVideo(x) ? 0 : 1 }; };
    cand.forEach(function(c){ c.p = puntaje(c); c.z = cuida && cuida(c.x).zonas.length ? 1 : 0; });
    cand.sort(function(a, b2){ return (a.o < 0 ? -1 : 0) - (b2.o < 0 ? -1 : 0) || (a.p.pat - b2.p.pat) || (a.z - b2.z) || (b2.p.com - a.p.com) || (a.p.vid - b2.p.vid) || (a.o - b2.o); });
    var elegidos = [exacto ? base : nombre].concat(fijados.map(function(x){ return x.es; }));
    cand.forEach(function(c){ if(out.length + fijados.length >= 8 || visto(c.x) || elegidos.some(function(n){ return casiIgual(n, c.x.es); })) return; marcar(c.x); out.push(c.x); elegidos.push(c.x.es); });
    return fijados.concat(out).slice(0, 8);
  }
  /* v51 · «máquina ocupada» en la app del alumno: para cada ejercicio de los bloques de trabajo del plan (todas las semanas), hasta 4 alternativas de su
     familia, filtradas por género y por lo que tiene la sede del alumno (CoachGestion.sedeOk). Viaja compilado en PROGRAM_CONFIG.alternativas; no se guarda en el plan. */
  /* v71 · lo que ese alumno ve en «Cambiar» de su app para un ejercicio: hasta 4, en orden; los que el coach eligió para él no se filtran por la sede
     (los eligió a propósito); el resto, solo si su sede tiene el equipo. v90: sin los prohibidos de su ficha ni los que cargan una zona lesionada que el
     ejercicio indicado no cargaba; si ya la cargaba, van después de los que no. Es la misma lista que viaja compilada (alternativasPlan) y la que muestra el editor. */
  function alternativasAlumno(nombre, ath, lista){
    lista = lista || lista_();
    var gen = (ath && ath.genero) || '', id = ath && ath.id, al = id ? ajusteAlumnoDe(nombre, id, lista) : null, elegidos = {};
    ((al && al.agregar) || []).forEach(function(x){ elegidos[claveContenido(x)] = 1; });
    var G = window.CoachGestion, enSede = function(x){ try{ return !(G && typeof G.sedeOk === 'function' && x.equipo) || G.sedeOk(ath, x); }catch(e){ return true; } };
    return alternativas(nombre, lista, gen, id, cuidado(ath, nombre, lista)).filter(function(x){ return elegidos[claveContenido(x.es)] || enSede(x); }).slice(0, 4).map(function(x){ return { es: x.es, en: x.en || '', v: x.videoId || '' }; });
  }
  function alternativasPlan(plan, ath){
    var lista = lista_(), V = window.JPVol, out = {}, n = 0;
    if(!V || !lista.length || !plan) return out;
    var bloques = [];
    (plan.dias || []).forEach(function(d){
      if(!d) return;
      (d.bloques || []).forEach(function(b){ bloques.push(b); });
      (Array.isArray(d.bloquesPorSemana) ? d.bloquesPorSemana : []).forEach(function(arr){ (arr || []).forEach(function(b){ bloques.push(b); }); });
    });
    bloques.forEach(function(b){
      if(!V.esTrabajo(b)) return;
      V.ejerciciosDeBloque(b).forEach(function(e){
        var k = e.nombre; if(!k || out[k] || n >= 80) return;
        var alts = alternativasAlumno(k, ath, lista);
        if(alts.length){ out[k] = alts; n++; }
      });
    });
    return out;
  }

  /* ---------- UI ---------- */
  var PH = 'Agregar ejercicio… (nombre en español o inglés)', PH_CAMBIO = 'Buscá el reemplazo o elegí una alternativa';
  function cajaHtml(){
    return '<div class="jpq" data-jpq="1"><div class="jpq-in"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>' +
      '<input type="search" class="jpq-q" placeholder="' + PH + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Buscar un ejercicio para agregar al bloque" aria-autocomplete="list"></div>' +
      '<div class="jpq-l" role="listbox" hidden></div></div>';
  }
  function montar(){
    Array.prototype.forEach.call(D.querySelectorAll('#dayPanel .block-body > textarea[data-bf="items"]'), function(ta){
      var body = ta.parentNode; if(!body || body.querySelector(':scope > .jpq')) return;
      var w = D.createElement('div'); w.innerHTML = cajaHtml(); var caja = w.firstChild;
      body.insertBefore(caja, ta);
    });
  }
  function pintarLista(caja, res, sel, cab){
    var l = caja.querySelector('.jpq-l'), q = caja.querySelector('.jpq-q').value.trim(), md = MODO.get(caja);
    if(!res.length){
      l.innerHTML = q.length >= 2 ? '<div class="jpq-vacio">Sin coincidencias en la biblioteca</div>' : (md ? '<div class="jpq-vacio">Escribí el nombre del reemplazo</div>' : '');
      l.hidden = !(q.length >= 2 || md); return;
    }
    var aj = md ? ajusteDe(md.nombre) : null, fij = {}; ((aj && aj.agregar) || []).forEach(function(n){ fij[claveContenido(n)] = 1; });
    l.innerHTML = (cab ? '<div class="jpq-cab">' + esc(cab) + (aj ? '<button type="button" class="jpq-rest" data-jpq="restablecer" title="Quitar los ajustes de este ejercicio">Restablecer</button>' : '') + '</div>' : '') + res.map(function(e, i){
      var vid = tieneVideo(e);
      var o = '<button type="button" class="jpq-o' + (i === sel ? ' sel' : '') + '" role="option" aria-selected="' + (i === sel) + '" data-jpqi="' + i + '"><span class="jpq-t"><b>' + esc(e.es) + '</b>' + (e.en && nrm(e.en) !== nrm(e.es) ? '<small>' + esc(e.en) + '</small>' : '') + '</span>' +
        '<em class="' + (vid ? 'v' : 'nv') + '">' + (vid ? 'VIDEO' : 'SIN VIDEO') + '</em></button>';
      if(!md) return o;
      /* v57 · ajustar los reemplazos de este ejercicio sin salir de CAMBIAR */
      var f = !!fij[claveContenido(e.es)];
      return '<div class="jpq-orow">' + o + '<span class="jpq-acts">' +
        '<button type="button" class="jpq-aj' + (f ? ' on' : '') + '" data-jpqaj="fijar" data-jpqi="' + i + '" aria-pressed="' + f + '" title="' + (f ? 'Quitar de los fijados' : 'Fijar arriba como equivalente de ' + esc(md.nombre)) + '" aria-label="' + (f ? 'Quitar de los fijados: ' : 'Fijar arriba: ') + esc(e.es) + '">' + SVG_FIJAR + '</button>' +
        '<button type="button" class="jpq-aj" data-jpqaj="ocultar" data-jpqi="' + i + '" title="No ofrecer como reemplazo de ' + esc(md.nombre) + '" aria-label="Ocultar: ' + esc(e.es) + '">' + SVG_OCULTAR + '</button></span></div>';
    }).join('');
    l.hidden = false;
  }
  var ESTADO = new WeakMap(), MODO = new WeakMap();
  var SVG_FIJAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17v5M8 3h8l-1 7 3 3H6l3-3z"/></svg>';
  var SVG_OCULTAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.7M6.1 6.1C3.5 7.9 2 12 2 12s4 6 10 6a9.6 9.6 0 0 0 4.2-.9M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  /* v57 · Fijar / Ocultar / Restablecer desde la lista de CAMBIAR: guarda en S.altAjustes y vuelve a pedir las alternativas */
  function ajustarDesdeLista(caja, accion, i){
    var md = MODO.get(caja), st = ESTADO.get(caja); if(!md) return;
    var x = st && st.res[i], c = x ? claveContenido(x.es) : '', msg = '';
    if(accion === 'restablecer'){ ajustar(md.nombre, function(aj){ aj.ocultar = []; aj.agregar = []; }); msg = 'Reemplazos de ' + md.nombre + ' como vienen'; }
    else if(!x) return;
    else if(accion === 'fijar') ajustar(md.nombre, function(aj){
      var ya = aj.agregar.some(function(n){ return claveContenido(n) === c; });
      if(ya){ aj.agregar = aj.agregar.filter(function(n){ return claveContenido(n) !== c; }); msg = x.es + ' ya no va fijado'; }
      else { aj.agregar.push(x.es); aj.ocultar = aj.ocultar.filter(function(n){ return claveContenido(n) !== c; }); msg = x.es + ' fijado arriba para ' + md.nombre; }
    });
    else if(accion === 'ocultar'){ ajustar(md.nombre, function(aj){ aj.ocultar.push(x.es); aj.agregar = aj.agregar.filter(function(n){ return claveContenido(n) !== c; }); }); msg = x.es + ' ya no se ofrece para ' + md.nombre + ' (se puede volver en «Reemplazos personalizados»)'; }
    md.alts = alternativas(md.nombre, lista_(), generoActivo());
    refrescar(caja); if(msg) aviso(msg);
  }
  function lista_(){ var S = S_(); return (S && S.exercises) || []; }
  function resultados(caja, texto){
    var md = MODO.get(caja);
    if(md && nrm(texto).length < 2) return { res: md.alts, cab: md.alts.length ? 'Alternativas de la misma familia' : '' };
    var res = buscar(texto, lista_(), 9);
    if(md) res = res.filter(function(e){ return nrm(e.es) !== nrm(md.nombre); });
    return { res: res.slice(0, 8), cab: md && res.length ? 'Resultados de la biblioteca' : '' };
  }
  function refrescar(caja){
    var q = caja.querySelector('.jpq-q'), r = resultados(caja, q.value);
    ESTADO.set(caja, { res: r.res, sel: r.res.length ? 0 : -1 }); pintarLista(caja, r.res, r.res.length ? 0 : -1, r.cab);
  }
  D.addEventListener('input', function(ev){
    var q = ev.target; if(!q || !q.classList || !q.classList.contains('jpq-q')) return;
    refrescar(q.closest('.jpq'));
  });
  function generoActivo(){ var S = S_(); try{ var a = S && (S.athletes || []).filter(function(x){ return x.id === S.activeId; })[0]; return (a && a.genero) || ''; }catch(e){ return ''; } }
  /* entra al modo reemplazo del bloque para la línea «ni» de su texto */
  function cambiar(ta, ni){
    var body = ta && ta.parentNode, caja = body && body.querySelector(':scope > .jpq');
    if(!caja){ montar(); caja = body && body.querySelector(':scope > .jpq'); }
    var linea = String(ta && ta.value || '').split('\n')[ni];
    if(!caja || linea == null || !partesLinea(linea).es) return false;
    Array.prototype.forEach.call(D.querySelectorAll('.jpq.jpq-cambiando'), function(c){ if(c !== caja) salir(c); });
    var nm = partesLinea(linea), alts = alternativas(nm.es, lista_(), generoActivo());
    MODO.set(caja, { ni: ni, linea: linea, nombre: nm.es, cod: nm.cod, alts: alts });
    caja.classList.add('jpq-cambiando');
    var cab = caja.querySelector(':scope > .jpq-modo');
    if(!cab){ cab = D.createElement('div'); cab.className = 'jpq-modo'; caja.insertBefore(cab, caja.firstChild); }
    cab.innerHTML = '<span class="jpq-modo-t">Cambiar</span><b>' + (nm.cod ? '<em>' + esc(nm.cod.replace(/[.)]$/, '')) + '</em>' : '') + esc(nm.es) + '</b>' +
      '<button type="button" class="jpq-cancel" data-jpq="cancelar" aria-label="Cancelar el cambio">×</button>';
    var q = caja.querySelector('.jpq-q'); q.value = ''; q.placeholder = PH_CAMBIO; q.setAttribute('aria-label', 'Buscar el ejercicio que reemplaza a ' + nm.es);
    refrescar(caja);
    try{ caja.scrollIntoView({ block: 'center', behavior: 'smooth' }); }catch(e){}
    /* en el celular no se abre el teclado de entrada: primero se ven las alternativas; tocar el campo permite escribir */
    var tactil = false; try{ tactil = window.matchMedia('(pointer: coarse)').matches; }catch(e){}
    if(!tactil) try{ q.focus({ preventScroll: true }); }catch(e){}
    return true;
  }
  function salir(caja){
    if(!caja) return;
    MODO.delete(caja); ESTADO.delete(caja); caja.classList.remove('jpq-cambiando');
    var cab = caja.querySelector(':scope > .jpq-modo'); if(cab) cab.remove();
    var q = caja.querySelector('.jpq-q'); if(q){ q.value = ''; q.placeholder = PH; q.setAttribute('aria-label', 'Buscar un ejercicio para agregar al bloque'); }
    var l = caja.querySelector('.jpq-l'); if(l){ l.hidden = true; l.innerHTML = ''; }
  }
  /* si el título del bloque nombraba al ejercicio («Fuerza principal – Hip thrust con barra»), lo acompaña; si el coach escribió otro título, no se toca */
  function acompanarTitulo(caja, viejo, nuevo){
    var bl = caja.closest('.block'), ti = bl && bl.querySelector('input[data-bf="titulo"]'); if(!ti || !viejo) return false;
    var v = String(ti.value || ''), i = v.toLowerCase().indexOf(String(viejo).toLowerCase()); if(i < 0) return false;
    ti.value = v.slice(0, i) + nuevo + v.slice(i + viejo.length);
    ti.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }
  function elegir(caja, i){
    var st = ESTADO.get(caja), e = st && st.res[i]; if(!e) return;
    var ta = caja.parentNode.querySelector(':scope > textarea[data-bf="items"]'); if(!ta) return;
    var md = MODO.get(caja);
    if(md){
      var nuevo = reemplazarTexto(ta.value, md.ni, e, md.linea);
      if(nuevo != null && window.JPL && window.JPL.limpiarLado){      /* v85: «por lado» no se hereda */
        var lsN = nuevo.split('\n'), L0 = (md.cod ? md.cod + ' ' : '') + nombreDe(e), bq = caja.closest('.block'), tq = bq && bq.querySelector('input[data-bf="titulo"]');
        var sl = window.JPL.limpiarLado(lsN, lsN[md.ni] === L0 ? md.ni : lsN.indexOf(L0), md.nombre, nombreDe(e), tq ? tq.value : ''); if(sl) nuevo = sl.join('\n');
      }
      if(nuevo == null){ salir(caja); aviso('El texto del bloque cambió mientras buscabas: tocá «Cambiar» otra vez', 'warn'); return; }
      try{ if(window.CoachUndo && typeof window.CoachUndo.vigilar === 'function') window.CoachUndo.vigilar('Cambiar ' + md.nombre + ' por ' + e.es); }catch(x){}
      ta.value = nuevo; ta.dispatchEvent(new Event('input', { bubbles: true }));
      acompanarTitulo(caja, md.nombre, e.es);
      salir(caja);
      aviso('Cambiado: ' + md.nombre + ' → ' + e.es + ' · se mantienen series, reps, RPE y descanso' + (tieneVideo(e) ? ' · con video' : ''));
      return;
    }
    insertar(ta, e);
    var q = caja.querySelector('.jpq-q'); q.value = ''; caja.querySelector('.jpq-l').hidden = true; ESTADO.delete(caja);
    aviso('Agregado: ' + e.es + (tieneVideo(e) ? ' · con video' : ''));
  }
  D.addEventListener('keydown', function(ev){
    var q = ev.target; if(!q || !q.classList || !q.classList.contains('jpq-q')) return;
    var caja = q.closest('.jpq'), st = ESTADO.get(caja);
    if(ev.key === 'Escape'){ if(MODO.get(caja)) salir(caja); else caja.querySelector('.jpq-l').hidden = true; return; }
    if(!st || !st.res.length) return;
    if(ev.key === 'ArrowDown' || ev.key === 'ArrowUp'){ ev.preventDefault(); st.sel = (st.sel + (ev.key === 'ArrowDown' ? 1 : st.res.length - 1)) % st.res.length; pintarLista(caja, st.res, st.sel, resultados(caja, q.value).cab); }
    else if(ev.key === 'Enter'){ ev.preventDefault(); elegir(caja, st.sel < 0 ? 0 : st.sel); }
  });
  D.addEventListener('mousedown', function(ev){ if(ev.target.closest && ev.target.closest('.jpq-o, .jpq-aj, .jpq-rest')) ev.preventDefault(); });      /* que el toque no le saque el foco al campo antes del click */
  D.addEventListener('click', function(ev){
    var t = ev.target; if(!t || !t.closest) return;
    var o = t.closest('.jpq-o'); if(o){ ev.preventDefault(); elegir(o.closest('.jpq'), parseInt(o.getAttribute('data-jpqi'), 10)); return; }
    var sw = t.closest('[data-jpqcambiar]');
    if(sw){
      ev.preventDefault();
      var body = sw.closest('.block-body'), ta = body && body.querySelector(':scope > textarea[data-bf="items"]');
      if(ta) cambiar(ta, parseInt(sw.getAttribute('data-jpqcambiar'), 10));
      return;
    }
    if(t.closest('[data-jpq="cancelar"]')){ ev.preventDefault(); salir(t.closest('.jpq')); return; }
    var aj = t.closest('[data-jpqaj]'); if(aj){ ev.preventDefault(); ajustarDesdeLista(aj.closest('.jpq'), aj.getAttribute('data-jpqaj'), parseInt(aj.getAttribute('data-jpqi'), 10)); return; }
    if(t.closest('[data-jpq="restablecer"]')){ ev.preventDefault(); ajustarDesdeLista(t.closest('.jpq'), 'restablecer', -1); return; }
    var pa = t.closest('#jpAltOv [data-jpaq]'); if(pa){ ev.preventDefault(); accionPanel(pa); return; }
    if(t.closest('#jpAltOv [data-jpalt="cerrar"]') || t.id === 'jpAltOv'){ ev.preventDefault(); cerrarAjustes(); return; }
    Array.prototype.forEach.call(D.querySelectorAll('.jpq'), function(c){
      if(c.contains(t)) return;
      if(MODO.get(c)) salir(c); else { var l = c.querySelector('.jpq-l'); if(l) l.hidden = true; }
    });
  });
  /* v57 · PANEL «REEMPLAZOS PERSONALIZADOS»: lo fijado y lo oculto por ejercicio (con ×) y la lista «no sugerir nunca»; un oculto puede pasar a «nunca» */
  function nombreVisible(k){ var e = lista_().filter(function(x){ return x && nrm(x.es) === k; })[0]; return e ? e.es : k.charAt(0).toUpperCase() + k.slice(1); }
  function chips(arr, k, tipo){
    return (arr || []).map(function(n){
      return '<span class="jpalt-chip ' + tipo + '"><b>' + esc(n) + '</b>' + (tipo === 'ocultar' ? '<button type="button" data-jpaq="nunca" data-k="' + esc(k) + '" data-n="' + esc(n) + '" title="No sugerirlo para ningún ejercicio">en todos</button>' : '') +
        '<button type="button" data-jpaq="quitar" data-tipo="' + tipo + '" data-k="' + esc(k) + '" data-n="' + esc(n) + '" aria-label="Quitar ' + esc(n) + '">&times;</button></span>';
    }).join('');
  }
  function pintarAjustes(ov){
    var A = ajustesTodo(), ks = A && A.porEjercicio ? Object.keys(A.porEjercicio).sort() : [], nunca = (A && A.nunca) || [];
    var h = '<div class="jpc-h"><div><small>Cambiar · reemplazos personalizados</small><b>Alternativas ajustadas por vos</b><em>Se aplican al editor y a la app del alumno desde la próxima exportación.</em></div><button type="button" class="jpc-x" data-jpalt="cerrar" aria-label="Cerrar">&times;</button></div>';
    if(!ks.length && !nunca.length) h += '<p class="jpc-vacio">Todavía no ajustaste reemplazos. En el editor tocá «Cambiar» en un ejercicio y usá Fijar (arriba) u Ocultar en cada alternativa.</p>';
    ks.forEach(function(k){
      var aj = A.porEjercicio[k] || {};
      h += '<div class="jpc-sec jpalt-ej"><h4>' + esc(nombreVisible(k)) + '</h4>' +
        ((aj.agregar || []).length ? '<div class="jpalt-f"><small>Fijados arriba</small>' + chips(aj.agregar, k, 'agregar') + '</div>' : '') +
        ((aj.ocultar || []).length ? '<div class="jpalt-f"><small>Ocultos</small>' + chips(aj.ocultar, k, 'ocultar') + '</div>' : '') + '</div>';
    });
    if(nunca.length) h += '<div class="jpc-sec jpalt-ej"><h4>No sugerir nunca</h4><div class="jpalt-f">' + chips(nunca, '', 'nunca') + '</div></div>';
    ov.innerHTML = '<div class="jpc jpalt" role="dialog" aria-modal="true" aria-label="Reemplazos personalizados">' + h + '</div>';
  }
  function accionPanel(b){
    var k = b.getAttribute('data-k') || '', n = b.getAttribute('data-n') || '', tipo = b.getAttribute('data-tipo'), acc = b.getAttribute('data-jpaq'), c = claveContenido(n);
    var nombre = k ? nombreVisible(k) : '';
    if(acc === 'nunca') ajustar(nombre, function(aj, A){ aj.ocultar = aj.ocultar.filter(function(x){ return claveContenido(x) !== c; }); A.nunca.push(n); }, k);
    else if(tipo === 'nunca'){
      var S = S_(), A0 = S && S.altAjustes;
      if(A0){ A0.nunca = (A0.nunca || []).filter(function(x){ return claveContenido(x) !== c; }); if(!A0.nunca.length && !Object.keys(A0.porEjercicio || {}).length) delete S.altAjustes; try{ window.save(); }catch(e){} }
    }
    else ajustar(nombre, function(aj){ aj[tipo] = (aj[tipo] || []).filter(function(x){ return claveContenido(x) !== c; }); }, k);
    var ov = D.getElementById('jpAltOv'); if(ov) pintarAjustes(ov);
  }
  function abrirAjustes(){ cerrarAjustes(); var ov = D.createElement('div'); ov.id = 'jpAltOv'; ov.className = 'jpc-ov'; D.body.appendChild(ov); pintarAjustes(ov); return ov; }
  function cerrarAjustes(){ var ov = D.getElementById('jpAltOv'); if(ov) ov.remove(); }
  D.addEventListener('keydown', function(e){ if(e.key === 'Escape' && D.getElementById('jpAltOv')) cerrarAjustes(); });
  if(window.JPP && typeof window.JPP.sumarComandos === 'function') window.JPP.sumarComandos(function(){ return [{ g: 'Acción', t: 'Reemplazos personalizados (alternativas de Cambiar)', run: abrirAjustes }]; });
  var pend = 0;
  try{ new MutationObserver(function(){ if(pend) return; pend = setTimeout(function(){ pend = 0; montar(); }, 120); }).observe(D.body, { childList: true, subtree: true }); }catch(e){}
  montar();
  window.JPQ = { lado: lado, ladoPorNombre: ladoPorNombre, partesLinea: partesLinea, cuidado: cuidado, ajusteAlumnoDe: ajusteAlumnoDe, alternativasAlumno: alternativasAlumno, enLibreria: enLibreria, claveEj: claveEj, casiIgual: casiIgual, esUnilateral: esUnilateral, mismoEj: mismoEj, abrirAjustes: abrirAjustes, cerrarAjustes: cerrarAjustes, ajustar: ajustar, ajusteDe: ajusteDe, claveContenido: claveContenido, alternativasPlan: alternativasPlan, buscar: buscar, insertar: insertar, montar: montar, reemplazarTexto: reemplazarTexto, partesLinea: partesLinea, alternativas: alternativas, cambiar: cambiar, salir: salir };
})();
