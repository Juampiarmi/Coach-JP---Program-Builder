/* =========================================================
   v92 · ENCABEZADO CORTO (tarjeta simple, biset y triserie)
   Arriba, lo que se decide en un segundo: código · nombre corto y UN solo chip (el % si el coach lo escribió; si no, el RPE de la serie más pesada).
   Abajo, en las pautas: nombre completo, tempo, RIR, lo anotado la semana anterior y la base científica, plegada y siempre cerrada.
     · Solo presentación. El nombre completo sigue en el DOM (el corto se pinta con data-corto, CSS 136): reloj de descanso, videos, «Cambiar» y registro
       lo leen como siempre. No escribe en el plan ni en lo registrado.
     · Sin RIR ni % escritos no hay chip: no se inventa nada.
     · No toca la Activación, los formatos abiertos (AMRAP, EMOM…) ni CrossFit clásico.
   API: window.jpEC = { aparte(tips), aplicar(board, { ult, base }), corto(nombre) }
========================================================= */
(function(){
  'use strict';
  var D = document, U = '.jp-sb-ex, .jp-sb-subex-resumen', DIC = {};
  function norm(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  Object.keys(JP_NOMBRES_CORTOS).forEach(function(k){ DIC[norm(k)] = JP_NOMBRES_CORTOS[k]; });
  /* un nombre viejo puede traer el inglés pegado («… con mancuernas (Incline Dumbbell Curl)»): arriba no se repite. Una aclaración en español («(agarre cerrado)») se conserva */
  var RX_ING = /^(.*\S)\s*\(([A-Za-z][A-Za-z' \/&-]*)\)$/, RX_PAL_ING = /\b(?:dumbbells?|barbell|cable|seated|standing|incline|decline|lying|raises?|row|squats?|thrust|lunges?|deadlift|bridge|pulldown|pushdown|kickback|fly|flyes|leg|calf|push-?ups?|pull-?ups?|single|reverse|overhead|bench)\b/i;
  function sinIngles(n){ var m = RX_ING.exec(String(n || '')); return m && RX_PAL_ING.test(m[2]) ? m[1] : String(n || ''); }
  function corto(n){ n = sinIngles(n); return DIC[norm(n)] || n; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function $$(s, r){ return Array.prototype.slice.call(r.querySelectorAll(s)); }
  function plano(el){ return String(el ? el.textContent : '').replace(/\s+/g, ' ').trim(); }
  function propio(u, sel){ return $$(sel, u).filter(function(x){ return x.closest(U) === u; })[0] || null; }
  function nuevo(tag, cls, html){ var e = D.createElement(tag); e.className = cls; if(html != null) e.innerHTML = html; return e; }

  /* ---------- renglones de los tips con lugar propio ---------- */
  /* «ÚLTIMA RONDA: …» cambia la dosis: va a la vista, debajo de las reps (con código, «A3 · ÚLTIMA RONDA: …», en esa estación; sin código, en la última).
     «BASE CIENTÍFICA: …» va a su acordeón. El resto del texto sigue igual */
  var RX_APARTE = /^(?:([A-F]\d{1,2})\s*·\s*)?(ÚLTIMA RONDA|BASE CIENTÍFICA):\s*(\S.*)$/;
  function aparte(tips){
    var r = { texto: String(tips || ''), ult: [], base: [] }; if(/<[a-z][^>]*>/i.test(r.texto)) return r;
    r.texto = r.texto.split('\n').filter(function(l){
      var m = RX_APARTE.exec(typeof window.jpRotularTip === 'function' ? window.jpRotularTip(l) : l.trim()); if(!m) return true;
      if(m[2] === 'BASE CIENTÍFICA') r.base.push(m[3]); else r.ult.push({ cod: m[1] || '', tx: m[3] });
      return false;
    }).join('\n');
    return r;
  }

  /* ---------- encabezado ---------- */
  function partes(u){
    var head = u.querySelector(':scope > .jp-sb-ex-head, :scope > .jp-sb-subex-head'), tit = head && head.querySelector('.jp-sb-ex-nombre, .jp-sb-subex-tit'); if(!tit) return null;
    var c = tit.cloneNode(true), en = c.querySelector('.jp-nom-en'), ing = en ? plano(en).replace(/^\(|\)$/g, '') : ''; if(en) en.remove();
    return { u: u, head: head, tit: tit, cod: plano(head.querySelector('.jp-sb-ex-id, .jp-sb-letra')), nombre: plano(c), en: ing };
  }
  function rpeDe(rir){ return rir && typeof window.jpRpeDeRir === 'function' ? window.jpRpeDeRir(rir) : ''; }
  function num(s){ var m = /\d+(?:[.,]\d+)?(?!.*\d)/.exec(String(s || '')); return m ? parseFloat(m[0].replace(',', '.')) : 0; }
  function tramos(u){ return $$('.jp-tr-chip[data-tr]', u).filter(function(x){ return x.closest(U) === u; }).map(function(el){ var t = {}; try{ t = JSON.parse(el.getAttribute('data-tr')) || {}; }catch(e){} t.el = el; t.rpe = rpeDe(t.rir); t.pct = /%/.test(t.carga || '') ? t.carga : ''; return t; }); }
  /* qué dice el chip. La serie que manda: la marcada Top Set; si no hay, la de mayor % y después la de mayor RPE */
  function chip(p){
    var rirEl = propio(p.u, '.jp-db-rir b') || propio(p.u, '.jp-db-rir'), cg = propio(p.u, '.jp-db-carga b'), ts = tramos(p.u), r = { rir: (/\d+(?:[.,]\d)?(?:\s*-\s*\d+(?:[.,]\d)?)?(?:\s*\/\s*fallo\s*t[eé]cnico)?/i.exec(plano(rirEl)) || [''])[0], txt: '', pct: false, ts: ts };
    if(cg && /%/.test(plano(cg))){ r.pct = true; r.txt = plano(cg); return r; }
    if(ts.length){
      var top = ts.filter(function(t){ return /\btop\b/i.test(t.etq || ''); }), ref = (top.length ? top : ts).slice().sort(function(a, b){ return num(b.pct) - num(a.pct) || num(b.rpe) - num(a.rpe); })[0];
      r.ref = ref; if(ref.pct){ r.pct = true; r.txt = ref.pct; return r; }
      if(ref.rpe){ r.txt = 'RPE ' + ref.rpe; return r; }
    }
    var rpe = rpeDe(r.rir); if(rpe) r.txt = 'RPE ' + rpe;
    return r;
  }
  function encabezado(p, c, repetido){
    p.tit.setAttribute('data-corto', repetido ? sinIngles(p.nombre) : corto(p.nombre));
    p.tit.setAttribute('data-cod', p.cod ? p.cod + ' · ' : '');
    var v = p.head.querySelector(':scope > .jp-ec-chip'); if(v) v.remove();
    if(c.txt) p.head.appendChild(nuevo('span', 'jp-ec-chip', esc(c.txt)));
    p.u.classList.toggle('jp-ec-pct', c.pct);      /* el % ya está en el chip: la celda CARGA no se repite */
  }
  /* series escalonadas: un renglón por tramo; carga y RPE solo si son distintos de los del chip */
  function escalonadas(c){
    c.ts.forEach(function(t){
      var dif = [t.carga && t.carga !== c.txt ? t.carga : '', t.rpe && !t.pct && c.txt !== 'RPE ' + t.rpe ? 'RPE ' + t.rpe : ''].filter(Boolean).join(' · ');
      t.el.classList.add('jp-ec-tr');
      t.el.innerHTML = '<b>' + esc(t.sets) + ' × ' + esc(t.reps) + ' <small>' + esc(String(t.un || 'reps').toLowerCase()) + '</small></b><span>' + esc(t.etq) + '</span><i>' + esc(dif) + '</i>' + (t.rest ? '<em>' + esc(t.rest) + '</em>' : '');
    });
  }
  /* «8-10 reps por lado»: el aviso unilateral pasa al lado de las reps */
  function porLado(p){
    var uni = propio(p.u, '.jp-db-uni'), vol = propio(p.u, '.jp-db-r1 .jp-db-vol'); if(!uni || !vol || vol.querySelector('.jp-ec-lado')) return;
    var m = /POR\s+\S+/i.exec(plano(uni)); if(!m) return;
    vol.appendChild(D.createTextNode(' ')); vol.appendChild(nuevo('span', 'jp-vl jp-ec-lado', esc(m[0].toLowerCase()))); uni.classList.add('jp-ec-va');
  }

  /* ---------- pautas ---------- */
  function tempoTx(t){
    var n = String(t).split(''); if(n.length !== 4) return '';
    var x = [/x/i.test(n[0]) ? 'bajá rápido' : 'bajá en ' + n[0] + ' s']; if(n[1] !== '0') x.push('frená ' + n[1] + ' s abajo');
    x.push(/x/i.test(n[2]) ? 'subí explosivo' : 'subí en ' + n[2] + ' s'); if(n[3] !== '0') x.push('frená ' + n[3] + ' s arriba');
    return x.join(' · ');
  }
  function rirTx(r){ return typeof window.jpRirTexto === 'function' ? window.jpRirTexto(r) : ''; }
  function rirLb(r){ return 'RIR ' + String(r).replace(/\s*\/.*$/, ''); }
  function anterior(p, board){
    var i = $$(U, board).indexOf(p.u), card = p.u.querySelector('.jp-qc') || $$('.jp-qc', board)[i], a = card && typeof window.jpSemanaAnterior === 'function' ? window.jpSemanaAnterior(card) : null; if(!a) return null;
    var g = []; a.series.forEach(function(s){ var u = g[g.length - 1]; if(u && u.kg === s.kg) u.r.push(s.reps); else g.push({ kg: s.kg, r: [s.reps] }); });
    return ['Semana ' + (a.w + 1), g.map(function(x){ return (x.kg ? x.kg + (g.length === 1 ? '\u00a0kg' : '') + '\u00a0×\u00a0' : '') + x.r.join(', ') + (x.kg ? '' : ' ' + a.un); }).join(' · ') + (g.length > 1 ? ' (kg)' : '')];
  }
  function ficha(filas){ return nuevo('div', 'jp-ec-ficha', filas.map(function(f){ return '<div><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div>'; }).join('')); }
  function seccion(p, cont){
    var k = p.u.getAttribute('data-notas-k'), s = k && $$('.jp-pauta-ex', cont).filter(function(x){ return x.getAttribute('data-notas-k') === k; })[0]; if(s) return s;
    if(!k){ k = 'ec' + (seccion.n = (seccion.n || 0) + 1); p.u.setAttribute('data-notas-k', k); }
    s = nuevo('div', 'jp-pauta-ex', '<div class="jp-pauta-ex-tit">' + (p.cod ? '<span class="jp-pauta-ex-id">' + esc(p.cod) + '</span>' : '') + '<span>' + esc(p.nombre) + '</span></div>'); s.setAttribute('data-notas-k', k); cont.appendChild(s); return s;
  }
  function pautas(board, ps, cs){
    var cont = board.querySelector(':scope > .jp-block-details > .jp-details-content'), comun = cont && cont.querySelector('.jp-pauta-rir-bloque');
    ps.forEach(function(p, i){
      var c = cs[i], f = [], tp = propio(p.u, '.jp-db-tempo b'), tx = tp ? tempoTx(plano(tp)) : '', rs = c.ts.map(function(t){ return t.rir || ''; }), dist = rs.some(function(r){ return r !== rs[0]; });
      if(tx) f.push(['Tempo ' + plano(tp), tx]);
      if(dist) f.push(['RIR por serie', c.ts.filter(function(t){ return t.rir; }).map(function(t){ return (String(t.etq || '').replace(/\s*[-–]?\s*\d+\s*%/, '') || t.sets + ' × ' + t.reps) + '\u00a0' + String(t.rir).replace(/\s*\/.*$/, ''); }).join(' · ')]);
      else { var r = rs[0] || c.rir; if(r && !comun) f.push([rirLb(r), rirTx(r)]); }
      var a = anterior(p, board); if(a) f.push(a);
      if(!f.length && !(cont && p.u.getAttribute('data-notas-k'))) return;
      if(!cont && typeof window.jpPautasDelBloque === 'function') cont = window.jpPautasDelBloque(board); if(!cont) return;
      if(!f.length && !$$('.jp-pauta-ex', cont).some(function(x){ return x.getAttribute('data-notas-k') === p.u.getAttribute('data-notas-k'); })) return;
      var s = seccion(p, cont), t2 = s.querySelector('.jp-pauta-ex-tit > span:last-child'), v = s.querySelector(':scope > .jp-ec-ficha');
      if(p.en && t2 && !t2.querySelector('.jp-ec-en')) t2.appendChild(nuevo('small', 'jp-ec-en', esc(p.en)));
      if(v) v.remove(); if(f.length) s.appendChild(ficha(f));
      if(tx) $$('[data-nota="tempo"]', s).forEach(function(x){ x.classList.add('jp-ec-va'); });      /* el tempo ya está en la ficha, en un renglón */
    });
    if(cont && ps.length > 1){      /* las secciones, en el orden de las estaciones (A1, A2, A3), tengan tips o no */
      var secs = ps.map(function(p){ return $$(':scope > .jp-pauta-ex', cont).filter(function(x){ return x.getAttribute('data-notas-k') === p.u.getAttribute('data-notas-k'); })[0]; }).filter(Boolean), hoy = $$(':scope > .jp-pauta-ex', cont).filter(function(x){ return secs.indexOf(x) >= 0; });
      if(hoy.some(function(x, k){ return x !== secs[k]; })){ var marca = D.createComment(''); cont.insertBefore(marca, hoy[0]); secs.forEach(function(x){ cont.insertBefore(x, marca); }); marca.remove(); }
    }
    if(comun && cs[0]){ var r0 = cs[0].rir || (cs[0].ts[0] || {}).rir, v0 = comun.parentNode.querySelector(':scope > .jp-ec-ficha'); if(v0) v0.remove(); if(r0) comun.parentNode.insertBefore(ficha([[rirLb(r0), rirTx(r0) + ', en las ' + ps.length + ' estaciones']]), comun.nextSibling); }
  }
  function ultimas(ps, ult){
    ult.forEach(function(x){
      var p = (x.cod && ps.filter(function(q){ return q.cod === x.cod; })[0]) || ps[ps.length - 1], bar = p && propio(p.u, '.jp-dose-bar'); if(!bar) return; x.ok = 1;
      var tras = bar.querySelector('.jp-db-tr, .jp-db-r1, .jp-esc'), n = nuevo('div', 'jp-ec-ult', '<b>' + esc(jpT('app.card.ult')) + ':</b> ' + esc(x.tx)); if(tras) tras.insertAdjacentElement('afterend', n); else bar.appendChild(n);
    });
  }
  /* lo que se sacó de los tips SIEMPRE termina a la vista: la base científica en su acordeón cerrado y, si una «última ronda» no tuvo dónde ir, en las pautas */
  function cierre(board, datos){
    var faltan = datos.ult.filter(function(x){ return !x.ok; }); if(!faltan.length && !datos.base.length) return;
    var cont = window.jpPautasDelBloque(board);
    faltan.forEach(function(x){ cont.appendChild(nuevo('div', 'jp-ec-ult', '<b>' + esc((x.cod ? x.cod + ' · ' : '') + jpT('app.card.ult')) + ':</b> ' + esc(x.tx))); });
    if(datos.base.length) cont.appendChild(nuevo('details', 'jp-ec-base', '<summary><span>' + esc(jpT('app.card.base')) + '</span><i aria-hidden="true"></i></summary>' + datos.base.map(function(t){ return '<p>' + esc(t) + '</p>'; }).join('')));
  }
  function aplicar(board, datos){
    if(!board || board.classList.contains('jp-ec')) return;
    datos = datos || { ult: [], base: [] }; board.classList.add('jp-ec');
    try{ preparar(board, datos); }finally{ cierre(board, datos); }
  }
  function preparar(board, datos){
    var ps = $$(U, board).filter(function(u){ return !u.closest('.jp-block-details, .jp-fl'); }).map(partes).filter(Boolean); if(!ps.length) return;
    var cs = ps.map(chip), n = {}; ps.forEach(function(p){ var k = norm(corto(p.nombre)); (n[k] = n[k] || {})[norm(sinIngles(p.nombre))] = 1; });
    ps.forEach(function(p, i){ encabezado(p, cs[i], Object.keys(n[norm(corto(p.nombre))]).length > 1); porLado(p); });
    cs.forEach(escalonadas); ultimas(ps, datos.ult); pautas(board, ps, cs);
  }
  window.jpEC = { aparte: aparte, aplicar: aplicar, corto: corto };
})();
