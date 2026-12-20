/* ============================================================
   BUILDER · PANEL «BLOQUES POR NIVEL» (v94)
   ------------------------------------------------------------
   · «Por nivel» junto a «Desde preset» y en Ctrl + K: elige familia, nivel (L3, L2, L1), variante y fatiga acumulada, con vista previa y los
     avisos del alumno (lesiones, prohibidos, sede). Abre con el nivel de la ficha y, si algo choca, con la variante que lo evita.
   · «Cambiar nivel» dentro de un bloque que salió de una plantilla: muestra qué cambia y qué queda (lo editado a mano) antes de aplicar.
   El motor es window.JPBN (src/coach/banco/30-bloques-nivel.js). Solo en planes de musculación; todo con Deshacer.
   ============================================================ */
(function(){
  'use strict';
  if(window.JPBNU) return;
  var N = window.JPBN; if(!N) return;
  var E = { fam: '', nivel: 2, variante: '', fatiga: false, bid: '', sug: '' };
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function aviso(t, k){ try{ if(typeof window.toast === 'function') window.toast(t, k); }catch(e){} }
  function alumno(){ try{ return S.athletes.filter(function(a){ return a.id === S.activeId; })[0] || null; }catch(e){ return null; } }
  function planA(){ try{ return window.plan(S.activeId); }catch(e){ return null; } }
  function deSports(){ var p = planA(); return !!p && !(p.meta && p.meta.mesoDisc === 'crossfit'); }
  function sel(){ return { fam: E.fam, nivel: E.nivel, variante: E.variante, fatiga: E.fatiga }; }
  function li(L, cls){ return L.length ? '<ul class="' + cls + '">' + L.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : ''; }
  function chip(k, v, on, lb, sub){ return '<button type="button" class="jpbn-c' + (on ? ' on' : '') + '" data-jpbn="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + (on ? 'true' : 'false') + '"><b>' + esc(lb) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</button>'; }

  function sugerir(){ E.variante = E.sug = N.sugerir(E.fam, E.nivel, alumno()); }
  function pintar(){
    var m = document.getElementById('jpbnPanel'); if(!m || m.hidden) return;
    var F = N.familia(E.fam), o = sel(), A = alumno(), p = planA(), d = null; try{ d = window.curDay(); }catch(e){}
    if(E.variante && !F.variantes[E.variante]){ E.variante = ''; o = sel(); }
    var dia = p && d ? p.dias.indexOf(d) : 0, B = N.armar(o), av = N.avisos(o, A), R = p ? N.revisarSemana(o, p, dia, E.bid || undefined) : { avisos: [], bloqueado: '', reemplaza: null };
    var proh = av.filter(function(x){ return x.k === 'prohibido'; }).length > 0, Q = null;
    if(E.bid){ var b = null; try{ b = window.findBlock(E.bid); }catch(e){} Q = b && N.proponer(b, o); }
    var mismo = Q && !Q.cambia.length, ver = Q ? Q.bloque : B, h = '';
    m.querySelector('.jpbn-tt').textContent = E.bid ? 'Cambiar nivel' : 'Bloques por nivel';
    if(!E.bid) h += '<div class="jpbn-g"><span class="jpbn-lb">Bloque</span><div class="jpbn-cs">' + N.FAM.map(function(f){ return chip('fam', f.id, f.id === E.fam, f.titulo, f.grupo); }).join('') + '</div></div>';
    h += '<div class="jpbn-g"><span class="jpbn-lb">Nivel</span><div class="jpbn-cs jpbn-n3">' + [3, 2, 1].map(function(n){ return chip('nivel', n, n === E.nivel, 'L' + n, N.NIV[n] + ' · ' + N.totalSeries({ fam: E.fam, nivel: n, variante: E.variante, fatiga: E.fatiga }) + ' series'); }).join('') + '</div></div>';
    h += '<div class="jpbn-g"><span class="jpbn-lb">Variante</span><div class="jpbn-cs">' + chip('var', '', !E.variante, 'Estándar') + Object.keys(F.variantes).map(function(v){ return chip('var', v, v === E.variante, F.variantes[v].lb); }).join('') + chip('fat', '1', E.fatiga, 'Fatiga acumulada') + '</div>' +
      (E.sug && E.sug === E.variante && A ? '<p class="jpbn-nota">Elegida por la ficha de ' + esc(A.nombre) + '.</p>' : '') + (E.fatiga ? '<p class="jpbn-nota">Una serie menos y un RIR más sobre el nivel elegido.</p>' : '') + '</div>';
    /* avisos: lo que frena primero */
    var rojos = (R.bloqueado ? [R.bloqueado] : []).concat(av.filter(function(x){ return x.k === 'prohibido'; }).map(function(x){ return x.t; }));
    var amar = av.filter(function(x){ return x.k !== 'prohibido'; }).map(function(x){ return x.t; }).concat(R.avisos, Q ? Q.avisos : []);
    if(R.reemplaza) h += '<p class="jpbn-cambio">Toma el lugar de <b>' + esc(R.reemplaza.ej) + '</b> en el Día ' + (R.reemplaza.dia + 1) + ', la bisagra más pesada de la semana.</p>';
    h += li(rojos, 'jpbn-av rojo') + li(amar, 'jpbn-av');
    if(Q) h += '<div class="jpbn-dif">' + (Q.cambia.length ? '<div><span class="jpbn-lb">Cambia</span>' + li(Q.cambia, 'jpbn-l') + '</div>' : '') + (Q.queda.length ? '<div><span class="jpbn-lb">Queda como lo dejaste</span>' + li(Q.queda, 'jpbn-l') + '</div>' : '') + '</div>';
    h += '<div class="jpbn-pre"><p class="jpbn-nom">' + esc(N.nombre(o)) + '</p><p class="jpbn-obj">' + esc(ver.objective) + '</p><ul class="jpbn-it">' + ver.items.map(function(l){
      var t = /^[A-F]\d\. |^[^\d|]+$/.test(l) && !/^Rest\b/.test(l); return '<li class="' + (t ? 'ej' : '') + '">' + esc(/^Rest (\d+)s$/.test(l) ? 'Descanso al cerrar la ronda: ' + /\d+/.exec(l)[0] + ' s' : l) + '</li>'; }).join('') + '</ul>' +
      '<details class="jpbn-tips"><summary>Ver las pautas</summary>' + String(ver.tips || '').split('\n').map(function(l){ var x = /^([^:]{3,60}):\s*(.+)$/.exec(l); return '<p>' + (x ? '<b>' + esc(x[1]) + '</b> ' + esc(x[2]) : esc(l)) + '</p>'; }).join('') + '</details></div>';
    var cu = m.querySelector('.jpbn-cu'), ab = cu.querySelector('.jpbn-tips') && cu.querySelector('.jpbn-tips').open;
    cu.innerHTML = h; if(ab) cu.querySelector('.jpbn-tips').open = true;
    var ok = m.querySelector('[data-jpbn="ok"]'); ok.disabled = proh || !!R.bloqueado || !!mismo || (!!E.bid && !Q);
    ok.textContent = E.bid ? (mismo ? 'Ya está en este nivel' : 'Aplicar el cambio') : (R.reemplaza ? 'Reemplazar en el Día ' + (R.reemplaza.dia + 1) : 'Agregar al Día ' + (dia + 1));
  }
  function panel(ab, bid){
    var m = document.getElementById('jpbnPanel');
    if(!m){
      m = document.createElement('div'); m.id = 'jpbnPanel'; m.className = 'jpp-modal jpbn-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Bloques por nivel'); m.hidden = true;
      m.innerHTML = '<div class="jpp-modal-c"><div class="jpp-pop-h"><b class="jpbn-tt"></b><button type="button" data-jpbn="x" aria-label="Cerrar">×</button></div><div class="jpbn-cu"></div>' +
        '<div class="jpp-pie"><button type="button" class="jpm-b" data-jpbn="x">Cancelar</button><button type="button" class="jpm-b jpp-prim" data-jpbn="ok"></button></div></div>';
      document.body.appendChild(m);
      m.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); panel(false); } });
    }
    if(ab === false){ m.hidden = true; return m; }
    if(!alumno()){ aviso('Elegí un alumno primero', 'warn'); return null; }
    if(!deSports()){ aviso('Los bloques por nivel son para planes de musculación', 'warn'); return null; }
    E.bid = bid || ''; E.fatiga = false;
    if(bid){
      var b = null; try{ b = window.findBlock(bid); }catch(e){}
      var R = N.reconocer(b); if(!R){ aviso('Este bloque ya no se parece a una plantilla por nivel', 'warn'); return null; }
      E.fam = R.o.fam; E.nivel = R.o.nivel; E.variante = R.o.variante; E.fatiga = R.o.fatiga; E.sug = '';
    } else { E.fam = E.fam || N.FAM[0].id; E.nivel = N.nivelDe(alumno()); sugerir(); }
    m.hidden = false; pintar(); m.querySelector('.jpp-modal-c').scrollTop = 0;
    var f = m.querySelector('[data-jpbn="nivel"].on'); try{ if(f) f.focus({ preventScroll: true }); }catch(e){}
    return m;
  }
  function confirmar(){
    var o = sel(), r = E.bid ? N.cambiar(E.bid, o, alumno()) : N.insertar(o, alumno());
    if(r.error){ aviso(r.error, 'warn'); return r; }
    panel(false);
    aviso(E.bid ? 'Nivel cambiado: ' + N.nombre(o) : (r.reemplazo ? 'Reemplazó a ' + r.reemplazo.ej + ' en el Día ' + (r.dia + 1) : 'Bloque agregado: ' + N.nombre(o)));
    return r;
  }

  /* ---------- botones en el Builder ---------- */
  function aplicar(){
    var si = deSports(), acc = document.querySelector('#dayPanel .jp-dayactions'), bt = acc && acc.querySelector('[data-jpbn="abrir"]');
    if(acc && si && !bt){
      bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn jps-desde'; bt.setAttribute('data-jpbn', 'abrir'); bt.textContent = 'Por nivel'; bt.title = 'Bloques por nivel: agrega un bloque armado en L3, L2 o L1'; bt.setAttribute('aria-label', 'Bloques por nivel');      /* corto a propósito: las cinco acciones del día entran en un renglón */
      var ref = acc.querySelector('[data-jps="panel"]') || acc.querySelector('[data-addsportsblock], [data-add]'); if(ref && ref.nextSibling) acc.insertBefore(bt, ref.nextSibling); else acc.appendChild(bt);
    } else if(bt && !si) bt.remove();
    [].forEach.call(document.querySelectorAll('#dayPanel .block'), function(el){
      var ta = el.querySelector('textarea[data-bf="items"]'), fila = el.querySelector('.jpbn-row'), R = null, id = ta && ta.getAttribute('data-b');
      if(ta && si){ try{ R = N.reconocer(window.findBlock(id)); }catch(e){} }
      if(!R){ if(fila) fila.remove(); return; }
      var tx = N.nombre(R.o);
      if(!fila){ fila = document.createElement('div'); fila.className = 'jpbn-row'; fila.innerHTML = '<span></span><button type="button" class="jpm-b" data-jpbn="cambiar">Cambiar nivel</button>'; ta.parentNode.insertBefore(fila, ta); }
      if(fila.firstChild.textContent !== tx) fila.firstChild.textContent = tx;
      fila.lastChild.setAttribute('data-b', id);
    });
  }
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target : null; if(!t) return;
    if(t.id === 'jpbnPanel'){ panel(false); return; }
    var m = t.closest('[data-jpbn]'); if(!m) return;
    var k = m.getAttribute('data-jpbn'), v = m.getAttribute('data-v');
    if(k === 'abrir') panel(true);
    else if(k === 'cambiar') panel(true, m.getAttribute('data-b'));
    else if(k === 'x') panel(false);
    else if(k === 'ok') confirmar();
    else {
      if(k === 'fam'){ E.fam = v; sugerir(); } else if(k === 'nivel'){ E.nivel = +v; if(!E.bid && E.variante === E.sug) sugerir(); } else if(k === 'var') E.variante = v; else if(k === 'fat') E.fatiga = !E.fatiga;
      pintar(); var f = document.querySelector('#jpbnPanel [data-jpbn="' + k + '"][data-v="' + v + '"]'); try{ if(f) f.focus({ preventScroll: true }); }catch(e2){}
    }
  });
  function comandos(){ return deSports() ? [{ g: 'Acción', t: 'Bloques por nivel…', run: function(){ panel(true); } }] : []; }
  var obs = null, pend = 0;
  function correr(){
    pend = 0; if(obs) obs.disconnect();
    try{ aplicar(); }catch(e){ console.warn('bloques por nivel', e); }
    var v = document.getElementById('v-builder'); if(obs && v) obs.observe(v, { childList: true, subtree: true });
  }
  function montar(){
    if(!document.getElementById('v-builder')) return;
    if(!obs && window.MutationObserver) obs = new MutationObserver(function(){ if(!pend) pend = setTimeout(correr, 160); });
    if(window.JPP && typeof window.JPP.sumarComandos === 'function' && !montar.__cmd){ montar.__cmd = 1; window.JPP.sumarComandos(comandos); }
    correr();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  [900, 2600].forEach(function(ms){ setTimeout(montar, ms); });
  window.JPBNU = { panel: panel, estado: E, pintar: pintar, confirmar: confirmar, aplicar: aplicar, comandos: comandos };
})();
