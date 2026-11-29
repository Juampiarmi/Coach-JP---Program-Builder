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
  /* alternativas para cambiar un ejercicio: su familia de swaps del Banco (filtrada por género) y, si quedan pocas, los de la biblioteca del mismo grupo y
     patrón, los más parecidos primero. Si el nombre no estaba tal cual en la biblioteca, su versión de la biblioteca va primera (con su video). */
  function alternativas(nombre, lista, genero){
    var PB = window.__jpPB, exacto = enLibreria(nombre, lista), lib = exacto || parecido(nombre, lista), base = lib ? lib.es : nombre, out = [], vistos = {};
    var fem = String(genero || '').toLowerCase() === 'f', noFem = (PB && PB.ELITE && PB.ELITE.NO_FEM) || [];
    vistos[nrm(nombre)] = 1; if(exacto) vistos[nrm(exacto.es)] = 1;
    if(lib && !exacto){ vistos[nrm(lib.es)] = 1; out.push(lib); }
    /* las familias del Banco solo para lo que el Banco conoce (sus familias o su catálogo); para el resto, la biblioteca ordenada por parecido */
    var E = PB && PB.ELITE, conoce = !!(E && ((E.CAT && E.CAT[base]) || (E.FAM || []).some(function(fm){ return fm.indexOf(base) >= 0; })));
    var nombres = []; try{ if(conoce && PB.EST && typeof PB.EST.alternativas === 'function') nombres = PB.EST.alternativas(base, genero) || []; }catch(e){}
    nombres.forEach(function(n){
      var x = enLibreria(n, lista) || { es: n, en: '' }, k = nrm(n), k2 = nrm(x.es);
      if(vistos[k] || vistos[k2]) return; vistos[k] = vistos[k2] = 1; out.push(x);
    });
    if(out.length < 4 && lib && lib.grupo){
      var wb = palabras(base);
      (lista || []).filter(function(e){
        if(!e || !e.es || vistos[nrm(e.es)] || e.grupo !== lib.grupo || e.patron !== lib.patron) return false;
        return !(fem && noFem.indexOf(e.es) >= 0);
      }).map(function(e){ var we = palabras(e.es); return { e: e, c: comunes(wb, we) + (wb.length && we.indexOf(wb[0]) >= 0 ? 0.5 : 0) }; })      /* compartir la primera palabra (el tipo de ejercicio) pesa más */
        .sort(function(a, b){ return (b.c - a.c) || ((tieneVideo(a.e) ? 0 : 1) - (tieneVideo(b.e) ? 0 : 1)) || String(a.e.es).length - String(b.e.es).length; })
        .forEach(function(x){ if(out.length < 8){ vistos[nrm(x.e.es)] = 1; out.push(x.e); } });
    }
    return out.slice(0, 8);
  }

  /* v51 · «máquina ocupada» en la app del alumno: para cada ejercicio de los bloques de trabajo del plan (todas las semanas), hasta 4 alternativas de su
     familia, filtradas por género y por lo que tiene la sede del alumno (CoachGestion.sedeOk). Viaja compilado en PROGRAM_CONFIG.alternativas; no se guarda en el plan. */
  function alternativasPlan(plan, ath){
    var lista = lista_(), V = window.JPVol, out = {}, n = 0, gen = (ath && ath.genero) || '';
    if(!V || !lista.length || !plan) return out;
    var G = window.CoachGestion, enSede = function(x){ try{ return !(G && typeof G.sedeOk === 'function' && x.equipo) || G.sedeOk(ath, x); }catch(e){ return true; } };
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
        var alts = alternativas(k, lista, gen).filter(enSede).slice(0, 4).map(function(x){ return { es: x.es, en: x.en || '', v: x.videoId || '' }; });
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
    l.innerHTML = (cab ? '<div class="jpq-cab">' + esc(cab) + '</div>' : '') + res.map(function(e, i){
      var vid = tieneVideo(e);
      return '<button type="button" class="jpq-o' + (i === sel ? ' sel' : '') + '" role="option" aria-selected="' + (i === sel) + '" data-jpqi="' + i + '"><span class="jpq-t"><b>' + esc(e.es) + '</b>' + (e.en && nrm(e.en) !== nrm(e.es) ? '<small>' + esc(e.en) + '</small>' : '') + '</span>' +
        '<em class="' + (vid ? 'v' : 'nv') + '">' + (vid ? 'VIDEO' : 'SIN VIDEO') + '</em></button>';
    }).join('');
    l.hidden = false;
  }
  var ESTADO = new WeakMap(), MODO = new WeakMap();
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
  D.addEventListener('mousedown', function(ev){ if(ev.target.closest && ev.target.closest('.jpq-o')) ev.preventDefault(); });      /* que el toque no le saque el foco al campo antes del click */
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
    Array.prototype.forEach.call(D.querySelectorAll('.jpq'), function(c){
      if(c.contains(t)) return;
      if(MODO.get(c)) salir(c); else { var l = c.querySelector('.jpq-l'); if(l) l.hidden = true; }
    });
  });
  var pend = 0;
  try{ new MutationObserver(function(){ if(pend) return; pend = setTimeout(function(){ pend = 0; montar(); }, 120); }).observe(D.body, { childList: true, subtree: true }); }catch(e){}
  montar();
  window.JPQ = { alternativasPlan: alternativasPlan, buscar: buscar, insertar: insertar, montar: montar, reemplazarTexto: reemplazarTexto, partesLinea: partesLinea, alternativas: alternativas, cambiar: cambiar, salir: salir };
})();
