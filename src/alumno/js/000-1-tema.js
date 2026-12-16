/* =========================================================
   v83 · MODO CLARO / OSCURO (app del alumno)
   Se elige en Menú → Ajustes («Modo de pantalla»). Oscuro es el de siempre y el que arranca. Solo pone o saca la clase jp-claro del documento: los colores
   están en 131-v83-modo-claro.css. La preferencia queda en coachjp_alumno_tema ('claro' | 'oscuro'); sin almacenamiento, vale hasta cerrar la página.
   Va en el <head> para que la pantalla no parpadee en azul noche. API: window.jpTema = { actual, poner }.
========================================================= */
(function(){
  'use strict';
  var CLAVE = 'coachjp_alumno_tema', raiz = document.documentElement, valor = 'oscuro';
  function pintar(){
    raiz.classList.toggle('jp-claro', valor === 'claro');
    var m = document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content', valor === 'claro' ? '#E9EFFB' : '#0A0A0A');
    Array.prototype.forEach.call(document.querySelectorAll('#hdpTemaToggle [data-tema]'), function(b){ var on = b.getAttribute('data-tema') === valor; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  function poner(v){ valor = v === 'claro' ? 'claro' : 'oscuro'; try{ localStorage.setItem(CLAVE, valor); }catch(e){} pintar(); }
  try{ if(localStorage.getItem(CLAVE) === 'claro') valor = 'claro'; }catch(e){}
  pintar();
  document.addEventListener('DOMContentLoaded', pintar);
  document.addEventListener('click', function(e){ var b = e.target && e.target.closest ? e.target.closest('#hdpTemaToggle [data-tema]') : null; if(b) poner(b.getAttribute('data-tema')); });
  window.jpTema = { actual: function(){ return valor; }, poner: poner };
})();
