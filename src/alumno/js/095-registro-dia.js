/* =========================================================
   v110 · REGISTRO DEL DÍA: botón «+» en la cabecera, en la fila Semana | Día (y en la barra fija del día al desplazarse)
   Abre una ventana con todos los ejercicios del día que tienen registro de cargas. Al tocar un ejercicio se despliegan
   sus series (Serie 1, Serie 2…, con lo ya anotado o lo sugerido) y al tocar una serie se abre LA MISMA hoja de registro
   de la tarjeta (#jpTbSheet: KG/LBS, % RM, «Repetir», «✓ y descansar»), disparando el botón de esa serie en su tarjeta.
     · No guarda nada por su cuenta: el guardado, las claves, el historial y la unidad son los de la tarjeta (qrGuardarSerie).
     · La lista se vuelve a leer al cerrar la hoja, así se ve al instante lo registrado.
     · Solo los ejercicios con carga van a la lista principal y al contador. Los que la tarjeta marca sin kg (clase sinkg:
       peso corporal sin lastre, banda, isométricos, cuerda, HSW, cal / metros de CrossFit) quedan en «Sin carga / Notas»,
       plegada, para anotar reps o tiempo con la misma hoja si el alumno quiere.
     · Oculto al imprimir. 44 px de toque.
   API: window.jpRegDia = { abrir(op), cerrar(), modelo(), poner() } · abrir({ foco: clave }) abre con ese ejercicio desplegado (toque en la Tabla)
========================================================= */
(function(){
  'use strict';
  var D = document, ABIERTO = {}, SEC = false, desde = null, PREVIO = null;      /* PREVIO: lo desplegado antes de abrir desde la Tabla (se restituye al cerrar) */
  var IC_MAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13"/></svg>';
  var IC_CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 10l4 4 4-4"/></svg>';
  function $$(s, r){ return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function plano(el){ return String(el ? el.textContent : '').replace(/\s+/g, ' ').trim(); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function dv(){ return D.querySelector('.day-view.active'); }

  /* ---------- lectura de las tarjetas de registro del día ---------- */
  function tarjetas(){ var d = dv(); return d ? $$('.jp-qc', d).filter(function(c){ return !!c.querySelector('.jp-tb > .jp-tb-t:not(.jp-qc-add)'); }) : []; }
  function clave(c){ return (c.getAttribute('data-qk') || '') + '#' + (c.getAttribute('data-qi') || ''); }
  function nombre(c){
    var g = c.querySelector('.jp-tb'), n = String(g && g.getAttribute('aria-label') || '').replace(/^(Series|Cortes)\s+de\s+/i, '').replace(/\s+[x×](?:\s*\d+(?:\s*reps?)?)?\s*$/, '').trim();      /* «Prone Barbell Row x» / «… x 8» (CF) → sin la x suelta; «Cruce en X» (mayúscula) queda */
    if(window.jpEC && typeof window.jpEC.corto === 'function'){ try{ n = window.jpEC.corto(n) || n; }catch(e){} }      /* el mismo nombre corto de la tabla */
    return n;
  }
  function series(c){
    return $$('.jp-tb > .jp-tb-t', c).filter(function(t){ return !t.classList.contains('jp-qc-add'); }).map(function(t){
      var lb = plano(t.querySelector('small')), v = plano(t).slice(lb.length).trim();
      return { sj: t.getAttribute('data-sj'), lb: lb, v: v, on: t.classList.contains('on'), nx: t.classList.contains('nx'), lock: !!t.disabled || t.classList.contains('lock'), aria: t.getAttribute('aria-label') || lb };
    });
  }
  function modelo(){
    return tarjetas().map(function(c){
      var s = series(c);
      return { k: clave(c), cod: plano(c.querySelector('.jp-qc-tg-id')).replace(/^·\s*/, ''), nombre: nombre(c), series: s, hechas: s.filter(function(x){ return x.on; }).length, sinCarga: c.classList.contains('sinkg'), card: c };
    });
  }

  /* ---------- botón «+» ---------- */
  function boton(cl){
    var b = D.createElement('button'); b.type = 'button'; b.className = 'jp-rg-mas ' + cl; b.setAttribute('data-rgabrir', '1');
    b.setAttribute('aria-label', 'Registrar cargas del día'); b.setAttribute('aria-haspopup', 'dialog'); b.title = 'Registrar cargas'; b.innerHTML = IC_MAS;
    return b;
  }
  function poner(){
    var top = D.querySelector('#hdCompact .hdc-days-row');
    if(top && !top.querySelector(':scope > .jp-rg-mas')){ var m = top.querySelector(':scope > .hdc-days-wrap, :scope > .jp-wk-pop'); top.insertBefore(boton('jp-rg-mas-hd'), m || null); }
    var mb = D.getElementById('jpMiniBar');
    if(mb && !mb.querySelector(':scope > .jp-rg-mas')){ var tm = mb.querySelector(':scope > .jmb-timer'); mb.insertBefore(boton('jp-rg-mas-mb'), tm || null); }
    return !!top;
  }

  /* ---------- ventana ---------- */
  function htmlLista(M){
    var con = M.filter(function(e){ return !e.sinCarga; }), sin = M.filter(function(e){ return e.sinCarga; });
    var h = con.length ? htmlEjs(con) : '<p class="jp-rg-vacio">Hoy no hay ejercicios con carga para registrar.</p>';
    if(sin.length){
      var hs = 0, ts = 0; sin.forEach(function(e){ hs += e.hechas; ts += e.series.length; });
      h += '<div class="jp-rg-sec' + (SEC ? ' abierto' : '') + '"><button type="button" class="jp-rg-sec-b" data-rgsec="1" aria-expanded="' + SEC + '">' +
        '<span>Sin carga / Notas</span><em aria-label="' + sin.length + ' ejercicios sin carga">' + sin.length + '</em>' + (hs ? '<b class="jp-rg-sec-av">' + hs + '/' + ts + '</b>' : '') + '<i class="jp-rg-chev">' + IC_CHEV + '</i></button>' +
        (SEC ? '<p class="jp-rg-sec-nota">Opcional: reps o tiempo, sin kilos.</p>' + htmlEjs(sin) : '') + '</div>';
    }
    return h;
  }
  function htmlEjs(M){
    return '<ul class="jp-rg-l">' + M.map(function(e){
      var ab = !!ABIERTO[e.k], tot = e.series.length, listo = tot && e.hechas === tot;
      return '<li class="jp-rg-ej' + (ab ? ' abierto' : '') + (listo ? ' listo' : '') + '">' +
        '<button type="button" class="jp-rg-ej-b" data-rgej="' + esc(e.k) + '" aria-expanded="' + ab + '">' +
          (e.cod ? '<b class="jp-rg-cod">' + esc(e.cod) + '</b>' : '') + '<span class="jp-rg-nom">' + esc(e.nombre) + '</span>' +
          '<em class="jp-rg-av" aria-label="' + e.hechas + ' de ' + tot + ' series registradas">' + e.hechas + '/' + tot + '</em><i class="jp-rg-chev">' + IC_CHEV + '</i></button>' +
        (ab ? '<div class="jp-rg-sets" role="group" aria-label="Series de ' + esc(e.nombre) + '">' + e.series.map(function(s){
          return '<button type="button" class="jp-rg-s' + (s.on ? ' on' : (s.nx ? ' nx' : '')) + (s.lock ? ' lock' : '') + '" data-rgs="' + esc(e.k + '|' + s.sj) + '" aria-label="' + esc(s.aria) + '"' + (s.lock ? ' disabled' : '') + '>' +
            '<small>' + esc(s.lb) + '</small><b>' + esc(s.v || '—') + '</b></button>';
        }).join('') + '</div>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  function pintar(){
    var m = D.getElementById('jpRegDia'); if(!m) return;
    var M = modelo(), l = m.querySelector('.jp-rg-cuerpo'), y = l ? l.scrollTop : 0;
    var tot = 0, he = 0; M.forEach(function(e){ if(e.sinCarga) return; tot += e.series.length; he += e.hechas; });      /* el contador cuenta solo las series con carga */
    var av = m.querySelector('.jp-rg-tot'); if(av){ av.textContent = he + '/' + tot; av.setAttribute('aria-label', he + ' de ' + tot + ' series registradas hoy'); }
    if(l){ l.innerHTML = htmlLista(M); l.scrollTop = y; }
  }
  function abrir(op){
    cerrar(true); poner();
    var M = modelo(), foco = op && op.foco ? String(op.foco) : '';
    var conC = M.filter(function(e){ return !e.sinCarga; }); SEC = false;
    if(conC.length === 1) ABIERTO[conC[0].k] = 1;      /* un solo ejercicio con carga: ya desplegado */
    if(foco){ PREVIO = ABIERTO; ABIERTO = {}; ABIERTO[foco] = 1; if(M.some(function(e){ return e.k === foco && e.sinCarga; })) SEC = true; }      /* v110: tocado en la Tabla (A1, A2…): sus series a la vista */
    var m = D.createElement('div'); m.id = 'jpRegDia'; m.className = 'jp-rg';
    var dia = plano((dv() || D).querySelector('.day-title'));
    m.innerHTML = '<div class="jp-rg-box" role="dialog" aria-modal="true" aria-labelledby="jpRegDiaT">' +
      '<div class="jp-rg-h"><div class="jp-rg-t" id="jpRegDiaT"><small>Registro del día</small><span>' + esc(dia || 'Sesión de hoy') + '</span></div>' +
      '<b class="jp-rg-tot"></b><button type="button" class="jp-rg-x" data-rgx="1" aria-label="Cerrar">&times;</button></div>' +
      '<div class="jp-rg-cuerpo"></div></div>';
    D.body.appendChild(m); pintar();
    desde = D.activeElement; var x = m.querySelector('[data-rgx]');
    var fb = foco ? $$('[data-rgej]', m).filter(function(b){ return b.getAttribute('data-rgej') === foco; })[0] : null;
    if(fb){ fb.focus(); try{ (fb.closest('.jp-rg-ej') || fb).scrollIntoView({ block: 'nearest' }); }catch(e){} } else if(x) x.focus();
    return m;
  }
  function cerrar(sinFoco){
    var m = D.getElementById('jpRegDia'); if(!m) return;
    m.remove(); if(!sinFoco && desde && desde.focus){ try{ desde.focus(); }catch(e){} }
    desde = null;
    if(PREVIO){ ABIERTO = PREVIO; PREVIO = null; }      /* abrir desde A1/A2 no deja ese ejercicio desplegado para el «+» */
  }
  function serie(dato){
    var p = String(dato || '').split('|'), sj = p.pop(), k = p.join('|');
    var c = tarjetas().filter(function(x){ return clave(x) === k; })[0]; if(!c) return false;
    var t = $$('.jp-tb > .jp-tb-t', c).filter(function(x){ return x.getAttribute('data-sj') === sj; })[0];
    if(!t || t.disabled) return false;
    t.click();      /* la hoja de registro de la tarjeta, tal cual (se abre por encima de esta ventana) */
    return true;
  }

  /* ---------- eventos ---------- */
  D.addEventListener('click', function(e){
    var t = e.target; if(!t || !t.closest) return;
    if(t.closest('[data-rgabrir]')){ e.preventDefault(); abrir(); return; }
    if(!D.getElementById('jpRegDia')) return;
    if(t.closest('[data-rgx]') || t.id === 'jpRegDia'){ cerrar(); return; }
    var ej = t.closest('[data-rgej]'); if(ej){ var k = ej.getAttribute('data-rgej'); if(ABIERTO[k]) delete ABIERTO[k]; else ABIERTO[k] = 1; pintar(); var b = $$('#jpRegDia [data-rgej]').filter(function(x){ return x.getAttribute('data-rgej') === k; })[0]; if(b) b.focus(); return; }
    var s = t.closest('[data-rgs]'); if(s){ serie(s.getAttribute('data-rgs')); return; }
    if(t.closest('[data-rgsec]')){ SEC = !SEC; pintar(); var sb = D.querySelector('#jpRegDia [data-rgsec]'); if(sb) sb.focus(); return; }
  });
  D.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && D.getElementById('jpRegDia') && !D.documentElement.classList.contains('jp-tbs-on')){ e.stopPropagation(); cerrar(); }      /* con la hoja abierta, Escape cierra solo la hoja */
  }, true);
  /* al cerrarse la hoja de registro (lo anotado ya está en la tarjeta) se vuelve a leer la lista */
  new MutationObserver(function(){
    if(D.getElementById('jpRegDia') && !D.documentElement.classList.contains('jp-tbs-on')) setTimeout(pintar, 420);
  }).observe(D.documentElement, { attributes: true, attributeFilter: ['class'] });
  /* la cabecera y la barra del día se arman en otros módulos: el «+» se repone si hace falta */
  var intentos = 0;
  (function vigilar(){ poner(); intentos++; setTimeout(vigilar, intentos < 10 ? 300 : 2000); })();      /* dos búsquedas cada 2 s: costo despreciable */

  window.jpRegDia = { abrir: abrir, cerrar: cerrar, modelo: modelo, poner: poner, serie: serie };
})();
