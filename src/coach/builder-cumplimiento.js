/* =========================================================
   v48 · TABLERO DE CUMPLIMIENTO DEL ALUMNO (Builder) — SOLO LECTURA
   Junta lo que el Builder ya recibe, sin escribir nada:
     · feed de actividad de la nube (window.CoachActivity.items(): sesion_completa con volumen / series / PRs, checkout_rpe, pr, readiness_molestia, fatiga, feedback)
     · checkouts ya aplicados (S.checkouts[athId|diaId] = { rpe, zonas, ts })
     · buzón local de PRs (coachjp_pr_hub_v1: { prs: [{ athId, ex, kg, reps, e1rm, ts }] }) — se LEE, nunca se escribe
     · el plan del alumno (días planificados por semana y RPE objetivo de cada semana del mesociclo)
   Vista general (todos los alumnos: sesiones de la semana / planificadas, última señal, RPE reportado vs objetivo, PRs, alertas) y detalle por alumno
   (últimas 4 semanas, RPE por sesión vs objetivo, tonelaje, PRs, molestias). Menú «Plan» y Ctrl+K. API: window.JPC = { resumen, abrir, cerrar }.
========================================================= */
(function(){
  'use strict';
  if(window.JPC) return;
  var D = document, DIA = 86400000;
  function S_(){ try{ return window.eval('S'); }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function lunes(t){ var d = new Date(t); d.setHours(0, 0, 0, 0); var w = (d.getDay() + 6) % 7; return d.getTime() - w * DIA; }
  function rpeMedio(txt){
    var s = String(txt || ''), m = /RPE\s*([\d.,]+)(?:\s*[-–]\s*([\d.,]+))?/i.exec(s);
    if(m){ var a = parseFloat(m[1].replace(',', '.')), b = m[2] ? parseFloat(m[2].replace(',', '.')) : a; return (a + b) / 2; }
    var r = /RIR\s*(\d+)(?:\s*[-–]\s*(\d+))?/i.exec(s); if(r){ var x = +r[1], y = r[2] != null ? +r[2] : x; return 10 - (x + y) / 2; }
    return null;
  }
  function fmt1(n){ return n == null ? '—' : String(Math.round(n * 10) / 10).replace('.', ','); }
  function leerBuzon(){ try{ return JSON.parse(localStorage.getItem('coachjp_pr_hub_v1') || '{}') || {}; }catch(e){ return {}; } }
  function planificadasPorSemana(p, ath){
    var dias = (p && p.dias) || [], n = dias.filter(function(d){ return d && !d.optional && (d.bloques || []).length; }).length;
    return n || parseInt(ath && ath.freq, 10) || 0;
  }

  /* ---------- cálculo puro (para los tests): o = { items, checkouts, buzon, plan, ath, ahora } ---------- */
  function resumen(athId, o){
    o = o || {};
    var ahora = o.ahora || Date.now(), items = (o.items || []).filter(function(it){ return it && it.athId === athId; });
    var ts = function(it){ return it._ts || it.ts || 0; };
    var plan = o.plan || null, plan4 = planificadasPorSemana(plan, o.ath), meso = (plan && plan.meso) || [];
    var l0 = lunes(ahora), semanas = [];
    for(var k = 0; k < 4; k++){
      var desde = l0 - k * 7 * DIA, hasta = desde + 7 * DIA, vistos = {}, comp = 0, vol = 0, series = 0;
      items.forEach(function(it){
        var t = ts(it); if(it.tipo !== 'sesion_completa' || t < desde || t >= hasta) return;
        var key = (it.diaId || it.dia || '') + '|' + (it.semana || '') + '|' + new Date(t).toDateString(); if(vistos[key]) return; vistos[key] = 1;
        comp++; vol += +it.vol || 0; series += +it.series || 0;
      });
      semanas.push({ desde: desde, completadas: comp, planificadas: plan4, tonelaje: Math.round(vol), series: series });
    }
    /* RPE reportado (checkout) vs objetivo de la semana del mesociclo que el alumno estaba haciendo */
    var rpes = [], vistosR = {};
    items.forEach(function(it){
      if(it.tipo !== 'checkout_rpe' || it.rpe == null) return;
      var k2 = (it.diaId || it.dia || '') + '|' + ts(it); if(vistosR[k2]) return; vistosR[k2] = 1;
      var w = parseInt(it.semana, 10) || 0, obj = w ? rpeMedio((meso[w - 1] || {}).rpe) : null;
      rpes.push({ ts: ts(it), dia: it.dia || it.diaId || '', semana: w, rpe: +it.rpe, objetivo: obj, desvio: obj != null ? Math.round((+it.rpe - obj) * 10) / 10 : null });
    });
    Object.keys(o.checkouts || {}).forEach(function(kc){
      var p2 = kc.split('|'); if(p2[0] !== athId) return; var c = o.checkouts[kc]; if(!c || c.rpe == null) return;
      var k3 = p2[1] + '|' + (c.ts || 0); if(vistosR[k3] || rpes.some(function(r){ return Math.abs(r.ts - (c.ts || 0)) < 1000; })) return; vistosR[k3] = 1;
      rpes.push({ ts: c.ts || 0, dia: p2[1], semana: 0, rpe: +c.rpe, objetivo: null, desvio: null });
    });
    rpes.sort(function(a, b){ return b.ts - a.ts; });
    var conObj = rpes.filter(function(r){ return r.desvio != null; }).slice(0, 6);
    var rpeProm = rpes.length ? rpes.slice(0, 6).reduce(function(s, r){ return s + r.rpe; }, 0) / Math.min(6, rpes.length) : null;
    var desvProm = conObj.length ? conObj.reduce(function(s, r){ return s + r.desvio; }, 0) / conObj.length : null;
    /* PRs: feed + buzón local, sin repetir */
    var prs = [], vistosP = {};
    var sumar = function(p){ if(!p || !p.ex) return; var k4 = String(p.ex).toLowerCase() + '|' + p.kg + '|' + p.reps; if(vistosP[k4]) return; vistosP[k4] = 1; prs.push({ ex: p.ex, kg: p.kg, reps: p.reps, e1rm: p.e1rm, ts: p.ts || p._ts || 0 }); };
    items.forEach(function(it){ if(it.tipo === 'pr') sumar(it); });
    ((o.buzon && o.buzon.prs) || []).forEach(function(p){ if(p && p.athId === athId) sumar(p); });
    prs.sort(function(a, b){ return b.ts - a.ts; });
    var alertas = items.filter(function(it){ return (it.tipo === 'readiness_molestia' || it.tipo === 'fatiga') && ahora - ts(it) < 14 * DIA; })
      .map(function(it){ return { ts: ts(it), tipo: it.tipo, txt: it.tipo === 'fatiga' ? (it.nota || 'Aviso de fatiga') : 'Molestia' + (it.zonas && it.zonas.length ? ' en ' + it.zonas.join(', ') : '') }; })
      .sort(function(a, b){ return b.ts - a.ts; });
    var ultima = 0; items.forEach(function(it){ ultima = Math.max(ultima, ts(it)); }); prs.forEach(function(p){ ultima = Math.max(ultima, p.ts || 0); }); rpes.forEach(function(r){ ultima = Math.max(ultima, r.ts || 0); });
    var sem = semanas[0], pct = sem.planificadas ? Math.round(sem.completadas / sem.planificadas * 100) : null;
    var dias = ultima ? Math.floor((ahora - ultima) / DIA) : null;
    var estado = !ultima ? 'sin-datos' : (dias >= 7 ? 'inactivo' : (alertas.length ? 'alerta' : (pct != null && pct >= 100 ? 'al-dia' : 'en-curso')));
    /* v51 · «máquina ocupada»: cambios de ejercicio de una sesión (últimas 4 semanas). Se recorren en orden: volver al original (a = el ejercicio de antes)
       anula el cambio, y un segundo cambio de la misma sesión actualiza el reemplazo. Si el mismo ejercicio se cambia 2 veces o más, se sugiere revisarlo en el plan. */
    var abiertos = {}, cambios = [];
    items.filter(function(it){ return it.tipo === 'cambio_ejercicio' && it.de && it.a && ahora - ts(it) < 28 * DIA; }).sort(function(a, b){ return ts(a) - ts(b); }).forEach(function(it){
      var ses = (it.diaId || it.dia || '') + '|' + (it.semana || ''), lista = abiertos[ses] = abiertos[ses] || [];
      var prev = lista.filter(function(c){ return !c.anulado && c.a.toLowerCase() === String(it.de).toLowerCase(); })[0];
      if(prev && prev.de.toLowerCase() === String(it.a).toLowerCase()){ prev.anulado = true; return; }
      if(prev){ prev.a = it.a; prev.ts = ts(it); return; }
      var c = { de: it.de, a: it.a, dia: it.dia || it.diaId || '', semana: parseInt(it.semana, 10) || 0, ts: ts(it) }; lista.push(c); cambios.push(c);
    });
    cambios = cambios.filter(function(c){ return !c.anulado; }).sort(function(a, b){ return b.ts - a.ts; });
    var veces = {}; cambios.forEach(function(c){ var k = c.de.toLowerCase(); veces[k] = veces[k] || { de: c.de, n: 0 }; veces[k].n++; });
    var repetidos = Object.keys(veces).map(function(k){ return veces[k]; }).filter(function(v){ return v.n >= 2; }).sort(function(a, b){ return b.n - a.n; });
    return { semanas: semanas, rpes: rpes, rpePromedio: rpeProm, desvioPromedio: desvProm, prs: prs, alertas: alertas, ultima: ultima, diasSinSenal: dias, cumplimientoSemana: pct, estado: estado, cambios: cambios, repetidos: repetidos };
  }

  /* ---------- datos reales ---------- */
  function entradas(id){
    var S = S_(), ath = S && (S.athletes || []).filter(function(a){ return a.id === id; })[0];
    var items = []; try{ items = (window.CoachActivity && typeof window.CoachActivity.items === 'function' && window.CoachActivity.items()) || []; }catch(e){}
    var p = null; try{ p = typeof window.plan === 'function' && ath ? window.plan(id) : null; }catch(e2){}
    return { items: items, checkouts: (S && S.checkouts) || {}, buzon: leerBuzon(), plan: p, ath: ath };
  }
  var ESTADO = { 'al-dia': ['AL DÍA', 'cy'], 'en-curso': ['EN CURSO', 'cy'], 'alerta': ['ALERTA', 'or'], 'inactivo': ['SIN SEÑAL', 'or'], 'sin-datos': ['SIN DATOS', 'mu'] };
  function hace(t){ if(!t) return 'sin registros'; var d = Math.floor((Date.now() - t) / DIA); return d <= 0 ? 'hoy' : (d === 1 ? 'ayer' : 'hace ' + d + ' días'); }
  /* desvío del RPE reportado respecto del objetivo: dentro de medio punto = en el objetivo (cian); más = más exigente / más liviano de lo pautado (naranja) */
  function desvioTxt(d){
    if(d == null) return '<em class="mu">sin objetivo</em>';
    var a = Math.abs(d); if(a < 0.6) return '<em class="cy">en el objetivo</em>';
    return '<em class="or">' + (d > 0 ? '+' : '−') + fmt1(a) + ' ' + (d > 0 ? 'más exigente' : 'más liviano') + '</em>';
  }
  function barras(sem){
    var max = Math.max(1, Math.max.apply(null, sem.map(function(s){ return Math.max(s.planificadas, s.completadas); })));
    return '<div class="jpc-bars">' + sem.slice().reverse().map(function(s, i){
      var etiqueta = i === 3 ? 'Esta semana' : 'Hace ' + (3 - i) + ' sem';
      return '<div class="jpc-bar"><div class="jpc-bar-col"><i class="pl" style="height:' + Math.round(s.planificadas / max * 100) + '%"></i><i class="co" style="height:' + Math.round(s.completadas / max * 100) + '%"></i></div>' +
        '<b>' + s.completadas + '/' + s.planificadas + '</b><small>' + etiqueta + '</small><em>' + (s.tonelaje ? s.tonelaje.toLocaleString('es-AR') + ' kg' : '—') + '</em></div>';
    }).join('') + '</div>';
  }
  function pintarGeneral(ov){
    var S = S_(), aths = ((S && S.athletes) || []).slice(), conNube = !!(window.CoachActivity && (window.CoachActivity.items() || []).length);
    var filas = aths.map(function(a){ return { a: a, r: resumen(a.id, entradas(a.id)) }; });
    var orden = { inactivo: 0, alerta: 1, 'en-curso': 2, 'al-dia': 3, 'sin-datos': 4 };
    filas.sort(function(x, y){ return (orden[x.r.estado] - orden[y.r.estado]) || String(x.a.nombre).localeCompare(String(y.a.nombre)); });
    var h = cabecera('Cumplimiento de los alumnos', aths.length + ' alumno' + (aths.length === 1 ? '' : 's'));
    if(!conNube) h += '<p class="jpc-aviso">Para ver sesiones y RPE en vivo, conectá la nube (Supabase) en Herramientas: el tablero lee el mismo feed de actividad. Mientras tanto se ve lo que llegó al buzón local (PRs) y los checkouts aplicados.</p>';
    h += '<div class="jpc-l">' + filas.map(function(f){
      var r = f.r, s0 = r.semanas[0], e = ESTADO[r.estado];
      return '<button type="button" class="jpc-row" data-jpcath="' + esc(f.a.id) + '"><span class="jpc-n"><b>' + esc(((f.a.nombre || '') + ' ' + (f.a.apellido || '')).trim() || 'Sin nombre') + '</b><small>' + esc(hace(r.ultima)) + '</small></span>' +
        '<span class="jpc-k"><b>' + s0.completadas + '/' + s0.planificadas + '</b><small>sesiones</small></span>' +
        '<span class="jpc-k"><b>' + (r.rpePromedio != null ? fmt1(r.rpePromedio) : '—') + '</b><small>RPE</small></span>' +
        '<span class="jpc-k"><b>' + r.prs.length + '</b><small>PRs</small></span>' +
        '<span class="jpc-st ' + e[1] + '">' + e[0] + '</span></button>';
    }).join('') + '</div>';
    ov.innerHTML = '<div class="jpc" role="dialog" aria-modal="true" aria-label="Cumplimiento de los alumnos">' + h + '</div>';
  }
  function cabecera(t, sub, volver){
    return '<div class="jpc-h">' + (volver ? '<button type="button" class="jpc-x" data-jpc="volver" aria-label="Volver a todos">‹</button>' : '') + '<div><small>Cumplimiento · solo lectura</small><b>' + esc(t) + '</b>' + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</div>' +
      '<button type="button" class="jpc-x" data-jpc="cerrar" aria-label="Cerrar">&times;</button></div>';
  }
  function pintarAlumno(ov, id){
    var E = entradas(id), r = resumen(id, E), a = E.ath || {}, s0 = r.semanas[0], e = ESTADO[r.estado];
    var h = cabecera(((a.nombre || '') + ' ' + (a.apellido || '')).trim() || 'Alumno', 'Última señal: ' + hace(r.ultima), true);
    h += '<div class="jpc-kpis">' +
      '<div class="jpc-kpi"><small>Sesiones esta semana</small><b>' + s0.completadas + '<i>/' + s0.planificadas + '</i></b><em>' + (r.cumplimientoSemana != null ? r.cumplimientoSemana + ' % de lo planificado' : 'sin días planificados') + '</em></div>' +
      '<div class="jpc-kpi"><small>RPE reportado</small><b>' + (r.rpePromedio != null ? fmt1(r.rpePromedio) : '—') + '</b>' + desvioTxt(r.desvioPromedio) + '</div>' +
      '<div class="jpc-kpi"><small>Tonelaje esta semana</small><b>' + (s0.tonelaje ? s0.tonelaje.toLocaleString('es-AR') : '0') + '<i> kg</i></b><em>' + s0.series + ' series registradas</em></div>' +
      '<div class="jpc-kpi"><small>Estado</small><b class="jpc-st ' + e[1] + '">' + e[0] + '</b><em>' + r.prs.length + ' PRs · ' + r.alertas.length + ' alertas' + (r.cambios.length ? ' · ' + r.cambios.length + (r.cambios.length === 1 ? ' cambio' : ' cambios') : '') + '</em></div></div>';
    h += '<div class="jpc-sec"><h4>Sesiones por semana</h4>' + barras(r.semanas) + '</div>';
    h += '<div class="jpc-sec"><h4>RPE por sesión vs objetivo</h4>' + (r.rpes.length ? '<div class="jpc-tab">' + r.rpes.slice(0, 8).map(function(x){
      return '<div class="jpc-tr"><span>' + esc(new Date(x.ts).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' })) + ' · ' + esc(x.dia || '—') + (x.semana ? ' · S' + x.semana : '') + '</span><b>RPE ' + fmt1(x.rpe) + '</b><small>' + (x.objetivo != null ? 'obj ' + fmt1(x.objetivo) : '') + '</small>' + desvioTxt(x.desvio) + '</div>';
    }).join('') + '</div>' : '<p class="jpc-vacio">Todavía no reportó el esfuerzo de una sesión.</p>') + '</div>';
    h += '<div class="jpc-sec"><h4>Marcas y PRs</h4>' + (r.prs.length ? '<div class="jpc-tab">' + r.prs.slice(0, 6).map(function(p){
      return '<div class="jpc-tr"><span>' + esc(p.ex) + '</span><b>' + esc(p.kg != null ? p.kg + ' kg' : '') + (p.reps ? ' × ' + esc(p.reps) : '') + '</b><small>' + (p.e1rm ? 'e1RM ' + Math.round(p.e1rm) : '') + '</small><em class="mu">' + esc(hace(p.ts)) + '</em></div>';
    }).join('') + '</div>' : '<p class="jpc-vacio">Sin marcas nuevas registradas.</p>') + '</div>';
    if(r.cambios.length) h += '<div class="jpc-sec"><h4>Cambios en la sesión · máquina ocupada (4 semanas)</h4><div class="jpc-tab">' + r.cambios.slice(0, 8).map(function(c){
        return '<div class="jpc-tr cb"><span>' + esc(c.de) + ' → ' + esc(c.a) + '</span><small>' + esc([c.dia, c.semana ? 'S' + c.semana : ''].filter(Boolean).join(' · ')) + '</small><em class="mu">' + esc(hace(c.ts)) + '</em></div>';
      }).join('') + '</div>' + (r.repetidos.length ? '<p class="jpc-aviso jpc-rep">' + r.repetidos.map(function(v){ return '<b>' + esc(v.de) + '</b> se cambió ' + v.n + ' veces'; }).join(' · ') + ': si en su sede suele estar ocupado, conviene cambiarlo en el plan.</p>' : '') + '</div>';
    if(r.alertas.length) h += '<div class="jpc-sec"><h4>Alertas (14 días)</h4><div class="jpc-tab">' + r.alertas.slice(0, 5).map(function(x){ return '<div class="jpc-tr al"><span>' + esc(x.txt) + '</span><em class="or">' + esc(hace(x.ts)) + '</em></div>'; }).join('') + '</div></div>';
    ov.innerHTML = '<div class="jpc" role="dialog" aria-modal="true" aria-label="Cumplimiento del alumno">' + h + '</div>';
  }
  function cerrar(){ var ov = D.getElementById('jpCumpOv'); if(ov) ov.remove(); }
  function abrir(id){
    cerrar();
    var ov = D.createElement('div'); ov.id = 'jpCumpOv'; ov.className = 'jpc-ov'; D.body.appendChild(ov);
    if(id) pintarAlumno(ov, id); else pintarGeneral(ov);
    ov.addEventListener('click', function(e){
      if(e.target === ov || (e.target.closest && e.target.closest('[data-jpc="cerrar"]'))){ cerrar(); return; }
      if(e.target.closest && e.target.closest('[data-jpc="volver"]')){ pintarGeneral(ov); return; }
      var row = e.target.closest && e.target.closest('[data-jpcath]'); if(row) pintarAlumno(ov, row.getAttribute('data-jpcath'));
    });
    return ov;
  }
  D.addEventListener('keydown', function(e){ if(e.key === 'Escape' && D.getElementById('jpCumpOv')) cerrar(); });
  if(window.JPP && typeof window.JPP.sumarComandos === 'function'){
    window.JPP.sumarComandos(function(){
      var S = S_(); return [{ g: 'Acción', t: 'Cumplimiento de los alumnos (sesiones, RPE, cargas y PRs)', run: function(){ abrir(); } },
        { g: 'Acción', t: 'Cumplimiento del alumno activo', run: function(){ abrir(S && S.activeId); } }];
    });
  }
  window.JPC = { resumen: resumen, abrir: abrir, cerrar: cerrar, entradas: entradas };
})();
