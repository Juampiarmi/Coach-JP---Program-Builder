/* =========================================================
   v86 · BUILDER EN ORDEN: LA PLANILLA PRIMERO
   Lo que se consulta de vez en cuando (estado y vigencia, mesociclo, avisos, ficha, volumen, lectura del día, objetivo y ficha del día) queda detrás de un renglón con su resumen.
   No mueve ni vuelve a crear nada: solo muestra u oculta con una clase en #v-builder, así los paneles conservan sus ids y sus botones. Arranca plegado; la elección dura mientras la pestaña esté abierta.
   API: window.JPOrden = { abrir, cerrar, abierto, mas, aplicar }.
   ========================================================= */
(function(){
  'use strict';
  if(window.JPOrden) return;
  var D = document, AB = false, MAS = false, obs = null, pend = 0;
  function v(){ return D.getElementById('v-builder'); }
  function tx(s){ var e = typeof s === 'string' ? D.querySelector(s) : s; return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function partes(){
    var out = [], est = tx('#btnPlanEstado').replace(/^[^A-Za-zÁÉÍÓÚáéíóúñÑ]*planificaci[oó]n\s*:?\s*/i, ''), av = D.querySelector('#alertsPanel .alert:not(.good) b');
    if(av) out.push(['mal', tx(av).replace(/ detectados?/, '')]);
    if(est) out.push(['', est.charAt(0).toUpperCase() + est.slice(1).toLowerCase()]);
    [].forEach.call(D.querySelectorAll('#jpFichaRapida .fr-t'), function(x){ if(!x.classList.contains('vacio')) out.push([x.classList.contains('warn') ? 'ojo' : '', tx(x)]); });
    var vol = tx('#volCard .vol-head .pill'); if(vol) out.push(['', vol.toLowerCase()]);
    var ob = D.getElementById('cfObjTa'); if(ob && ob.value.trim()) out.push(['', 'Objetivo: ' + ob.value.trim().replace(/\s+/g, ' ')]);
    return out;
  }
  function aplicar(){
    var w = D.getElementById('builderWrap'), s = v(); if(!w || !s) return;
    var b = D.getElementById('jpOrden');
    if(!b){
      b = D.createElement('button'); b.type = 'button'; b.id = 'jpOrden'; b.className = 'jp86-orden';
      b.innerHTML = '<b>Datos del plan y del alumno</b><span class="jp86-res"></span><i aria-hidden="true"></i>';
      b.addEventListener('click', function(){ poner(!AB); });
    }
    if(w.firstElementChild !== b) w.insertBefore(b, w.firstElementChild);
    if(s.classList.contains('jp86-simple') === AB) s.classList.toggle('jp86-simple', !AB);
    bloques();
    if(b.getAttribute('aria-expanded') !== String(AB)) b.setAttribute('aria-expanded', String(AB));
    var r = b.querySelector('.jp86-res'), ps = partes(), k = JSON.stringify(ps);
    if(r.__k !== k){ r.__k = k; r.textContent = ''; ps.forEach(function(p){ var e = D.createElement('span'); if(p[0]) e.className = p[0]; e.textContent = p[1]; r.appendChild(e); }); }
  }
  /* bloque abierto: las herramientas de todos los días a la vista; las ocasionales (versión, unir, separar, reemplazos, preset) detrás de «Más opciones» */
  function bloques(){
    var s = v(); if(s.classList.contains('jp86-mas') !== MAS) s.classList.toggle('jp86-mas', MAS);
    [].forEach.call(s.querySelectorAll('#dayPanel .block.jpl-on > .block-body'), function(c){
      var f = c.querySelector(':scope > .cf-fmt-tools:not(.sb-quick-pills)'); if(!f || !c.querySelector(':scope > .jpm-dosis, :scope > .jps-row')) return;
      var b = f.querySelector('.jp86-mas-b');
      if(!b){ b = D.createElement('button'); b.type = 'button'; b.className = 'btn sm ghost jp86-mas-b'; b.addEventListener('click', function(){ MAS = !MAS; bloques(); }); f.appendChild(b); }
      var t = MAS ? 'Menos opciones' : 'Más opciones'; if(b.textContent !== t){ b.textContent = t; b.setAttribute('aria-expanded', String(MAS)); }
    });
  }
  function poner(a){ AB = !!a; aplicar(); }
  function programar(){ if(pend) return; pend = setTimeout(function(){ pend = 0; aplicar(); }, 60); }
  function iniciar(){
    var s = v(); if(!s) return; aplicar();
    if(!obs && window.MutationObserver){ obs = new MutationObserver(programar); obs.observe(s, { childList: true, subtree: true }); }
    s.addEventListener('input', function(e){ if(e.target && e.target.id === 'cfObjTa') programar(); });
  }
  window.JPOrden = { abrir: function(){ poner(true); }, cerrar: function(){ poner(false); }, abierto: function(){ return AB; }, mas: function(x){ MAS = !!x; bloques(); }, aplicar: aplicar };
  if(D.readyState === 'loading') D.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
