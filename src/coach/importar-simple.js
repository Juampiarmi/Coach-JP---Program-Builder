/* =========================================================
   v86 · PEGAR UNA SESIÓN EN FORMATO SIMPLE (Día y Semana elegidos)
   La sesión se pega como se escribe en un mensaje:
       Fuerza
       Sentadilla 5x5 75% descanso 3 min
       Press de banca 4x6-8 RPE 8
       Biset
       Curl con barra 3x12 RPE 9
       Extensión de tríceps 3x12 RPE 9
   · jpSesionSimple(texto): si el texto no trae etiquetas [ … ] ni «BLOQUE N», lo reescribe con las etiquetas que el importador de siempre ya conoce (secciones sueltas,
     lista numerada, A1 / A2, «Superserie: X 3x15 + Y 3x12»). No inventa nada: RPE, %, RIR, tempo y descanso salen solo si están escritos. Si no aplica, devuelve null.
   · jpImportarEnSemana(dia, bloques, wk): con S2–S4 elegida, escribe SOLO esa semana en los bloques que ya tiene el día (por nombre de ejercicio y, si no, por orden).
   No guarda nada por su cuenta: los planes cambian únicamente cuando el coach confirma la importación.
   ========================================================= */
(function(){
  'use strict';
  var CIERRE = '(?:\\s*[\\(·:|–-]\\s*\\d+\\s*(?:min(?:utos?)?|\')?\\s*\\)?)?\\s*[:.]?\\s*$';
  var SECC = [
    { k: 'lista', tag: 'CALENTAMIENTO', rx: 'entrada\\s+en\\s+calor|calentamiento|warm\\s*-?\\s*up|activaci[oó]n|movilidad(?:\\s+y\\s+activaci[oó]n)?' },
    { k: 'lista', tag: 'CARDIO', rx: 'cardio|zona\\s*2' },
    { k: 'lista', tag: 'FINISHER', rx: 'finisher|finalizador|acondicionamiento|met\\s*-?\\s*con|wod|cierre(?:\\s+metab[oó]lico)?' },
    { k: 'lista', tag: 'ACCESORIO', tit: 'Vuelta a la calma', rx: 'vuelta\\s+a\\s+la\\s+calma|cool\\s*-?\\s*down|estiramientos?|elongaci[oó]n' },
    { k: 'grupo', tag: 'HIPERTROFIA', rx: '(?:bi\\s*-?\\s*set|bi\\s*-?\\s*serie|super\\s*-?\\s*serie|super\\s*-?\\s*set|tri\\s*-?\\s*set|tri\\s*-?\\s*serie|circuito)(?:\\s*\\d+)?' },
    { k: 'sec', tag: 'FUERZA', rx: 'fuerza(?:\\s+principal)?|b[aá]sicos?|parte\\s+principal|principal' },
    { k: 'sec', tag: 'HIPERTROFIA', rx: 'hipertrofia|volumen' },
    { k: 'sec', tag: 'ACCESORIO', rx: 'accesorios?|aislamiento|complementarios?' },
    { k: 'sec', tag: 'CORE', rx: 'core|zona\\s+media|abdominales?|abdomen' }
  ].map(function(s){ s.re = new RegExp('^(?:' + s.rx + ')' + CIERRE, 'i'); s.pre = new RegExp('^(' + s.rx + ')\\s*:\\s*(\\S.*)$', 'i'); return s; });
  var RX_NUM = /^\s*\d{1,2}\s*[).]\s+(?=[A-Za-zÁÉÍÓÚáéíóúñÑ])/, RX_VIN = /^\s*[-•*·]\s+/, RX_EST = /^\s*([A-F])\s*(\d)\s*[.):–-]?\s+(?=\S)/i;
  function dosis(t){ try{ return impDosisSB(t); }catch(e){ return { d: {}, tieneDosis: false }; } }
  function seccion(t){ for(var i = 0; i < SECC.length; i++) if(SECC[i].re.test(t)) return SECC[i]; return null; }
  function esNombre(t, sig){ return t.length <= 70 && /[A-Za-zÁÉÍÓÚáéíóúñÑ]{3}/.test(t) && !/[.;:]\s*$/.test(t) && !/^(?:rest|descanso|pausa|nota|obs|tempo|rir|rpe|objetivo|foco|tips?)\b/i.test(t) && !dosis(t).tieneDosis && sig && dosis(sig).soloDosis; }

  window.jpSesionSimple = function(texto){
    var ls = String(texto || '').split(/\r?\n/);
    if(ls.some(function(l){ return /^\s*(?:\d+[.)]\s*)?\[[^\]]+\]/.test(l) || /^\s*[#*=\s]*bloque\s*\d/i.test(l); })) return null;
    var limpias = ls.map(function(l){ return l.replace(/\*\*/g, '').replace(/^[\s>#_]+/, '').replace(/\s+$/, ''); });
    var hayFormato = limpias.some(function(t){ return seccion(t) || RX_NUM.test(t) && dosis(t).tieneDosis || RX_EST.test(t) || SECC[4].pre.test(t.replace(RX_NUM, '')); });
    var nDosis = limpias.filter(function(t){ return dosis(t).d.sets; }).length;
    if(!hayFormato || !nDosis) return null;
    var out = [], sec = null, b = null, n = 0, vacio = false;
    function abrir(tag, tit, modo){ b = { tag: tag, tit: tit || '', modo: modo || 'uno', ls: [], est: [], letra: '', max: 0 }; n++; out.push(b); return b; }
    function tagEj(){ return sec && sec.k === 'sec' ? sec.tag : 'BLOQUE ' + (n + 1); }
    function estacion(t){ var d = dosis(t), nom = d.nombre || t; b.est.push(nom); b.ls.push((b.letra || 'A') + b.est.length + '. ' + nom); if(d.nombre){ var r = t.slice(t.indexOf(nom) + nom.length).replace(/^[\s:–—|-]+/, ''); if(r) b.ls.push(r); } }
    limpias.forEach(function(t, i){
      var sig = ''; for(var j = i + 1; j < limpias.length && !sig; j++) sig = limpias[j].trim();
      t = t.trim(); if(!t){ vacio = true; return; }
      var dia = impMatchDiaEstricto(t) || impMatchDia(t), s, m, e, antesVacio = vacio; vacio = false;
      if(dia){ out.push({ crudo: t }); sec = null; b = null; n = 0; return; }
      if((s = seccion(t))){ sec = s; b = null; if(s.k === 'lista') abrir(s.tag, s.tit || t.replace(/\s*:\s*$/, ''), 'lista'); else if(s.k === 'grupo'){ abrir(s.tag, '', 'grupo'); b.max = /circuito/i.test(t) ? 0 : /tri/i.test(t) ? 3 : 2; } return; }
      var sinNum = t.replace(RX_NUM, ''), num = sinNum !== t;
      if((m = SECC[4].pre.exec(sinNum))){      /* «Superserie: Face pull 3x15 + Curl de bíceps 3x12» */
        abrir('HIPERTROFIA', '', 'grupo'); sec = null;
        m[2].split(/\s+\+\s+(?=[A-Za-zÁÉÍÓÚáéíóúñÑ])/).forEach(estacion); b.cerrado = true; return;
      }
      if((e = RX_EST.exec(t))){
        var L = e[1].toUpperCase(), cuerpo = t.slice(e[0].length);
        if(!b || b.modo !== 'grupo' || (b.letra && b.letra !== L) || (+e[2] === 1 && b.est.length)) abrir(sec && sec.k === 'sec' ? sec.tag : 'HIPERTROFIA', '', 'grupo');
        b.letra = L; b.cerrado = false; b.conCod = true; estacion(cuerpo); return;
      }
      if(b && b.modo === 'lista' && !(num && sec == null)){ b.ls.push(t); return; }
      var x = dosis(sinNum), limpio = sinNum.replace(RX_VIN, '');
      if(x.nombre || esNombre(limpio, sig)){
        if(b && b.modo === 'grupo' && !b.cerrado && !b.conCod && !(antesVacio && b.est.length >= 2) && !(b.max && b.est.length >= b.max)){ estacion(limpio); return; }
        abrir(tagEj(), x.nombre || limpio, 'uno');
        if(x.nombre){ var r = limpio.slice(limpio.indexOf(x.nombre) + x.nombre.length).replace(/^[\s:–—|-]+/, ''); if(r) b.ls.push(r); }
        return;
      }
      if(!b){ out.push({ crudo: t }); return; }
      b.ls.push(t);
    });
    if(!out.some(function(q){ return q.tag; })) return null;
    return out.map(function(q){
      if(q.crudo != null) return q.crudo;
      var tit = q.tit; if(q.modo === 'grupo') tit = (q.est.length > 2 ? 'Triset' : 'Biset') + (q.est.length ? ' ' + q.est.map(function(x){ return x.replace(/\s*\([^()]*\)/g, ''); }).join(' + ') : '');
      return '[' + q.tag + '] ' + tit + (q.ls.length ? '\n' + q.ls.join('\n') : '');
    }).join('\n');
  };

  /* ---------- una semana puntual (S2–S4) de un día que ya tiene sus bloques ---------- */
  function norma(t){ return normEx(t).replace(/\b(?:con|de|en|la|el|al|a|y|por)\b/g, ' ').replace(/\s+/g, ' ').trim(); }
  function nombresDe(items, titulo){
    var v = [];
    try{ window.JPL.grupos((items || []).map(String)).forEach(function(g){ if(g.k === 'ej' && g.nombre) v.push(g.nombre.v); }); }catch(e){}
    if(!v.length && titulo) v.push(String(titulo).replace(/^[^–-]{3,25}\s[–-]\s/, '').replace(/\(\d+\s*min\)/i, ''));
    return v.map(norma).filter(Boolean);
  }
  function parecido(a, b){
    var p = 0; a.forEach(function(x){ b.forEach(function(y){ if(x === y) p = Math.max(p, 3); else if(x.length > 4 && y.length > 4 && (x.indexOf(y) >= 0 || y.indexOf(x) >= 0)) p = Math.max(p, 2); else { var q = x.split(' '), r = y.split(' '), c = q.filter(function(w){ return w.length > 3 && r.indexOf(w) >= 0; }).length; if(c && c / Math.min(q.length, r.length) >= 0.6) p = Math.max(p, 1); } }); }); return p;
  }
  /* qué bloque pegado va a qué bloque del día: { pares: [{ b, nuevo }], sobran: [nombres] } (solo lectura) */
  function emparejar(dia, nuevos){
    var ex = (dia.bloques || []).filter(function(b){ return b && b.tipo === 'list' && Array.isArray(b.items); }), us = {}, pares = [], resto = [];
    nuevos.forEach(function(n){
      var nn = nombresDe(n.items, n.titulo), best = -1, pts = 0;
      ex.forEach(function(b, i){ if(us[i]) return; var p = parecido(nn, nombresDe(b.items, b.titulo)); if(n.fase === 'warmup' && b.category === 'warmup') p = Math.max(p, 1.5); if(p > pts){ pts = p; best = i; } });
      if(best >= 0){ us[best] = 1; pares.push({ b: ex[best], nuevo: n }); } else resto.push(n);
    });
    return { pares: pares, sobran: resto.map(function(n){ return n.titulo || (n.items || [])[0] || 'Bloque'; }) };
  }
  window.jpImportarEnSemana = { norma: norma, parecido: parecido, emparejar: emparejar, escribir: function(dia, nuevos, wk){
    var r = emparejar(dia, nuevos), n = 0;
    r.pares.forEach(function(p){
      var base = p.b.items || [], it = (p.nuevo.items || []).slice(), g = [];
      try{ g = window.JPL.grupos(base.map(String)); }catch(e){}
      /* el bloque escribe el nombre en su primer renglón: la semana también lo lleva */
      if(it.length && g[0] && g[0].k === 'ej' && g[0].propio && lineaSoloDosisSB(it[0])) it.unshift(base[g[0].l]);
      if(jpEscribirSemana(p.b, wk, it)) n++;
    });
    return { escritos: n, pares: r.pares.length, sobran: r.sobran };
  } };
})();
