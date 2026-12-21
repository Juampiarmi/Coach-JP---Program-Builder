/* =========================================================
   v46 · VERSIONES DE ESTA SESIÓN (Builder)
   Cada vez que el Builder guarda, se toma una foto del plan del alumno activo (sus días y su mesociclo) si cambió algo. El panel «Versiones de esta sesión»
   (menú «Plan» y Ctrl+K) lista las últimas con la hora y qué cambió, y deja volver a cualquiera con un toque (con confirmación; antes de volver se guarda una
   foto del estado actual, así también se puede deshacer la vuelta).
   SEGURO Y LIVIANO: las fotos viven SOLO en la memoria de la pestaña (no hay clave nueva, no ocupan la memoria local, se borran al cerrar el Builder),
   con tope de 25 por alumno y ~8 millones de caracteres en total (se descartan las más viejas). Nunca se escribe nada por su cuenta: solo cambia el plan
   cuando el coach toca «Volver a esta versión», y eso pasa por el save() de siempre. API: window.JPV = { foto, lista, volver, abrir, cerrar, limpiar }.
========================================================= */
(function(){
  'use strict';
  if(window.JPV) return;
  var D = document, TOPE_ALUMNO = 25, TOPE_TOTAL = 8000000;
  var VERS = {}, ULT = {}, T = 0;
  function S_(){ try{ return window.eval('S'); }catch(e){ return null; } }
  function planDe(id){ var S = S_(); return S && S.plans ? S.plans[id] : null; }
  function activo(){ var S = S_(); return S ? S.activeId : null; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function sinTs(k, v){ return k === '_ts' ? undefined : v; }
  function resumen(diasJson){
    var dias = []; try{ dias = JSON.parse(diasJson) || []; }catch(e){}
    var bl = 0, ej = 0;
    dias.forEach(function(d){ (d.bloques || []).forEach(function(b){ bl++; ej += (b.items || []).filter(function(l){ return /[A-Za-zÁÉÍÓÚáéíóúñÑ]{3}/.test(l) && !/^\s*(?:rest|descanso)\b/i.test(l) && !/^\s*\d+\s*[x×]/i.test(l); }).length; }); });
    /* firma liviana por día (no se guarda otra copia del día): sirve para decir QUÉ días cambiaron entre una versión y la anterior */
    var firma = function(x){ var t = JSON.stringify(x, sinTs) || '', h = 5381; for(var q = 0; q < t.length; q++) h = ((h << 5) + h + t.charCodeAt(q)) | 0; return h; };
    return { dias: dias.length, bloques: bl, lineas: ej, porDia: dias.map(function(d){ return (d.bloques || []).length; }), firmaDia: dias.map(firma) };
  }
  function queCambio(a, b){
    if(!a) return 'Estado al abrir';
    var cambios = [];
    for(var i = 0; i < Math.max(a.porDia.length, b.porDia.length); i++){
      if(a.porDia[i] !== b.porDia[i]) cambios.push('D' + (i + 1) + ' ' + (a.porDia[i] || 0) + ' → ' + (b.porDia[i] || 0) + ' bloques');
    }
    if(cambios.length) return cambios.slice(0, 3).join(' · ');
    var dd = []; (b.firmaDia || []).forEach(function(h, i){ if(!a.firmaDia || a.firmaDia[i] !== h) dd.push('D' + (i + 1)); });
    return dd.length ? 'Cambios en ' + dd.slice(0, 4).join(', ') + ' (dosis, ejercicios o tips)' : 'Cambios en el mesociclo (semanas, RPE o fases)';
  }
  function total(){ var n = 0; Object.keys(VERS).forEach(function(k){ VERS[k].forEach(function(v){ n += v.peso; }); }); return n; }
  function recortar(){
    Object.keys(VERS).forEach(function(k){ while(VERS[k].length > TOPE_ALUMNO) VERS[k].shift(); });
    var guard = 0;
    while(total() > TOPE_TOTAL && guard++ < 500){
      var masVieja = null, kv = null;
      Object.keys(VERS).forEach(function(k){ var v = VERS[k][0]; if(v && VERS[k].length > 1 && (!masVieja || v.t < masVieja.t)){ masVieja = v; kv = k; } });
      if(!kv) break; VERS[kv].shift();
    }
  }
  /* toma la foto del plan activo si cambió (dedup por contenido, sin el sello _ts) */
  function foto(etiqueta, id){
    id = id || activo(); var p = id && planDe(id); if(!p) return null;
    var dias = JSON.stringify(p.dias || [], sinTs), meso = JSON.stringify(p.meso || [], sinTs), firma = JSON.stringify(p.dias || [], function(k, v){ return k === 'ejs' ? undefined : sinTs(k, v); }) + '|' + meso;      /* ejs (lo anota la exportación) no es un cambio del coach */
    if(ULT[id] === firma) return null;
    var lista = VERS[id] = VERS[id] || [], previa = lista[lista.length - 1], r = resumen(dias);
    var v = { t: Date.now(), dias: dias, meso: meso, r: r, etiqueta: etiqueta || queCambio(previa && previa.r, r), peso: dias.length + meso.length };
    lista.push(v); ULT[id] = firma; recortar();
    return v;
  }
  function lista(id){ return (VERS[id || activo()] || []).slice().reverse(); }
  function volver(idx, id){
    id = id || activo(); var arr = VERS[id] || [], v = arr[arr.length - 1 - idx], p = planDe(id); if(!v || !p) return false;
    foto('Antes de volver a la versión de las ' + hora(v.t), id);
    var diasV = JSON.parse(v.dias); if(window.jpEjs) window.jpEjs.conservar(p.dias, diasV); p.dias = diasV; p.meso = JSON.parse(v.meso);
    ULT[id] = null;
    try{ window.save(); }catch(e){}
    try{ if(typeof window.renderBuilder === 'function') window.renderBuilder(); }catch(e2){}
    try{ if(typeof window.toast === 'function') window.toast('Plan devuelto a la versión de las ' + hora(v.t) + ' · podés deshacerlo desde Versiones'); }catch(e3){}
    return true;
  }
  function hora(t){ var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2); }
  function hace(t){ var s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? 'hace ' + s + ' s' : (s < 3600 ? 'hace ' + Math.round(s / 60) + ' min' : 'hace ' + Math.round(s / 3600) + ' h'); }

  /* ---------- panel ---------- */
  function pintar(ov){
    var id = activo(), S = S_(), a = S && (S.athletes || []).filter(function(x){ return x.id === id; })[0];
    var vs = lista(id), pend = ov.getAttribute('data-conf');
    var h = '<div class="jpv" role="dialog" aria-modal="true" aria-label="Versiones de esta sesión"><div class="jpv-h"><div><small>Versiones de esta sesión</small><b>' + esc(a ? ((a.nombre || '') + ' ' + (a.apellido || '')).trim() : 'Sin alumno activo') + '</b></div>' +
      '<button type="button" class="jpv-x" data-jpv="cerrar" aria-label="Cerrar">&times;</button></div>' +
      '<p class="jpv-intro">Una foto por cada guardado con cambios (las últimas ' + TOPE_ALUMNO + '). Viven solo en esta pestaña: no ocupan la memoria local y se borran al cerrar el Builder.</p><div class="jpv-l">';
    if(!vs.length) h += '<div class="jpv-vacio">Todavía no hay versiones: aparecen apenas guardes un cambio.</div>';
    vs.forEach(function(v, i){
      var actual = i === 0, conf = pend === String(i);
      h += '<div class="jpv-f' + (actual ? ' actual' : '') + '"><div class="jpv-t"><b>' + hora(v.t) + '</b><em>' + hace(v.t) + '</em><span>' + esc(v.etiqueta) + '</span><small>' + v.r.dias + ' días · ' + v.r.bloques + ' bloques · ' + v.r.lineas + ' ejercicios</small></div>' +
        (actual ? '<span class="jpv-tag">ACTUAL</span>' : '<button type="button" class="jpv-b' + (conf ? ' conf' : '') + '" data-jpvv="' + i + '">' + (conf ? 'Tocá de nuevo para volver' : 'Volver a esta versión') + '</button>') + '</div>';
    });
    h += '</div></div>';
    ov.innerHTML = h;
  }
  function cerrar(){ var ov = D.getElementById('jpVersOv'); if(ov) ov.remove(); }
  function abrir(){
    cerrar(); foto();
    var ov = D.createElement('div'); ov.id = 'jpVersOv'; ov.className = 'jpv-ov'; D.body.appendChild(ov); pintar(ov);
    ov.addEventListener('click', function(e){
      if(e.target === ov || (e.target.closest && e.target.closest('[data-jpv="cerrar"]'))){ cerrar(); return; }
      var b = e.target.closest && e.target.closest('[data-jpvv]'); if(!b) return;
      var i = b.getAttribute('data-jpvv');
      if(ov.getAttribute('data-conf') !== i){ ov.setAttribute('data-conf', i); pintar(ov); return; }      /* segundo toque para confirmar */
      ov.removeAttribute('data-conf'); volver(parseInt(i, 10)); pintar(ov);
    });
    return ov;
  }
  D.addEventListener('keydown', function(e){ if(e.key === 'Escape' && D.getElementById('jpVersOv')) cerrar(); });

  /* ---------- enganche con save(): foto diferida (1,2 s) después de cada guardado; respeta las marcas de las otras capas ---------- */
  function programar(){ clearTimeout(T); T = setTimeout(function(){ try{ foto(); }catch(e){} }, 1200); }
  function enganchar(){
    if(typeof window.save !== 'function' || window.save.__jpv) return;
    var s0 = window.save, ws = function(){ var r = s0.apply(this, arguments); programar(); return r; };
    ws.__jpv = 1; ws.__jpp = s0.__jpp; ws.__jpm = s0.__jpm; window.save = ws;
  }
  enganchar(); setInterval(enganchar, 3000);
  /* foto inicial del alumno activo al entrar al Builder (la base para volver) */
  var ultId = null;
  setInterval(function(){ var id = activo(); if(id && id !== ultId){ ultId = id; if(!(VERS[id] || []).length) foto('Estado al abrir', id); } }, 1500);
  if(window.JPP && typeof window.JPP.sumarComandos === 'function'){
    window.JPP.sumarComandos(function(){ return [{ g: 'Acción', t: 'Versiones de esta sesión (volver a un estado anterior del plan)', run: abrir }]; });
  }
  window.JPV = { foto: foto, lista: lista, volver: volver, abrir: abrir, cerrar: cerrar, limpiar: function(){ VERS = {}; ULT = {}; }, _total: total };
})();
