/* =========================================================
   v84 · SUGERENCIAS AL ESCRIBIR EL EJERCICIO EN LA PLANILLA (Builder)
   Debajo de la celda del nombre aparece la lista de la biblioteca mientras se escribe (el mismo buscador de «Agregar ejercicio…»: español, inglés y alias,
   sin tildes). Elegir una escribe el nombre en la celda y la confirma como si se hubiera tipeado: cambia solo ese tramo y solo esa semana.
     · nada se elige solo: sin bajar con las flechas, Enter deja el nombre que escribió el coach
     · la lista flota sobre la página (no empuja ni ensancha la planilla), se abre hacia arriba si abajo no entra y sigue a la celda al desplazar
   No guarda nada por su cuenta. API (tests): window.JPSug = { abierta, cerrar }.
========================================================= */
(function(){
  'use strict';
  if(window.JPSug) return;
  var D = document, caja = null, campo = null, res = [], sel = -1;
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function lista(){ try{ return window.eval('S').exercises || []; }catch(e){ return []; } }
  function esNombre(t){ return !!t && t.classList && t.classList.contains('jpl-i') && (t.getAttribute('data-jplf') === 'nombre' || (t.getAttribute('data-jplf') === 'tramo' && t.getAttribute('aria-label') === 'Ejercicio')); }
  /* en los formatos libres el paréntesis es la aclaración del ejercicio y tiene su propia celda: va solo el nombre en español */
  function nombreDe(e){ return campo.getAttribute('data-jplf') === 'nombre' && e.en && e.en.toLowerCase() !== e.es.toLowerCase() ? e.es + ' (' + e.en + ')' : e.es; }
  function cerrar(){
    if(caja) caja.hidden = true;
    if(campo){ campo.removeAttribute('aria-expanded'); campo.removeAttribute('aria-controls'); campo.removeAttribute('aria-activedescendant'); }
    campo = null; res = []; sel = -1;
  }
  function ubicar(){
    if(!campo || !caja || caja.hidden) return;
    if(!campo.isConnected){ cerrar(); return; }
    var r = campo.getBoundingClientRect(), vv = window.visualViewport, alto = vv ? vv.height + vv.offsetTop : window.innerHeight, ancho = D.documentElement.clientWidth, m = 10;
    if(r.bottom < 0 || r.top > alto){ caja.style.visibility = 'hidden'; return; }
    var w = Math.min(Math.max(r.width, 360), ancho - m * 2), abajo = alto - r.bottom - m, arriba = r.top - m, sube = abajo < 190 && arriba > abajo;
    caja.style.visibility = ''; caja.style.width = w + 'px'; caja.style.left = Math.max(m, Math.min(r.left, ancho - m - w)) + 'px';
    caja.style.maxHeight = Math.max(120, Math.min(336, (sube ? arriba : abajo) - 6)) + 'px';
    caja.style.top = (sube ? Math.max(m, r.top - 6 - caja.offsetHeight) : r.bottom + 6) + 'px';
  }
  function marcar(i){
    sel = i; [].forEach.call(caja.querySelectorAll('.jps-o'), function(o, k){ o.classList.toggle('sel', k === i); o.setAttribute('aria-selected', String(k === i)); if(k === i) o.scrollIntoView({ block: 'nearest' }); });
    if(i >= 0) campo.setAttribute('aria-activedescendant', 'jpsO' + i); else campo.removeAttribute('aria-activedescendant');
  }
  function mostrar(t){
    var q = t.value.replace(/\s*\([^()]*\)?\s*$/, '').trim();
    if(!window.JPQ || q.length < 2){ cerrar(); return; }
    if(campo && campo !== t) cerrar();
    campo = t; sel = -1; res = window.JPQ.buscar(q, lista(), 8);
    if(!caja){ caja = D.createElement('div'); caja.id = 'jplSug'; caja.className = 'jps'; caja.setAttribute('role', 'listbox'); caja.setAttribute('aria-label', 'Ejercicios de la biblioteca'); D.body.appendChild(caja); }
    caja.innerHTML = res.length ? res.map(function(e, i){
      var v = !!(e.videoId || e.video);
      return '<button type="button" tabindex="-1" class="jps-o" role="option" id="jpsO' + i + '" aria-selected="false" data-i="' + i + '"><span><b>' + esc(e.es) + '</b>' + (e.en && e.en.toLowerCase() !== e.es.toLowerCase() ? '<small>' + esc(e.en) + '</small>' : '') + '</span>' + (v ? '<em>Video</em>' : '') + '</button>';
    }).join('') : '<p class="jps-v">No está en la biblioteca. Queda el nombre que escribas.</p>';
    caja.hidden = false; caja.scrollTop = 0; t.setAttribute('aria-expanded', 'true'); t.setAttribute('aria-controls', 'jplSug'); t.setAttribute('aria-autocomplete', 'list');
    ubicar();
  }
  function elegir(i){
    var e = res[i], t = campo; if(!e || !t) return;
    t.value = nombreDe(e); cerrar();
    t.dispatchEvent(new Event('change', { bubbles: true }));      /* la confirma la planilla: un solo tramo, solo esta semana, con deshacer */
  }
  D.addEventListener('input', function(ev){ if(esNombre(ev.target)) mostrar(ev.target); });
  D.addEventListener('keydown', function(ev){
    if(!campo || ev.target !== campo || !caja || caja.hidden || ev.isComposing) return;
    if(ev.key === 'ArrowDown' || ev.key === 'ArrowUp'){
      if(!res.length) return; ev.preventDefault(); ev.stopImmediatePropagation();
      var n = res.length + 1, k = (sel + 1 + (ev.key === 'ArrowDown' ? 1 : n - 1)) % n; marcar(k - 1);      /* −1 = lo escrito */
    }
    else if(ev.key === 'Enter' && sel >= 0){ ev.preventDefault(); ev.stopImmediatePropagation(); elegir(sel); }
    else if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopImmediatePropagation(); cerrar(); }
    else if(ev.key === 'Enter' || ev.key === 'Tab') cerrar();
  }, true);
  D.addEventListener('mousedown', function(ev){ if(caja && caja.contains(ev.target)) ev.preventDefault(); });      /* el toque no le saca el foco a la celda */
  D.addEventListener('click', function(ev){ var o = ev.target.closest && ev.target.closest('#jplSug .jps-o'); if(o){ ev.preventDefault(); ev.stopPropagation(); elegir(+o.getAttribute('data-i')); } }, true);
  D.addEventListener('focusout', function(ev){ if(ev.target === campo) cerrar(); });
  window.addEventListener('scroll', ubicar, true); window.addEventListener('resize', ubicar);
  if(window.visualViewport){ window.visualViewport.addEventListener('resize', ubicar); window.visualViewport.addEventListener('scroll', ubicar); }
  window.JPSug = { abierta: function(){ return !!(caja && !caja.hidden); }, cerrar: cerrar };
})();
