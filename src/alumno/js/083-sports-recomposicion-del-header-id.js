/* =========================================================
   SPORTS · recomposición del header (ID bar, Mission Control, Briefing)
========================================================= */
(function(){
  'use strict';
  var ES_SPORTS = window.COACH_DISCIPLINA === 'sports';
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var obs = null, pend = 0;

  function idBar(){
    var top = $('.hdc-top'); if(!top) return;
    var q = $('.jp-prs-quickbtn');
    if(q){
      if(q.parentNode !== top){ top.insertBefore(q, $('#hdcFzBtn') || null); q.classList.add('jp-hist-btn'); }
      q.style.display = '';
      if(ES_SPORTS && q.innerHTML.indexOf('HISTORIAL') < 0) q.innerHTML = '&#128200; HISTORIAL';
      else if(!ES_SPORTS && q.innerHTML.indexOf('PRs') < 0) q.innerHTML = '&#127942; PRs / 1RM';
    }
    var inf = $('#hdcInfoBtn');
    if(ES_SPORTS && inf && inf.getAttribute('data-jp') !== '1'){ inf.setAttribute('data-jp', '1'); inf.innerHTML = '<span aria-hidden="true">&#128450;&#65039;</span>'; inf.setAttribute('aria-label', 'Perfil e info'); }
    [].forEach.call(document.querySelectorAll('.hdc-pay-chip .jp-status-pill'), function(p){
      if(/ACTIVO/i.test(p.textContent) && p.textContent.indexOf('●') < 0) p.textContent = '● ACTIVO';
    });
  }
  function semana(){
    var row = $('.hdc-days-row'); if(!row) return;
    var pills = [].slice.call(document.querySelectorAll('#weekSelector .week-pill'));
    if(!pills.length) return;
    var act = pills.filter(function(p){ return p.classList.contains('active'); })[0] || pills[0];
    var btn = $('#jpWkBtn'), pop = $('#jpWkPop');
    if(!btn){
      btn = document.createElement('button'); btn.type = 'button'; btn.id = 'jpWkBtn'; btn.className = 'jp-wk-btn';
      row.insertBefore(btn, row.firstChild);
      pop = document.createElement('div'); pop.id = 'jpWkPop'; pop.className = 'jp-wk-pop'; row.appendChild(pop);
      btn.addEventListener('click', function(e){ e.stopPropagation(); pop.classList.toggle('on'); });
      document.addEventListener('click', function(){ pop.classList.remove('on'); });
      pop.addEventListener('click', function(e){
        var o = e.target.closest('[data-wk]'); if(!o) return;
        pop.classList.remove('on');
        var ps = document.querySelectorAll('#weekSelector .week-pill'), p = ps[+o.getAttribute('data-wk')];
        if(p && !p.classList.contains('active')) p.click();
      });
    }
    var etqSem = function(t){ var m = /(\d+)/.exec(t || ''); return m ? 'SEMANA ' + m[1] : String(t || '').trim(); };      /* v38: SEMANA completo (antes SEM) */
    var lbl = etqSem((act.textContent || '').trim());
    var h = '<b>' + lbl + '</b><i>&#9662;</i>';
    if(btn.__h !== h){ btn.__h = h; btn.innerHTML = h; }
    var hp = pills.map(function(p, i){
      var meta = (typeof WEEKS_META !== 'undefined' && WEEKS_META[i]) || {};
      return '<button type="button" data-wk="' + i + '" class="' + (p === act ? 'on' : '') + '"><b>' + etqSem((p.textContent || '').trim()) + '</b><small>' + String(meta.phase || '').replace(/</g, '&lt;') + '</small></button>';
    }).join('');
    if(pop.__h !== hp){ pop.__h = hp; pop.innerHTML = hp; }
  }
  /* Selector de día: reemplaza la barra horizontal de pastillas (se cortaba y costaba deslizarla en pantallas chicas) por un botón con el día activo
     y un menú vertical, con el mismo estilo que el selector de semana (SEM). Las pastillas .day-tab siguen en el DOM (ocultas) para que el resto
     de los módulos las lean; elegir un día hace click sobre su pastilla, así corre exactamente la misma lógica de siempre. */
  function diaMenu(){
    var row = $('.hdc-days-row'); if(!row || typeof DAYS === 'undefined' || !DAYS || !DAYS.length) return;
    var btn = $('#jpDayBtn'), pop = $('#jpDayPop');
    var cerrar = function(){ var p = $('#jpDayPop'), b = $('#jpDayBtn'); if(p) p.classList.remove('on'); if(b) b.setAttribute('aria-expanded', 'false'); };
    if(!btn){
      btn = document.createElement('button'); btn.type = 'button'; btn.id = 'jpDayBtn'; btn.className = 'jp-wk-btn jp-day-btn';
      btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
      var wk = $('#jpWkBtn');
      row.insertBefore(btn, wk ? wk.nextSibling : row.firstChild);
      pop = document.createElement('div'); pop.id = 'jpDayPop'; pop.className = 'jp-wk-pop jp-day-pop'; pop.setAttribute('role', 'listbox'); row.appendChild(pop);
      btn.addEventListener('click', function(e){
        e.stopPropagation();
        var w = $('#jpWkPop'); if(w) w.classList.remove('on');
        var on = pop.classList.toggle('on'); btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      if(wk) wk.addEventListener('click', cerrar);
      document.addEventListener('click', cerrar);
      pop.addEventListener('click', function(e){
        var o = e.target.closest('[data-dia]'); if(!o) return;
        e.stopPropagation(); cerrar();
        var t = document.querySelector('.hdc-days-wrap .day-tab[data-day="' + o.getAttribute('data-dia') + '"]');
        if(t && !t.classList.contains('active')) t.click();
        try{ window.scrollTo({ top: 0, behavior: 'smooth' }); }catch(e2){}
      });
      document.body.classList.add('jp-day-menu');
    }
    var idx = 0;
    DAYS.forEach(function(d, i){ if(d.id === state.currentDay) idx = i; });
    var etq = function(d, i){
      var n = 'D\u00cdA ' + (i + 1), l = String(typeof jpEtiquetaDia === 'function' ? jpEtiquetaDia(d) : (d.label || '')).split(' \u00b7 ').join(' - ').trim().toUpperCase();
      return (l && l !== n) ? n + ': ' + l : n;
    };
    /* v31: sin el emoji de calendario (en iPhone se dibuja con un número de fecha que no es la del día): SEM y DÍA quedan parejos */
    var h = '<b>' + escHtmlSafe(etq(DAYS[idx], idx)) + '</b><i>&#9662;</i>';
    if(btn.__h !== h){ btn.__h = h; btn.innerHTML = h; }
    var hp = DAYS.map(function(d, i){
      var hecho = false; try{ hecho = isDayDone(state.currentWeek, d.id); }catch(e){}
      var l = String(typeof jpEtiquetaDia === 'function' ? jpEtiquetaDia(d) : (d.label || '')).split(' \u00b7 ').join(' - ').trim().toUpperCase();
      return '<button type="button" role="option" data-dia="' + escHtmlSafe(d.id) + '" class="' + (i === idx ? 'on' : '') + '" aria-selected="' + (i === idx ? 'true' : 'false') + '"><b>D\u00cdA ' + (i + 1) + '</b><span class="jp-dp-t">' +
        escHtmlSafe(l) + '</span><small>' + (hecho ? '&#10003; HECHO' : (d.optional ? 'OPCIONAL' : '')) + '</small></button>';
    }).join('');
    if(pop.__h !== hp){ pop.__h = hp; pop.innerHTML = hp; }
  }
  function dias(){
    var cambio = false;
    [].forEach.call(document.querySelectorAll('.hdc-days-wrap .day-tab .tab-name'), function(n){
      var m = /(\d+)/.exec(n.textContent || '');
      if(m && n.textContent !== 'D\u00cdA ' + m[1]){ n.textContent = 'D\u00cdA ' + m[1]; cambio = true; }
    });
    var act = $('.hdc-days-wrap .day-tab.active'), wrap = $('.hdc-days-wrap .week-tabs');
    if(act && wrap && wrap.getAttribute('data-act') !== act.getAttribute('data-day')){
      wrap.setAttribute('data-act', act.getAttribute('data-day'));
      try{ wrap.scrollLeft = Math.max(0, act.offsetLeft - (wrap.clientWidth - act.offsetWidth) / 2); }catch(e){}
    }
  }
  /* v39 · RPE objetivo del día (función pura, para los tests): rirs = RIR que pautan los ejercicios del día (en la semana activa);
     semana = índice de la semana; ondulado = el día trae texto propio para esa semana (block.weekItems); metas = WEEKS_META.
     RPE = 10 − RIR. Sin ondular, se suma la diferencia de esfuerzo de la semana respecto de la S1 según el mesociclo (S2 +1, S3 +2, descarga −1...). */
  function rpeMedioSemana(txt){
    var s = String(txt || ''), m = /RPE\s*([\d.,]+)(?:\s*[-–]\s*([\d.,]+))?/i.exec(s);
    if(m){ var a = parseFloat(m[1].replace(',', '.')), b = m[2] ? parseFloat(m[2].replace(',', '.')) : a; return (a + b) / 2; }
    var r = /RIR\s*(\d+)(?:\s*[-–]\s*(\d+))?/i.exec(s);
    if(r){ var x = +r[1], y = r[2] != null ? +r[2] : x; return 10 - (x + y) / 2; }
    return null;
  }
  function jpRpeObjetivo(rirs, semana, ondulado, metas){
    rirs = (rirs || []).filter(function(n){ return typeof n === 'number' && !isNaN(n); });
    if(!rirs.length) return '';
    var lo = 10 - Math.max.apply(null, rirs), hi = 10 - Math.min.apply(null, rirs), d = 0;
    if(semana > 0 && !ondulado && metas){
      var m0 = rpeMedioSemana((metas[0] || {}).rpe), mw = rpeMedioSemana((metas[semana] || {}).rpe);
      if(m0 != null && mw != null) d = Math.round(mw - m0);
    }
    lo = Math.max(1, Math.min(10, lo + d)); hi = Math.max(1, Math.min(10, hi + d));
    return lo === hi ? String(lo) : lo + '-' + hi;
  }
  window.jpRpeObjetivo = jpRpeObjetivo;
  /* v45 · RPE OBJETIVO POR SEMANA, gradual (hipertrofia y fuerza): la base es el esfuerzo TÍPICO del día en la S1 (la mediana de lo que pautan sus ejercicios,
     no el rango mínimo-máximo, que mezclaba un core a RIR 2 con un básico a RIR 0 y daba «8-10» en S2 y S3 por igual); S2 suma medio punto, S3 un punto
     (el pico) y la S4 de descarga toma su propia pauta (o la base menos dos). Función pura (para los tests): rirsPorSemana[w] = RIR del día en la semana w. */
  function medianaRpe(rirs){
    var v = (rirs || []).filter(function(n){ return typeof n === 'number' && !isNaN(n); }).map(function(n){ return 10 - n; }).sort(function(a, b){ return a - b; });
    if(!v.length) return null;
    var m = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
    return Math.round(m * 2) / 2;
  }
  function fmtRpe(x){ x = Math.max(1, Math.min(10, Math.round(x * 2) / 2)); return x % 1 ? Math.floor(x) + '-' + Math.ceil(x) : String(x); }
  function esDescarga(meta){ meta = meta || {}; return !!meta.deload || /descarga|deload/i.test(String(meta.phase || '') + ' ' + String(meta.label || '')); }
  function jpRpeObjetivoSemana(rirsPorSemana, semana, metas){
    var base = medianaRpe((rirsPorSemana || [])[0]); if(base == null) return '';
    var w = semana || 0, meta = metas && metas[w];
    if(w > 0 && esDescarga(meta)){ var md = medianaRpe(rirsPorSemana[w]); return fmtRpe(md != null && md < base ? md : base - 2); }
    var paso = w <= 0 ? 0 : (w === 1 ? 0.5 : 1);
    return fmtRpe(Math.min(10, base + paso));
  }
  window.jpRpeObjetivoSemana = jpRpeObjetivoSemana;
  /* RIR de cada línea de un bloque («4x5-7 | RIR 1-2» → 1, 2); el texto de la semana w si el bloque lo trae, si no el de la S1 */
  function rirsDeLineas(lineas){
    var out = [];
    /* una línea = un valor: el punto medio de su rango («RIR 1-2» → 1,5), así un ejercicio no pesa doble */
    (lineas || []).forEach(function(l){ var m = /\bRIR\s*(\d+)(?:\s*[-–]\s*(\d+))?/i.exec(String(l || '')); if(m) out.push(m[2] != null ? (+m[1] + +m[2]) / 2 : +m[1]); });
    return out;
  }
  function rpeObjetivoPorDatos(){
    var dia = null; try{ dia = (DAYS || []).filter(function(d){ return d && d.id === state.currentDay; })[0] || null; }catch(e){}
    if(!dia) return '';
    var n = Math.max(4, (typeof WEEKS_META !== 'undefined' && WEEKS_META ? WEEKS_META.length : 4)), por = [];
    for(var w = 0; w < n; w++){
      var r = [];
      (dia.blocks || []).forEach(function(b){ if(!b || b.modalidad === 'calentamiento' || b.category === 'warmup') return; if(w > 0 && Array.isArray(b.weekItems) && b.weekItems[w] === false) return;      /* v118: semana sin programar */
        var ls = (w > 0 && Array.isArray(b.weekItems) && Array.isArray(b.weekItems[w]) && b.weekItems[w].length) ? b.weekItems[w] : b.items; r = r.concat(rirsDeLineas(ls)); });
      por.push(r);
    }
    return jpRpeObjetivoSemana(por, state.currentWeek || 0, typeof WEEKS_META !== 'undefined' ? WEEKS_META : null);
  }
  function rpeObjetivoDelDia(){
    try{ var porDatos = rpeObjetivoPorDatos(); if(porDatos) return porDatos; }catch(eP){}
    var rirs = [];
    [].forEach.call(document.querySelectorAll('.day-view .jp-db-rir b'), function(b){
      var m = /^(\d+)\s*(?:[-–]\s*(\d+))?\s*\+?$/.exec(String(b.textContent || '').replace(/^\s*RIR\s*/i, '').trim()); if(!m) return;
      rirs.push(+m[1]); if(m[2] != null) rirs.push(+m[2]);
    });
    var w = state.currentWeek || 0, dia = null;
    try{ dia = (DAYS || []).filter(function(d){ return d && d.id === state.currentDay; })[0] || null; }catch(e){}
    var ondulado = !!(w > 0 && dia && (dia.blocks || []).some(function(b){ return b && Array.isArray(b.weekItems) && Array.isArray(b.weekItems[w]) && b.weekItems[w].length; }));
    return jpRpeObjetivo(rirs, w, ondulado, typeof WEEKS_META !== 'undefined' ? WEEKS_META : null);
  }
  function brief(){
    var dh = $('.day-view .day-header'); if(!dh) return;
    var bls = Array.prototype.slice.call(document.querySelectorAll('.day-view .blocks-stack > .block'));
    var nB = window.jpPartes ? window.jpPartes.deBloques(bls).total : bls.length;      /* v120: un trabajo en partes («· parte 1» / «· parte 2») cuenta como un bloque, igual que en la Tabla */
    var kgN = 0; try{ kgN = calcularTonelajeSesion(); }catch(eT){}          /* total real calculado, no el texto del HUD (que puede estar a mitad de la animación) */
    var kg = kgN.toLocaleString('es-AR');
    var rir = 'RIR OBJ';
    try{ var m = /RIR\s*([0-9][0-9–-]*)/i.exec((WEEKS_META[state.currentWeek] || {}).rpe || ''); if(m) rir = 'RIR ' + m[1]; }catch(e){}
    /* las 3 métricas están siempre: grilla simétrica de 3 columnas (sin series registradas el tonelaje es 0, nunca un guion ni NaN) */
    var pildora = function(v, l, x){ return '<span><b>' + v + '</b><small>' + l + '</small>' + (x ? '<em class="jp-rir-hint">' + x + '</em>' : '') + '</span>'; };
    /* v36: el alumno ve RPE (esfuerzo del 1 al 10) en lugar de RIR; si la semana ya pauta RPE se muestra tal cual */
    var rpe = '';
    /* v39: el RPE OBJETIVO sale de lo que PAUTA EL DÍA en la semana activa (el RIR de sus ejercicios), no del texto general de la semana: las plantillas
       avanzadas escriben «RPE 9-10» en S1, S2 y S3 por igual (la progresión va en los kilos) y la cabecera quedaba clavada en 9-10 desde la S1.
       Si el plan no trae texto propio por semana (sin ondular), se suma la progresión del mesociclo respecto de la S1. Sin RIR en el día: el texto de la semana. */
    try{ rpe = rpeObjetivoDelDia(); }catch(eD){ rpe = ''; }
    try{
      if(!rpe && rir !== 'RIR OBJ' && typeof window.jpRpeDeRir === 'function') rpe = window.jpRpeDeRir(rir.replace('RIR ', ''));
      if(!rpe){ var mR = /RPE\s*([0-9][0-9.,–-]*)/i.exec((WEEKS_META[state.currentWeek] || {}).rpe || ''); if(mR) rpe = mR[1]; }
    }catch(eR){}
    /* v117: sin series con kilos (todo en %, peso corporal o escalas) el tonelaje no es «0»: se muestra «—» y la aclaración */
    var h = pildora(kgN > 0 ? kg : '&mdash;', 'KG TONELAJE', kgN > 0 ? '' : 'sin series con kg') + pildora(nB, nB === 1 ? 'BLOQUE' : 'BLOQUES') + pildora(rpe ? escHtmlSafe(rpe) : '&mdash;', 'RPE OBJETIVO', rpe ? 'esfuerzo del 1 al 10' : '');
    var hud = $('.jp-brief-hud', dh);
    if(!hud){ hud = document.createElement('div'); hud.className = 'jp-brief-hud'; dh.appendChild(hud); }
    if(hud.__h !== h){ hud.__h = h; hud.innerHTML = h; }
    var txt = (($('.day-view .rdy-foco-text') || {}).textContent || '').trim();
    var b = $('.jp-brief-dir', dh);
    if(txt && !b){
      b = document.createElement('button'); b.type = 'button'; b.className = 'jp-brief-dir';
      b.innerHTML = '&#128065;&#65039; VER FOCO DEL D&Iacute;A';      /* v109: sin jerga interna en la navegación del alumno */
      b.addEventListener('click', abrirDirectiva);
      dh.appendChild(b);
    } else if(!txt && b){ b.remove(); }
  }
  function abrirDirectiva(){
    var tit = (($('.day-view .rdy-foco-title') || {}).textContent || 'Foco técnico del día').trim();
    var txt = (($('.day-view .rdy-foco-text') || {}).textContent || '').trim();
    var m = $('#jpDirModal');
    if(!m){
      m = document.createElement('div'); m.id = 'jpDirModal'; m.className = 'jp-dir-modal';
      m.innerHTML = '<div class="jp-dir-box"><h4>FOCO DEL D&Iacute;A</h4><h3></h3><p></p><button type="button">Cerrar</button></div>';
      document.body.appendChild(m);
      m.addEventListener('click', function(e){ if(e.target === m || e.target.tagName === 'BUTTON') m.classList.remove('on'); });
    }
    m.querySelector('h3').textContent = tit;
    var pD = m.querySelector('p'); pD.removeAttribute('data-breve'); pD.textContent = txt; if(typeof window.jpBreve === 'function') window.jpBreve(pD);
    m.classList.add('on');
  }
  /* Stealth Pro: los emojis a color rompen la paleta; se envuelven en .jp-emo para teñirlos en un solo tono (ver CSS) */
  var RX_EMO_SB = /(?:\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDFFF]|[\u26A1\u23F1\u23F0\u26A0\u2795\u2728\u2B50\u2757\u23F3])\uFE0F?/g;
  function emojis(){
    if(!ES_SPORTS || document.body.classList.contains('cf-disc')) return;
    var raices = document.querySelectorAll('.day-view, .hd-compact'), pend2 = [];
    for(var r = 0; r < raices.length; r++){
      var tw = document.createTreeWalker(raices[r], NodeFilter.SHOW_TEXT, null), n;
      while((n = tw.nextNode())){
        var p = n.parentNode; if(!p || /^(?:SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(p.nodeName) || (p.classList && p.classList.contains('jp-emo'))) continue;
        RX_EMO_SB.lastIndex = 0;
        if(RX_EMO_SB.test(n.nodeValue)) pend2.push(n);
      }
    }
    pend2.forEach(function(n){
      var txt = n.nodeValue, fr = document.createDocumentFragment(), ult = 0, m;
      RX_EMO_SB.lastIndex = 0;
      while((m = RX_EMO_SB.exec(txt))){
        if(m.index > ult) fr.appendChild(document.createTextNode(txt.slice(ult, m.index)));
        var sp = document.createElement('span'); sp.className = 'jp-emo'; sp.textContent = m[0]; fr.appendChild(sp);
        ult = m.index + m[0].length;
      }
      if(ult < txt.length) fr.appendChild(document.createTextNode(txt.slice(ult)));
      n.parentNode.replaceChild(fr, n);
    });
  }
  function aplicar(){
    pend = 0;
    if(obs) obs.disconnect();
    try{ idBar(); semana(); diaMenu(); dias(); if(ES_SPORTS) brief(); }catch(e){}
    try{ emojis(); }catch(e){}
    if(obs) obs.observe(document.body, { childList:true, subtree:true, characterData:true });
  }
  function programar(){ if(pend) return; pend = setTimeout(aplicar, 90); }
  function montar(){
    document.body.classList.add(ES_SPORTS ? 'jp-mission' : 'jp-hdr-cf');
    obs = new MutationObserver(programar);
    document.addEventListener('jp:tonelaje', programar);        /* el tonelaje cambió (serie agregada, corregida o tildada): la píldora superior se repinta */
    aplicar();
    [300, 900, 2000].forEach(function(ms){ setTimeout(aplicar, ms); });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(montar, 400); });
  else setTimeout(montar, 400);
})();
