/* =========================================================
   v72 · RÓTULOS SIN CORTES SUELTOS (app del alumno)
   1 · «[ BIOMECÁNICA APLICADA · FUERZA ] // 17 MIN»: en pantallas angostas el corte caía antes del «·» y dejaba «· FUERZA ]» suelto
       en el renglón siguiente. Las palabras se agrupan (la última del rótulo con su «·», la categoría con su «]» y «// 17 MIN» entero)
       para que el renglón corte después del separador: «[ BIOMECÁNICA APLICADA ·» / «FUERZA ] // 17 MIN».
   2 · «ACTIVACIÓN · 4 EJERCICIOS»: el conteo va en un span propio; en el celular baja a su renglón sin el «·» (CSS 125).
   Solo presentación: el texto (textContent) queda idéntico; no guarda nada. API: window.jpRotulosSinCortes.
========================================================= */
(function(){
  'use strict';
  if(window.jpRotulosSinCortes) return;
  var D = document;
  /* v76 · los signos («[ », « ·», « ]») van en su propio span .jp-pt: la CSS 127 los oculta y el rótulo queda en dos renglones limpios
     («BIOMECÁNICA APLICADA» / «FUERZA // 17 MIN»), sin «·» colgado ni «]» pegado abajo. El texto (textContent) no cambia */
  function pt(t){ var s = D.createElement('span'); s.className = 'jp-pt'; s.textContent = t; return s; }
  function nw(t, cls){
    var s = D.createElement('span'), m = /^(\[ )?([\s\S]*?)( ·| \])?$/.exec(t);
    s.className = 'jp-nw' + (cls ? ' ' + cls : '');
    if(m[1]) s.appendChild(pt(m[1]));
    s.appendChild(D.createTextNode(m[2]));
    if(m[3]) s.appendChild(pt(m[3]));
    return s;
  }
  /* «[ BIOMECÁNICA APLICADA · FUERZA ] » → grupos que no se parten */
  function tag(el){
    if(!el || el.querySelector('.jp-nw')) return;
    var host = el.querySelector(':scope > .jp-tag-lb') || el, tn = null;
    for(var i = 0; i < host.childNodes.length; i++){ var n = host.childNodes[i]; if(n.nodeType === 3 && /\[\s*\S/.test(n.nodeValue)){ tn = n; break; } }
    if(!tn) return;
    var m = /^(\s*)\[\s+(.+?)\s+·\s+(.+?)\s+\]([\s\S]*)$/.exec(tn.nodeValue);
    if(!m) return;
    var pal = m[2].split(/\s+/), frag = D.createDocumentFragment();
    if(m[1]) frag.appendChild(D.createTextNode(m[1]));
    var grupos = [];
    if(pal.length === 1) grupos.push('[ ' + pal[0] + ' ·');
    else { grupos.push('[ ' + pal[0]); for(var k = 1; k < pal.length - 1; k++) grupos.push(pal[k]); grupos.push(pal[pal.length - 1] + ' ·'); }
    grupos.push(m[3] + ' ]');
    grupos.forEach(function(g, j){ if(j) frag.appendChild(D.createTextNode(' ')); frag.appendChild(nw(g, j === grupos.length - 1 ? 'jp-cat' : '')); });
    if(m[4]) frag.appendChild(D.createTextNode(m[4]));
    host.replaceChild(frag, tn);
  }
  /* «ACTIVACIÓN · 4 EJERCICIOS» → «ACTIVACIÓN » + <span class="jp-warm-n"><span class="jp-sep">· </span>4 EJERCICIOS</span> */
  function warm(el){
    if(!el || el.querySelector('.jp-warm-n')) return;
    var tn = null;
    for(var i = el.childNodes.length - 1; i >= 0; i--){ var n = el.childNodes[i]; if(n.nodeType === 3 && /·\s*\d/.test(n.nodeValue)){ tn = n; break; } }
    if(!tn) return;
    var m = /^([\s\S]*?\s)·\s+(\d+\s+[\s\S]+?)\s*$/.exec(tn.nodeValue);
    if(!m) return;
    var sp = D.createElement('span'); sp.className = 'jp-warm-n';
    var sep = D.createElement('span'); sep.className = 'jp-sep'; sep.textContent = '· ';
    sp.appendChild(sep); sp.appendChild(D.createTextNode(m[2]));
    var frag = D.createDocumentFragment(); frag.appendChild(D.createTextNode(m[1])); frag.appendChild(sp);
    el.replaceChild(frag, tn);
  }
  /* v118 · un nombre con guion («bent-over-rows», «V-ups», «Sit-ups») no se parte en el guion: la palabra entera va en un span .jp-ng (white-space:nowrap, CSS 144).
     El texto (textContent) no cambia, así que la Tabla, el registro y los tests leen lo mismo */
  var RX_GUION = /[A-Za-z\u00C0-\u024F0-9]+(?:[-\u2010\u2011][A-Za-z\u00C0-\u024F0-9]+)+/g;
  var SEL_NOMBRE = '.jp-fl-n, .jp-sb-subex-tit, .jp-sb-ex-nombre, .jp-sb-plain-nombre, .jp-cf-rn, .jp-fx-nom';
  function guion(el){
    var tw = D.createTreeWalker(el, 4, null), ns = [], n;
    while((n = tw.nextNode())){ if(n.parentNode && n.parentNode.classList && n.parentNode.classList.contains('jp-ng')) continue; RX_GUION.lastIndex = 0; if(RX_GUION.test(n.nodeValue)) ns.push(n); }
    ns.forEach(function(tn){
      var t = tn.nodeValue, frag = D.createDocumentFragment(), last = 0, m; RX_GUION.lastIndex = 0;
      while((m = RX_GUION.exec(t))){ if(m.index > last) frag.appendChild(D.createTextNode(t.slice(last, m.index))); var s = D.createElement('span'); s.className = 'jp-ng'; s.textContent = m[0]; frag.appendChild(s); last = m.index + m[0].length; }
      if(last < t.length) frag.appendChild(D.createTextNode(t.slice(last)));
      tn.parentNode.replaceChild(frag, tn);
    });
  }
  function aplicar(raiz){
    var r = raiz || D;
    Array.prototype.forEach.call(r.querySelectorAll(SEL_NOMBRE), guion);
    Array.prototype.forEach.call(r.querySelectorAll('.jp-sb-tag, .jp-cf-tag'), tag);
    Array.prototype.forEach.call(r.querySelectorAll('.jp-warm-lb'), warm);
  }
  var pend = 0;
  function programar(){ if(pend) return; pend = setTimeout(function(){ pend = 0; try{ aplicar(); }catch(e){} }, 60); }
  try{ new MutationObserver(programar).observe(D.documentElement, { childList: true, subtree: true }); }catch(e){}
  if(D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function(){ aplicar(); }); else aplicar();
  window.jpRotulosSinCortes = { aplicar: aplicar, tag: tag, warm: warm, guion: guion };
})();
