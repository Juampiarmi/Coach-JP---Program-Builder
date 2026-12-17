/* COACH JP v3.0 · resguardo de arranque: la interfaz nunca queda bloqueada */
(function(){
  var D = document.documentElement;
  /* arranque sin saltos (v86): la pantalla de carga se levanta cuando el diseño FINAL ya está quieto, no a un tiempo fijo. Antes había un tope de 1,1 s que en un
     celular vencía con los estilos a medio llegar: se veía un escudo gigante sin estilo y los diseños viejos hasta que cargaba el último. Ahora:
     · no se mide nada hasta que terminó de leerse el documento (todos los estilos y módulos están al final del body);
     · después se espera a que la cabecera y la sesión mantengan su lugar durante 240 ms, con la tipografía cargada;
     · topes: 3,5 s desde que se leyó el documento y 15 s en total, para que nunca quede tapada. */
  D.classList.add('jp-hold');
  window.__jpHold = true;
  window.__jpSoltarHold = function(){
    if(!window.__jpHold) return;
    window.__jpHold = false;
    D.classList.remove('jp-hold');
  };
  setTimeout(window.__jpSoltarHold, 15000);
  var fuente = false;
  function conFuente(){ if(fuente) return; fuente = true; D.classList.add('jp-fuente'); }
  setTimeout(conFuente, 1500);
  (function pedirFuente(n){
    try{
      if(!document.fonts || !document.fonts.load){ conFuente(); return; }
      document.fonts.load('700 20px "Chakra Petch"', 'COACHJP').then(function(f){ if(f && f.length) conFuente(); else if(n) setTimeout(function(){ pedirFuente(n - 1); }, 100); }, conFuente);
    }catch(e){ conFuente(); }
  })(14);
  /* ¿dos medidas del diseño son la misma? (se toleran 3 px: los relojes y contadores de la pantalla los mueven) */
  function mismaForma(a, b){ return !!a && !!b && a.length === b.length && a.every(function(x, i){ return Math.abs(x - b[i]) <= 3; }); }
  window.__jpMismaForma = mismaForma;
  function forma(){
    var h = document.getElementById('hdCompact'), m = document.getElementById('mainContent');
    if(!h || !m || !m.firstElementChild) return null;
    return [h.getBoundingClientRect().height, m.getBoundingClientRect().top, m.getBoundingClientRect().height];
  }
  document.addEventListener('DOMContentLoaded', function(){
    var t0 = Date.now(), previa = null, quietas = 0;
    (function medir(){
      if(!window.__jpHold) return;
      var ya = Date.now() - t0, f = null; try{ f = forma(); }catch(e){}
      quietas = mismaForma(previa, f) ? quietas + 1 : 0; previa = f;
      if((ya >= 500 && quietas >= 4 && fuente) || ya >= 3500){ window.__jpSoltarHold(); return; }
      setTimeout(medir, 60);
    })();
  });
  /* preferencia de tamaño de texto: se aplica antes del primer pintado */
  try{ var _fz = localStorage.getItem('coachjp_fz'); if(_fz) D.setAttribute('data-fz', _fz); }catch(e){}
  function liberar(){
    if(window.__jpHold){ setTimeout(liberar, 60); return; }
    try{
      D.classList.remove('jp-cargando');
      D.style.visibility = 'visible';
      var s = document.getElementById('jpSplash');
      if(s){ s.classList.add('off'); if(s.parentNode) setTimeout(function(){ try{ s.parentNode.removeChild(s); }catch(e){} }, 240); }
      document.body && (document.body.style.visibility = 'visible');
    }catch(e){}
  }
  window.__jpLiberarUI = liberar;
  /* techo duro de 1.2s. Se reintenta: en un documento grande el temporizador
     puede dispararse antes de que el splash exista, y un disparo único fallaría. */
  (function reintentar(){
    var t0 = Date.now();
    (function tick(){
      var pasado = Date.now() - t0;
      var s = document.getElementById('jpSplash');
      if(pasado >= 1200 && (s || document.body)){ liberar(); if(!s || s.classList.contains('off')) return; }
      if(pasado < 15000) setTimeout(tick, 150);
    })();
  })();
  window.addEventListener('error', function(){ setTimeout(liberar, 40); });
  window.addEventListener('unhandledrejection', function(){ setTimeout(liberar, 40); });
})();
