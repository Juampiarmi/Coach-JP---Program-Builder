/* =========================================================
   v42 · SESIÓN MÁS ÁGIL (app del alumno)
   1 · CARGAS DE RM Y %: la calculadora de 1RM (Epley, la de siempre en #calcModal) se reordena (peso y reps lado a lado, reps de un toque, 1RM grande,
       tabla de %) y se puede abrir desde la hoja de registro con el peso y las reps de la serie. Abierta así, tocar un % lleva esa carga a la hoja.
       También queda en el menú del encabezado («Cargas de RM y %»): antes su único botón vivía en el encabezado viejo, oculto.
   2 · «SIGUE» EN EL DESCANSO: debajo del reloj de descanso, lo que viene (la serie siguiente con su carga sugerida, la ronda del biset o el
       ejercicio que sigue). Se toma del tablero de series que ya está en pantalla: no calcula ni guarda nada nuevo.
   Solo presentación y atajos: no hay claves nuevas; lo que se registra pasa por el «✓ Registrar» de siempre. API: window.jpRM, window.jpRestSigue.
========================================================= */
(function(){
  'use strict';
  if(window.jpRM) return;
  var D = document;
  function $(s, r){ return (r || D).querySelector(s); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function uni(){ try{ return window.CoachUnidad && window.CoachUnidad.actual() === 'lb' ? 'lb' : 'kg'; }catch(e){ return 'kg'; } }
  function suf(){ return uni() === 'lb' ? 'lbs' : 'kg'; }
  var IC_RM = '<svg class="jp-rm-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 6.5v11"/><path d="M17.5 6.5v11"/><path d="M3.5 9v6"/><path d="M20.5 9v6"/><path d="M6.5 12h11"/></svg>';
  var REPS_RAPIDAS = [1, 3, 5, 8, 10, 12];

  /* ---------- 1 · CARGAS DE RM Y % ---------- */
  var RM = { destino: null, nombre: '' };
  function modal(){ return D.getElementById('calcModal'); }
  function montar(){
    var m = modal(); if(!m) return null;
    var caja = m.querySelector('.modal'); if(!caja) return null;
    if(caja.getAttribute('data-rm') === '1') return caja;
    caja.setAttribute('data-rm', '1'); caja.classList.add('jp-rm');
    var h2 = caja.querySelector('.modal-head h2');
    if(h2) h2.innerHTML = '<span class="mh-icon jp-rm-hic">' + IC_RM + '</span> Cargas de RM y %';
    var w = D.getElementById('calcWeight'), r = D.getElementById('calcReps'), fw = w && w.closest('.field'), fr = r && r.closest('.field');
    var sub = D.createElement('p'); sub.className = 'jp-rm-sub';
    sub.textContent = 'Con una serie que ya hiciste (peso y reps) se estima tu 1RM y la carga para cada porcentaje.';
    var head = caja.querySelector('.modal-head'); if(head && head.nextSibling) caja.insertBefore(sub, head.nextSibling);
    var dest = D.createElement('div'); dest.className = 'jp-rm-dest'; dest.id = 'jpRmDest'; dest.hidden = true; caja.insertBefore(dest, sub.nextSibling);
    if(fw && fr){
      var fila = D.createElement('div'); fila.className = 'jp-rm-fila';
      fw.parentNode.insertBefore(fila, fw); fila.appendChild(fw); fila.appendChild(fr);       /* se mueven (no se clonan): los listeners de 007 siguen andando */
      var chips = D.createElement('div'); chips.className = 'jp-rm-reps'; chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Repeticiones de un toque');
      chips.innerHTML = REPS_RAPIDAS.map(function(n){ return '<button type="button" data-rmreps="' + n + '">' + n + '</button>'; }).join('');
      fila.parentNode.insertBefore(chips, fila.nextSibling);
    }
    caja.addEventListener('click', function(e){
      var b = e.target.closest && e.target.closest('[data-rmreps]');
      if(b){ var rr = D.getElementById('calcReps'); if(rr){ rr.value = b.getAttribute('data-rmreps'); rr.dispatchEvent(new Event('input', { bubbles: true })); } pintarChips(); return; }
      var c = e.target.closest && e.target.closest('#calcTable .calc-cell');
      if(c && RM.destino != null) usar(c);
    });
    caja.addEventListener('input', function(){ pintarChips(); setTimeout(marcarTabla, 0); });
    return caja;
  }
  function pintarChips(){
    var rr = D.getElementById('calcReps'), v = rr ? String(rr.value) : '';
    Array.prototype.forEach.call(D.querySelectorAll('#calcModal [data-rmreps]'), function(b){ b.classList.toggle('on', b.getAttribute('data-rmreps') === v); });
  }
  function rotulos(){
    var lw = D.querySelector('#calcModal label[for="calcWeight"]') || (D.getElementById('calcWeight') && D.getElementById('calcWeight').closest('.field').querySelector('label'));
    if(lw) lw.textContent = 'Peso (' + suf() + ')';
    var lr = D.getElementById('calcReps') && D.getElementById('calcReps').closest('.field').querySelector('label');
    if(lr) lr.textContent = 'Reps hechas';
    Array.prototype.forEach.call(D.querySelectorAll('#calcRound option'), function(o){ o.textContent = String(o.value).replace('.', ',') + ' ' + suf(); });
  }
  function marcarTabla(){
    var t = D.getElementById('calcTable'); if(!t) return;
    t.classList.toggle('jp-rm-usable', RM.destino != null);
    Array.prototype.forEach.call(t.querySelectorAll('.calc-cell'), function(c){
      if(RM.destino != null){ c.setAttribute('role', 'button'); c.setAttribute('tabindex', '0'); c.setAttribute('aria-label', 'Usar ' + (c.querySelector('.calc-val') || c).textContent + ' ' + suf() + ' en la serie'); }
      else { c.removeAttribute('role'); c.removeAttribute('tabindex'); c.removeAttribute('aria-label'); }
    });
  }
  function abrir(o){
    o = o || {};
    var caja = montar(); if(!caja) return false;
    rotulos();
    RM.destino = (o.destino != null && window.jpTablero && window.jpTablero.estado().items) ? o.destino : null;
    RM.nombre = o.nombre || '';
    var dest = D.getElementById('jpRmDest');
    if(dest){ dest.hidden = RM.destino == null; dest.innerHTML = RM.destino == null ? '' : 'Tocá un porcentaje para usar esa carga en <b>' + esc(RM.nombre || 'la serie') + '</b>'; }
    var w = D.getElementById('calcWeight'), r = D.getElementById('calcReps');
    if(o.kg != null && String(o.kg) !== '' && w) w.value = String(o.kg).replace(',', '.');
    if(o.reps != null && String(o.reps) !== '' && r) r.value = String(parseInt(o.reps, 10) || '');
    if(w) w.dispatchEvent(new Event('input', { bubbles: true }));
    pintarChips(); marcarTabla();
    var m = modal();
    if(typeof window.openModal === 'function') window.openModal(m); else if(m) m.classList.add('open');
    return true;
  }
  function cerrar(){
    var m = modal(); RM.destino = null;
    if(typeof window.closeModal === 'function') window.closeModal(m); else if(m) m.classList.remove('open');
  }
  function usar(c){
    var v = (c.querySelector('.calc-val') || c).textContent.trim(), n = RM.destino;
    if(!v || n == null || !window.jpTablero) return;
    window.jpTablero.fijar(n, 'kg', v);
    try{ if(navigator.vibrate) navigator.vibrate(15); }catch(e){}
    cerrar();
  }
  /* al cerrar la calculadora por la X, el fondo o Escape, se olvida el destino (la próxima vez abre como calculadora suelta) */
  D.addEventListener('click', function(e){ var t = e.target; if(t && (t.id === 'calcClose' || t.id === 'calcModal')) RM.destino = null; }, true);
  window.jpRM = { abrir: abrir, cerrar: cerrar, estado: function(){ return { destino: RM.destino, nombre: RM.nombre }; } };

  /* ---------- 2 · «SIGUE» EN EL DESCANSO ---------- */
  var ULT = null;      /* el último ejercicio tocado: { qk, qi } de su tarjeta de registro, o el bloque */
  function tarjetaDe(el){
    if(!el || !el.closest) return null;
    var c = el.closest('.jp-qc'); if(c) return c;
    var cont = el.closest('.jp-sb-ex, .jp-sb-biset, .jp-sb-board, .block');
    return cont ? cont.querySelector('.jp-qc') : null;
  }
  /* v120 · ORIGEN = el bloque desde el que se tocó algo sin tarjeta de registro (el descanso de un AMRAP, de una parte o de un bloque CrossFit, tocado en la
     tarjeta o desde la Tabla): ahí «Sigue» es lo que viene en el orden real del día. Con tarjeta de registro (Bodybuilding, series) sigue el camino de siempre */
  var ORIGEN = null, SIG = null;
  D.addEventListener('click', function(e){
    var c = tarjetaDe(e.target);
    if(c){ ULT = { qk: c.getAttribute('data-qk'), qi: c.getAttribute('data-qi'), blk: (c.closest('.block') || {}).getAttribute ? c.closest('.block').getAttribute('data-block-id') : '' }; ORIGEN = null; return; }
    var bl = e.target && e.target.closest ? e.target.closest('.block') : null;
    ORIGEN = bl ? { blk: bl, el: e.target, t: Date.now() } : null;      /* un toque fuera de los bloques (la hoja de registro, el menú) no deja un origen viejo */
  }, true);
  function nombreDe(card){
    var g = card.querySelector('.jp-tb'), a = g ? g.getAttribute('aria-label') || '' : '';
    return a.replace(/^Series de\s*/i, '').trim();
  }
  function textoFicha(card){
    var t = card.querySelector('.jp-tb-t.nx'); if(!t) return '';
    var v = t.querySelector('.jp-tb-v'), sj = t.getAttribute('data-sj');
    var nm = nombreDe(card), val = v ? v.textContent.trim() : '';
    return (sj === 'f' ? 'Serie final' : 'Serie ' + sj) + (nm ? ' · ' + nm : '') + (val && val !== '—' ? ' · ' + val : '');
  }
  function textoRonda(cont){
    var rt = cont && cont.querySelector('.jp-tb-rt.nx'); if(!rt) return '';
    var a = String(rt.getAttribute('aria-label') || ''), m = /^Ronda\s+(\d+)/.exec(a);
    return m ? 'Ronda ' + m[1] + (rt.closest('.jp-sb-biset') && /triset/i.test(rt.closest('.jp-sb-biset').textContent.slice(0, 60)) ? ' del triset' : ' del biset') : '';
  }
  function siguiente(){
    SIG = null;
    if(ORIGEN && ORIGEN.blk.isConnected && Date.now() - ORIGEN.t < 2000 && window.jpFicha && typeof window.jpFicha.siguienteDe === 'function'){
      var s = null; try{ s = window.jpFicha.siguienteDe(ORIGEN.blk, ORIGEN.el); }catch(eS){ s = null; }
      if(s && s.texto){ SIG = s; return s.texto; }
    }
    var cards = Array.prototype.slice.call(D.querySelectorAll('.jp-qc')).filter(function(c){ return c.offsetParent !== null || c.closest('.jp-tb-cerrado'); });
    var ix = -1;
    if(ULT){ cards.some(function(c, i){ if(c.getAttribute('data-qk') === ULT.qk && c.getAttribute('data-qi') === ULT.qi){ ix = i; return true; } return false; }); }
    var desde = ix >= 0 ? cards[ix] : null;
    if(desde){
      var reg = desde.closest('.jp-sb-biset-reg') || (desde.closest('.jp-sb-biset') && desde.closest('.jp-sb-biset').querySelector('.jp-sb-biset-reg'));
      var r = textoRonda(reg || desde.closest('.jp-sb-biset')); if(r) return r;
      var f = textoFicha(desde); if(f) return f;
    }
    for(var k = ix + 1; k < cards.length; k++){ var tx = textoFicha(cards[k]); if(tx) return tx; }
    if(ix < 0) return '';
    return 'Cierre del día: FINALIZAR DÍA Y ENVIAR REPORTE';
  }
  function restSigue(){
    var box = D.getElementById('rhNext'), tx = D.getElementById('rhNextTx'); if(!box || !tx) return '';
    var s = '';
    try{ s = siguiente(); }catch(e){ s = ''; }
    tx.textContent = s; box.hidden = !s;
    return s;
  }
  window.jpRestSigue = restSigue;
  /* v120 · al terminar o saltar ese descanso: la Tabla lleva a lo que decía «Sigue» (solo con ORIGEN; el flujo con tarjeta de registro no cambia) */
  window.jpRestFin = function(){
    var s = SIG; SIG = null;
    if(s && window.jpFicha && typeof window.jpFicha.irSiguiente === 'function'){ try{ return window.jpFicha.irSiguiente(s); }catch(e){} }
    return false;
  };

  /* ---------- 3 · menú del encabezado: «Cargas de RM y %» ---------- */
  D.addEventListener('click', function(e){
    var it = e.target && e.target.closest && e.target.closest('#jpUxMenu [data-uxm="rm"]'); if(!it) return;
    e.preventDefault(); e.stopPropagation();
    var m = D.getElementById('jpUxMenu'), bg = D.getElementById('jpUxMenuBg'), b = D.getElementById('jpUxMenuBtn');
    if(m) m.remove(); if(bg) bg.remove(); if(b) b.setAttribute('aria-expanded', 'false');
    setTimeout(function(){ abrir({}); }, 0);
  }, true);
})();
