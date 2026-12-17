/* =========================================================
   v53 · VISTA RÁPIDA DEL BLOQUE O DEL DÍA (Builder)
   Un toque para ver cómo queda en la app del alumno lo que se está editando, sin exportar ni abrir la previsualización completa:
     · botón «Ver en la app» en la cabecera de cada bloque (abre ese bloque) y «Plan» → «Ver el día en la app» / Ctrl+K (abre el día)
     · arma la app del alumno activo con el mismo compile() de siempre y la abre en la semana y el día que se están editando
     · BLOQUE / DÍA: solo ese bloque o el día completo; panel lateral en escritorio y pantalla completa en el celular
   Solo lectura: dentro de la vista la app no guarda progreso (saveProgress queda anulado en ese marco) y el plan no se toca.
   API: window.JPVR = { abrir(bloqueId?), cerrar, modo('bloque' | 'dia') }.
========================================================= */
(function(){
  'use strict';
  if(window.JPVR) return;
  var D = document;
  function S_(){ try{ return window.eval('S'); }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function aviso(t, k){ try{ if(typeof window.toast === 'function') window.toast(t, k); }catch(e){} }
  /* semana que se está editando: la marcada en la mesa; si no, la del estado de la vista */
  function semana(){
    var on = D.querySelector('#jpbMesa .jpm-s.on'); if(on) return parseInt(on.getAttribute('data-jpmwk'), 10) || 0;
    var S = S_(); return (S && S.ui && (typeof S.ui.week === 'number' ? S.ui.week : S.ui.cfWeek)) || 0;
  }
  function contexto(){
    var S = S_(), a = null, p = null;
    try{ a = S && S.activeId ? (S.athletes || []).filter(function(x){ return x.id === S.activeId; })[0] || null : null; p = a && typeof window.plan === 'function' ? window.plan(a.id) : null; }catch(e){}
    if(!a || !p || !p.dias) return null;
    var i = (S && S.ui && S.ui.day) || 0, d = p.dias[i]; if(!d) return null;
    return { ath: a, plan: p, idx: i, dia: d, w: semana() };
  }
  var EST = { bloque: '', modo: 'dia', ctx: null };
  var SVG_OJO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  function tituloBloque(id){ var b = null; try{ b = window.findBlock(id); }catch(e){} return (b && (b.titulo || b.title)) || 'Bloque'; }
  function cabecera(){
    var c = EST.ctx, dia = c.dia, nd = dia.short || ('Día ' + (c.idx + 1));
    var t = EST.modo === 'bloque' && EST.bloque ? tituloBloque(EST.bloque) : (dia.label || dia.title || 'Día completo');
    return '<div class="jpvr-h"><div class="jpvr-tt"><small>Vista del alumno · S' + (c.w + 1) + ' · ' + esc(nd) + '</small><b>' + esc(t) + '</b></div>' +
      '<div class="jpvr-seg" role="group" aria-label="Qué mostrar"><button type="button" data-jpvr="bloque"' + (EST.bloque ? '' : ' disabled') + ' aria-pressed="' + (EST.modo === 'bloque') + '"' + (EST.modo === 'bloque' ? ' class="on"' : '') + '>Bloque</button>' +
      '<button type="button" data-jpvr="dia" aria-pressed="' + (EST.modo === 'dia') + '"' + (EST.modo === 'dia' ? ' class="on"' : '') + '>Día</button></div>' +
      '<button type="button" class="jpvr-x" data-jpvr="cerrar" aria-label="Cerrar la vista">&times;</button></div>';
  }
  /* aplica BLOQUE / DÍA dentro de la app: oculta los otros bloques del día y lleva la vista al bloque (o arriba del día) */
  function aplicarModo(){
    var ov = D.getElementById('jpVR'), fr = ov && ov.querySelector('iframe'), fd = null;
    try{ fd = fr && fr.contentDocument; }catch(e){}
    if(!fd || !ov.__listo) return false;
    var st = fd.getElementById('jpvrModo');
    if(!st){ st = fd.createElement('style'); st.id = 'jpvrModo'; fd.head.appendChild(st); }
    var id = EST.bloque && EST.bloque.replace(/"/g, '');
    st.textContent = EST.modo === 'bloque' && id ? '.day-view .block:not([data-block-id="' + id + '"]){ display:none !important; }' : '';
    try{
      var el = EST.modo === 'bloque' && id ? fd.querySelector('.day-view .block[data-block-id="' + id + '"]') : fd.querySelector('.day-view');
      if(el) el.scrollIntoView({ block: 'start' }); else fr.contentWindow.scrollTo(0, 0);
    }catch(e){}
    var h = ov.querySelector('.jpvr-h'); if(h) h.outerHTML = cabecera();
    return true;
  }
  /* la app del alumno ya cargó: sin guardar progreso, en la semana y el día del Builder */
  function preparar(ov, fr, t0){
    var fw = null; try{ fw = fr.contentWindow; }catch(e){}
    var listo = false; try{ listo = !!(fw && typeof fw.renderMain === 'function' && fw.eval('typeof state') === 'object'); }catch(e){}
    if(!listo){ if(Date.now() - t0 > 12000){ var ld = ov.querySelector('.jpvr-load'); if(ld) ld.textContent = 'La vista tardó demasiado: probá otra vez'; return; } return setTimeout(function(){ preparar(ov, fr, t0); }, 120); }
    try{ fw.saveProgress = function(){}; }catch(e){}
    try{
      var st = fw.eval('state'), dias = fw.eval('typeof DAYS !== "undefined" ? DAYS : []'), wks = fw.eval('typeof WEEKS_META !== "undefined" ? WEEKS_META : []');
      if(wks[EST.ctx.w]) st.currentWeek = EST.ctx.w;
      if(dias.some(function(x){ return x && x.id === EST.ctx.dia.id; })) st.currentDay = EST.ctx.dia.id;
      fw.renderMain();
    }catch(e){ console.warn('vista rápida', e); }
    ov.__listo = true; ov.classList.add('listo');
    setTimeout(aplicarModo, 60);
  }
  function abrir(bloqueId){
    var c = contexto();
    if(!c){ aviso('Elegí un alumno con un plan para ver la vista rápida', 'warn'); return null; }
    var code = ''; try{ code = window.compile(c.ath); }catch(e){ aviso('No se pudo armar la vista del alumno', 'err'); return null; }
    cerrar();
    EST.ctx = c; EST.bloque = bloqueId || ''; EST.modo = bloqueId ? 'bloque' : 'dia';
    var ov = D.createElement('div'); ov.id = 'jpVR'; ov.className = 'jpvr';
    ov.innerHTML = '<div class="jpvr-bg" data-jpvr="cerrar"></div><div class="jpvr-p" role="dialog" aria-modal="true" aria-label="Vista rápida en la app del alumno">' + cabecera() +
      '<div class="jpvr-f"><div class="jpvr-load">Armando la vista del alumno…</div><iframe title="Vista rápida de la app del alumno"></iframe></div></div>';
    D.body.appendChild(ov);
    var fr = ov.querySelector('iframe');
    fr.addEventListener('load', function(){ preparar(ov, fr, Date.now()); });
    fr.srcdoc = code;
    setTimeout(function(){ ov.classList.add('on'); }, 10);
    return ov;
  }
  function cerrar(){ var ov = D.getElementById('jpVR'); if(!ov) return; var fr = ov.querySelector('iframe'); try{ if(fr) fr.srcdoc = ''; }catch(e){} ov.remove(); }
  function modo(m){ if(m === 'bloque' && !EST.bloque) return false; EST.modo = m === 'bloque' ? 'bloque' : 'dia'; return aplicarModo(); }
  D.addEventListener('click', function(e){
    var t = e.target; if(!t || !t.closest) return;
    var b = t.closest('[data-jpvr-b]'); if(b){ e.preventDefault(); abrir(b.getAttribute('data-jpvr-b')); return; }
    var a = t.closest('#jpVR [data-jpvr]'); if(!a) return;
    var k = a.getAttribute('data-jpvr'); e.preventDefault();
    if(k === 'cerrar') cerrar(); else modo(k);
  });
  D.addEventListener('keydown', function(e){ if(e.key === 'Escape' && D.getElementById('jpVR')) cerrar(); });
  /* botón en la cabecera de cada bloque (antes del grupo de íconos de la derecha) */
  function montar(){
    Array.prototype.forEach.call(D.querySelectorAll('#dayPanel .block .block-h'), function(h){
      if(h.querySelector(':scope > .jpvr-btn')) return;
      var inp = h.querySelector('input.bt[data-b]'); if(!inp) return;
      var btn = D.createElement('button'); btn.type = 'button'; btn.className = 'icon-btn jpvr-btn'; btn.setAttribute('data-jpvr-b', inp.getAttribute('data-b'));
      btn.title = 'Ver este bloque en la app del alumno'; btn.setAttribute('aria-label', 'Ver este bloque en la app del alumno'); btn.innerHTML = SVG_OJO;
      var sp = h.querySelector(':scope > .spacer'); h.insertBefore(btn, sp ? sp.nextSibling : null);
    });
  }
  var pend = 0;
  try{ new MutationObserver(function(){ if(pend) return; pend = setTimeout(function(){ pend = 0; montar(); }, 120); }).observe(D.body, { childList: true, subtree: true }); }catch(e){}
  montar();
  if(window.JPP && typeof window.JPP.sumarComandos === 'function'){
    window.JPP.sumarComandos(function(){ return [{ g: 'Acción', t: 'Vista rápida del día en la app del alumno', run: function(){ abrir(); } }]; });
  }
  window.JPVR = { abrir: abrir, cerrar: cerrar, modo: modo, montar: montar };
})();
