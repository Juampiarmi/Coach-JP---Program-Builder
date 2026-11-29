/* =========================================================
   v48 · BUSCADOR CON AUTOCOMPLETADO EN EL EDITOR DEL BLOQUE (Builder, pensado para el celular)
   Sobre el texto de cada bloque de Sports aparece «Agregar ejercicio…»: busca en la biblioteca (nombre en español o en inglés, sin tildes, por
   palabras), muestra hasta 8 resultados con su estado de video y, al elegir uno, lo agrega al texto del bloque en el formato de siempre
   («Nombre ES (Name EN)» + «3x10-12 | RIR 2»), antes de la línea de descanso y, si el bloque es un biset / triset, con la letra que sigue (A3.).
   El video se vincula solo por el nombre (como cualquier ejercicio de la biblioteca). Escribe por el mismo camino que el teclado (evento input
   del textarea → guardado de siempre); con ↑ ↓ Enter se elige sin mouse. API: window.JPQ = { buscar, insertar }.
========================================================= */
(function(){
  'use strict';
  if(window.JPQ) return;
  var D = document;
  function S_(){ try{ return window.eval('S'); }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nrm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  /* resultados ordenados: el nombre empieza con lo escrito > alguna palabra empieza > contiene todas las palabras; con video primero ante el empate */
  function buscar(q, lista, max){
    var t = nrm(q); if(t.length < 2) return [];
    var ws = t.split(' '), out = [];
    (lista || []).forEach(function(e){
      if(!e || !e.es) return;
      var es = nrm(e.es), en = nrm(e.en), todo = es + ' ' + en;
      if(!ws.every(function(w){ return todo.indexOf(w) >= 0; })) return;
      var p = es.indexOf(t) === 0 || en.indexOf(t) === 0 ? 0 : ((' ' + todo).indexOf(' ' + ws[0]) >= 0 ? 1 : 2);
      out.push({ e: e, p: p, v: (e.videoId || e.video) ? 0 : 1 });
    });
    out.sort(function(a, b){ return (a.p - b.p) || (a.v - b.v) || String(a.e.es).length - String(b.e.es).length || String(a.e.es).localeCompare(String(b.e.es)); });
    return out.slice(0, max || 8).map(function(x){ return x.e; });
  }
  function nombreDe(e){ return e.en && nrm(e.en) !== nrm(e.es) ? e.es + ' (' + e.en + ')' : e.es; }
  /* inserta el ejercicio en el texto: antes de la línea de descanso; con letra si el bloque ya usa A1. / B2. ... */
  function insertar(ta, e, dosis){
    var ls = String(ta.value || '').split('\n'), resto = -1;
    ls.forEach(function(l, i){ if(/^\s*(?:rest|descanso|pausa)\b/i.test(l)) resto = i; });
    var cods = ls.map(function(l){ var m = /^\s*([A-F])(\d{1,2})[.)]\s/i.exec(l); return m ? { L: m[1].toUpperCase(), n: +m[2] } : null; }).filter(Boolean);
    var pre = '';
    if(cods.length){ var u = cods[cods.length - 1]; pre = u.L + (u.n + 1) + '. '; }
    var nuevas = [pre + nombreDe(e), dosis || '3x10-12 | RIR 2'];
    if(resto >= 0) Array.prototype.splice.apply(ls, [resto, 0].concat(nuevas));
    else { if(ls.length && !String(ls[ls.length - 1]).trim()) ls.pop(); ls = ls.concat(nuevas); }
    ta.value = ls.join('\n').replace(/^\n+/, '');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    return ta.value;
  }
  /* ---------- UI ---------- */
  function cajaHtml(){
    return '<div class="jpq" data-jpq="1"><div class="jpq-in"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>' +
      '<input type="search" class="jpq-q" placeholder="Agregar ejercicio… (nombre en español o inglés)" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Buscar un ejercicio para agregar al bloque" aria-autocomplete="list"></div>' +
      '<div class="jpq-l" role="listbox" hidden></div></div>';
  }
  function montar(){
    Array.prototype.forEach.call(D.querySelectorAll('#dayPanel .block-body > textarea[data-bf="items"]'), function(ta){
      var body = ta.parentNode; if(!body || body.querySelector(':scope > .jpq')) return;
      var w = D.createElement('div'); w.innerHTML = cajaHtml(); var caja = w.firstChild;
      body.insertBefore(caja, ta);
    });
  }
  function pintarLista(caja, res, sel){
    var l = caja.querySelector('.jpq-l');
    if(!res.length){ var q = caja.querySelector('.jpq-q').value.trim(); l.innerHTML = q.length >= 2 ? '<div class="jpq-vacio">Sin coincidencias en la biblioteca</div>' : ''; l.hidden = q.length < 2; return; }
    l.innerHTML = res.map(function(e, i){
      var vid = !!(e.videoId || e.video);
      return '<button type="button" class="jpq-o' + (i === sel ? ' sel' : '') + '" role="option" aria-selected="' + (i === sel) + '" data-jpqi="' + i + '"><span class="jpq-t"><b>' + esc(e.es) + '</b>' + (e.en && nrm(e.en) !== nrm(e.es) ? '<small>' + esc(e.en) + '</small>' : '') + '</span>' +
        '<em class="' + (vid ? 'v' : 'nv') + '">' + (vid ? 'VIDEO' : 'SIN VIDEO') + '</em></button>';
    }).join('');
    l.hidden = false;
  }
  var ESTADO = new WeakMap();
  D.addEventListener('input', function(ev){
    var q = ev.target; if(!q || !q.classList || !q.classList.contains('jpq-q')) return;
    var caja = q.closest('.jpq'), S = S_(), res = buscar(q.value, (S && S.exercises) || [], 8);
    ESTADO.set(caja, { res: res, sel: res.length ? 0 : -1 }); pintarLista(caja, res, res.length ? 0 : -1);
  });
  function elegir(caja, i){
    var st = ESTADO.get(caja), e = st && st.res[i]; if(!e) return;
    var ta = caja.parentNode.querySelector(':scope > textarea[data-bf="items"]'); if(!ta) return;
    insertar(ta, e);
    var q = caja.querySelector('.jpq-q'); q.value = ''; caja.querySelector('.jpq-l').hidden = true; ESTADO.delete(caja);
    try{ if(typeof window.toast === 'function') window.toast('Agregado: ' + e.es + ((e.videoId || e.video) ? ' · con video' : '')); }catch(e2){}
  }
  D.addEventListener('keydown', function(ev){
    var q = ev.target; if(!q || !q.classList || !q.classList.contains('jpq-q')) return;
    var caja = q.closest('.jpq'), st = ESTADO.get(caja); if(!st || !st.res.length) return;
    if(ev.key === 'ArrowDown' || ev.key === 'ArrowUp'){ ev.preventDefault(); st.sel = (st.sel + (ev.key === 'ArrowDown' ? 1 : st.res.length - 1)) % st.res.length; pintarLista(caja, st.res, st.sel); }
    else if(ev.key === 'Enter'){ ev.preventDefault(); elegir(caja, st.sel < 0 ? 0 : st.sel); }
    else if(ev.key === 'Escape'){ caja.querySelector('.jpq-l').hidden = true; }
  });
  D.addEventListener('mousedown', function(ev){ if(ev.target.closest && ev.target.closest('.jpq-o')) ev.preventDefault(); });      /* que el toque no le saque el foco al campo antes del click */
  D.addEventListener('click', function(ev){
    var o = ev.target.closest && ev.target.closest('.jpq-o'); if(o){ ev.preventDefault(); elegir(o.closest('.jpq'), parseInt(o.getAttribute('data-jpqi'), 10)); return; }
    Array.prototype.forEach.call(D.querySelectorAll('.jpq-l:not([hidden])'), function(l){ if(!l.parentNode.contains(ev.target)) l.hidden = true; });
  });
  var pend = 0;
  try{ new MutationObserver(function(){ if(pend) return; pend = setTimeout(function(){ pend = 0; montar(); }, 120); }).observe(D.body, { childList: true, subtree: true }); }catch(e){}
  montar();
  window.JPQ = { buscar: buscar, insertar: insertar, montar: montar };
})();
