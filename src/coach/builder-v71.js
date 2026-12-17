/* =========================================================
   v71 · BUILDER Y EXPORTAR MÁS CLAROS (solo presentación y navegación: no toca planes, claves ni formatos)
     1 · «Explicación técnica del mesociclo» en partes que se escanean: objetivo arriba, una idea por renglón con su rótulo resaltado
         y el resto plegado en «Ver la explicación completa»
     2 · «Ir al bloque» desde los conflictos del Builder y desde las alertas de Exportar: cambia de día, abre el bloque, lo centra y lo marca
     3 · campos de texto que se leen enteros: Foco del coach, el texto del bloque y los campos largos de Exportar crecen con su contenido
   API para los tests: window.JP71.
========================================================= */
(function(){
  'use strict';
  if(window.JP71) return;
  var D = document;
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- 1 · explicación técnica en partes ---------- */
  /* corta en oraciones (punto + mayúscula); no corta «S1 base, S2 +2,5 %» ni decimales */
  function oraciones(t){
    return String(t || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/).map(function(x){ return x.trim(); }).filter(Boolean);
  }
  /* «Volumen semanal en series efectivas: pecho 9, …» → rótulo + texto; sin rótulo, va entero */
  function rotulo(o){
    var m = /^([^:]{3,48}):\s+(.+)$/.exec(o);
    return m && !/\d\s*$/.test(m[1]) ? '<b>' + esc(m[1]) + '</b> ' + esc(m[2]) : esc(o);
  }
  function explicacionHTML(objetivo, texto){
    var obj = String(objetivo || '').trim(), partes = oraciones(texto);
    if(!obj && !partes.length) return '';
    /* la primera oración suele ser el perfil («Masculino · 3 días · …»): va como bajada del objetivo */
    var perfil = partes.length && ((/·/.test(partes[0]) && partes[0].length < 220) || (/\//.test(partes[0]) && partes[0].length < 90)) ? partes.shift() : '';
    var VISIBLES = 3, h = '<div class="jp71-expl">' +
      '<p class="jp71-expl-obj"><span>Objetivo del bloque</span><b>' + esc(obj || 'Sin objetivo cargado') + '</b>' + (perfil ? '<em>' + esc(perfil) + '</em>' : '') + '</p>';
    if(partes.length){
      var li = function(o){ return '<li>' + rotulo(o) + '</li>'; };
      h += '<ul class="jp71-expl-l">' + partes.slice(0, VISIBLES).map(li).join('') + '</ul>';
      if(partes.length > VISIBLES) h += '<details class="jp71-expl-mas"><summary>Ver la explicación completa <span>' + (partes.length - VISIBLES) + ' más</span></summary><ul class="jp71-expl-l">' + partes.slice(VISIBLES).map(li).join('') + '</ul></details>';
    }
    return h + '</div>';
  }
  window.jpExplicacionMesoHTML = explicacionHTML;

  /* ---------- 2 · ir al bloque ---------- */
  function irABloque(dia, bid){
    if(typeof window.go === 'function'){ var vb = D.getElementById('v-builder'); if(!vb || vb.style.display === 'none') window.go('builder'); }
    var tab = D.querySelector('#dayTabs .tab[data-day="' + dia + '"]');
    if(tab && !tab.classList.contains('on')) tab.click();
    return new Promise(function(res){
      setTimeout(function(){
        var inp = bid && D.querySelector('#dayPanel .block-h [data-b="' + (window.CSS && CSS.escape ? CSS.escape(bid) : bid) + '"]'), bl = inp && inp.closest('.block');
        if(!bl){ res(false); return; }
        if(bl.classList.contains('jp-col')){ var cv = bl.querySelector('.jp-cv'); if(cv) cv.click(); }
        setTimeout(function(){
          var i2 = D.querySelector('#dayPanel .block-h [data-b="' + (window.CSS && CSS.escape ? CSS.escape(bid) : bid) + '"]'), b2 = i2 && i2.closest('.block');
          if(!b2){ res(false); return; }
          try{ b2.scrollIntoView({ block: 'center', behavior: 'smooth' }); }catch(e){ b2.scrollIntoView(); }
          b2.classList.remove('jp71-marca'); void b2.offsetWidth; b2.classList.add('jp71-marca');
          setTimeout(function(){ b2.classList.remove('jp71-marca'); }, 2600);
          res(true);
        }, 120);
      }, 160);
    });
  }
  D.addEventListener('click', function(ev){
    var t = ev.target && ev.target.closest ? ev.target : null; if(!t) return;
    var ir = t.closest('[data-jp71ir]');
    if(ir){ ev.preventDefault(); var p = String(ir.getAttribute('data-jp71ir')).split('|'); irABloque(parseInt(p[0], 10) || 0, p.slice(1).join('|')); return; }
    if(t.closest('[data-jp71conf]')){
      ev.preventDefault();
      if(typeof window.go === 'function') window.go('builder');
      setTimeout(function(){ if(window.JPOrden) window.JPOrden.abrir(); var ap = D.getElementById('alertsPanel'); if(ap) try{ ap.scrollIntoView({ block: 'center', behavior: 'smooth' }); }catch(e){} }, 200);
    }
  });
  D.addEventListener('keydown', function(ev){
    if((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.matches && ev.target.matches('.stat[data-jp71conf]')){ ev.preventDefault(); ev.target.click(); }
  });

  /* ---------- 3 · campos que crecen con su contenido ---------- */
  var SEL_AUTO = '#dayPanel textarea[data-df="focusText"], #dayPanel textarea[data-df="briefing"], #dayPanel .block-body > textarea[data-bf="items"], #expIdentity textarea.exp-largo';
  var NATIVO = false; try{ NATIVO = !!(window.CSS && CSS.supports && CSS.supports('field-sizing', 'content')); }catch(e){}
  function ajustarAlto(ta){
    if(NATIVO || !ta || !ta.isConnected || !ta.offsetParent) return;
    ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 2, Math.round(window.innerHeight * 0.7)) + 'px';
  }
  D.addEventListener('input', function(ev){ var t = ev.target; if(t && t.matches && t.matches(SEL_AUTO)) ajustarAlto(t); });
  function montar(){ if(NATIVO) return; Array.prototype.forEach.call(D.querySelectorAll(SEL_AUTO), ajustarAlto); }
  var pend = 0;
  try{ new MutationObserver(function(){ if(pend) return; pend = setTimeout(function(){ pend = 0; montar(); }, 160); }).observe(D.body, { childList: true, subtree: true }); }catch(e){}

  window.JP71 = { explicacionHTML: explicacionHTML, oraciones: oraciones, irABloque: irABloque, nativo: NATIVO };
})();
